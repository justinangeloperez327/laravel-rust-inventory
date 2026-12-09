use std::collections::{BTreeSet, HashMap};

use laravel::db::{self, values};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::validation::InvalidInput;

use crate::models::{MovementType, Product, StockLevel, StockMovement};

/// One change to the stock of a product at a location. Quantities are signed: negative takes stock out.
#[derive(Clone, Debug)]
pub struct Change {
    pub product_id: i64,
    pub location_id: i64,
    pub kind: MovementType,
    pub quantity: i64,
    pub unit_cost: Decimal,
    pub reference: Option<String>,
    pub note: Option<String>,
    pub user_id: Option<i64>,
    pub purchase_order_id: Option<i64>,
}

/// Applies the changes in one transaction and writes a movement for each, or applies none of them.
///
/// Receipts revalue the product at its weighted average cost. Any change that would take a level
/// below zero fails as a validation error on `error_field`.
pub async fn record(changes: Vec<Change>, error_field: &str) -> laravel::Result<Vec<StockMovement>> {
    db::transaction(async |_| {
        revalue_receipts(&changes).await?;

        let mut levels = lock_levels(&changes).await?;
        let mut movements = Vec::with_capacity(changes.len());

        for change in &changes {
            let level = levels
                .get_mut(&(change.product_id, change.location_id))
                .expect("every change has a locked stock level");

            let balance = level.quantity + change.quantity;

            if balance < 0 {
                let mut errors = InvalidInput::new();
                errors.add(
                    error_field,
                    format!(
                        "Only {} available at this location. Lower the quantity, or transfer stock here first.",
                        level.quantity
                    ),
                );
                return Err(errors.into());
            }

            update!(level { quantity: balance }).await?;

            let movement = create!(StockMovement {
                product_id: change.product_id,
                location_id: change.location_id,
                user_id: change.user_id,
                purchase_order_id: change.purchase_order_id,
                kind: change.kind,
                quantity: change.quantity,
                balance_after: balance,
                unit_cost: &change.unit_cost,
                reference: change.reference.clone(),
                note: change.note.clone(),
            })
            .await?;

            movements.push(movement);
        }

        Ok(movements)
    })
    .await
}

/// Rebuilds every stock level from the movement history and returns the ones that had drifted.
pub async fn reconcile() -> laravel::Result<Vec<Drift>> {
    db::transaction(async |_| {
        let drifted = db::query!(
            "SELECT sl.product_id, sl.location_id, sl.quantity AS recorded,
                    CAST(COALESCE(SUM(sm.quantity), 0) AS BIGINT) AS expected
             FROM stock_levels sl
             LEFT JOIN stock_movements sm
                ON sm.product_id = sl.product_id AND sm.location_id = sl.location_id
             GROUP BY sl.id, sl.product_id, sl.location_id, sl.quantity
             HAVING sl.quantity <> COALESCE(SUM(sm.quantity), 0)
             ORDER BY sl.product_id, sl.location_id"
        )
        .select_as::<Drift>()
        .await?;

        for drift in &drifted {
            let (product_id, location_id, expected) = (drift.product_id, drift.location_id, drift.expected);

            db::query!(
                "UPDATE stock_levels SET quantity = {expected}
                 WHERE product_id = {product_id} AND location_id = {location_id}"
            )
            .update()
            .await?;
        }

        Ok(drifted)
    })
    .await
}

#[derive(Clone, Debug, db::FromRow, serde::Serialize)]
pub struct Drift {
    pub product_id: i64,
    pub location_id: i64,
    pub recorded: i64,
    pub expected: i64,
}

async fn lock_levels(changes: &[Change]) -> laravel::Result<HashMap<(i64, i64), StockLevel>> {
    let pairs: BTreeSet<(i64, i64)> = changes
        .iter()
        .map(|change| (change.product_id, change.location_id))
        .collect();

    let now = laravel::now();
    let rows: Vec<_> = pairs
        .iter()
        .map(|&(product_id, location_id)| {
            values! {
                product_id: product_id,
                location_id: location_id,
                quantity: 0_i64,
                created_at: now.clone(),
                updated_at: now.clone(),
            }
        })
        .collect();

    db::table("stock_levels").insert_or_ignore(rows).await?;

    let product_ids: BTreeSet<i64> = pairs.iter().map(|pair| pair.0).collect();
    let location_ids: BTreeSet<i64> = pairs.iter().map(|pair| pair.1).collect();

    // Locking every row in one ordered query keeps concurrent transfers from deadlocking...
    let levels = StockLevel::query()
        .filter(StockLevel::product_id.is_in(product_ids) & StockLevel::location_id.is_in(location_ids))
        .order_by(StockLevel::id)
        .lock_for_update()
        .get()
        .await?;

    Ok(levels
        .into_iter()
        .filter(|level| pairs.contains(&(level.product_id, level.location_id)))
        .map(|level| ((level.product_id, level.location_id), level))
        .collect())
}

async fn revalue_receipts(changes: &[Change]) -> laravel::Result<()> {
    let receipts: Vec<&Change> = changes
        .iter()
        .filter(|change| {
            matches!(change.kind, MovementType::Receipt | MovementType::PurchaseReceipt) && change.quantity > 0
        })
        .collect();

    if receipts.is_empty() {
        return Ok(());
    }

    let product_ids: BTreeSet<i64> = receipts.iter().map(|change| change.product_id).collect();

    let products = Product::query()
        .filter(Product::id.is_in(product_ids))
        .order_by(Product::id)
        .lock_for_update()
        .get()
        .await?;

    for mut product in products {
        let product_id = product.id;
        let mut on_hand: i64 = db::query!(
            "SELECT CAST(COALESCE(SUM(quantity), 0) AS BIGINT) FROM stock_levels WHERE product_id = {product_id}"
        )
        .scalar::<i64>()
        .await?
        .unwrap_or(0);

        let mut cost = product.cost_price.clone();

        for receipt in receipts.iter().filter(|change| change.product_id == product_id) {
            cost = average_cost(on_hand, &cost, receipt.quantity, &receipt.unit_cost);
            on_hand += receipt.quantity;
        }

        update!(product { cost_price: cost }).await?;
    }

    Ok(())
}

/// The weighted average cost after receiving `quantity` units at `unit_cost` on top of `on_hand` units.
pub fn average_cost(on_hand: i64, cost: &Decimal, quantity: i64, unit_cost: &Decimal) -> Decimal {
    if on_hand <= 0 {
        return unit_cost.round(2);
    }

    let total = Decimal::from(on_hand + quantity);
    let value = cost * &Decimal::from(on_hand) + unit_cost * &Decimal::from(quantity);

    (value / total).round(2)
}
