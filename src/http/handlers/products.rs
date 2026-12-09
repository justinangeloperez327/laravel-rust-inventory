use std::collections::HashMap;

use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::{Category, InventoryPolicy, Location, Product, StockLevel, StockMovement, Supplier, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum ProductStatus {
    Active,
    Archived,
    All,
}

#[laravel::query]
#[derive(Serialize)]
pub struct ProductFilters {
    #[default]
    #[validate(max_length(100))]
    pub search: String,
    pub category_id: Option<i64>,
    pub supplier_id: Option<i64>,
    #[default = ProductStatus::Active]
    pub status: ProductStatus,
}

#[laravel::input(fills = Product)]
#[validate(authorize(InventoryPolicy::manage_catalog))]
pub struct NewProduct {
    #[transform(uppercase)]
    #[validate(required, max_length(64), unique(Product::sku))]
    pub sku: String,
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(max_length(5000))]
    pub description: Option<String>,
    #[validate(exists(Category::id))]
    pub category_id: Option<i64>,
    #[validate(exists(Supplier::id))]
    pub supplier_id: Option<i64>,
    #[validate(required, max_length(20))]
    pub unit: String,
    #[validate(max_length(64), unique(Product::barcode))]
    pub barcode: Option<String>,
    #[validate(required, decimal(0, 2), min_value(0), max_value(9999999999))]
    pub cost_price: Decimal,
    #[validate(required, decimal(0, 2), min_value(0), max_value(9999999999))]
    pub sell_price: Decimal,
    #[validate(required, min_value(0), max_value(1000000000))]
    pub reorder_point: i64,
    #[validate(required, min_value(0), max_value(1000000000))]
    pub reorder_quantity: i64,
}

#[laravel::input(fills = Product)]
#[validate(authorize(InventoryPolicy::manage_catalog))]
pub struct EditProduct {
    #[transform(uppercase)]
    #[validate(required, max_length(64), unique(Product::sku, ignore = route("product")))]
    pub sku: String,
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(max_length(5000))]
    pub description: Option<String>,
    #[validate(exists(Category::id))]
    pub category_id: Option<i64>,
    #[validate(exists(Supplier::id))]
    pub supplier_id: Option<i64>,
    #[validate(required, max_length(20))]
    pub unit: String,
    #[validate(max_length(64), unique(Product::barcode, ignore = route("product")))]
    pub barcode: Option<String>,
    #[validate(required, decimal(0, 2), min_value(0), max_value(9999999999))]
    pub cost_price: Decimal,
    #[validate(required, decimal(0, 2), min_value(0), max_value(9999999999))]
    pub sell_price: Decimal,
    #[validate(required, min_value(0), max_value(1000000000))]
    pub reorder_point: i64,
    #[validate(required, min_value(0), max_value(1000000000))]
    pub reorder_quantity: i64,
}

pub async fn index(Query(filters): Query<ProductFilters>) -> laravel::Result<Page> {
    let mut query = Product::query().with((Product::category, Product::supplier));

    query = match filters.status {
        ProductStatus::Active => query.filter(Product::active()),
        ProductStatus::Archived => query.filter(Product::archived_at.is_not_null()),
        ProductStatus::All => query,
    };

    if !filters.search.is_empty() {
        query = query.filter(
            Product::name.contains(&filters.search)
                | Product::sku.contains(&filters.search)
                | Product::barcode.contains(&filters.search),
        );
    }

    if let Some(category_id) = filters.category_id {
        query = query.filter(Product::category_id.eq(category_id));
    }

    if let Some(supplier_id) = filters.supplier_id {
        query = query.filter(Product::supplier_id.eq(supplier_id));
    }

    let page = query
        .order_by(Product::name)
        .order_by(Product::id)
        .paginate(25)
        .await?
        .appends(&filters);

    let on_hand = on_hand(page.items().iter().map(|product| product.id).collect()).await?;

    let products = page.map(|product| ProductRow {
        on_hand: on_hand.get(&product.id).copied().unwrap_or(0),
        product,
    });

    let categories = Category::query().order_by(Category::name).get().await?;
    let suppliers = Supplier::query().order_by(Supplier::name).get().await?;

    Ok(inertia::render(
        "Products/Index",
        props! { products, filters, categories, suppliers },
    ))
}

pub async fn create(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(InventoryPolicy::manage_catalog, ()).await?;

    Ok(inertia::render("Products/Create", form_options().await?))
}

pub async fn store(Valid(input): Valid<NewProduct>) -> laravel::Result<Redirect> {
    let product = create!(Product { ..input }).await?;

    inertia::flash("toast", format!("Product {} created.", product.name))?;

    Ok(redirect!(show, &product))
}

pub async fn show(mut product: Product) -> laravel::Result<Page> {
    product.load((Product::category, Product::supplier)).await?;

    let levels = product
        .stock_levels()
        .with(StockLevel::location)
        .order_by(StockLevel::id)
        .get()
        .await?;

    let on_hand: i64 = levels.iter().map(|level| level.quantity).sum();
    let stock_value = (&product.cost_price * &Decimal::from(on_hand)).round(2);

    let movements = StockMovement::query()
        .filter(StockMovement::product_id.eq(product.id))
        .with((StockMovement::location, StockMovement::user))
        .order_by(StockMovement::created_at.desc())
        .order_by(StockMovement::id.desc())
        .paginate(20)
        .await?;

    let locations = Location::query().order_by(Location::name).get().await?;

    Ok(inertia::render(
        "Products/Show",
        props! { product, levels, on_hand, stock_value, movements, locations },
    ))
}

pub async fn edit(Authenticated(user): Authenticated<User>, product: Product) -> laravel::Result<Page> {
    user.authorize(InventoryPolicy::manage_catalog, ()).await?;

    let FormOptions { categories, suppliers } = form_options().await?;

    Ok(inertia::render(
        "Products/Edit",
        props! { product, categories, suppliers },
    ))
}

pub async fn update(mut product: Product, Valid(input): Valid<EditProduct>) -> laravel::Result<Redirect> {
    update!(product { ..input }).await?;

    inertia::flash("toast", format!("Product {} updated.", product.name))?;

    Ok(redirect!(show, &product))
}

#[derive(Serialize)]
pub struct ProductRow {
    #[serde(flatten)]
    pub product: Product,
    pub on_hand: i64,
}

#[derive(Serialize)]
pub struct FormOptions {
    pub categories: Vec<Category>,
    pub suppliers: Vec<Supplier>,
}

async fn form_options() -> laravel::Result<FormOptions> {
    Ok(FormOptions {
        categories: Category::query().order_by(Category::name).get().await?,
        suppliers: Supplier::query().order_by(Supplier::name).get().await?,
    })
}

async fn on_hand(product_ids: Vec<i64>) -> laravel::Result<HashMap<i64, i64>> {
    let levels = StockLevel::query()
        .filter(StockLevel::product_id.is_in(product_ids))
        .get()
        .await?;

    let mut totals = HashMap::new();

    for level in levels {
        *totals.entry(level.product_id).or_insert(0) += level.quantity;
    }

    Ok(totals)
}
