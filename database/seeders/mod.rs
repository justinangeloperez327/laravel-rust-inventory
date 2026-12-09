use laravel::db::seeder;
use laravel::model::create;
use laravel::numeric::Decimal;

use crate::inventory::ledger::{self, Change};
use crate::models::{Category, Location, MovementType, Product, Role, Supplier, User};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    for (name, email, role) in [
        ("Admin", "admin@example.com", Role::Admin),
        ("Morgan Manager", "manager@example.com", Role::Manager),
        ("Sam Staff", "staff@example.com", Role::Staff),
    ] {
        create!(User::factory() { name, email, role }).await?;
    }

    let warehouse = create!(Location {
        code: "WH",
        name: "Main Warehouse",
        address: "1 Depot Road"
    })
    .await?;
    let store = create!(Location {
        code: "STORE",
        name: "Retail Store",
        address: "22 High Street"
    })
    .await?;

    let hardware = create!(Category {
        name: "Hardware",
        description: "Fasteners, fixings and tools"
    })
    .await?;
    let electrical = create!(Category {
        name: "Electrical",
        description: "Cable, plugs and lighting"
    })
    .await?;
    let safety = create!(Category {
        name: "Safety",
        description: "Protective equipment"
    })
    .await?;

    let acme = create!(Supplier {
        name: "Acme Fixings",
        contact_name: "Pat Lee",
        email: "orders@acme.test",
        phone: "555-0100",
    })
    .await?;
    let volt = create!(Supplier {
        name: "Volt Electrical",
        contact_name: "Jo Park",
        email: "sales@volt.test",
        phone: "555-0199",
    })
    .await?;

    let catalog = [
        (
            "HW-SCR-40",
            "Wood screws 4x40mm (box of 200)",
            &hardware,
            &acme,
            "box",
            "6.50",
            "11.99",
            20,
            50,
            120,
            30,
        ),
        (
            "HW-BLT-M8",
            "Hex bolt M8x50",
            &hardware,
            &acme,
            "pcs",
            "0.35",
            "0.90",
            200,
            500,
            900,
            150,
        ),
        (
            "HW-HAM-16",
            "Claw hammer 16oz",
            &hardware,
            &acme,
            "pcs",
            "9.20",
            "18.50",
            5,
            10,
            12,
            4,
        ),
        (
            "EL-CBL-25",
            "Twin and earth cable 2.5mm (50m)",
            &electrical,
            &volt,
            "roll",
            "42.00",
            "69.00",
            4,
            10,
            3,
            1,
        ),
        (
            "EL-PLG-13",
            "13A plug top",
            &electrical,
            &volt,
            "pcs",
            "1.10",
            "2.75",
            50,
            100,
            260,
            40,
        ),
        (
            "EL-LED-9W",
            "LED bulb 9W B22",
            &electrical,
            &volt,
            "pcs",
            "1.80",
            "4.25",
            40,
            120,
            30,
            6,
        ),
        (
            "SF-GLV-L",
            "Work gloves, large",
            &safety,
            &acme,
            "pair",
            "2.40",
            "5.99",
            30,
            60,
            80,
            25,
        ),
        (
            "SF-GOG-01",
            "Safety goggles",
            &safety,
            &acme,
            "pcs",
            "3.10",
            "7.50",
            15,
            30,
            9,
            2,
        ),
    ];

    for (sku, name, category, supplier, unit, cost, sell, reorder_point, reorder_quantity, at_warehouse, at_store) in
        catalog
    {
        let cost: Decimal = cost.parse()?;
        let product = create!(Product {
            sku,
            name,
            category_id: category.id,
            supplier_id: supplier.id,
            unit,
            cost_price: &cost,
            sell_price: sell.parse::<Decimal>()?,
            reorder_point,
            reorder_quantity,
        })
        .await?;

        let opening = |location: &Location, quantity: i64| Change {
            product_id: product.id,
            location_id: location.id,
            kind: MovementType::Receipt,
            quantity,
            unit_cost: cost.clone(),
            reference: Some("Opening balance".into()),
            note: None,
            user_id: None,
            purchase_order_id: None,
        };

        ledger::record(
            vec![opening(&warehouse, at_warehouse), opening(&store, at_store)],
            "quantity",
        )
        .await?;
    }

    Ok(())
}
