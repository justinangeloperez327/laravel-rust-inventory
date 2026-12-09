use app::models::{Role, User};
use laravel::testing::prelude::*;

#[laravel::test]
async fn only_admins_can_manage_users(app: Application) -> laravel::Result<()> {
    let manager = User::factory().manager().create().await?;
    let staff = User::factory().create().await?;

    app.get("/users").acting_as(&manager).await.assert_forbidden();
    app.get("/users/create").acting_as(&staff).await.assert_forbidden();
    app.post("/users")
        .acting_as(&manager)
        .form([
            ("name", "Mallory"),
            ("email", "mallory@example.com"),
            ("role", "admin"),
            ("password", "correct-horse-battery"),
            ("password_confirmation", "correct-horse-battery"),
        ])
        .await
        .assert_forbidden();

    app.assert_database_missing("users", json!({ "email": "mallory@example.com" }))
        .await;

    Ok(())
}

#[laravel::test]
async fn admins_can_add_users_with_a_role(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.get("/users")
        .acting_as(&admin)
        .await
        .assert_inertia()
        .component("Users/Index")
        .has("users.data");

    app.post("/users")
        .acting_as(&admin)
        .form([
            ("name", "Morgan"),
            ("email", "Morgan@Example.com"),
            ("role", "manager"),
            ("password", "correct-horse-battery"),
            ("password_confirmation", "correct-horse-battery"),
        ])
        .await
        .assert_redirect_to("/users");

    let user = User::query()
        .filter(User::email.eq("morgan@example.com"))
        .first_or_fail()
        .await?;
    assert_eq!(user.role, Role::Manager);

    Ok(())
}

#[laravel::test]
async fn admins_can_deactivate_and_reactivate_users(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let user = User::factory().create().await?;

    app.put(format!("/users/{}", user.id))
        .acting_as(&admin)
        .form([
            ("name", user.name.as_str()),
            ("email", user.email.as_str()),
            ("role", "staff"),
        ])
        .await
        .assert_redirect_to("/users");

    assert!(!User::find_or_fail(user.id).await?.is_active());

    app.put(format!("/users/{}", user.id))
        .acting_as(&admin)
        .form([
            ("name", user.name.as_str()),
            ("email", user.email.as_str()),
            ("role", "staff"),
            ("active", "on"),
        ])
        .await
        .assert_redirect_to("/users");

    assert!(User::find_or_fail(user.id).await?.is_active());

    Ok(())
}

#[laravel::test]
async fn admins_cannot_remove_their_own_admin_access(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.put(format!("/users/{}", admin.id))
        .acting_as(&admin)
        .form([
            ("name", admin.name.as_str()),
            ("email", admin.email.as_str()),
            ("role", "staff"),
            ("active", "on"),
        ])
        .await
        .assert_invalid(&["role"]);

    app.put(format!("/users/{}", admin.id))
        .acting_as(&admin)
        .form([
            ("name", admin.name.as_str()),
            ("email", admin.email.as_str()),
            ("role", "admin"),
        ])
        .await
        .assert_invalid(&["active"]);

    assert_eq!(User::find_or_fail(admin.id).await?.role, Role::Admin);

    Ok(())
}
