use laravel::inertia;
use laravel::model::update;
use laravel::prelude::*;

use crate::http::handlers::purchase_orders;
use crate::models::{InventoryPolicy, PurchaseOrder, PurchaseOrderStatus, User};

/// Cancels whatever hasn't arrived yet. Stock already received stays received.
pub async fn store(Authenticated(user): Authenticated<User>, mut order: PurchaseOrder) -> laravel::Result<Redirect> {
    user.authorize(InventoryPolicy::manage_purchasing, ()).await?;

    if matches!(
        order.status,
        PurchaseOrderStatus::Received | PurchaseOrderStatus::Cancelled
    ) {
        inertia::flash("error", "This order is already closed, so there is nothing to cancel.")?;

        return Ok(redirect!(purchase_orders::show, &order));
    }

    update!(order {
        status: PurchaseOrderStatus::Cancelled,
        cancelled_at: laravel::now(),
    })
    .await?;

    inertia::flash("toast", format!("{} cancelled.", order.number()))?;

    Ok(redirect!(purchase_orders::show, &order))
}
