use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::http::handlers::{StockFormDefaults, products, stock_form_options};
use crate::inventory::ledger::{self, Change};
use crate::models::{Location, MovementType, Product, User};

#[laravel::input]
#[validate(authenticated)]
pub struct NewTransfer {
    #[validate(required, exists(Product::id))]
    pub product_id: i64,
    #[validate(required, exists(Location::id), label = "from location")]
    pub from_location_id: i64,
    #[validate(required, exists(Location::id), different(from_location_id), label = "to location")]
    pub to_location_id: i64,
    #[validate(required, min_value(1), max_value(1000000000))]
    pub quantity: i64,
    #[validate(max_length(255))]
    pub reference: Option<String>,
    #[validate(max_length(2000))]
    pub note: Option<String>,
}

pub async fn create(Query(defaults): Query<StockFormDefaults>) -> laravel::Result<Page> {
    let (products, locations) = stock_form_options().await?;

    Ok(inertia::render(
        "StockTransfers/Create",
        props! { products, locations, defaults },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewTransfer>,
) -> laravel::Result<Redirect> {
    let product = Product::find_or_fail(input.product_id).await?;
    let from = Location::find_or_fail(input.from_location_id).await?;
    let to = Location::find_or_fail(input.to_location_id).await?;

    let reference = input
        .reference
        .clone()
        .or_else(|| Some(format!("Transfer {} → {}", from.code, to.code)));

    let change = |location_id, kind, quantity| Change {
        product_id: product.id,
        location_id,
        kind,
        quantity,
        unit_cost: product.cost_price.clone(),
        reference: reference.clone(),
        note: input.note.clone(),
        user_id: Some(user.id),
        purchase_order_id: None,
    };

    ledger::record(
        vec![
            change(from.id, MovementType::TransferOut, -input.quantity),
            change(to.id, MovementType::TransferIn, input.quantity),
        ],
        "quantity",
    )
    .await?;

    inertia::flash(
        "toast",
        format!(
            "Moved {} {} of {} from {} to {}.",
            input.quantity, product.unit, product.name, from.code, to.code
        ),
    )?;

    Ok(redirect!(products::show, &product))
}
