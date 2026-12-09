use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("users", |table| {
            table.string("role").length(20).default("staff");
            table.timestamp("deactivated_at").nullable();
        })
        .await
}
