mod support;

use app::models::{Location, Product, User};
use laravel::model::create;
use laravel::testing::prelude::*;
use support::{money, stock};

#[laravel::test]
async fn the_dashboard_summarises_stock(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    let location = Location::factory().create().await?;
    let product = create!(Product::factory() { cost_price: money("2.50"), reorder_point: 10 }).await?;
    stock(&product, &location, 4).await?;

    app.get("/")
        .acting_as(&staff)
        .await
        .assert_inertia()
        .component("Dashboard")
        .equals("summary.units_on_hand", 4)
        .equals("summary.stock_value", "10.00")
        .equals("summary.low_stock", 1)
        .equals("low_stock.0.id", product.id)
        .has_count("recent_movements", 1);

    Ok(())
}

#[laravel::test]
async fn low_stock_lists_products_at_or_below_their_reorder_point(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    let location = Location::factory().create().await?;
    let at_point = create!(Product::factory() { reorder_point: 5, reorder_quantity: 20 }).await?;
    let above = create!(Product::factory() { reorder_point: 5 }).await?;
    create!(Product::factory() { reorder_point: 0 }).await?;
    create!(Product::factory().archived() { reorder_point: 5 }).await?;
    stock(&at_point, &location, 5).await?;
    stock(&above, &location, 6).await?;

    app.get("/low-stock")
        .acting_as(&staff)
        .await
        .assert_inertia()
        .component("LowStock/Index")
        .has_count("products", 1)
        .equals("products.0.id", at_point.id)
        .equals("products.0.suggested_order", 20);

    Ok(())
}

#[laravel::test]
async fn stock_on_hand_exports_as_csv(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    let location = create!(Location::factory() { code: "WH", name: "Warehouse" }).await?;
    let product =
        create!(Product::factory() { sku: "HW-1", name: "=HYPERLINK(\"evil\")", cost_price: money("2.00") }).await?;
    stock(&product, &location, 3).await?;

    app.get("/stock-levels/export")
        .acting_as(&staff)
        .await
        .assert_ok()
        .assert_header_contains("content-disposition", "stock-on-hand-")
        .assert_see("HW-1")
        .assert_see("'=HYPERLINK")
        .assert_see("6.00");

    Ok(())
}

#[laravel::test]
async fn the_movement_ledger_exports_as_csv_with_the_same_filters(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    let location = Location::factory().create().await?;
    let wanted = create!(Product::factory() { sku: "WANTED" }).await?;
    let other = create!(Product::factory() { sku: "OTHER" }).await?;
    stock(&wanted, &location, 3).await?;
    stock(&other, &location, 3).await?;

    app.get(format!("/stock-movements/export?product_id={}", wanted.id))
        .acting_as(&staff)
        .await
        .assert_ok()
        .assert_header_contains("content-disposition", "stock-movements-")
        .assert_see("WANTED")
        .assert_dont_see("OTHER");

    Ok(())
}

#[laravel::test]
async fn exports_require_a_signed_in_user(app: Application) {
    app.get("/stock-levels/export").await.assert_redirect_to("/login");
    app.get("/stock-movements/export").await.assert_redirect_to("/login");
}
