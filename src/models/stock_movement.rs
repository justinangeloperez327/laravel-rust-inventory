use laravel::model::{BelongsTo, model};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{Location, Product, PurchaseOrder, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum MovementType {
    Receipt,
    Issue,
    Adjustment,
    TransferIn,
    TransferOut,
    PurchaseReceipt,
}

#[model]
pub struct StockMovement {
    pub id: i64,
    pub product_id: i64,
    pub location_id: i64,
    pub user_id: Option<i64>,
    pub purchase_order_id: Option<i64>,
    #[serde(rename = "type")]
    #[column("type")]
    pub kind: MovementType,
    pub quantity: i64,
    pub balance_after: i64,
    pub unit_cost: Decimal,
    pub reference: Option<String>,
    pub note: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub product: BelongsTo<Product>,
    #[belongs_to]
    pub location: BelongsTo<Location>,
    #[belongs_to]
    pub user: BelongsTo<Option<User>>,
    #[belongs_to]
    pub purchase_order: BelongsTo<Option<PurchaseOrder>>,
}
