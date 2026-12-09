use laravel::db;
use laravel::numeric::Decimal;
use serde::Serialize;

#[derive(Clone, Debug, db::FromRow, Serialize)]
pub struct LowStockProduct {
    pub id: i64,
    pub sku: String,
    pub name: String,
    pub unit: String,
    pub reorder_point: i64,
    pub reorder_quantity: i64,
    pub on_hand: i64,
    pub supplier_id: Option<i64>,
    pub supplier_name: Option<String>,
}

impl LowStockProduct {
    /// How many to order: the reorder quantity, or enough to climb back over the reorder point.
    pub fn suggested_order(&self) -> i64 {
        let shortfall = self.reorder_point - self.on_hand + 1;

        self.reorder_quantity.max(shortfall).max(1)
    }
}

/// Active products whose stock across all locations is at or below their reorder point.
pub async fn low_stock() -> laravel::Result<Vec<LowStockProduct>> {
    db::query!(
        "SELECT p.id, p.sku, p.name, p.unit, p.reorder_point, p.reorder_quantity,
                CAST(COALESCE(SUM(sl.quantity), 0) AS BIGINT) AS on_hand,
                p.supplier_id, s.name AS supplier_name
         FROM products p
         LEFT JOIN stock_levels sl ON sl.product_id = p.id
         LEFT JOIN suppliers s ON s.id = p.supplier_id
         WHERE p.archived_at IS NULL AND p.reorder_point > 0
         GROUP BY p.id, s.name
         HAVING COALESCE(SUM(sl.quantity), 0) <= p.reorder_point
         ORDER BY p.name, p.id"
    )
    .select_as()
    .await
}

#[derive(Clone, Debug, Serialize)]
pub struct Summary {
    pub products: i64,
    pub locations: i64,
    pub units_on_hand: i64,
    pub stock_value: Decimal,
    pub low_stock: i64,
    pub open_purchase_orders: i64,
}

pub async fn summary() -> laravel::Result<Summary> {
    let products = db::query!("SELECT COUNT(*) FROM products WHERE archived_at IS NULL")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);

    let locations = db::query!("SELECT COUNT(*) FROM locations")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);

    let units_on_hand = db::query!("SELECT CAST(COALESCE(SUM(quantity), 0) AS BIGINT) FROM stock_levels")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);

    let open_purchase_orders =
        db::query!("SELECT COUNT(*) FROM purchase_orders WHERE status IN ('ordered', 'partially_received')")
            .scalar::<i64>()
            .await?
            .unwrap_or(0);

    Ok(Summary {
        products,
        locations,
        units_on_hand,
        stock_value: stock_value().await?,
        low_stock: low_stock().await?.len() as i64,
        open_purchase_orders,
    })
}

pub async fn stock_value() -> laravel::Result<Decimal> {
    let value = db::query!(
        "SELECT COALESCE(SUM(sl.quantity * p.cost_price), 0)
         FROM stock_levels sl JOIN products p ON p.id = sl.product_id"
    )
    .scalar::<Decimal>()
    .await?
    .unwrap_or_default();

    Ok(value.round(2))
}

#[derive(Clone, Debug, db::FromRow, Serialize)]
pub struct StockRow {
    pub sku: String,
    pub name: String,
    pub category: Option<String>,
    pub location_code: String,
    pub location_name: String,
    pub unit: String,
    pub quantity: i64,
    pub cost_price: Decimal,
    pub value: Decimal,
}

/// Every non-empty stock level with its value at the product's cost, for exports.
pub async fn stock_on_hand() -> laravel::Result<Vec<StockRow>> {
    db::query!(
        "SELECT p.sku, p.name, c.name AS category, l.code AS location_code, l.name AS location_name,
                p.unit, sl.quantity, p.cost_price, sl.quantity * p.cost_price AS value
         FROM stock_levels sl
         JOIN products p ON p.id = sl.product_id
         JOIN locations l ON l.id = sl.location_id
         LEFT JOIN categories c ON c.id = p.category_id
         WHERE sl.quantity <> 0
         ORDER BY p.sku, l.code"
    )
    .select_as()
    .await
}
