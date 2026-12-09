use laravel::inertia;
use laravel::model::update;
use laravel::prelude::*;
use laravel::time::Timestamp;

use crate::http::handlers::products;
use crate::models::{InventoryPolicy, Product, User};

pub async fn store(Authenticated(user): Authenticated<User>, mut product: Product) -> laravel::Result<Redirect> {
    user.authorize(InventoryPolicy::manage_catalog, ()).await?;

    update!(product {
        archived_at: laravel::now()
    })
    .await?;

    inertia::flash(
        "toast",
        format!("{} archived. It no longer appears in stock forms.", product.name),
    )?;

    Ok(redirect!(products::show, &product))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, mut product: Product) -> laravel::Result<Redirect> {
    user.authorize(InventoryPolicy::manage_catalog, ()).await?;

    update!(product {
        archived_at: None::<Timestamp>
    })
    .await?;

    inertia::flash("toast", format!("{} restored.", product.name))?;

    Ok(redirect!(products::show, &product))
}
