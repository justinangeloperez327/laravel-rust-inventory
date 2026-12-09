use app::models::User;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_are_sent_to_the_login_page(app: Application) {
    app.get("/").await.assert_redirect_to("/login");
    app.get("/products").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn users_can_log_in_and_see_the_dashboard(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() { email: "sam@example.com" }).await?;

    let response = app
        .post("/login")
        .form([("email", "SAM@example.com"), ("password", "password")])
        .await;
    response.assert_redirect_to("/");

    app.get("/")
        .with_cookies_from(&response)
        .await
        .assert_inertia()
        .component("Dashboard")
        .equals("auth.user.id", user.id)
        .has("summary");

    Ok(())
}

#[laravel::test]
async fn a_wrong_password_is_rejected(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/login")
        .form([("email", user.email.as_str()), ("password", "wrong-password")])
        .await
        .assert_invalid(&["email"]);

    Ok(())
}

#[laravel::test]
async fn deactivated_users_cannot_log_in(app: Application) -> laravel::Result<()> {
    let user = User::factory().deactivated().create().await?;

    app.post("/login")
        .form([("email", user.email.as_str()), ("password", "password")])
        .await
        .assert_invalid(&["email"]);

    Ok(())
}

#[laravel::test]
async fn deactivated_users_are_signed_out_of_existing_sessions(app: Application) -> laravel::Result<()> {
    let user = User::factory().deactivated().create().await?;

    app.get("/products").acting_as(&user).await.assert_redirect_to("/login");

    Ok(())
}

#[laravel::test]
async fn users_can_log_out(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/logout").acting_as(&user).await.assert_redirect_to("/login");

    Ok(())
}
