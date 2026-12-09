use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{InventoryPolicy, Location, Product, StockLevel, StockMovement, User};

#[laravel::input(fills = Location)]
#[validate(authorize(InventoryPolicy::manage_catalog))]
pub struct NewLocation {
    #[transform(uppercase)]
    #[validate(required, max_length(20), alpha_dash, unique(Location::code))]
    pub code: String,
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(max_length(2000))]
    pub address: Option<String>,
}

#[laravel::input(fills = Location)]
#[validate(authorize(InventoryPolicy::manage_catalog))]
pub struct EditLocation {
    #[transform(uppercase)]
    #[validate(required, max_length(20), alpha_dash, unique(Location::code, ignore = route("location")))]
    pub code: String,
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(max_length(2000))]
    pub address: Option<String>,
}

pub async fn index() -> laravel::Result<Page> {
    let locations = Location::query()
        .with_sum(Location::stock_levels, StockLevel::quantity)
        .order_by(Location::code)
        .order_by(Location::id)
        .get()
        .await?
        .into_iter()
        .map(|location| LocationRow {
            units_on_hand: location.stock_levels.sum(StockLevel::quantity),
            location,
        })
        .collect::<Vec<_>>();

    Ok(inertia::render("Locations/Index", props! { locations }))
}

pub async fn create(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(InventoryPolicy::manage_catalog, ()).await?;

    Ok(inertia::render("Locations/Create", ()))
}

pub async fn store(Valid(input): Valid<NewLocation>) -> laravel::Result<Redirect> {
    let location = create!(Location { ..input }).await?;

    inertia::flash("toast", format!("Location {} created.", location.name))?;

    Ok(redirect!(show, &location))
}

pub async fn show(location: Location) -> laravel::Result<Page> {
    let levels = location
        .stock_levels()
        .with(StockLevel::product)
        .filter(StockLevel::quantity.ne(0))
        .order_by(StockLevel::id)
        .get()
        .await?;

    let mut stock: Vec<LocationStock> = levels
        .into_iter()
        .map(|level| {
            let value = (&level.product.cost_price * &Decimal::from(level.quantity)).round(2);

            LocationStock {
                quantity: level.quantity,
                value,
                product: (*level.product).clone(),
            }
        })
        .collect();

    stock.sort_by(|a, b| a.product.name.cmp(&b.product.name));

    let stock_value: Decimal = stock.iter().map(|row| &row.value).sum();

    let recent_movements = StockMovement::query()
        .filter(StockMovement::location_id.eq(location.id))
        .with((StockMovement::product, StockMovement::user))
        .order_by(StockMovement::created_at.desc())
        .order_by(StockMovement::id.desc())
        .limit(15)
        .get()
        .await?;

    Ok(inertia::render(
        "Locations/Show",
        props! { location, stock, stock_value, recent_movements },
    ))
}

pub async fn edit(Authenticated(user): Authenticated<User>, location: Location) -> laravel::Result<Page> {
    user.authorize(InventoryPolicy::manage_catalog, ()).await?;

    Ok(inertia::render("Locations/Edit", props! { location }))
}

pub async fn update(mut location: Location, Valid(input): Valid<EditLocation>) -> laravel::Result<Redirect> {
    update!(location { ..input }).await?;

    inertia::flash("toast", format!("Location {} updated.", location.name))?;

    Ok(redirect!(show, &location))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, location: Location) -> laravel::Result<Redirect> {
    user.authorize(InventoryPolicy::manage_catalog, ()).await?;

    let has_history = StockMovement::query()
        .filter(StockMovement::location_id.eq(location.id))
        .exists()
        .await?;

    if has_history {
        inertia::flash("error", "This location has stock history, so it can't be deleted.")?;

        return Ok(redirect!(show, &location));
    }

    let name = location.name.clone();
    location.delete().await?;

    inertia::flash("toast", format!("Location {name} deleted."))?;

    Ok(redirect!(index))
}

#[derive(Serialize)]
pub struct LocationRow {
    #[serde(flatten)]
    pub location: Location,
    pub units_on_hand: i64,
}

#[derive(Serialize)]
pub struct LocationStock {
    pub product: Product,
    pub quantity: i64,
    pub value: Decimal,
}
