mod support;

use app::models::{Location, Product, PurchaseOrder, PurchaseOrderItem, PurchaseOrderStatus, Supplier, User};
use laravel::model::create;
use laravel::testing::prelude::*;
use support::{money, on_hand, stock};

async fn order_with_item(
    status: PurchaseOrderStatus,
    product: &Product,
    quantity: i64,
) -> laravel::Result<(PurchaseOrder, PurchaseOrderItem)> {
    let order = create!(PurchaseOrder::factory() { status }).await?;
    let item = create!(PurchaseOrderItem {
        purchase_order_id: order.id,
        product_id: product.id,
        quantity_ordered: quantity,
        unit_cost: money("5.00"),
    })
    .await?;

    Ok((order, item))
}

#[laravel::test]
async fn managers_can_draft_purchase_orders(app: Application) -> laravel::Result<()> {
    let manager = User::factory().manager().create().await?;
    let supplier = Supplier::factory().create().await?;
    let location = Location::factory().create().await?;
    let bolts = Product::factory().create().await?;
    let nuts = Product::factory().create().await?;

    app.post("/purchase-orders")
        .acting_as(&manager)
        .form([
            ("supplier_id", supplier.id.to_string()),
            ("location_id", location.id.to_string()),
            ("expected_on", "2026-12-24".to_string()),
            ("items[0][product_id]", bolts.id.to_string()),
            ("items[0][quantity]", "100".to_string()),
            ("items[0][unit_cost]", "0.35".to_string()),
            ("items[1][product_id]", nuts.id.to_string()),
            ("items[1][quantity]", "50".to_string()),
            ("items[1][unit_cost]", "0.20".to_string()),
        ])
        .await
        .assert_redirect();

    let order = PurchaseOrder::query()
        .with(PurchaseOrder::items)
        .first_or_fail()
        .await?;
    assert_eq!(order.status, PurchaseOrderStatus::Draft);
    assert_eq!(order.user_id, Some(manager.id));
    assert_eq!(order.items.len(), 2);

    app.get(format!("/purchase-orders/{}", order.id))
        .acting_as(&manager)
        .await
        .assert_inertia()
        .component("PurchaseOrders/Show")
        .equals("number", order.number())
        .equals("total", "45.00");

    Ok(())
}

#[laravel::test]
async fn staff_cannot_create_purchase_orders(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    let supplier = Supplier::factory().create().await?;
    let location = Location::factory().create().await?;
    let product = Product::factory().create().await?;

    app.get("/purchase-orders/create")
        .acting_as(&staff)
        .await
        .assert_forbidden();
    app.post("/purchase-orders")
        .acting_as(&staff)
        .form([
            ("supplier_id", supplier.id.to_string()),
            ("location_id", location.id.to_string()),
            ("items[0][product_id]", product.id.to_string()),
            ("items[0][quantity]", "1".to_string()),
            ("items[0][unit_cost]", "1".to_string()),
        ])
        .await
        .assert_forbidden();

    app.assert_database_count("purchase_orders", 0).await;

    Ok(())
}

#[laravel::test]
async fn an_order_cannot_list_the_same_product_twice(app: Application) -> laravel::Result<()> {
    let manager = User::factory().manager().create().await?;
    let supplier = Supplier::factory().create().await?;
    let location = Location::factory().create().await?;
    let product = Product::factory().create().await?;

    app.post("/purchase-orders")
        .acting_as(&manager)
        .form([
            ("supplier_id", supplier.id.to_string()),
            ("location_id", location.id.to_string()),
            ("items[0][product_id]", product.id.to_string()),
            ("items[0][quantity]", "1".to_string()),
            ("items[0][unit_cost]", "1".to_string()),
            ("items[1][product_id]", product.id.to_string()),
            ("items[1][quantity]", "2".to_string()),
            ("items[1][unit_cost]", "1".to_string()),
        ])
        .await
        .assert_invalid(&["items.1.product_id"]);

    Ok(())
}

#[laravel::test]
async fn placing_an_order_locks_it_from_editing(app: Application) -> laravel::Result<()> {
    let manager = User::factory().manager().create().await?;
    let product = Product::factory().create().await?;
    let (order, _) = order_with_item(PurchaseOrderStatus::Draft, &product, 10).await?;

    app.post(format!("/purchase-orders/{}/placement", order.id))
        .acting_as(&manager)
        .await
        .assert_redirect();

    let order = PurchaseOrder::find_or_fail(order.id).await?;
    assert_eq!(order.status, PurchaseOrderStatus::Ordered);
    assert!(order.ordered_at.is_some());

    app.get(format!("/purchase-orders/{}/edit", order.id))
        .acting_as(&manager)
        .await
        .assert_forbidden();
    app.delete(format!("/purchase-orders/{}", order.id))
        .acting_as(&manager)
        .await
        .assert_redirect();
    app.assert_model_exists(&order).await;

    Ok(())
}

