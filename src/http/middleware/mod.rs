mod handle_inertia_requests;

use laravel::auth::Auth;
use laravel::http::{Next, middleware};
use laravel::prelude::*;

pub use handle_inertia_requests::HandleInertiaRequests;

use crate::http::handlers::sessions;
use crate::models::User;

/// Signs out users who were deactivated while they had a session open.
#[middleware]
pub async fn ensure_user_is_active(auth: Auth<User>, request: Request, next: Next) -> laravel::Result<Response> {
    if let Some(user) = auth.user().await?
        && !user.is_active()
    {
        auth.logout().await?;

        return Ok(redirect!(sessions::create).into_response());
    }

    Ok(next.run(request).await)
}
