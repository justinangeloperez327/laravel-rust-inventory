mod support;

use app::inventory::alerts;
use app::models::{Location, Product, User};
use app::notifications::LowStockAlert;
use laravel::model::create;
use laravel::notification;
use laravel::testing::prelude::*;
use support::stock;

#[laravel::test]
async fn managers_and_admins_are_emailed_the_low_stock_list(_app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let manager = User::factory().manager().create().await?;
    let staff = User::factory().create().await?;
    let former = User::factory().manager().deactivated().create().await?;
    let location = Location::factory().create().await?;
    let product = create!(Product::factory() { name: "Safety goggles", reorder_point: 15 }).await?;
    stock(&product, &location, 4).await?;

    let notifications = notification::fake();

    alerts::send_low_stock_alert().await?;

    for user in [&admin, &manager] {
        notifications.assert_sent_to_where::<LowStockAlert>(user, |sent| {
            sent.notification().products.len() == 1
                && sent.mail().is_some_and(|email| {
                    email.subject().contains("1 product(s)")
                        && email.text().is_some_and(|text| text.contains("Safety goggles"))
                })
        });
    }
    notifications.assert_not_sent_to::<LowStockAlert>(&staff);
    notifications.assert_not_sent_to::<LowStockAlert>(&former);

    Ok(())
}

#[laravel::test]
async fn nothing_is_sent_when_stock_is_healthy(_app: Application) -> laravel::Result<()> {
    User::factory().manager().create().await?;
    let location = Location::factory().create().await?;
    let product = create!(Product::factory() { reorder_point: 5 }).await?;
    stock(&product, &location, 50).await?;

    let notifications = notification::fake();

    alerts::send_low_stock_alert().await?;

    notifications.assert_nothing_sent();

    Ok(())
}
