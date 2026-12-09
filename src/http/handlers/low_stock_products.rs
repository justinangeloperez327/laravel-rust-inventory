use laravel::inertia::{self, Page, props};
use serde::Serialize;

use crate::inventory::reports::{self, LowStockProduct};

pub async fn index() -> laravel::Result<Page> {
    let products: Vec<LowStockRow> = reports::low_stock()
        .await?
        .into_iter()
        .map(|product| LowStockRow {
            suggested_order: product.suggested_order(),
            product,
        })
        .collect();

    Ok(inertia::render("LowStock/Index", props! { products }))
}

#[derive(Serialize)]
pub struct LowStockRow {
    #[serde(flatten)]
    pub product: LowStockProduct,
    pub suggested_order: i64,
}
