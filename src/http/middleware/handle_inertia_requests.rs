use laravel::inertia::{self, Props, props};
use laravel::prelude::*;
use serde_json::json;

use crate::models::{InventoryPolicy, User};

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<User> = request.user().await?;

        let can = match &user {
            Some(user) => json!({
                "manage_users": user.can(InventoryPolicy::manage_users, ()).await?,
                "manage_catalog": user.can(InventoryPolicy::manage_catalog, ()).await?,
                "adjust_stock": user.can(InventoryPolicy::adjust_stock, ()).await?,
                "manage_purchasing": user.can(InventoryPolicy::manage_purchasing, ()).await?,
            }),
            None => json!({}),
        };

        Ok(props! {
            name => laravel::config().app.name.clone(),
            auth => json!({ "user": user, "can": can }),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
        })
    }

    fn configure(&self, config: inertia::Config) -> inertia::Config {
        config.encrypt_history(true)
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}
