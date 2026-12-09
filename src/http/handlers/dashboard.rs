use laravel::inertia::{self, Page, props};

use crate::inventory::reports;
use crate::models::StockMovement;

#[laravel::auth::page(home)]
pub async fn show() -> laravel::Result<Page> {
    let summary = reports::summary().await?;
    let low_stock: Vec<_> = reports::low_stock().await?.into_iter().take(8).collect();

    let recent_movements = StockMovement::query()
        .with((StockMovement::product, StockMovement::location, StockMovement::user))
        .order_by(StockMovement::created_at.desc())
        .order_by(StockMovement::id.desc())
        .limit(10)
        .get()
        .await?;

    Ok(inertia::render(
        "Dashboard",
        props! { summary, low_stock, recent_movements },
    ))
}
