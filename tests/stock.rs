mod support;

use app::inventory::ledger;
use app::models::{Location, MovementType, Product, StockMovement, User};
use laravel::model::create;
use laravel::testing::prelude::*;
use support::{money, on_hand, stock};

#[laravel::test]
async fn receiving_stock_adds_to_the_level_and_revalues_the_product(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    let location = Location::factory().create().await?;
    let product = create!(Product::factory() { cost_price: money("10.00") }).await?;
    stock(&product, &location, 10).await?;

    app.post("/stock-receipts")
        .acting_as(&staff)
        .form([
            ("product_id", product.id.to_string().as_str()),
            ("location_id", &location.id.to_string()),
            ("quantity", "30"),
            ("unit_cost", "14.00"),
            ("reference", "DN-123"),
        ])
        .await
        .assert_redirect();

    assert_eq!(on_hand(&product, &location).await?, 40);
    // (10 × 10.00 + 30 × 14.00) / 40
    assert_eq!(Product::find_or_fail(product.id).await?.cost_price, money("13.00"));
    app.assert_database_has(
        "stock_movements",
        json!({ "product_id": product.id, "type": "receipt", "quantity": 30, "balance_after": 40, "user_id": staff.id, "reference": "DN-123" }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn archived_products_cannot_be_received(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    let location = Location::factory().create().await?;
    let product = Product::factory().archived().create().await?;

    app.post("/stock-receipts")
        .acting_as(&staff)
        .form([
            ("product_id", product.id.to_string().as_str()),
            ("location_id", &location.id.to_string()),
            ("quantity", "1"),
        ])
        .await
        .assert_invalid(&["product_id"]);

    Ok(())
}

#[laravel::test]
async fn issuing_stock_takes_it_off_the_shelf(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    let location = Location::factory().create().await?;
    let product = Product::factory().create().await?;
    stock(&product, &location, 10).await?;

    app.post("/stock-issues")
        .acting_as(&staff)
        .form([
            ("product_id", product.id.to_string().as_str()),
            ("location_id", &location.id.to_string()),
            ("quantity", "4"),
        ])
        .await
        .assert_redirect();

    assert_eq!(on_hand(&product, &location).await?, 6);
    app.assert_database_has(
        "stock_movements",
        json!({ "product_id": product.id, "type": "issue", "quantity": -4, "balance_after": 6 }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn stock_can_never_go_below_zero(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    let location = Location::factory().create().await?;
    let product = Product::factory().create().await?;
    stock(&product, &location, 3).await?;

    app.post("/stock-issues")
        .acting_as(&staff)
        .form([
            ("product_id", product.id.to_string().as_str()),
            ("location_id", &location.id.to_string()),
            ("quantity", "4"),
        ])
        .await
        .assert_invalid(&["quantity"]);

    assert_eq!(on_hand(&product, &location).await?, 3);
    app.assert_database_count("stock_movements", 1).await;

    Ok(())
}

#[laravel::test]
async fn transfers_move_stock_between_locations(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    let warehouse = Location::factory().create().await?;
    let store = Location::factory().create().await?;
    let product = Product::factory().create().await?;
    stock(&product, &warehouse, 10).await?;

    app.post("/stock-transfers")
        .acting_as(&staff)
        .form([
            ("product_id", product.id.to_string().as_str()),
            ("from_location_id", &warehouse.id.to_string()),
            ("to_location_id", &store.id.to_string()),
            ("quantity", "7"),
        ])
        .await
        .assert_redirect();

    assert_eq!(on_hand(&product, &warehouse).await?, 3);
    assert_eq!(on_hand(&product, &store).await?, 7);
    app.assert_database_has(
        "stock_movements",
        json!({ "location_id": warehouse.id, "type": "transfer_out", "quantity": -7 }),
    )
    .await;
    app.assert_database_has(
        "stock_movements",
        json!({ "location_id": store.id, "type": "transfer_in", "quantity": 7 }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn a_transfer_needs_two_different_locations_and_enough_stock(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    let warehouse = Location::factory().create().await?;
    let store = Location::factory().create().await?;
    let product = Product::factory().create().await?;
    stock(&product, &warehouse, 2).await?;

    app.post("/stock-transfers")
        .acting_as(&staff)
        .form([
            ("product_id", product.id.to_string().as_str()),
            ("from_location_id", &warehouse.id.to_string()),
            ("to_location_id", &warehouse.id.to_string()),
            ("quantity", "1"),
        ])
        .await
        .assert_invalid(&["to_location_id"]);

    app.post("/stock-transfers")
        .acting_as(&staff)
        .form([
            ("product_id", product.id.to_string().as_str()),
            ("from_location_id", &warehouse.id.to_string()),
            ("to_location_id", &store.id.to_string()),
            ("quantity", "5"),
        ])
        .await
        .assert_invalid(&["quantity"]);

    assert_eq!(on_hand(&product, &warehouse).await?, 2);
    assert_eq!(on_hand(&product, &store).await?, 0);

    Ok(())
}

#[laravel::test]
async fn only_managers_can_adjust_stock(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    let location = Location::factory().create().await?;
    let product = Product::factory().create().await?;
    stock(&product, &location, 10).await?;

    let form = [
        ("product_id", product.id.to_string()),
        ("location_id", location.id.to_string()),
        ("quantity", "-3".to_string()),
        ("note", "Damaged in storage".to_string()),
    ];

    app.get("/stock-adjustments/create")
        .acting_as(&staff)
        .await
        .assert_forbidden();
    app.post("/stock-adjustments")
        .acting_as(&staff)
        .form(form.clone())
        .await
        .assert_forbidden();
    assert_eq!(on_hand(&product, &location).await?, 10);

    let manager = User::factory().manager().create().await?;
    app.post("/stock-adjustments")
        .acting_as(&manager)
        .form(form)
        .await
        .assert_redirect();
    assert_eq!(on_hand(&product, &location).await?, 7);

    Ok(())
}

#[laravel::test]
async fn adjustments_need_a_reason_and_a_non_zero_change(app: Application) -> laravel::Result<()> {
    let manager = User::factory().manager().create().await?;
    let location = Location::factory().create().await?;
    let product = Product::factory().create().await?;

    app.post("/stock-adjustments")
        .acting_as(&manager)
        .form([
            ("product_id", product.id.to_string().as_str()),
            ("location_id", &location.id.to_string()),
            ("quantity", "0"),
            ("note", ""),
        ])
        .await
        .assert_invalid(&["note"]);

    app.post("/stock-adjustments")
        .acting_as(&manager)
        .form([
            ("product_id", product.id.to_string().as_str()),
            ("location_id", &location.id.to_string()),
            ("quantity", "0"),
            ("note", "Recount"),
        ])
        .await
        .assert_invalid(&["quantity"]);

    Ok(())
}

#[laravel::test]
async fn the_movement_ledger_can_be_filtered(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    let location = Location::factory().create().await?;
    let product = Product::factory().create().await?;
    let other = Product::factory().create().await?;
    stock(&product, &location, 5).await?;
    stock(&other, &location, 5).await?;

    app.get(format!(
        "/stock-movements?product_id={}&location_id=&type=receipt",
        product.id
    ))
    .acting_as(&staff)
    .await
    .assert_inertia()
    .component("StockMovements/Index")
    .has_count("movements.data", 1)
    .equals("movements.data.0.product_id", product.id);

    Ok(())
}

#[laravel::test]
async fn the_movement_ledger_can_be_searched_by_reference(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    let location = Location::factory().create().await?;
    let product = Product::factory().create().await?;

    for reference in ["DN-4417", "INV-900"] {
        app.post("/stock-receipts")
            .acting_as(&staff)
            .form([
                ("product_id", product.id.to_string().as_str()),
                ("location_id", &location.id.to_string()),
                ("quantity", "1"),
                ("reference", reference),
            ])
            .await
            .assert_redirect();
    }

    app.get("/stock-movements?search=DN-44")
        .acting_as(&staff)
        .await
        .assert_inertia()
        .has_count("movements.data", 1)
        .equals("movements.data.0.reference", "DN-4417");

    Ok(())
}

#[laravel::test]
async fn reconcile_rebuilds_levels_that_drifted_from_the_ledger(_app: Application) -> laravel::Result<()> {
    let location = Location::factory().create().await?;
    let product = Product::factory().create().await?;
    stock(&product, &location, 8).await?;

    laravel::db::query!("UPDATE stock_levels SET quantity = 99")
        .update()
        .await?;

    let drift = ledger::reconcile().await?;
    assert_eq!(drift.len(), 1);
    assert_eq!((drift[0].recorded, drift[0].expected), (99, 8));
    assert_eq!(on_hand(&product, &location).await?, 8);
    assert!(ledger::reconcile().await?.is_empty());

    Ok(())
}

#[test]
fn average_cost_weights_existing_stock_and_new_receipts() {
    assert_eq!(
        ledger::average_cost(10, &money("10.00"), 30, &money("14.00")),
        money("13.00")
    );
    assert_eq!(
        ledger::average_cost(0, &money("10.00"), 5, &money("4.50")),
        money("4.50")
    );
    assert_eq!(
        ledger::average_cost(3, &money("1.00"), 0, &money("9.00")),
        money("1.00")
    );
}

#[laravel::test]
async fn every_movement_records_who_made_it(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    let location = Location::factory().create().await?;
    let product = Product::factory().create().await?;

    app.post("/stock-receipts")
        .acting_as(&staff)
        .form([
            ("product_id", product.id.to_string().as_str()),
            ("location_id", &location.id.to_string()),
            ("quantity", "2"),
        ])
        .await
        .assert_redirect();

    let movement = StockMovement::query().first_or_fail().await?;
    assert_eq!(movement.user_id, Some(staff.id));
    assert_eq!(movement.kind, MovementType::Receipt);

    Ok(())
}
