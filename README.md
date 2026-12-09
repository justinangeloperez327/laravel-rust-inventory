# Laravel Rust Inventory

Inventory management on [Laravel for Rust](https://laravel.com/rust/docs), with an Inertia + React + TypeScript + Tailwind frontend.

> Laravel for Rust is in beta. Releases before 1.0 may include breaking changes.

## Features

- **Catalog**: products, categories, suppliers and locations. Products are archived, not deleted, so their history is kept.
- **Stock per location**, in whole units, never below zero.
- **Stock movements**: receive, issue, transfer and adjust (with a reason). Each change is an append-only ledger entry with who, when, balance, cost and reference.
- **Weighted average cost**, updated on every receipt.
- **Purchase orders**: draft, place, receive in one or more deliveries, or cancel. Drafts can be prefilled from low stock.
- **Low stock**: on the dashboard, its own page, and a daily email to managers.
- **CSV exports** of stock on hand and the filtered ledger, safe against spreadsheet formula injection.
- **Users and roles**: deactivating an account signs the user out immediately.

| Role | Can |
| --- | --- |
| Staff | View everything; receive, issue and transfer stock; receive purchase orders |
| Manager | Everything staff can, plus manage the catalog, adjust stock and manage purchase orders |
| Admin | Everything, plus manage users |

### How stock is kept correct

Every change goes through `inventory::ledger::record` (`src/inventory/ledger.rs`). In one transaction it locks the affected levels in a fixed order, so concurrent requests can't deadlock or oversell, rejects anything that would go below zero, and writes one movement per change. `stock_levels` is a cache of the ledger; `laravel stock:reconcile` (nightly) repairs any drift.

## Requirements

- Rust 1.99 or later (`rustup update stable`)
- Node.js 22+ and npm
- PostgreSQL (the default database; SQLite and MySQL are also supported)
- The [Laravel CLI](https://laravel.com/rust/docs/installation#installing-the-laravel-cli) (optional):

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

Demo logins: `admin@example.com`, `manager@example.com` and `staff@example.com`, password `password`. For a real installation, skip `--seed` and run `laravel user:create-admin`.

`.env` connects to `postgres://postgres@127.0.0.1/laravel` by default; change `DATABASE_URL` as needed. For SQLite, swap the `database-postgres` feature in `Cargo.toml` for `database-sqlite` and set:

```ini
DB_CONNECTION=sqlite
DATABASE_URL=sqlite://storage/app/database.sqlite?mode=rwc
```

## Useful commands

| Command | What it does |
| --- | --- |
| `laravel route:list` | List the application's routes |
| `laravel list` | List every console command |
| `laravel user:create-admin` | Create an administrator account |
| `laravel stock:reconcile` | Repair stock levels that drifted from the ledger (daily, 02:00) |
| `laravel stock:alert` | Email the low-stock list now (daily, 07:00) |
| `laravel schedule:work` | Run the scheduler locally (in production, cron `schedule:run` every minute) |
| `cargo test` | Run the test suite (needs a PostgreSQL database) |
| `cargo fmt --check` / `cargo clippy --all-targets -- -D warnings` | Rust format and lint checks |
| `npm run check` / `npm run check:fix` | Frontend formatting, lint and type checks |
| `npm run build` then `cargo run --release` | Run in production mode |

## Project layout

- `src/app.rs`: application configuration (routes, middleware, migrations)
- `src/routes/`: `web.rs` (sessions, CSRF, Inertia), `api.rs` (stateless, `/api` prefix)
- `src/http/handlers/`: one module per resource; actions like placing an order are sub-resources
- `src/models/`: models, with their policies and factories
- `src/inventory/`: the stock ledger, reports and low-stock alerts
- `src/notifications.rs`: the low-stock email
- `src/console/`: console commands and the schedule
- `database/migrations/`: schema migrations
- `resources/js/`: `pages/`, shared `components/` and `layouts/`
- `tests/`: feature tests by area

Email goes to the log by default; set `MAIL_MAILER` to send real email.

## License

Built from the [Laravel for Rust application skeleton](https://github.com/laravel/rust), which is open-sourced under the MIT license.
