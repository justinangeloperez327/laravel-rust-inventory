# Laravel Rust Inventory

An inventory management system built on [Laravel for Rust](https://laravel.com/rust/docs) (Axum + Tokio), with an Inertia + React + TypeScript + Tailwind frontend.

> Laravel for Rust is in beta. Releases before 1.0 may include breaking changes.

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
laravel migrate             # creates the database and runs migrations
laravel dev                 # app + queue worker + Vite at http://127.0.0.1:8000
```

Without the Laravel CLI, the application binary runs the same commands:

```shell
cargo run -- key:generate
cargo run -- migrate
cargo run                   # serves the app
npm run dev                 # in a second terminal, for Vite
```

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
| `cargo test` | Run the test suite (needs a PostgreSQL database) |
| `cargo fmt --check` / `cargo clippy --all-targets -- -D warnings` | Format and lint checks run in CI |
| `npm run check` / `npm run check:fix` | Frontend formatting, lint and type checks |
| `npm run build` then `cargo run --release` | Run in production mode |

## Project layout

- `src/app.rs`: application configuration (routes, middleware, migrations)
- `src/routes/`: `web.rs` (sessions, CSRF, Inertia), `api.rs` (stateless, `/api` prefix)
- `src/http/handlers/`: request handlers
- `src/models/`: models
- `database/migrations/`: schema migrations
- `resources/js/pages/`: Inertia page components

## License

Built from the [Laravel for Rust application skeleton](https://github.com/laravel/rust), which is open-sourced under the MIT license.
