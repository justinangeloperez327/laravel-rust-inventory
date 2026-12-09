use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;
use laravel::routing::{Action, resource};

use crate::http::handlers::{
    categories, dashboard, locations, low_stock_products, password, product_archives, products, profile,
    purchase_order_cancellations, purchase_order_placements, purchase_order_receipts, purchase_orders, sessions,
    stock_adjustments, stock_issues, stock_level_exports, stock_movement_exports, stock_movements, stock_receipts,
    stock_transfers, suppliers, users,
};
use crate::http::middleware::ensure_user_is_active;

pub fn routes(route: &mut Router) {
    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", sessions::create);
        route.post("/login", sessions::store);
    });

    route
        .middleware(Authenticate)
        .middleware(ensure_user_is_active)
        .group(|route| {
            route.post("/logout", sessions::destroy);
            route.get("/", dashboard::show);

            resource!(profile::{edit, update}).single();
            resource!(password::{update}).single();
            resource!(users).except([Action::Show, Action::Destroy]);

            resource!(categories).except([Action::Show, Action::Create, Action::Edit]);
            resource!(suppliers);
            resource!(locations).except([Action::Create, Action::Edit]);
            resource!(products).except([Action::Destroy]);
            route.post("/products/{product}/archive", product_archives::store);
            route.delete("/products/{product}/archive", product_archives::destroy);

            route.get("/stock-movements", stock_movements::index);
            route.get("/stock-movements/export", stock_movement_exports::show);
            route.get("/stock-levels/export", stock_level_exports::show);
            resource!(stock_receipts::{create, store});
            resource!(stock_issues::{create, store});
            resource!(stock_adjustments::{create, store});
            resource!(stock_transfers::{create, store});
            route.get("/low-stock", low_stock_products::index);

            resource!(purchase_orders);
            route.post(
                "/purchase-orders/{purchase_order}/placement",
                purchase_order_placements::store,
            );
            route.post(
                "/purchase-orders/{purchase_order}/cancellation",
                purchase_order_cancellations::store,
            );
            route.get(
                "/purchase-orders/{purchase_order}/receipts/create",
                purchase_order_receipts::create,
            );
            route.post(
                "/purchase-orders/{purchase_order}/receipts",
                purchase_order_receipts::store,
            );
        });

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
