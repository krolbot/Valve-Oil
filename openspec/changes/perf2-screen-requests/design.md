## Context

The VO screen holds one Moonraker connection and one Klipper subscription. QIDI's Moonraker sends Klipper the union of every connection's subscription, built with this connection's previous entry still in it, so a subscription that drops objects or fields takes effect for Klipper only at the next subscribe from any connection.

## Goals / Non-Goals

**Goals:** cut the messages and polls the screen causes while keeping everything it shows correct, and fix the request bugs the review found.

**Non-Goals:** what the screen draws and when (perf2-screen-frames), and the Box's `box_extras.boxes` list (perf2-box-status, whose field rule for `box_extras` this change follows).

## Decisions

- **Sleeping subscriptions.** `Printer::asleep` picks the set from the screensaver. `Readings` (Clock, Off, Gallery, Stats, Rain) keeps `webhooks`, `print_stats`, `vo_start_stages`, `vo_pause_timeout`, the probe offset notice, the case light pin, the print's progress, the load alert's pause, and every heater's temperature and target, so the charts' samples go on. `Status` (Logo) adds `box_extras.box_button_state`. `Boxes` (Spools) keeps the awake set without `Printer::extra` and Move's objects. A Klipper start subscribes the awake set, since its start reads the Box and saved variables, and a sleeping screen narrows it after.
- **When subscriptions are sent.** `App::subscription_tick` runs at the end of every loop pass and compares the wanted subscription, cached by its inputs, with the one sent. A widening goes at once. A narrowing waits `NARROW_AFTER` (1 s), so a quick visit to Move or Objects sends nothing, and is sent twice. Objects' toolhead and Move's steppers no longer send their own subscriptions.
- **Klipper's start.** `listing` and `listing_ready` record that objects were listed and whether Klipper was ready for that listing, which the subscription's `webhooks.state` decides. `notify_klippy_ready` and the 2 s check list again only when the listing wasn't made with Klipper ready.
- **Lost requests.** On connect and disconnect the `meta:*`, `box-settings` and screensaver marks are cleared. The case light's saved sleep is read once per connection, not with the minute's identity poll, since only the screen writes it.
- **Screensaver data.** Each part (Gallery, Stats, Rain) has its own answer time and in-flight count. A refused request lowers the count so the part is asked again the next time it's wanted. The Gallery's timelapse folder is read once per list, not once per slide.
- **Files.** A thumbnail decode carries a run number, raised by leaving Files and by reconnecting, and an answer from an older run is dropped. The print history stays across visits, updated from `notify_history_changed`, and is read again only after a reconnect, an unknown history action, or a visit that left during the read.
- **Messages.** `vo_moonraker::rpc` reads a message in one pass with a `DeserializeSeed`. A notification the handler doesn't take has its params skipped without building them, as before. A request whose params came before its id and method is read again whole.

## Risks / Trade-offs

- Objects left out of a sleeping subscription are stale until the screen wakes, which takes one subscribe answer. Nothing asleep reads them.
- A narrowing is sent twice, which costs one extra full answer per sleep.
- Klipper's stop screen can take up to 30 s to see a state change Moonraker doesn't announce. Restarts are announced (`notify_klippy_disconnected`, `notify_klippy_ready`) and checked at once.
