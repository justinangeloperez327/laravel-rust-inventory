use laravel::db::{AnyTransaction, col};

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("stock_levels", |table| {
            table.id();
            table.foreign_id("product_id").constrained().cascade_on_delete();
            table.foreign_id("location_id").constrained().cascade_on_delete();
            table.big_integer("quantity").default(0);
            table.timestamps();

            table.unique(["product_id", "location_id"]);
            table.check("stock_levels_quantity_check", col("quantity").ge(0));
        })
        .await?;

    tx.schema()
        .create("stock_movements", |table| {
            table.id();
            table.foreign_id("product_id").constrained().restrict_on_delete();
            table.foreign_id("location_id").constrained().restrict_on_delete();
            table.foreign_id("user_id").nullable().references("users").null_on_delete();
            table.foreign_id("purchase_order_id").nullable().references("purchase_orders").null_on_delete();
            table.string("type").length(20).index();
            table.big_integer("quantity");
            table.big_integer("balance_after");
            table.decimal("unit_cost", 12, 2);
            table.string("reference").nullable();
            table.text("note").nullable();
            table.timestamps();

            table.index(["product_id", "created_at"]);
            table.index(["location_id", "created_at"]);
            table.check("stock_movements_quantity_check", col("quantity").ne(0));
        })
        .await
}
