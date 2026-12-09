use std::collections::BTreeSet;

use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::civil::Date;
use laravel::validation::{InvalidInput, invalid};
use serde::Serialize;

use crate::inventory::reports;
use crate::models::{
    InventoryPolicy, Location, Product, PurchaseOrder, PurchaseOrderItem, PurchaseOrderStatus, Supplier, User,
};

#[laravel::query]
#[derive(Serialize)]
pub struct PurchaseOrderFilters {
    #[default]
    #[validate(max_length(100))]
    pub search: String,
    pub status: Option<PurchaseOrderStatus>,
    pub supplier_id: Option<i64>,
}

/// `?supplier_id=3&reorder=1` starts a draft with that supplier's low-stock products.
#[laravel::query]
#[derive(Serialize)]
pub struct NewPurchaseOrderDefaults {
    pub supplier_id: Option<i64>,
    #[default]
    pub reorder: bool,
}

#[laravel::input]
#[validate(authorize(InventoryPolicy::manage_purchasing))]
pub struct PurchaseOrderForm {
    #[validate(required, exists(Supplier::id))]
    pub supplier_id: i64,
    #[validate(required, exists(Location::id), label = "receiving location")]
    pub location_id: i64,
    #[validate(max_length(255))]
    pub supplier_reference: Option<String>,
    #[validate(date)]
    pub expected_on: Option<Date>,
    #[validate(max_length(5000))]
    pub notes: Option<String>,
    #[validate(required, min_items(1), max_items(200))]
    pub items: Vec<ItemForm>,
}

#[laravel::input]
pub struct ItemForm {
    #[validate(required, exists(Product::id, filter = Product::archived_at.is_null()), label = "product")]
    pub product_id: i64,
    #[validate(required, min_value(1), max_value(1000000000))]
    pub quantity: i64,
    #[validate(required, decimal(0, 2), min_value(0), max_value(9999999999), label = "unit cost")]
    pub unit_cost: Decimal,
}

pub async fn index(Query(filters): Query<PurchaseOrderFilters>) -> laravel::Result<Page> {
    let mut query =
        PurchaseOrder::query().with((PurchaseOrder::supplier, PurchaseOrder::location, PurchaseOrder::items));

    if !filters.search.is_empty() {
        let reference = PurchaseOrder::supplier_reference.contains(&filters.search);
        let number = filters.search.to_uppercase();

        query = match number.trim_start_matches("PO-").parse::<i64>() {
            Ok(id) => query.filter(PurchaseOrder::id.eq(id) | reference),
            Err(_) => query.filter(reference),
        };
    }

    if let Some(status) = filters.status {
        query = query.filter(PurchaseOrder::status.eq(status));
    }

    if let Some(supplier_id) = filters.supplier_id {
        query = query.filter(PurchaseOrder::supplier_id.eq(supplier_id));
    }

    let purchase_orders = query
        .order_by(PurchaseOrder::created_at.desc())
        .order_by(PurchaseOrder::id.desc())
        .paginate(25)
        .await?
        .appends(&filters)
        .map(|order| PurchaseOrderRow {
            number: order.number(),
            total: total(&order.items),
            order,
        });

    let suppliers = Supplier::query().order_by(Supplier::name).get().await?;

    Ok(inertia::render(
        "PurchaseOrders/Index",
        props! { purchase_orders, filters, suppliers },
    ))
}

