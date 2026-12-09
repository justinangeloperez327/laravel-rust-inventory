use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;
use laravel::prelude::*;

use crate::http::handlers::{StockFormDefaults, products, stock_form_options};
use crate::inventory::ledger::{self, Change};
use crate::models::{Location, MovementType, Product, User};

#[laravel::input]
#[validate(authenticated)]
pub struct NewReceipt {
    #[validate(required, exists(Product::id, filter = Product::archived_at.is_null()))]
    pub product_id: i64,
    #[validate(required, exists(Location::id))]
    pub location_id: i64,
    #[validate(required, min_value(1), max_value(1000000000))]
    pub quantity: i64,
    #[validate(decimal(0, 2), min_value(0), max_value(9999999999))]
    pub unit_cost: Option<Decimal>,
    #[validate(max_length(255))]
    pub reference: Option<String>,
    #[validate(max_length(2000))]
    pub note: Option<String>,
}

pub async fn create(Query(defaults): Query<StockFormDefaults>) -> laravel::Result<Page> {
    let (products, locations) = stock_form_options().await?;

    Ok(inertia::render(
        "StockReceipts/Create",
        props! { products, locations, defaults },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewReceipt>,
) -> laravel::Result<Redirect> {
    let product = Product::find_or_fail(input.product_id).await?;

    ledger::record(
        vec![Change {
            product_id: product.id,
            location_id: input.location_id,
            kind: MovementType::Receipt,
            quantity: input.quantity,
            unit_cost: input.unit_cost.unwrap_or_else(|| product.cost_price.clone()),
            reference: input.reference,
            note: input.note,
            user_id: Some(user.id),
            purchase_order_id: None,
        }],
        "quantity",
    )
    .await?;

    inertia::flash(
        "toast",
        format!("Received {} {} of {}.", input.quantity, product.unit, product.name),
    )?;

    Ok(redirect!(products::show, &product))
}
