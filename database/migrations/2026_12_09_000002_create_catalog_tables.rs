use laravel::db::{AnyTransaction, col};

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("categories", |table| {
            table.id();
            table.string("name").unique();
            table.text("description").nullable();
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("suppliers", |table| {
            table.id();
            table.string("name").index();
            table.string("contact_name").nullable();
            table.string("email").nullable();
            table.string("phone").length(50).nullable();
            table.text("address").nullable();
            table.text("notes").nullable();
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("locations", |table| {
            table.id();
            table.string("code").length(20).unique();
            table.string("name");
            table.text("address").nullable();
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("products", |table| {
            table.id();
            table.string("sku").length(64).unique();
            table.string("name").index();
            table.text("description").nullable();
            table.foreign_id("category_id").nullable().references("categories").null_on_delete();
            table.foreign_id("supplier_id").nullable().references("suppliers").null_on_delete();
            table.string("unit").length(20).default("pcs");
            table.string("barcode").length(64).nullable().unique();
            table.decimal("cost_price", 12, 2).default(0);
            table.decimal("sell_price", 12, 2).default(0);
            table.big_integer("reorder_point").default(0);
            table.big_integer("reorder_quantity").default(0);
            table.timestamp("archived_at").nullable();
            table.timestamps();

            table.check("products_cost_price_check", col("cost_price").ge(0));
            table.check("products_sell_price_check", col("sell_price").ge(0));
            table.check("products_reorder_point_check", col("reorder_point").ge(0));
            table.check("products_reorder_quantity_check", col("reorder_quantity").ge(0));
        })
        .await
}
