use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::{Location, Product};

#[model]
pub struct StockLevel {
    pub id: i64,
    pub product_id: i64,
    pub location_id: i64,
    #[default]
    pub quantity: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub product: BelongsTo<Product>,
    #[belongs_to]
    pub location: BelongsTo<Location>,
}
