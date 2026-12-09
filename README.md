# Laravel Rust Inventory

An inventory management system built on [Laravel for Rust](https://laravel.com/rust/docs) (Axum + Tokio), with an Inertia + React + TypeScript + Tailwind frontend.

> Laravel for Rust is in beta. Releases before 1.0 may include breaking changes.

## Features

- **Catalog**: products (SKU, barcode, unit, cost and sell price, reorder point and quantity), categories, suppliers and locations. Products are archived rather than deleted, so their history is kept.
- **Stock on hand per location**, in whole units. Stock never goes below zero.
- **Stock movements**: receive, issue, transfer between locations and adjust (with a required reason). Every change is an append-only ledger entry recording who made it, the balance after, the cost and a reference.
- **Weighted average cost**: every receipt revalues the product, and stock value is reported at that cost.
- **Purchase orders**: draft, place, receive in one or more deliveries (partially received or received), or cancel. A draft can be prefilled from a supplier's low-stock products.
- **Low stock**: a dashboard list, a dedicated page, and a daily email to managers and admins.
- **CSV exports** of stock on hand and of the movement ledger, with the ledger's filters applied. Cells are protected against spreadsheet formula injection.
- **Users and roles**: admins can deactivate accounts, which signs the user out immediately.

| Role | Can |
| --- | --- |
| Staff | View everything; receive, issue and transfer stock; receive purchase orders |
| Manager | Everything staff can, plus manage the catalog, adjust stock and manage purchase orders |
| Admin | Everything, plus manage users |

### How stock is kept correct

All stock changes go through `inventory::ledger::record` (`src/inventory/ledger.rs`). In a single transaction it locks the affected stock levels in a fixed order, so concurrent requests can't deadlock or oversell. It rejects any change that would take a level below zero, and writes one movement per change. `stock_levels` is a cache of the ledger: `laravel stock:reconcile` (scheduled nightly) rebuilds any level that disagrees with the movements.

## Requirements

- Rust 1.99 or later (`rustup update stable`)
- Node.js 22+ and npm
- PostgreSQL (the default database; SQLite and MySQL are also supported)
- The [Laravel CLI](https://laravel.com/rust/docs/installation#installing-the-laravel-cli) (optional but recommended):

```shell
curl -fsSL https://laravel.com/install.sh | sh
```

## Getting started

```shell
npm install
laravel key:generate        # creates .env from .env.example and sets APP_KEY
laravel migrate --seed      # creates the database, runs migrations and loads demo data
laravel dev                 # app + queue worker + Vite at http://127.0.0.1:8000
```

Without the Laravel CLI, the application binary runs the same commands:

```shell
cargo run -- key:generate
cargo run -- migrate --seed
cargo run                   # serves the app
npm run dev                 # in a second terminal, for Vite
```

The demo data signs in as `admin@example.com`, `manager@example.com` or `staff@example.com`, each with the password `password`. For a real installation, skip `--seed` and create the first administrator with `laravel user:create-admin`.

By default `.env` connects to `postgres://postgres@127.0.0.1/laravel`. Change `DATABASE_URL` to suit your setup. To use SQLite instead, swap the `database-postgres` feature on `laravel-rust` in `Cargo.toml` for `database-sqlite` and set:

```ini
DB_CONNECTION=sqlite
DATABASE_URL=sqlite://storage/app/database.sqlite?mode=rwc
```

## Useful commands

| Command | What it does |
| --- | --- |
| `laravel route:list` | List the application's routes |
| `laravel list` | List every console command |
| `laravel user:create-admin` | Create an administrator account interactively |
| `laravel stock:reconcile` | Rebuild stock levels that drifted from the movement ledger (scheduled daily at 02:00) |
| `laravel stock:alert` | Email managers the low-stock list now (scheduled daily at 07:00) |
| `laravel schedule:work` | Run the scheduler locally; in production, run `schedule:run` from cron every minute |
| `cargo test` | Run the test suite (needs a PostgreSQL database) |
| `cargo fmt --check` / `cargo clippy --all-targets -- -D warnings` | Format and lint checks run in CI |
| `npm run check` / `npm run check:fix` | Frontend formatting, lint and type checks |
| `npm run build` then `cargo run --release` | Run in production mode |

## Project layout

- `src/app.rs`: application configuration (routes, middleware, migrations)
- `src/routes/`: `web.rs` (sessions, CSRF, Inertia), `api.rs` (stateless, `/api` prefix)
- `src/http/handlers/`: request handlers, one module per resource (non-CRUD actions like placing or receiving an order are their own sub-resources)
- `src/models/`: models, with their policies and factories
- `src/inventory/`: the stock ledger, reports and low-stock alerts
- `src/notifications.rs`: the low-stock email
- `src/console/`: console commands and the schedule
- `database/migrations/`: schema migrations
- `resources/js/pages/`: Inertia page components; shared components in `resources/js/components/`, layout in `resources/js/layouts/`
- `tests/`: feature tests by area (auth, users, catalog, stock, purchase orders, reports, alerts, commands)

Email uses the `log` mailer by default, which writes messages to the log. Set `MAIL_MAILER` (see the mail docs) to send real email.

## License

Built from the [Laravel for Rust application skeleton](https://github.com/laravel/rust), which is open-sourced under the MIT license.
