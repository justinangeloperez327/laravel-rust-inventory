use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Product, PurchaseOrder};

#[model]
pub struct Supplier {
    pub id: i64,
    pub name: String,
    pub contact_name: Option<String>,
    pub email: Option<String>,
    pub phone: Option<String>,
    pub address: Option<String>,
    pub notes: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub products: HasMany<Product>,
    #[has_many]
    pub purchase_orders: HasMany<PurchaseOrder>,
}

#[factory(Supplier)]
pub struct SupplierFactory;

impl SupplierFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Supplier> {
        create!(Supplier {
            name: fake.company(),
            contact_name: fake.name(),
            email: fake.unique().email(),
            phone: fake.phone_number(),
        })
    }
}
