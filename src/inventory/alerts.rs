use laravel::notification;

use crate::inventory::reports;
use crate::models::{Role, User};
use crate::notifications::LowStockAlert;

/// Emails active managers and admins when any product is low on stock. Sends nothing otherwise.
pub async fn send_low_stock_alert() -> laravel::Result<()> {
    let products = reports::low_stock().await?;

    if products.is_empty() {
        return Ok(());
    }

    let recipients = User::query()
        .filter(User::active())
        .filter(User::role.is_in([Role::Admin, Role::Manager]))
        .get()
        .await?;

    if recipients.is_empty() {
        return Ok(());
    }

    notification::to(&recipients).send(LowStockAlert { products }).await?;

    Ok(())
}
