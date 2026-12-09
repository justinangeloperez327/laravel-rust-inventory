use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::http::handlers::{StockFormDefaults, products, stock_form_options};
use crate::inventory::ledger::{self, Change};
use crate::models::{InventoryPolicy, Location, MovementType, Product, User};

#[laravel::input]
#[validate(authorize(InventoryPolicy::adjust_stock))]
pub struct NewAdjustment {
    #[validate(required, exists(Product::id))]
    pub product_id: i64,
    #[validate(required, exists(Location::id))]
    pub location_id: i64,
    #[validate(required, min_value(-1000000000), max_value(1000000000))]
    pub quantity: i64,
    #[validate(required, max_length(2000), label = "reason")]
    pub note: String,
}

pub async fn create(
    Authenticated(user): Authenticated<User>,
    Query(defaults): Query<StockFormDefaults>,
) -> laravel::Result<Page> {
    user.authorize(InventoryPolicy::adjust_stock, ()).await?;

    let (products, locations) = stock_form_options().await?;

    Ok(inertia::render(
        "StockAdjustments/Create",
        props! { products, locations, defaults },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewAdjustment>,
) -> laravel::Result<Redirect> {
    if input.quantity == 0 {
        invalid!(quantity => "Enter how many units to add or remove.");
    }

    let product = Product::find_or_fail(input.product_id).await?;

    ledger::record(
        vec![Change {
            product_id: product.id,
            location_id: input.location_id,
            kind: MovementType::Adjustment,
            quantity: input.quantity,
            unit_cost: product.cost_price.clone(),
            reference: None,
            note: Some(input.note),
            user_id: Some(user.id),
            purchase_order_id: None,
        }],
        "quantity",
    )
    .await?;

    inertia::flash("toast", format!("Adjusted {} by {:+}.", product.name, input.quantity))?;

    Ok(redirect!(products::show, &product))
}
