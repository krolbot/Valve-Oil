# Proposal

## Why

Russian mode leaves Valve Oil-owned labels and statuses in Settings → Printer and Timelapse in English. These settings are visible operator controls, so they must meet the screen’s existing interface-language contract without changing Moonraker values, commands, or user-provided camera names. Settings → Screen also puts the language picker beside brightness, making it a narrower, less distinct touch target than the other settings.

## What Changes

- Translate the remaining Valve Oil-owned load-alert and Timelapse labels, tabs, waiting/error states, choices, and picker titles in Russian mode.
- Keep persisted identifiers, commands, numeric units, external camera names, and unknown saved values unchanged.
- Add Russian fixtures and focused regression coverage for printer settings, Timelapse loading/error/scroll states, and pickers; render the changed states at the native 800×480 panel size.
- Put the interface-language picker in its own full-width Settings → Screen row. Keep every existing Screen setting and warning reachable on the 800×480 panel by scrolling that card with clipped touch targets.
- Move the Clock screensaver's existing name, clock, temperatures and wake hint diagonally with DVD-style edge reflections instead of minute-by-minute drift. Preserve localization, touch-to-wake and the other screensavers.

- Correct the reported Russian homing and repeat-print wording and fit tag-reading, homing, print actions, object statuses and fan values to their native controls without shrinking or truncating text.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `valve-oil-screen`: Russian display mode covers the owned Settings → Printer and Timelapse surfaces while preserving externally supplied and persisted text.

## Impact

- `rust/crates/vo-screen/src/data/i18n.rs`
- `rust/crates/vo-screen/src/data/timelapse.rs`
- `rust/crates/vo-screen/src/screens/settings/{printer,screen,timelapse}.rs`
- VO screen fixtures, redraw coverage, and local render artifacts
