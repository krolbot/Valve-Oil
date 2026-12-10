# Proposal

## Why

Russian mode leaves Valve Oil-owned labels and statuses in Settings → Printer and Timelapse in English. These settings are visible operator controls, so they must meet the screen’s existing interface-language contract without changing Moonraker values, commands, or user-provided camera names.

## What Changes

- Translate the remaining Valve Oil-owned load-alert and Timelapse labels, tabs, waiting/error states, choices, and picker titles in Russian mode.
- Keep persisted identifiers, commands, numeric units, external camera names, and unknown saved values unchanged.
- Add Russian fixtures and focused regression coverage for printer settings, Timelapse loading/error/scroll states, and pickers; render the changed states at the native 800×480 panel size.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `valve-oil-screen`: Russian display mode covers the owned Settings → Printer and Timelapse surfaces while preserving externally supplied and persisted text.

## Impact

- `rust/crates/vo-screen/src/data/i18n.rs`
- `rust/crates/vo-screen/src/data/timelapse.rs`
- `rust/crates/vo-screen/src/screens/settings/{printer,timelapse}.rs`
- VO screen fixtures, redraw coverage, and local render artifacts
