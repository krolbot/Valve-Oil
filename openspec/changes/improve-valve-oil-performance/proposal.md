# Proposal

## Why

Valve Oil's exact `fbe867bd1d13855b8e28330de2d2e8ac8de022b8` baseline repeats work in the browser, native services, touchscreen, and Klipper paths; some of that work is already measured locally or on preserved target traces, while other suspected costs still need same-scenario printer measurements. One coordinated change is needed to remove the confirmed waste without weakening print, heat, motion, update, accessibility, localization, or cross-client contracts, and to keep measurement hypotheses from turning into unproved optimizations.

## What Changes

- Stop hidden Home LED previews from animating, cap visible decorative previews, preserve reduced-motion behavior, and load bed-soak history only when the operator opens it.
- Reuse the QIDI file inventory for list and stats calls, and reuse/coalesce only the live printer snapshot used by read-only status responses; mutating actions continue to perform fresh safety checks.
- Remove screen-control event replay and duplicate Home QIDI Box derivation without changing pixels, hit targets, localized layouts, or touchscreen latency budgets.
- Keep startup RFID discovery from monopolizing the shared G-code queue, move automatic unknown-tag report writes off the tag callback, and defer full garbage collection away from print-critical periods while keeping memory bounded.
- Measure step-loss polling and broad web subscriptions on supported printers before changing their cadence or fields; proceed only when the same-scenario traces prove a material cost and all detection, diagnostic, and freshness contracts remain intact.
- Add one small producer-owned contract corpus for status, filament, and motion command semantics instead of a shared runtime abstraction across Rust, TypeScript, and the pinned Fluidd fork.
- Treat PR #636 (`b9824a02e604db005aa38b6a8572242050a0e2dd`) only as an external compatibility input. This change neither integrates it nor adopts its 4 Hz Clock behavior; the existing one-movement-per-minute Clock requirement remains authoritative unless changed and hardware-validated separately.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `printer-behavior`: keep startup RFID, garbage collection, and automatic unknown-tag capture responsive without changing print, motion, tag, or manual-report safety behavior.
- `qidi-app-duties`: keep QIDI file list and stats results fresh while avoiding repeated whole-library scans and materialization.
- `installer-lifecycle`: make concurrent read-only status responses share bounded live-state work while preserving fresh checks for every mutating action and failure path.
- `valve-oil-screen`: make the documented control input finite for regular files and blocking for FIFOs while preserving touch behavior and existing screen budgets.
- `valve-oil-home-controls`: animate only visible LED previews, at a bounded decorative cadence, and keep reduced-motion previews static.
- `valve-oil-calibration-controls`: fetch the bed-soak archive on demand while keeping the latest matching and active run current.

## Impact

- Likely owners: `ui/src/components/home-deck/`, `ui/src/components/tune/`, `rust/vo-services/src/qidi_agent/`, `rust/vo-services/src/status/`, `rust/crates/vo-screen/`, and `installer/klipper/extras/`.
- Callers and contracts: Valve Oil UI, the VO screen, the pinned Fluidd fork, Moonraker HTTP and agent methods, Klipper's shared G-code and reactor paths, QIDI Box RFID behavior, and existing OpenSpec and interface fixtures.
- No new runtime dependency, watcher, process, cross-language library, public endpoint, or user setting is planned. Existing owners receive the smallest bounded reuse or scheduling change.
- Physical-printer measurements are release gates, not evidence already obtained. No acceleration percentage is promised from host, fake-Moonraker, synthetic bus, or emulated-screen results.
