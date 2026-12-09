use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::StockLevel;

#[model]
pub struct Location {
    pub id: i64,
    pub code: String,
    pub name: String,
    pub address: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub stock_levels: HasMany<StockLevel>,
}

#[factory(Location)]
pub struct LocationFactory;

impl LocationFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Location> {
        create!(Location {
            code: fake.unique().alphanumeric(8).to_uppercase(),
            name: format!("{} Warehouse", fake.city()),
        })
    }
}
