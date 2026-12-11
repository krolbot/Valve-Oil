# Design

## Context

The audit covered Valve Oil at `fbe867bd`. Before this change merged, PR #641 (the perf2 changes) took on most of the same ground. vo-status already shares one status answer among the polls that come within a second, keeps one Moonraker client, and the VO screen reads a plain `VO_SCREEN_CONTROL` file once and derives Home's Box state once a frame. Home's light previews already run only while the Light control tab is shown and on screen, and hold still during a print. This change keeps what the perf2 changes left.

## Decisions

### File list and stats share one scan

`Files` keeps one snapshot of the library, holding the list and the stats worked out from it. `notify_filelist_changed` drops it. A snapshot over a second old is made again, which covers a USB drive and other changes Moonraker doesn't report. The scan runs under the cache's lock, so a request that comes while one runs waits for it and uses its result.

### Light previews draw at most 15 times a second

The previews keep one shared `requestAnimationFrame` loop, which the browser stops while the tab is hidden. The loop skips frames so the strips draw at most 15 times a second. A `setTimeout` clock was considered and rejected because the browser keeps running it, about once a second, in a hidden tab.

### Bed-soak history loads when Past runs opens

While Setup is shown, Tune reads the newest run for each bed and chamber target and the live run. Opening Past runs reads the rest, four files at a time, through the run cache Tune already keeps between visits.

## Left out

- **Status live-query sharing.** The audit proposed sharing only the live printer query among status polls. vo-status already shares the whole answer for a second and makes a fresh one after any action, which saves more.
- **Removing QIDI's start-up RFID read.** Without it, a spool swapped while the printer was off keeps its old saved material until its slot is read again. Valve Oil already skips the read while an install runs.
- **Writing automatic RFID reports on a thread.** A report is written at most once for each unreadable tag, and the thread would wake inside Klipper ten times a second for the life of the process.
- **Deferring full garbage collection while printing.** Valve Oil's Klipper already collects only when the reactor is idle. Field logs show full collections are rare and short, and the collections known to hurt come during homing and probing, not printing. Any change belongs in its own proposal.
- **Closed-loop polling and Moonraker subscription measurements.** Both need printer traces before any change.
- **A client-parity test corpus.** CI couldn't check the Fluidd fork against it, and each fork release would have to update its pin.

## Risks / Trade-offs

- A file changed outside Moonraker can be missing from the list for up to a second.
- On a display slower than 15 Hz the previews draw at the display's rate, as before.
