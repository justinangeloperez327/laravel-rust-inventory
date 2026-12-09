use laravel::http::Download;

use crate::inventory::reports;
use crate::support::csv;

/// Stock on hand per product and location, valued at cost.
pub async fn show() -> laravel::Result<Download> {
    let rows = reports::stock_on_hand().await?;

    let mut file = csv::row([
        "SKU",
        "Product",
        "Category",
        "Location code",
        "Location",
        "Unit",
        "Quantity",
        "Unit cost",
        "Value",
    ]);

    for row in rows {
        file.push_str(&csv::row([
            row.sku,
            row.name,
            row.category.unwrap_or_default(),
            row.location_code,
            row.location_name,
            row.unit,
            row.quantity.to_string(),
            row.cost_price.to_string(),
            row.value.round(2).to_string(),
        ]));
    }

    let filename = format!("stock-on-hand-{}.csv", laravel::now().date());

    Ok(Download::new(filename, file))
}
