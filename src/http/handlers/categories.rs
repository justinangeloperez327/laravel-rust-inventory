use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Category, InventoryPolicy, User};

#[laravel::query]
#[derive(Serialize)]
pub struct CategoryFilters {
    #[default]
    #[validate(max_length(100))]
    pub search: String,
}

#[laravel::input(fills = Category)]
#[validate(authorize(InventoryPolicy::manage_catalog))]
pub struct NewCategory {
    #[validate(required, max_length(255), unique(Category::name))]
    pub name: String,
    #[validate(max_length(2000))]
    pub description: Option<String>,
}

#[laravel::input(fills = Category)]
#[validate(authorize(InventoryPolicy::manage_catalog))]
pub struct EditCategory {
    #[validate(required, max_length(255), unique(Category::name, ignore = route("category")))]
    pub name: String,
    #[validate(max_length(2000))]
    pub description: Option<String>,
}

pub async fn index(Query(filters): Query<CategoryFilters>) -> laravel::Result<Page> {
    let mut query = Category::query().with_count(Category::products);

    if !filters.search.is_empty() {
        query = query.filter(Category::name.contains(&filters.search));
    }

    let categories = query
        .order_by(Category::name)
        .order_by(Category::id)
        .paginate(25)
        .await?
        .appends(&filters)
        .map(|category| {
            let products_count = category.products.count();

            CategoryRow {
                category,
                products_count,
            }
        });

    Ok(inertia::render("Categories/Index", props! { categories, filters }))
}

pub async fn create(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(InventoryPolicy::manage_catalog, ()).await?;

    Ok(inertia::render("Categories/Create", ()))
}

pub async fn store(Valid(input): Valid<NewCategory>) -> laravel::Result<Redirect> {
    let category = create!(Category { ..input }).await?;

    inertia::flash("toast", format!("Category {} created.", category.name))?;

    Ok(redirect!(index))
}

pub async fn edit(Authenticated(user): Authenticated<User>, category: Category) -> laravel::Result<Page> {
    user.authorize(InventoryPolicy::manage_catalog, ()).await?;

    Ok(inertia::render("Categories/Edit", props! { category }))
}

pub async fn update(mut category: Category, Valid(input): Valid<EditCategory>) -> laravel::Result<Redirect> {
    update!(category { ..input }).await?;

    inertia::flash("toast", format!("Category {} updated.", category.name))?;

    Ok(redirect!(index))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, category: Category) -> laravel::Result<Redirect> {
    user.authorize(InventoryPolicy::manage_catalog, ()).await?;

    let name = category.name.clone();
    category.delete().await?;

    inertia::flash("toast", format!("Category {name} deleted."))?;

    Ok(redirect!(index))
}

#[derive(Serialize)]
pub struct CategoryRow {
    #[serde(flatten)]
    pub category: Category,
    pub products_count: u64,
}
