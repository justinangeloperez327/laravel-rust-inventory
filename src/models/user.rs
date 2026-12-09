use laravel::auth::{Authenticatable, RememberToken, policy};
use laravel::db::Condition;
use laravel::hash::PasswordHash;
use laravel::mail::Address;
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::notification::ReceivesMail;
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum Role {
    Admin,
    Manager,
    #[default]
    Staff,
}

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: i64,
    pub name: String,
    pub email: String,
    pub email_verified_at: Option<Timestamp>,
    #[serde(skip)]
    pub password: PasswordHash,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    #[default]
    pub role: Role,
    pub deactivated_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl User {
    pub fn is_admin(&self) -> bool {
        self.role == Role::Admin
    }

    pub fn is_manager(&self) -> bool {
        matches!(self.role, Role::Admin | Role::Manager)
    }

    pub fn is_active(&self) -> bool {
        self.deactivated_at.is_none()
    }

    pub fn active() -> Condition {
        User::deactivated_at.is_null()
    }
}

impl ReceivesMail for User {
    fn mail_address(&self) -> Option<Address> {
        Some(Address::new(&self.email).with_name(&self.name))
    }
}

/// What each role may do: admins run everything, managers run the inventory, staff move stock.
pub struct InventoryPolicy;

#[policy]
impl InventoryPolicy {
    fn before(user: &User) -> Option<bool> {
        (!user.is_active()).then_some(false)
    }

    pub fn manage_users(user: &User) -> bool {
        user.is_admin()
    }

    pub fn manage_catalog(user: &User) -> bool {
        user.is_manager()
    }

    pub fn adjust_stock(user: &User) -> bool {
        user.is_manager()
    }

    pub fn manage_purchasing(user: &User) -> bool {
        user.is_manager()
    }
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            name: fake.name(),
            email: fake.unique().email(),
            email_verified_at: laravel::now(),
            password: "password",
        })
    }

    pub fn unverified(self) -> Self {
        self.state(|user, _| user.email_verified_at(None::<Timestamp>))
    }

    pub fn admin(self) -> Self {
        self.state(|user, _| user.role(Role::Admin))
    }

    pub fn manager(self) -> Self {
        self.state(|user, _| user.role(Role::Manager))
    }

    pub fn deactivated(self) -> Self {
        self.state(|user, _| user.deactivated_at(laravel::now()))
    }
}
