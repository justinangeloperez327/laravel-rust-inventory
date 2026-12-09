use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::{Timestamp, civil::Date};
use serde::{Deserialize, Serialize};

use crate::models::{Location, Product, Supplier, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum PurchaseOrderStatus {
    Draft,
    Ordered,
    PartiallyReceived,
    Received,
    Cancelled,
}

#[model]
pub struct PurchaseOrder {
    pub id: i64,
    pub supplier_id: i64,
    pub location_id: i64,
    pub user_id: Option<i64>,
    #[default]
    pub status: PurchaseOrderStatus,
    pub supplier_reference: Option<String>,
    pub expected_on: Option<Date>,
    pub notes: Option<String>,
    pub ordered_at: Option<Timestamp>,
    pub received_at: Option<Timestamp>,
    pub cancelled_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub supplier: BelongsTo<Supplier>,
    #[belongs_to]
    pub location: BelongsTo<Location>,
    #[belongs_to]
    pub user: BelongsTo<Option<User>>,
    #[has_many]
    pub items: HasMany<PurchaseOrderItem>,
}

impl PurchaseOrder {
    pub fn number(&self) -> String {
        format!("PO-{:05}", self.id)
    }

    pub fn is_draft(&self) -> bool {
        self.status == PurchaseOrderStatus::Draft
    }

    pub fn is_receivable(&self) -> bool {
        matches!(
            self.status,
            PurchaseOrderStatus::Ordered | PurchaseOrderStatus::PartiallyReceived
        )
    }
}

#[model]
pub struct PurchaseOrderItem {
    pub id: i64,
    pub purchase_order_id: i64,
    pub product_id: i64,
    pub quantity_ordered: i64,
    #[default]
    pub quantity_received: i64,
    pub unit_cost: Decimal,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub purchase_order: BelongsTo<PurchaseOrder>,
    #[belongs_to]
    pub product: BelongsTo<Product>,
}

impl PurchaseOrderItem {
    pub fn quantity_outstanding(&self) -> i64 {
        self.quantity_ordered - self.quantity_received
    }
}

#[factory(PurchaseOrder)]
pub struct PurchaseOrderFactory;

impl PurchaseOrderFactory {
    fn definition(_fake: &mut Faker) -> impl IntoCreate<PurchaseOrder> {
        create!(PurchaseOrder {
            supplier: Supplier::factory(),
            location: Location::factory(),
        })
    }

    pub fn ordered(self) -> Self {
        self.state(|order, _| order.status(PurchaseOrderStatus::Ordered).ordered_at(laravel::now()))
    }
}
