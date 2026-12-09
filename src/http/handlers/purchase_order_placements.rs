use laravel::inertia;
use laravel::model::update;
use laravel::prelude::*;

use crate::http::handlers::purchase_orders;
use crate::models::{InventoryPolicy, PurchaseOrder, PurchaseOrderStatus, User};

/// Sends a draft to the supplier: the order is locked for editing and can now be received.
pub async fn store(Authenticated(user): Authenticated<User>, mut order: PurchaseOrder) -> laravel::Result<Redirect> {
    user.authorize(InventoryPolicy::manage_purchasing, ()).await?;

    if !order.is_draft() {
        inertia::flash("error", "This order was already placed. Nothing was changed.")?;

        return Ok(redirect!(purchase_orders::show, &order));
    }

    if !order.items().exists().await? {
        inertia::flash("error", "Add at least one item before placing the order.")?;

        return Ok(redirect!(purchase_orders::show, &order));
    }

    update!(order {
        status: PurchaseOrderStatus::Ordered,
        ordered_at: laravel::now(),
    })
    .await?;

    inertia::flash("toast", format!("{} placed with the supplier.", order.number()))?;

    Ok(redirect!(purchase_orders::show, &order))
}