pub async fn create(
    Authenticated(user): Authenticated<User>,
    Query(defaults): Query<NewPurchaseOrderDefaults>,
) -> laravel::Result<Page> {
    user.authorize(InventoryPolicy::manage_purchasing, ()).await?;

    let options = form_options().await?;

    let mut items = Vec::new();

    if defaults.reorder
        && let Some(supplier_id) = defaults.supplier_id
    {
        for product in reports::low_stock().await? {
            if product.supplier_id != Some(supplier_id) {
                continue;
            }

            let unit_cost = options
                .products
                .iter()
                .find(|option| option.id == product.id)
                .map(|option| option.cost_price.clone())
                .unwrap_or_default();

            items.push(DraftItem {
                product_id: product.id,
                quantity: product.suggested_order(),
                unit_cost,
            });
        }
    }

    Ok(inertia::render(
        "PurchaseOrders/Create",
        props! {
            products => options.products,
            suppliers => options.suppliers,
            locations => options.locations,
            defaults,
            items,
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<PurchaseOrderForm>,
) -> laravel::Result<Redirect> {
    ensure_distinct_products(&input.items)?;

    let order = db::transaction(async |_| {
        let order = create!(PurchaseOrder {
            supplier_id: input.supplier_id,
            location_id: input.location_id,
            user_id: user.id,
            supplier_reference: input.supplier_reference.clone(),
            expected_on: input.expected_on,
            notes: input.notes.clone(),
        })
        .await?;

        save_items(&order, &input.items).await?;

        Ok(order)
    })
    .await?;

    inertia::flash("toast", format!("{} saved as a draft.", order.number()))?;

    Ok(redirect!(show, &order))
}

pub async fn show(mut order: PurchaseOrder) -> laravel::Result<Page> {
    order
        .load((
            PurchaseOrder::supplier,
            PurchaseOrder::location,
            PurchaseOrder::user,
            PurchaseOrder::items.with(PurchaseOrderItem::product),
        ))
        .await?;

    let number = order.number();
    let total = total(&order.items);

    Ok(inertia::render("PurchaseOrders/Show", props! { order, number, total }))
}

pub async fn edit(Authenticated(user): Authenticated<User>, mut order: PurchaseOrder) -> laravel::Result<Page> {
    user.authorize(InventoryPolicy::manage_purchasing, ()).await?;

    if !order.is_draft() {
        laravel::abort!(
            403,
            "This order has been placed, so it can no longer be edited. Cancel it and start a new order to make changes."
        );
    }

    order.load(PurchaseOrder::items).await?;

    let options = form_options().await?;
    let number = order.number();

    Ok(inertia::render(
        "PurchaseOrders/Edit",
        props! {
            order,
            number,
            products => options.products,
            suppliers => options.suppliers,
            locations => options.locations,
        },
    ))
}

pub async fn update(mut order: PurchaseOrder, Valid(input): Valid<PurchaseOrderForm>) -> laravel::Result<Redirect> {
    if !order.is_draft() {
        invalid!(items => "This order has been placed, so it can no longer be edited. Cancel it and start a new order to make changes.");
    }

    ensure_distinct_products(&input.items)?;

    db::transaction(async |_| {
        update!(order {
            supplier_id: input.supplier_id,
            location_id: input.location_id,
            supplier_reference: input.supplier_reference.clone(),
            expected_on: input.expected_on,
            notes: input.notes.clone(),
        })
        .await?;

        order.items().delete().await?;
        save_items(&order, &input.items).await?;

        Ok(())
    })
    .await?;

    inertia::flash("toast", format!("{} updated.", order.number()))?;

    Ok(redirect!(show, &order))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, order: PurchaseOrder) -> laravel::Result<Redirect> {
    user.authorize(InventoryPolicy::manage_purchasing, ()).await?;

    if !order.is_draft() {
        inertia::flash(
            "error",
            "Placed orders are kept for the record. Use Cancel order instead.",
        )?;

        return Ok(redirect!(show, &order));
    }

    let number = order.number();
    order.delete().await?;

    inertia::flash("toast", format!("{number} deleted."))?;

    Ok(redirect!(index))
}

#[derive(Serialize)]
pub struct PurchaseOrderRow {
    #[serde(flatten)]
    pub order: PurchaseOrder,
    pub number: String,
    pub total: Decimal,
}

#[derive(Serialize)]
pub struct DraftItem {
    pub product_id: i64,
    pub quantity: i64,
    pub unit_cost: Decimal,
}

pub fn total(items: &[PurchaseOrderItem]) -> Decimal {
    items
        .iter()
        .map(|item| &item.unit_cost * &Decimal::from(item.quantity_ordered))
        .sum::<Decimal>()
        .round(2)
}

struct FormOptions {
    products: Vec<crate::models::ProductOption>,
    suppliers: Vec<Supplier>,
    locations: Vec<Location>,
}

async fn form_options() -> laravel::Result<FormOptions> {
    Ok(FormOptions {
        products: Product::options().await?,
        suppliers: Supplier::query().order_by(Supplier::name).get().await?,
        locations: Location::query().order_by(Location::code).get().await?,
    })
}

fn ensure_distinct_products(items: &[ItemForm]) -> laravel::Result<()> {
    let mut seen = BTreeSet::new();
    let mut errors = InvalidInput::new();

    for (index, item) in items.iter().enumerate() {
        if !seen.insert(item.product_id) {
            errors.add(
                format!("items.{index}.product_id"),
                "This product is already on the order. Change its quantity instead.",
            );
        }
    }

    if errors.is_empty() { Ok(()) } else { Err(errors.into()) }
}

async fn save_items(order: &PurchaseOrder, items: &[ItemForm]) -> laravel::Result<()> {
    for item in items {
        create!(PurchaseOrderItem {
            purchase_order_id: order.id,
            product_id: item.product_id,
            quantity_ordered: item.quantity,
            unit_cost: &item.unit_cost,
        })
        .await?;
    }

    Ok(())
}
