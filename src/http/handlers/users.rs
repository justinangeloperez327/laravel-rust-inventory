use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::invalid;
use serde::Serialize;

use crate::models::{InventoryPolicy, Role, User};

#[laravel::query]
#[derive(Serialize)]
pub struct UserFilters {
    #[default]
    #[validate(max_length(100))]
    pub search: String,
}

#[laravel::input(fills = User)]
#[validate(authorize(InventoryPolicy::manage_users))]
pub struct NewUser {
    #[validate(required, max_length(255))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(255), unique(User::email))]
    pub email: String,
    pub role: Role,
    #[validate(required, password, confirmed)]
    pub password: Password,
}

#[laravel::input(fills = User)]
#[validate(authorize(InventoryPolicy::manage_users))]
pub struct EditUser {
    #[validate(required, max_length(255))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(255), unique(User::email, ignore = route("user")))]
    pub email: String,
    pub role: Role,
    #[fill(skip)]
    #[serde(default)]
    pub active: bool,
    #[fill(skip)]
    #[validate(password, confirmed)]
    pub password: Option<Password>,
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<UserFilters>,
) -> laravel::Result<Page> {
    user.authorize(InventoryPolicy::manage_users, ()).await?;

    let mut query = User::query();

    if !filters.search.is_empty() {
        query = query.filter(User::name.contains(&filters.search) | User::email.contains(&filters.search));
    }

    let users = query
        .order_by(User::name)
        .order_by(User::id)
        .paginate(20)
        .await?
        .appends(&filters);

    Ok(inertia::render("Users/Index", props! { users, filters }))
}

pub async fn create(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(InventoryPolicy::manage_users, ()).await?;

    Ok(inertia::render("Users/Create", ()))
}

pub async fn store(Valid(input): Valid<NewUser>) -> laravel::Result<Redirect> {
    let user = create!(User {
        email_verified_at: laravel::now(),
        ..input
    })
    .await?;

    inertia::flash("toast", format!("{} can now sign in.", user.name))?;

    Ok(redirect!(index))
}

pub async fn edit(Authenticated(admin): Authenticated<User>, user: User) -> laravel::Result<Page> {
    admin.authorize(InventoryPolicy::manage_users, ()).await?;

    Ok(inertia::render("Users/Edit", props! { user }))
}

pub async fn update(
    Authenticated(admin): Authenticated<User>,
    mut user: User,
    Valid(input): Valid<EditUser>,
) -> laravel::Result<Redirect> {
    if admin.id == user.id && input.role != Role::Admin {
        invalid!(role => "Admins can't remove their own admin access. Ask another admin to change this role.");
    }

    if admin.id == user.id && !input.active {
        invalid!(active => "Admins can't deactivate their own account. Ask another admin to do it.");
    }

    let deactivated_at: Option<Timestamp> = match input.active {
        true => None,
        false => user.deactivated_at.or_else(|| Some(laravel::now().timestamp())),
    };

    let mut update = user.update().fill(&input).deactivated_at(deactivated_at);

    if let Some(password) = &input.password {
        update = update.password(password);
    }

    update.await?;

    inertia::flash("toast", format!("{} updated.", user.name))?;

    Ok(redirect!(index))
}
