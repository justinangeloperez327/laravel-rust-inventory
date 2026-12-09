use laravel::console::{Console, command};

use crate::inventory::{alerts, ledger};

/// Rebuild any stock level that has drifted from the movement ledger.
#[command("stock:reconcile")]
pub async fn reconcile(console: &mut Console) -> laravel::Result<()> {
    let drift = ledger::reconcile().await?;

    if drift.is_empty() {
        console.success("Stock levels match the movement ledger.");
        return Ok(());
    }

    for row in &drift {
        console.warn(format!(
            "Product {} at location {}: level was {}, ledger says {}. Repaired.",
            row.product_id, row.location_id, row.recorded, row.expected
        ));
    }

    Ok(())
}

/// Email managers the list of products at or below their reorder point.
#[command("stock:alert")]
pub async fn alert(console: &mut Console) -> laravel::Result<()> {
    alerts::send_low_stock_alert().await?;
    console.success("Low stock alert checked.");

    Ok(())
}
