mod support;

use app::models::{Location, Product, Role, User};
use laravel::testing::prelude::*;
use support::{on_hand, stock};

#[laravel::test]
async fn stock_reconcile_repairs_drifted_levels(app: Application) -> laravel::Result<()> {
    let location = Location::factory().create().await?;
    let product = Product::factory().create().await?;
    stock(&product, &location, 6).await?;

    app.command("stock:reconcile")
        .await
        .assert_successful()
        .assert_error_output_contains("match");

    laravel::db::query!("UPDATE stock_levels SET quantity = 1")
        .update()
        .await?;

    app.command("stock:reconcile")
        .await
        .assert_successful()
        .assert_error_output_contains("Repaired");
    assert_eq!(on_hand(&product, &location).await?, 6);

    Ok(())
}

#[laravel::test]
async fn user_create_admin_creates_an_administrator(app: Application) -> laravel::Result<()> {
    app.command("user:create-admin")
        .expects_question("Name", "Ada")
        .expects_question("Email address", "Ada@Example.com")
        .expects_password("Password", "correct-horse-battery")
        .await
        .assert_successful();

    let user = User::query()
        .filter(User::email.eq("ada@example.com"))
        .first_or_fail()
        .await?;
    assert_eq!(user.role, Role::Admin);

    Ok(())
}
