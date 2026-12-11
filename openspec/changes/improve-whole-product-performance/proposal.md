# Proposal

## Why

The earlier performance audit covered only selected Valve Oil paths and its plan was based on `fbe867bd`. The corrected whole-product audit at `a5d5b23e` confirms five bounded source mechanisms that can be changed without weakening safety or product behavior, while separating the remaining source hypotheses from work that needs target measurement.

## What Changes

- Bound QIDI's repeated Z second-home validation by the existing configured retry limit, preserving both-touch validation and failing clearly after the last allowed attempt.
- Reapply the draft PR #640 QIDI file-inventory snapshot on the current base so list and stats share one scan without changing schemas, ordering, invalidation, USB, symlink, or malformed-file handling.
- Reapply the draft's visible light-preview rate limit and lazy bed-soak history loading on the current base, preserving current visibility, print, cache, live-run, and reduced-motion behavior.
- Stop VO screen time sorting from rebuilding the complete file order after every metadata reply; retain bounded metadata concurrency and an exact final order, with actual sort calls counted at their call site.
- Keep GC, closed-loop polling, partial catch-up delivery, add-on refresh concurrency, HTTP/WebSocket admission, Fluidd lifecycle/bundle behavior, broad subscriptions, and `/vo-status` polling as explicit measurement gates rather than speculative implementation.
- Preserve the accepted exclusions for startup RFID removal, an asynchronous RFID report writer, and a cross-client parity corpus. Do not modify the external Fluidd pin without separate authorization.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `printer-behavior`: Z second-home disagreement stops at the configured retry limit instead of repeating indefinitely.
- `qidi-app-duties`: related QIDI file list and stats requests share one fresh inventory pass.
- `valve-oil-home-controls`: visible light previews keep their behavior while updating at a bounded rate and respecting reduced motion.
- `valve-oil-calibration-controls`: Bed setup loads only the latest required bed-soak runs and Past runs loads the archive in bounded batches.
- `valve-oil-screen`: time sorting of a large file folder keeps exact ordering without a full reorder after each metadata response.

## Impact

- Klipper homing compatibility code and fake-endstop tests.
- `rust/vo-services/src/qidi_agent/`, its Rust/interface tests, and the committed `vo-services` binary.
- Valve Oil UI Home light previews and Tune bed-soak history, with existing browser tests.
- `rust/crates/vo-screen` file metadata/order state and tests.
- No new dependency, endpoint, process, setting, external Fluidd change, install, deployment, printer motion, heating, or printing is part of this planning change.
