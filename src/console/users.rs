use laravel::console::{Console, command};
use laravel::model::create;

use crate::models::{Role, User};

/// Create an administrator account.
#[command("user:create-admin")]
pub async fn create_admin(console: &mut Console) -> laravel::Result<()> {
    let name = console.ask("Name").required(true).await?;
    let email = console
        .ask("Email address")
        .required(true)
        .validate(|email: &String| {
            if email.contains('@') {
                Ok(())
            } else {
                Err("Enter an email address.")
            }
        })
        .await?;
    let password = console
        .password("Password")
        .required(true)
        .validate(|password: &String| {
            if password.len() >= 8 {
                Ok(())
            } else {
                Err("Use at least eight characters.")
            }
        })
        .await?;

    let user = create!(User {
        name: &name,
        email: email.to_lowercase(),
        password: &password,
        role: Role::Admin,
    })
    .await?;

    console.success(format!("Administrator {} created.", user.email));

    Ok(())
}
