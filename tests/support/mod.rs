#![allow(dead_code)]

use app::inventory::ledger::{self, Change};
use app::models::{Location, MovementType, Product, StockLevel};
use laravel::numeric::Decimal;

/// Puts `quantity` of the product on the shelf at the location through the ledger, as a real receipt would.
pub async fn stock(product: &Product, location: &Location, quantity: i64) -> laravel::Result<()> {
    ledger::record(
        vec![Change {
            product_id: product.id,
            location_id: location.id,
            kind: MovementType::Receipt,
            quantity,
            unit_cost: product.cost_price.clone(),
            reference: Some("Opening balance".into()),
            note: None,
            user_id: None,
            purchase_order_id: None,
        }],
        "quantity",
    )
    .await?;

    Ok(())
}

pub async fn on_hand(product: &Product, location: &Location) -> laravel::Result<i64> {
    let level = StockLevel::query()
        .filter(StockLevel::product_id.eq(product.id) & StockLevel::location_id.eq(location.id))
        .first()
        .await?;

    Ok(level.map_or(0, |level| level.quantity))
}

pub fn money(value: &str) -> Decimal {
    value.parse().expect("a decimal literal")
}
