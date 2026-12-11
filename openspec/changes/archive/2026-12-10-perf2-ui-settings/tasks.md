## 1. Status, clock, and add-ons

- [x] 1.1 Read-once for Settings' Valve Oil row and About; `switches` pace (30 s, and on print start or end) for Klipper and Touchscreen; settings changes take the status they answer with; unchanged answers keep the same status object; views worked out once per status.
- [x] 1.2 The clock from status answers, a minute-old read only while shown, nothing after a 404.
- [x] 1.3 Add-ons: 30 s idle, 10 s while an add-on waits, on print start or end. Spoolman setup card: event-driven reads, fast only after a save.
- [x] 1.4 Uninstall's check reuses a status answer from the update poll.
- [x] 1.5 Tests: request counts for each screen's pace, the clock from status answers and after a 404, the add-ons pace.

## 2. Spoolman, database, cameras, editor

- [x] 2.1 Spoolman: address once per connection, list reloads at most every 30 s, single spool reads deduplicated with a not-found set, kept across reloads, websocket reopened after a drop with a list read, print refresh skips hidden tabs, selection dialog built once opened.
- [x] 2.2 Database reads batched by top-level key, refreshed on mount, show, and reconnect when a minute old, writes winning over reads in flight.
- [x] 2.3 Snapshot stills chained and paused while hidden; a failed still tried again.
- [x] 2.4 Editor dirty tracking by document trees; permissions from one plain listing.
- [x] 2.5 Settings → Printer, Touchscreen, General, Network, and `version.json` items.
- [x] 2.6 Tests: database batching, refresh, and write races; Spoolman requests and websocket reopening; snapshot pacing and retry.

## 3. On a printer

- [ ] 3.1 With Settings → General open in a browser for 10 minutes, `vo-status` access in nginx's log shows one `api/status` and no `api/clock` beyond one a minute.
- [ ] 3.2 Settings → Add-ons with Tailscale installed and signed in: `tailscale status` runs about every 30 s, not every 10 s; signing in from a fresh install shows as connected within about 10 s.
- [ ] 3.3 Settings → Cameras on a phone over a slow Wi-Fi link: the adaptive preview paints, and the tiles stop asking for stills while the tab is in the background.
- [ ] 3.4 With Spoolman configured, restart Spoolman: the Spoolman card's live weight updates resume without a reload.
- [ ] 3.5 Change the VO screen's brightness on the touchscreen, then switch back to an open VO UI tab on Settings → Touchscreen after a minute: it shows the new brightness.
