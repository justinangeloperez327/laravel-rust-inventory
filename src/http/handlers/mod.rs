pub mod categories;
pub mod dashboard;
pub mod locations;
pub mod low_stock_products;
pub mod password;
pub mod product_archives;
pub mod products;
pub mod profile;
pub mod purchase_order_cancellations;
pub mod purchase_order_placements;
pub mod purchase_order_receipts;
pub mod purchase_orders;
pub mod sessions;
pub mod stock_adjustments;
pub mod stock_issues;
pub mod stock_level_exports;
pub mod stock_movement_exports;
pub mod stock_movements;
pub mod stock_receipts;
pub mod stock_transfers;
pub mod suppliers;
pub mod users;

use serde::Serialize;

use crate::models::{Location, Product, ProductOption};

/// Lets a link open a stock form with its product and location already chosen.
#[laravel::query]
#[derive(Serialize)]
pub struct StockFormDefaults {
    pub product_id: Option<i64>,
    pub location_id: Option<i64>,
}

pub(crate) async fn stock_form_options() -> laravel::Result<(Vec<ProductOption>, Vec<Location>)> {
    let products = Product::options().await?;
    let locations = Location::query().order_by(Location::code).get().await?;

    Ok((products, locations))
}
