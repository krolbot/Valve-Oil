# Proposal

## Why

An audit of Valve Oil at `fbe867bd` found work repeated in the QIDI agent's file methods, in Home's light previews, and in Tune's bed-soak history. QIDI Studio asks for the file list and the file stats together, and each one walked the whole library. Home's light previews drew at the display's rate. Tune read every saved bed-soak run when the Bed tab opened, though Setup needs only the newest run for each target.

## What Changes

- The QIDI agent answers file list and file stats from one library scan, kept for up to a second and dropped when Moonraker reports a file change.
- Home's light previews draw at most 15 times a second, still only while the Light control tab is shown and no print runs.
- Tune's Bed tab reads the newest run for each bed and chamber target, and the rest of the archive only when Past runs opens, four files at a time.
- The Klipper switch builds its answer before the restart thread starts.
- The interface tests give each test worker its own ports.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `qidi-app-duties`: file list and stats share one library scan.
- `valve-oil-home-controls`: light previews draw at most 15 times a second.
- `valve-oil-calibration-controls`: bed-soak history loads when Past runs opens.

## Impact

- `rust/vo-services/src/qidi_agent/`, `rust/vo-services/src/status/klipper.rs`, and the committed `vo-services` binary.
- `ui/src/components/home-deck/OutputsCard.tsx`, `ui/src/components/tune/BedSoakCard.tsx`, `ui/src/qidi/vo-bed-soak.ts`.
- `installer/tests/interface/`, `scripts/run_installer_core_tests.py`.
- No new process, setting, endpoint, or dependency.
