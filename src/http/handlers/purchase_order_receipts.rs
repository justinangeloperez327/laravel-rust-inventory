use std::collections::HashMap;

use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use laravel::validation::{InvalidInput, invalid};

use crate::http::handlers::purchase_orders;
use crate::inventory::ledger::{self, Change};
use crate::models::{MovementType, PurchaseOrder, PurchaseOrderItem, PurchaseOrderStatus, User};

#[laravel::input]
#[validate(authenticated)]
pub struct NewPurchaseReceipt {
    #[validate(required, min_items(1), max_items(200))]
    pub lines: Vec<ReceiptLine>,
    #[validate(max_length(2000))]
    pub note: Option<String>,
}

#[laravel::input]
pub struct ReceiptLine {
    #[validate(required)]
    pub item_id: i64,
    #[validate(required, min_value(0), max_value(1000000000))]
    pub quantity: i64,
}

pub async fn create(mut order: PurchaseOrder) -> laravel::Result<Page> {
    if !order.is_receivable() {
        laravel::abort!(
            403,
            "Only placed orders can be received. Place the order first, then receive the delivery."
        );
    }

    order
        .load((
            PurchaseOrder::supplier,
            PurchaseOrder::location,
            PurchaseOrder::items.with(PurchaseOrderItem::product),
        ))
        .await?;

    let number = order.number();

    Ok(inertia::render("PurchaseOrders/Receive", props! { order, number }))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    order: PurchaseOrder,
    Valid(input): Valid<NewPurchaseReceipt>,
) -> laravel::Result<Redirect> {
    let order_id = order.id;

    let order = db::transaction(async |_| {
        let mut order = PurchaseOrder::query()
            .filter(PurchaseOrder::id.eq(order_id))
            .lock_for_update()
            .first_or_fail()
            .await?;

        if !order.is_receivable() {
            invalid!(lines => "Only placed orders can be received. Place the order first, then receive the delivery.");
        }

        let mut items: HashMap<i64, PurchaseOrderItem> = order
            .items()
            .get()
            .await?
            .into_iter()
            .map(|item| (item.id, item))
            .collect();

        let mut errors = InvalidInput::new();
        let mut changes = Vec::new();

        for (index, line) in input.lines.iter().enumerate() {
            if line.quantity == 0 {
                continue;
            }

            let Some(item) = items.get(&line.item_id) else {
                errors.add(
                    format!("lines.{index}.item_id"),
                    "This item is no longer on the order. Reload the page and try again.",
                );
                continue;
            };

            if line.quantity > item.quantity_outstanding() {
                errors.add(
                    format!("lines.{index}.quantity"),
                    format!(
                        "Only {} still to receive. Enter that or less.",
                        item.quantity_outstanding()
                    ),
                );
                continue;
            }

            changes.push(Change {
                product_id: item.product_id,
                location_id: order.location_id,
                kind: MovementType::PurchaseReceipt,
                quantity: line.quantity,
                unit_cost: item.unit_cost.clone(),
                reference: Some(order.number()),
                note: input.note.clone(),
                user_id: Some(user.id),
                purchase_order_id: Some(order.id),
            });
        }

        if !errors.is_empty() {
            return Err(errors.into());
        }

        if changes.is_empty() {
            invalid!(lines => "Enter the quantity received for at least one item.");
        }

        ledger::record(changes, "lines").await?;

        for line in &input.lines {
            if line.quantity > 0
                && let Some(item) = items.get_mut(&line.item_id)
            {
                update!(item { quantity_received += line.quantity }).await?;
            }
        }

        let complete = items.values().all(|item| item.quantity_outstanding() == 0);

        if complete {
            update!(order {
                status: PurchaseOrderStatus::Received,
                received_at: laravel::now(),
            })
            .await?;
        } else {
            update!(order {
                status: PurchaseOrderStatus::PartiallyReceived
            })
            .await?;
        }

        Ok(order)
    })
    .await?;

    let message = match order.status {
        PurchaseOrderStatus::Received => format!("{} fully received.", order.number()),
        _ => format!("Receipt recorded against {}.", order.number()),
    };

    inertia::flash("toast", message)?;

    Ok(redirect!(purchase_orders::show, &order))
}
