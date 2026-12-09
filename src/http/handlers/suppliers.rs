use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{InventoryPolicy, Product, PurchaseOrder, Supplier, User};

#[laravel::query]
#[derive(Serialize)]
pub struct SupplierFilters {
    #[default]
    #[validate(max_length(100))]
    pub search: String,
}

#[laravel::input(fills = Supplier)]
#[validate(authorize(InventoryPolicy::manage_catalog))]
pub struct SupplierForm {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(max_length(255))]
    pub contact_name: Option<String>,
    #[transform(lowercase)]
    #[validate(email, max_length(255))]
    pub email: Option<String>,
    #[validate(max_length(50))]
    pub phone: Option<String>,
    #[validate(max_length(2000))]
    pub address: Option<String>,
    #[validate(max_length(5000))]
    pub notes: Option<String>,
}

pub async fn index(Query(filters): Query<SupplierFilters>) -> laravel::Result<Page> {
    let mut query = Supplier::query().with_count((Supplier::products, Supplier::purchase_orders));

    if !filters.search.is_empty() {
        query = query.filter(
            Supplier::name.contains(&filters.search)
                | Supplier::contact_name.contains(&filters.search)
                | Supplier::email.contains(&filters.search),
        );
    }

    let suppliers = query
        .order_by(Supplier::name)
        .order_by(Supplier::id)
        .paginate(25)
        .await?
        .appends(&filters)
        .map(|supplier| SupplierRow {
            products_count: supplier.products.count(),
            purchase_orders_count: supplier.purchase_orders.count(),
            supplier,
        });

    Ok(inertia::render("Suppliers/Index", props! { suppliers, filters }))
}

pub async fn create(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(InventoryPolicy::manage_catalog, ()).await?;

    Ok(inertia::render("Suppliers/Create", ()))
}

pub async fn store(Valid(input): Valid<SupplierForm>) -> laravel::Result<Redirect> {
    let supplier = create!(Supplier { ..input }).await?;

    inertia::flash("toast", format!("Supplier {} created.", supplier.name))?;

    Ok(redirect!(show, &supplier))
}

pub async fn show(supplier: Supplier) -> laravel::Result<Page> {
    let products = supplier
        .products()
        .order_by(Product::name)
        .order_by(Product::id)
        .get()
        .await?;

    let purchase_orders = supplier
        .purchase_orders()
        .with(PurchaseOrder::location)
        .order_by(PurchaseOrder::created_at.desc())
        .order_by(PurchaseOrder::id.desc())
        .limit(20)
        .get()
        .await?;

    Ok(inertia::render(
        "Suppliers/Show",
        props! { supplier, products, purchase_orders },
    ))
}

pub async fn edit(Authenticated(user): Authenticated<User>, supplier: Supplier) -> laravel::Result<Page> {
    user.authorize(InventoryPolicy::manage_catalog, ()).await?;

    Ok(inertia::render("Suppliers/Edit", props! { supplier }))
}

pub async fn update(mut supplier: Supplier, Valid(input): Valid<SupplierForm>) -> laravel::Result<Redirect> {
    update!(supplier { ..input }).await?;

    inertia::flash("toast", format!("Supplier {} updated.", supplier.name))?;

    Ok(redirect!(show, &supplier))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, supplier: Supplier) -> laravel::Result<Redirect> {
    user.authorize(InventoryPolicy::manage_catalog, ()).await?;

    if supplier.purchase_orders().exists().await? {
        inertia::flash(
            "error",
            "This supplier has purchase orders, which must be kept. Edit its details instead if they have changed.",
        )?;

        return Ok(redirect!(show, &supplier));
    }

    let name = supplier.name.clone();
    supplier.delete().await?;

    inertia::flash("toast", format!("Supplier {name} deleted."))?;

    Ok(redirect!(index))
}

#[derive(Serialize)]
pub struct SupplierRow {
    #[serde(flatten)]
    pub supplier: Supplier,
    pub products_count: u64,
    pub purchase_orders_count: u64,
}
