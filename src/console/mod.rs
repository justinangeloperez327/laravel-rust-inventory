mod stock;
mod users;

use laravel::schedule::{self, Schedule};

use crate::inventory::alerts;

#[schedule::tasks]
fn schedule(schedule: &mut Schedule) {
    schedule.call(alerts::send_low_stock_alert).daily_at("07:00");
    schedule.command("stock:reconcile").daily_at("02:00");
}
