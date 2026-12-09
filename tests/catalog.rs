mod support;

use app::models::{Category, Location, Product, PurchaseOrder, Supplier, User};
use laravel::model::create;
use laravel::testing::prelude::*;
use support::{money, stock};

#[laravel::test]
async fn staff_can_browse_but_not_change_the_catalog(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    let category = Category::factory().create().await?;

    app.get("/products")
        .acting_as(&staff)
        .await
        .assert_inertia()
        .component("Products/Index");
    app.get("/categories").acting_as(&staff).await.assert_ok();
    app.get("/products/create").acting_as(&staff).await.assert_forbidden();
    app.post("/categories")
        .acting_as(&staff)
        .form([("name", "Paint")])
        .await
        .assert_forbidden();
    app.delete(format!("/categories/{}", category.id))
        .acting_as(&staff)
        .await
        .assert_forbidden();

    app.assert_model_exists(&category).await;

    Ok(())
}

#[laravel::test]
async fn managers_can_manage_categories(app: Application) -> laravel::Result<()> {
    let manager = User::factory().manager().create().await?;

    app.post("/categories")
        .acting_as(&manager)
        .form([("name", "Paint"), ("description", "Interior and exterior")])
        .await
        .assert_redirect_to("/categories");

    let category = Category::query()
        .filter(Category::name.eq("Paint"))
        .first_or_fail()
        .await?;

    app.post("/categories")
        .acting_as(&manager)
        .form([("name", "Paint")])
        .await
        .assert_invalid(&["name"]);

    app.put(format!("/categories/{}", category.id))
        .acting_as(&manager)
        .form([("name", "Paints")])
        .await
        .assert_redirect_to("/categories");

    app.delete(format!("/categories/{}", category.id))
        .acting_as(&manager)
        .await
        .assert_redirect();
    app.assert_model_missing(&category).await;

    Ok(())
}

#[laravel::test]
async fn managers_can_add_products(app: Application) -> laravel::Result<()> {
    let manager = User::factory().manager().create().await?;
    let supplier = Supplier::factory().create().await?;

    app.post("/products")
        .acting_as(&manager)
        .form([
            ("sku", "hw-001"),
            ("name", "Hammer"),
            ("category_id", ""),
            ("supplier_id", &supplier.id.to_string()),
            ("unit", "pcs"),
            ("barcode", ""),
            ("cost_price", "9.20"),
            ("sell_price", "18.50"),
            ("reorder_point", "5"),
            ("reorder_quantity", "10"),
        ])
        .await
        .assert_redirect();

    let product = Product::query()
        .filter(Product::sku.eq("HW-001"))
        .first_or_fail()
        .await?;
    assert_eq!(product.supplier_id, Some(supplier.id));
    assert_eq!(product.category_id, None);
    assert_eq!(product.cost_price, money("9.20"));

    Ok(())
}

#[laravel::test]
async fn product_skus_must_be_unique_and_prices_valid(app: Application) -> laravel::Result<()> {
    let manager = User::factory().manager().create().await?;
    create!(Product::factory() { sku: "HW-001" }).await?;

    app.post("/products")
        .acting_as(&manager)
        .form([
            ("sku", "hw-001"),
            ("name", "Hammer"),
            ("unit", "pcs"),
            ("cost_price", "-1"),
            ("sell_price", "1.234"),
            ("reorder_point", "0"),
            ("reorder_quantity", "0"),
        ])
        .await
        .assert_invalid(&["sku", "cost_price", "sell_price"]);

    Ok(())
}

#[laravel::test]
async fn archived_products_leave_the_active_list_and_can_be_restored(app: Application) -> laravel::Result<()> {
    let manager = User::factory().manager().create().await?;
    let product = Product::factory().create().await?;

    app.post(format!("/products/{}/archive", product.id))
        .acting_as(&manager)
        .await
        .assert_redirect();
    assert!(Product::find_or_fail(product.id).await?.is_archived());

    app.get("/products")
        .acting_as(&manager)
        .await
        .assert_inertia()
        .has_count("products.data", 0);

    app.delete(format!("/products/{}/archive", product.id))
        .acting_as(&manager)
        .await
        .assert_redirect();
    assert!(!Product::find_or_fail(product.id).await?.is_archived());

    Ok(())
}

#[laravel::test]
async fn products_can_be_searched_by_sku(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    create!(Product::factory() { sku: "FIND-ME", name: "Needle" }).await?;
    create!(Product::factory() { sku: "OTHER", name: "Haystack" }).await?;

    app.get("/products?search=find")
        .acting_as(&staff)
        .await
        .assert_inertia()
        .has_count("products.data", 1)
        .equals("products.data.0.name", "Needle");

    Ok(())
}

#[laravel::test]
async fn locations_with_stock_history_cannot_be_deleted(app: Application) -> laravel::Result<()> {
    let manager = User::factory().manager().create().await?;
    let location = Location::factory().create().await?;
    let empty = Location::factory().create().await?;
    stock(&Product::factory().create().await?, &location, 5).await?;

    app.delete(format!("/locations/{}", location.id))
        .acting_as(&manager)
        .await
        .assert_redirect();
    app.assert_model_exists(&location).await;

    app.delete(format!("/locations/{}", empty.id))
        .acting_as(&manager)
        .await
        .assert_redirect();
    app.assert_model_missing(&empty).await;

    Ok(())
}

#[laravel::test]
async fn location_codes_are_stored_in_upper_case(app: Application) -> laravel::Result<()> {
    let manager = User::factory().manager().create().await?;

    app.post("/locations")
        .acting_as(&manager)
        .form([("code", "store-2"), ("name", "Second store")])
        .await
        .assert_redirect();

    app.assert_database_has("locations", json!({ "code": "STORE-2" })).await;

    Ok(())
}

#[laravel::test]
async fn suppliers_with_purchase_orders_cannot_be_deleted(app: Application) -> laravel::Result<()> {
    let manager = User::factory().manager().create().await?;
    let order = PurchaseOrder::factory().create().await?;

    app.delete(format!("/suppliers/{}", order.supplier_id))
        .acting_as(&manager)
        .await
        .assert_redirect();
    app.assert_database_has("suppliers", json!({ "id": order.supplier_id }))
        .await;

    Ok(())
}
