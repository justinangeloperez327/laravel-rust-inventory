use laravel::db::Condition;
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

use crate::models::{Category, StockLevel, Supplier};

#[model]
pub struct Product {
    pub id: i64,
    pub sku: String,
    pub name: String,
    pub description: Option<String>,
    pub category_id: Option<i64>,
    pub supplier_id: Option<i64>,
    #[default]
    pub unit: String,
    pub barcode: Option<String>,
    #[default]
    pub cost_price: Decimal,
    #[default]
    pub sell_price: Decimal,
    #[default]
    pub reorder_point: i64,
    #[default]
    pub reorder_quantity: i64,
    pub archived_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub category: BelongsTo<Option<Category>>,
    #[belongs_to]
    pub supplier: BelongsTo<Option<Supplier>>,
    #[has_many]
    pub stock_levels: HasMany<StockLevel>,
}

impl Product {
    pub fn is_archived(&self) -> bool {
        self.archived_at.is_some()
    }

    pub fn active() -> Condition {
        Product::archived_at.is_null()
    }
}

#[factory(Product)]
pub struct ProductFactory;

impl ProductFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Product> {
        create!(Product {
            sku: format!("SKU-{}", fake.unique().alphanumeric(8).to_uppercase()),
            name: fake.words(2),
            cost_price: fake.decimal(1..100, 2),
            sell_price: fake.decimal(100..200, 2),
        })
    }

    pub fn archived(self) -> Self {
        self.state(|product, _| product.archived_at(laravel::now()))
    }
}

/// The fields a form needs to offer a product in a picker.
#[derive(Clone, Debug, serde::Serialize)]
pub struct ProductOption {
    pub id: i64,
    pub sku: String,
    pub name: String,
    pub unit: String,
    pub cost_price: Decimal,
    pub supplier_id: Option<i64>,
}

impl Product {
    pub async fn options() -> laravel::Result<Vec<ProductOption>> {
        let products = Product::query()
            .filter(Product::active())
            .order_by(Product::name)
            .order_by(Product::id)
            .get()
            .await?;

        Ok(products
            .into_iter()
            .map(|product| ProductOption {
                id: product.id,
                sku: product.sku,
                name: product.name,
                unit: product.unit,
                cost_price: product.cost_price,
                supplier_id: product.supplier_id,
            })
            .collect())
    }
}