#[laravel::test]
async fn receiving_part_of_an_order_then_the_rest(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    let product = create!(Product::factory() { cost_price: money("5.00") }).await?;
    let (order, item) = order_with_item(PurchaseOrderStatus::Ordered, &product, 10).await?;
    let location = Location::find_or_fail(order.location_id).await?;

    app.post(format!("/purchase-orders/{}/receipts", order.id))
        .acting_as(&staff)
        .form([
            ("lines[0][item_id]", item.id.to_string()),
            ("lines[0][quantity]", "4".to_string()),
        ])
        .await
        .assert_redirect();

    assert_eq!(on_hand(&product, &location).await?, 4);
    assert_eq!(
        PurchaseOrder::find_or_fail(order.id).await?.status,
        PurchaseOrderStatus::PartiallyReceived
    );
    app.assert_database_has(
        "stock_movements",
        json!({ "purchase_order_id": order.id, "type": "purchase_receipt", "quantity": 4, "reference": order.number() }),
    )
    .await;

    app.post(format!("/purchase-orders/{}/receipts", order.id))
        .acting_as(&staff)
        .form([
            ("lines[0][item_id]", item.id.to_string()),
            ("lines[0][quantity]", "6".to_string()),
        ])
        .await
        .assert_redirect();

    let order = PurchaseOrder::find_or_fail(order.id).await?;
    assert_eq!(order.status, PurchaseOrderStatus::Received);
    assert!(order.received_at.is_some());
    assert_eq!(on_hand(&product, &location).await?, 10);
    assert_eq!(PurchaseOrderItem::find_or_fail(item.id).await?.quantity_received, 10);

    Ok(())
}

#[laravel::test]
async fn more_than_is_outstanding_cannot_be_received(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    let product = Product::factory().create().await?;
    let (order, item) = order_with_item(PurchaseOrderStatus::Ordered, &product, 10).await?;

    app.post(format!("/purchase-orders/{}/receipts", order.id))
        .acting_as(&staff)
        .form([
            ("lines[0][item_id]", item.id.to_string()),
            ("lines[0][quantity]", "11".to_string()),
        ])
        .await
        .assert_invalid(&["lines.0.quantity"]);

    assert_eq!(PurchaseOrderItem::find_or_fail(item.id).await?.quantity_received, 0);
    app.assert_database_count("stock_movements", 0).await;

    Ok(())
}

#[laravel::test]
async fn drafts_and_cancelled_orders_cannot_be_received(app: Application) -> laravel::Result<()> {
    let manager = User::factory().manager().create().await?;
    let product = Product::factory().create().await?;
    let (draft, draft_item) = order_with_item(PurchaseOrderStatus::Draft, &product, 5).await?;
    let (placed, placed_item) = order_with_item(PurchaseOrderStatus::Ordered, &product, 5).await?;

    app.post(format!("/purchase-orders/{}/receipts", draft.id))
        .acting_as(&manager)
        .form([
            ("lines[0][item_id]", draft_item.id.to_string()),
            ("lines[0][quantity]", "1".to_string()),
        ])
        .await
        .assert_redirect();

    app.post(format!("/purchase-orders/{}/cancellation", placed.id))
        .acting_as(&manager)
        .await
        .assert_redirect();
    assert_eq!(
        PurchaseOrder::find_or_fail(placed.id).await?.status,
        PurchaseOrderStatus::Cancelled
    );

    app.post(format!("/purchase-orders/{}/receipts", placed.id))
        .acting_as(&manager)
        .form([
            ("lines[0][item_id]", placed_item.id.to_string()),
            ("lines[0][quantity]", "1".to_string()),
        ])
        .await
        .assert_redirect();

    app.assert_database_count("stock_movements", 0).await;

    Ok(())
}

#[laravel::test]
async fn a_reorder_draft_is_prefilled_from_low_stock(app: Application) -> laravel::Result<()> {
    let manager = User::factory().manager().create().await?;
    let supplier = Supplier::factory().create().await?;
    let location = Location::factory().create().await?;
    let low = create!(Product::factory() { supplier_id: supplier.id, reorder_point: 10, reorder_quantity: 25 }).await?;
    let fine =
        create!(Product::factory() { supplier_id: supplier.id, reorder_point: 10, reorder_quantity: 25 }).await?;
    stock(&low, &location, 3).await?;
    stock(&fine, &location, 50).await?;

    app.get(format!("/purchase-orders/create?supplier_id={}&reorder=1", supplier.id))
        .acting_as(&manager)
        .await
        .assert_inertia()
        .component("PurchaseOrders/Create")
        .has_count("items", 1)
        .equals("items.0.product_id", low.id)
        .equals("items.0.quantity", 25);

    Ok(())
}

#[laravel::test]
async fn receiving_from_a_purchase_order_updates_the_average_cost(app: Application) -> laravel::Result<()> {
    let staff = User::factory().create().await?;
    let product = create!(Product::factory() { cost_price: money("3.00") }).await?;
    let (order, item) = order_with_item(PurchaseOrderStatus::Ordered, &product, 10).await?;
    let location = Location::find_or_fail(order.location_id).await?;
    stock(&product, &location, 10).await?;

    app.post(format!("/purchase-orders/{}/receipts", order.id))
        .acting_as(&staff)
        .form([
            ("lines[0][item_id]", item.id.to_string()),
            ("lines[0][quantity]", "10".to_string()),
        ])
        .await
        .assert_redirect();

    // (10 × 3.00 + 10 × 5.00) / 20
    assert_eq!(Product::find_or_fail(product.id).await?.cost_price, money("4.00"));

    Ok(())
}

#[laravel::test]
async fn purchase_orders_can_be_found_by_number_or_supplier_reference(app: Application) -> laravel::Result<()> {
    let manager = User::factory().manager().create().await?;
    let quoted = create!(PurchaseOrder::factory() { supplier_reference: Some("Q-7781".to_string()) }).await?;
    let other = PurchaseOrder::factory().create().await?;

    app.get("/purchase-orders?search=Q-77")
        .acting_as(&manager)
        .await
        .assert_inertia()
        .has_count("purchase_orders.data", 1)
        .equals("purchase_orders.data.0.id", quoted.id);

    app.get(format!("/purchase-orders?search={}", other.number()))
        .acting_as(&manager)
        .await
        .assert_inertia()
        .has_count("purchase_orders.data", 1)
        .equals("purchase_orders.data.0.id", other.id);

    Ok(())
}
