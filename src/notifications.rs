use laravel::mail::Message;
use laravel::notification;

use crate::inventory::reports::LowStockProduct;
use crate::models::User;

/// Daily summary of products at or below their reorder point.
pub struct LowStockAlert {
    pub products: Vec<LowStockProduct>,
}

#[notification]
impl LowStockAlert {
    fn mail(&self, user: &User) -> Message {
        let mut body = format!(
            "Hi {},\n\n{} product(s) are at or below their reorder point:\n\n",
            user.name,
            self.products.len()
        );

        for product in &self.products {
            body.push_str(&format!(
                "- {} ({}): {} {} on hand, reorder point {}, suggested order {}\n",
                product.name,
                product.sku,
                product.on_hand,
                product.unit,
                product.reorder_point,
                product.suggested_order()
            ));
        }

        Message::new()
            .subject(format!("Low stock: {} product(s) need reordering", self.products.len()))
            .text(body)
    }
}
