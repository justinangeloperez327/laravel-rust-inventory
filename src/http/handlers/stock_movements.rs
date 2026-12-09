use laravel::db::Builder;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Location, MovementType, Product, StockMovement};

#[laravel::query]
#[derive(Clone, Serialize)]
pub struct MovementFilters {
    #[default]
    #[validate(max_length(100))]
    pub search: String,
    pub product_id: Option<i64>,
    pub location_id: Option<i64>,
    #[serde(rename = "type")]
    pub kind: Option<MovementType>,
}

impl MovementFilters {
    pub fn apply(&self, mut query: Builder<StockMovement>) -> Builder<StockMovement> {
        if !self.search.is_empty() {
            query = query
                .filter(StockMovement::reference.contains(&self.search) | StockMovement::note.contains(&self.search));
        }

        if let Some(product_id) = self.product_id {
            query = query.filter(StockMovement::product_id.eq(product_id));
        }

        if let Some(location_id) = self.location_id {
            query = query.filter(StockMovement::location_id.eq(location_id));
        }

        if let Some(kind) = self.kind {
            query = query.filter(StockMovement::kind.eq(kind));
        }

        query
    }
}

pub async fn index(Query(filters): Query<MovementFilters>) -> laravel::Result<Page> {
    let movements = filters
        .apply(StockMovement::query())
        .with((StockMovement::product, StockMovement::location, StockMovement::user))
        .order_by(StockMovement::created_at.desc())
        .order_by(StockMovement::id.desc())
        .paginate(50)
        .await?
        .appends(&filters);

    let products = Product::query().order_by(Product::name).get().await?;
    let locations = Location::query().order_by(Location::code).get().await?;

    Ok(inertia::render(
        "StockMovements/Index",
        props! { movements, filters, products, locations },
    ))
}
