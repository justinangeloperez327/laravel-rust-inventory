use laravel::db::{AnyTransaction, col};

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("purchase_orders", |table| {
            table.id();
            table.foreign_id("supplier_id").constrained().restrict_on_delete();
            table.foreign_id("location_id").constrained().restrict_on_delete();
            table.foreign_id("user_id").nullable().references("users").null_on_delete();
            table.string("status").length(20).default("draft").index();
            table.string("supplier_reference").nullable();
            table.date("expected_on").nullable();
            table.text("notes").nullable();
            table.timestamp("ordered_at").nullable();
            table.timestamp("received_at").nullable();
            table.timestamp("cancelled_at").nullable();
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("purchase_order_items", |table| {
            table.id();
            table.foreign_id("purchase_order_id").constrained().cascade_on_delete();
            table.foreign_id("product_id").constrained().restrict_on_delete();
            table.big_integer("quantity_ordered");
            table.big_integer("quantity_received").default(0);
            table.decimal("unit_cost", 12, 2);
            table.timestamps();

            table.unique(["purchase_order_id", "product_id"]);
            table.check("purchase_order_items_quantity_ordered_check", col("quantity_ordered").gt(0));
            table.check(
                "purchase_order_items_quantity_received_check",
                col("quantity_received").ge(0) & col("quantity_received").le(col("quantity_ordered")),
            );
            table.check("purchase_order_items_unit_cost_check", col("unit_cost").ge(0));
        })
        .await
}
