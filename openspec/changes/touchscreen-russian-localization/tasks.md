# Tasks

## 1. Language preference and catalog

- [x] 1.1 Add the persisted English/Russian screen-language preference, Settings control, and command; verify missing/invalid values default to English and a Russian selection round-trips in focused unit tests.
- [x] 1.2 Add the Russian catalog and localized owned formatters without translating raw printer/operator strings; verify catalog and Russian plural/placeholder tests.

## 2. Localized touchscreen surfaces

- [x] 2.1 Route all owned screen, control, print-flow, QIDI Box, keyboard/keypad, toast, system status, and dialog copy through the selected language; verify the focused `vo-screen` test suite passes.
- [x] 2.2 Route Settings, network, update, error/empty/waiting, and screensaver copy through the selected language while retaining raw names, filenames, SSIDs, IDs, and unknown errors; verify the source and recorded fixture-text inventories have no uncovered owned display literals.

## 3. Native rendering verification

- [x] 3.1 Add Russian fixtures for representative home, printing, settings, error, and screensaver states; verify every fixture remains redraw-equivalent with `cargo test -p vo-screen`.
- [x] 3.2 Render all native fixtures in Russian and English at 800×480 outside the repository and inspect Cyrillic, wrapping, containment, and controls.
- [x] 3.3 Verify `cargo fmt --all --check`, `cargo clippy -p vo-screen --all-targets -- -D warnings`, OpenSpec strict validation, and `python3 scripts/check_changed.py`. The local changed-path check reached its supported Docker ARM64 build and failed with the host's missing emulation (`exec format error`); the exact PR head passed the full changed-path workflow on its native ARM64 runner, including the reproducible `vo-services` build.

## Workflow follow-up

- Archive the change after review requirements are satisfied.
