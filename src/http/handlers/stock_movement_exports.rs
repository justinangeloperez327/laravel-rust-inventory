use laravel::http::Download;
use laravel::prelude::*;
use laravel::stream::TryStreamExt;

use crate::http::handlers::stock_movements::MovementFilters;
use crate::models::StockMovement;
use crate::support::csv;

/// The movement history matching the same filters as the movements page.
pub async fn show(Query(filters): Query<MovementFilters>) -> laravel::Result<Download> {
    let mut file = csv::row([
        "Date",
        "Type",
        "SKU",
        "Product",
        "Location",
        "Quantity",
        "Balance after",
        "Unit cost",
        "Reference",
        "Note",
        "User",
    ]);

    let mut pages = filters
        .apply(StockMovement::query())
        .with((StockMovement::product, StockMovement::location, StockMovement::user))
        .chunk_by_id(500);

    while let Some(movements) = pages.try_next().await? {
        for movement in movements {
            file.push_str(&csv::row([
                movement.created_at.to_string(),
                serde_json::to_value(movement.kind)?
                    .as_str()
                    .unwrap_or_default()
                    .to_string(),
                movement.product.sku.clone(),
                movement.product.name.clone(),
                movement.location.code.clone(),
                movement.quantity.to_string(),
                movement.balance_after.to_string(),
                movement.unit_cost.to_string(),
                movement.reference.clone().unwrap_or_default(),
                movement.note.clone().unwrap_or_default(),
                movement.user.as_ref().map(|user| user.name.clone()).unwrap_or_default(),
            ]));
        }
    }

    let filename = format!("stock-movements-{}.csv", laravel::now().date());

    Ok(Download::new(filename, file))
}
