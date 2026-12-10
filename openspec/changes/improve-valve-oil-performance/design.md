# Design

## Context

See `proposal.md` for motivation. The plan is grounded in five audits of the exact Valve Oil baseline `fbe867bd1d13855b8e28330de2d2e8ac8de022b8` (tree `98650550ccc65e8ebef7412d16d0fc3af278681f`) and the pinned Fluidd fork `96b7980ebc9eff7bad6c6599fd92869a50088231`. Evidence is classified as:

- **measured-local**: reproducible host, browser, fake-Moonraker, or synthetic-fixture results; useful for mechanism and before/after comparison, never a printer CPU/RSS claim;
- **source-proven**: an executed path and its repeated or blocking work are established by source and contracts, but target cost is not invented;
- **target-observed**: preserved printer traces from the same source blob or an explicitly named historical revision;
- **hypothesis**: a plausible target cost that must pass a physical-printer gate before behavior changes.

The audit disposition and source map are in `findings.md`. The implementation starts from `origin/dev` at `0f42b102`, which already includes PR #636 (`b9824a02e604db005aa38b6a8572242050a0e2dd`) and the spec synchronization in PR #639. The audit baseline remains unchanged as historical evidence. Preserve the current Clock and Settings behavior; the historical one-minute Clock conflict is not a current requirement or an instruction to revert upstream.

Existing ownership constrains the design:

| Work | Existing owner | Callers that must remain compatible |
|---|---|---|
| LED preview and bed-soak loading | Valve Oil UI component/state owners | browser, Moonraker file API, localized layouts |
| QIDI file list/stats | `vo-qidi-agent` file owner | QIDI extension methods and QIDI Studio |
| Live status | `vo-status` live/status owners | Fluidd, Valve Oil UI, VO screen, status actions |
| Touchscreen rendering/control | `vo-screen` app and screen models | framebuffer, touch/control fixtures, VO UI parity |
| RFID, GC, step-loss | Valve Oil Klipper modules and guarded package patches | QIDI Box, shared G-code queue, reactor, motion owners |
| Cross-client semantics | canonical producer plus each client implementation | Rust, Valve Oil UI, pinned Fluidd |

## Goals / Non-Goals

**Goals:**

- Remove confirmed repeated work at its current owner, with no parallel fallback path.
- Preserve exact public schemas, commands, safety refusals, localized presentation, accessibility behavior, and printer ownership boundaries.
- Make the same scenario measurable before and after, including call counts and work counts instead of relying only on elapsed time.
- Gate target-sensitive changes on physical-printer evidence and stop when the evidence does not justify them.

**Non-Goals:**

- Reworking the merged PR #636 Clock or Settings behavior, patching compiled QIDI modules, or changing the pinned Fluidd revision.
- A common runtime library across Rust and TypeScript, a new cache service, watcher, process, dependency, user setting, or general performance framework.
- Changing printer motion, heat, homing, slip thresholds, update admission, or client-visible schemas to make a benchmark pass.
- Claiming target acceleration from host, emulated, synthetic-bus, or fake-service numbers.

## Decisions

### 1. Fix the measurement inputs before comparing implementations

`SCR-001` is first: regular-file `VO_SCREEN_CONTROL` input is consumed once, while FIFO input blocks and reopens for later writers. This prevents a measurement control from generating roughly 196,000 replayed events per second in the bounded host probe. The same stage adds counters for the later scenarios: LED style mutations and animation callbacks, bed-soak file requests, QIDI inventory scans, Moonraker HTTP requests/connections, live-state query coalescing, touchscreen derivation counts, GC generation/duration, and closed-loop queue timing.

Alternative rejected: adding sleeps to the control loop or benchmarking around the replay. Both preserve the bug and contaminate evidence.

### 2. Apply the browser changes before printer-sensitive work

For `WEB-001`, the existing active Fans/Lights choice becomes the only animation owner. Hidden previews perform one static draw and schedule no continuing animation. Visible decorative previews use one bounded clock at no more than 15 Hz; `prefers-reduced-motion` remains fully static. No pane is unmounted, so card height, tab focus, and neighboring layout remain unchanged.

For `WEB-002`, the existing bed-soak owner maintains two sets: the newest run needed by Setup for each bed/chamber target pair, and the archive requested by Past runs. The active run remains highest priority. Past runs loads bounded batches through the existing cache and deletion paths; there is no second store or watcher.

Acceptance on the same browser fixture:

- hidden LED previews: zero `.led-strip i` style mutations over five settled seconds;
- visible LED previews: effect, speed, direction, color, and brightness remain correct at no more than 15 visual updates per second;
- reduced motion: zero preview mutations;
- the measured idle Home `TaskDuration` is at most 1.0 second over 30 seconds in the same harness that measured 4.172112 seconds, while layout geometry and keyboard/tab behavior remain unchanged;
- with Past runs closed, only the newest matching runs and the active run are fetched; opening Past runs preserves order, open, delete, and live-update behavior without unbounded parallel requests.

Alternative rejected: unmounting the hidden pane or replacing history with a new API. Both widen behavior and ownership for no need.

### 3. Reuse data only inside the owner that already computes it

For `SVC-001`, `Files` owns one ordered inventory snapshot containing the data required by list and the already-reduced stats. The existing file-list-changed signal invalidates it. A one-second request-time freshness bound covers USB and external changes that bypass the signal. Concurrent stale readers share one rebuild. Stats never clones or serializes the full list.

The interface suite covers empty, 100, 1,000, and target-sized nested libraries; plain G-code and 3MF; corrupt archives; `.cache`; symlinks; create, rename, modify, delete, disappearing files, and USB. List/stats JSON and sort order remain byte-equivalent where ordering is defined. The target gate records one scan for a list-plus-stats pair and compares wall time, process/cgroup CPU, RSS/PSS, read bytes, and response bytes without promising a percentage.

For `SCR-004`, Home computes `BoxState` once and passes it to the existing `BoxModel` derivation. There is no frame cache or additional lifecycle state. A call-count assertion proves one QIDI Box derivation per Home build; pixel, hit-target, slot, climate, task, filament, and warning fixtures remain exact.

Alternative rejected: filesystem watchers, a global screen-model cache, or a new shared data layer. Existing invalidation and ownership are sufficient.

### 4. Treat `SVC-002` and `X-001` as one status-pipeline root cause

The status service first owns one long-lived Moonraker HTTP client so healthy sequential requests can reuse loopback connections. Read-only GET status calls then share only the in-flight or completed `live_printer` result for at most one Klipper status tick. The rest of each status body remains uncached because job files, progress, update windows, and installer state have different freshness rules.

Every POST or other mutating action bypasses the read-only snapshot and performs a fresh authoritative check. Disconnect, timeout, 503, restart, direct Klipper fallback, and unknown-state semantics remain unchanged; failures expire with the same short coalescing window and are cleared on recovery.

Verification uses 1, 2, and 3 synchronized consumers at idle and busy cadences, with healthy, delayed, disconnected, 503, and restarting Moonraker. It records endpoint calls, TCP connections, underlying live queries, CPU/RSS, and p50/p95/max latency. Synchronized GETs within one status tick must make one live query; all action refusal vectors remain exact.

Alternative rejected: caching the whole response, widening the cache to actions, or adding another aggregation service. Those blur freshness and safety ownership.

### 5. Keep startup RFID discovery out of the shared startup G-code

For `FW-001`, a guarded `installer/package.yaml` patch removes the stock `INIT_RFID_READ` line from recognized startup macros for supported firmware variants. Stock files under `config/` and `installer/stock/` remain unchanged. QIDI's normal slot-insertion read, explicit `READ_RFID`/`INIT_RFID_READ`, Valve Oil's per-slot reporting, and vendor parser/save behavior remain available.

Because startup no longer invokes a full read, the package-owned install marker, its runtime handling, the `init_read` waiting/reporting path, and their dead tests are removed rather than retained as a fallback. No compiled QIDI module is changed.

Physical acceptance, run only with owner authorization, uses one and four occupied unreadable-tag slots on a Max 4. It records Klipper ready, each RFID operation, 20 ms read-only probes, and a harmless `SAVE_VARIABLE` sent five seconds after ready. The command must not wait for a startup full-slot scan; slot insertion and explicit reads must still update metadata. Installer, firmware-update, and restore readiness must no longer wait on `init_read` and must preserve their other idle/heat checks.

Alternative rejected: patching the compiled vendor implementation, adding a new automatic-scan setting, or moving the same blocking command later. Each adds risk without removing queue ownership.

### 6. Move only automatic report I/O off the RFID callback

For `FW-004`, the existing automatic-report limit also bounds one serial writer. The callback queues only the already-redacted report dictionary and returns the vendor-compatible tag result. The writer owns unique naming and `last_report` order. `VO_BOX_RFID_REPORT` remains synchronous because its command contract promises a saved file before replying.

A slow-directory fixture with 20 distinct unknown tags proves callback time is independent of file delay, filenames and order are deterministic, reports contain no UID or private serial bytes, and overflow is logged without blocking or changing the tag result. A printer eMMC trace later records reactor lateness but is not required to establish the source-level callback fix.

Alternative rejected: a general worker pool or queueing raw tag bytes. One serial writer is smaller and keeps privacy at the existing trust boundary.

### 7. Defer full GC only while actively printing

For `FW-002`, generation-0 and generation-1 policy stays unchanged. A generation-2 request while actively printing becomes one pending flag; the first transition to paused, complete, error, cancelled, or otherwise non-printing schedules the full collection at reactor idle. This bounds the deferral without changing motion or printer state.

The physical gate runs the same 10-minute idle, startup/save, pause, and representative-print scenarios on Max 4, Plus 5, and Smart 5. It records GC generation/duration, RSS/PSS, reactor timer lateness, 20 ms Moonraker probe gaps, print buffer/underrun signals, and command latency. Acceptance requires no full collection during active printing, a full collection after leaving that state, RSS within existing Klipper protection, no step underrun, and no regression outside the removed full-GC gaps. If memory is not bounded, the change does not ship.

Alternative rejected: disabling cyclic GC, moving Python collection to a thread, or changing thresholds without target traces. Python object collection is not generally thread-safe work and unbounded deferral is unsafe.

### 8. Keep hypotheses as bounded go/no-go gates

`FW-003` does not change cadence in the first implementation. On a Max 4, trace closed-loop enqueue/send/reply events during ten minutes idle, print start, steady print, phase correction, homing, and the safe fixture slip. A cadence change proceeds only if idle polling consumes at least 10% of measured queue service time or adds more than 20 ms to p95 wait for another owner, and the effect exceeds run-to-run variation. If it proceeds, 0.25 s polling remains during XY motion, print start, and a short post-motion tail; immediate underrun reads, homing/strike resets, and two-read slip confirmation stay unchanged. Otherwise the finding is closed with measurement only.

`X-002` first records notification counts and bytes, Moonraker CPU, and browser parse/store time for idle, Home, Move, diagnostics, and active print with one and multiple clients. Fields are narrowed only when named unused fields account for at least 5% of the measured owner cost and the difference exceeds run-to-run variation. Dynamic State Explorer and diagnostic consumers keep explicit demand-driven wider subscriptions. Otherwise subscriptions stay unchanged.

These gates are physical-printer criteria. Host or emitted-bundle results cannot satisfy them.

### 9. Share test vectors, not platform code

For `X-003`, a compact versioned corpus under `openspec/contracts/client-parity/` contains canonical producer outputs and inputs for:

- status schema edges, blockers, job/progress states, failure/unknown cases, and ignored forward-compatible fields;
- QIDI filament parse/edit/import vectors and canonical JSON;
- move and extrude vectors for normal, fractional, and boundary values.

The status service and QIDI file owner produce or validate canonical records. Valve Oil UI and VO screen run the applicable vectors through their existing implementations. The pinned Fluidd source runs the applicable subset in its own repository or records explicit exclusions against its pinned commit. The stale provenance comment is corrected to describe intentional divergence.

Alternative rejected: a generated cross-language SDK or shared runtime package. Separate implementations are required by platform and repository boundaries; vectors catch drift without coupling deployment.

### 10. Preserve the merged Clock and Settings contract

`SCR-002` and `SCR-003` remain outside this performance series. They describe the audit's external PR snapshot, not new regressions introduced by this change. PR #636 has since merged, and PR #639 synchronized the Clock contract to 4 frames per second. Compare this series against the current implementation base and preserve that behavior, clipping, localization, scrolling, hit targets, and existing budgets. Do not reopen either finding as an instruction to revert or repair the merged feature without a separate scope decision.

## Risks / Trade-offs

- [Removing the startup full-slot scan leaves stale metadata until a normal slot event or explicit read] → verify boot, slot insertion, QIDI Studio, VO UI, and manual reads on the supported Box path; do not patch vendor internals to hide a failure.
- [A one-second file snapshot can briefly hide an external USB change] → the existing notification invalidates immediately, and the fallback bound is explicit and covered by USB tests.
- [Status coalescing can leak stale safety state into actions] → the shared value is GET-only; every action has a fresh-check test with a state change between GET and POST.
- [Deferred GC can increase memory] → lower generations continue, deferral ends at the first non-printing state, and all three printers must stay within existing protection before release.
- [Async report writes can reorder or lose diagnostics] → one bounded serial writer owns order and naming; explicit reports remain synchronous; overflow is visible and contains no raw identifiers.
- [Animation throttling can change perceived effect speed] → effect phase remains time-based rather than frame-count-based, and visual speed/direction fixtures run at both normal and reduced-motion settings.
- [A parity corpus can become a new architecture] → keep it data-only, producer-owned, and limited to already duplicated contracts; add no generator or runtime dependency unless an existing check cannot consume the JSON directly.
- [Printer measurements are unavailable during implementation] → source changes may be completed and host checks may pass, but target-gated stages do not ship or get called accelerated until the owner runs the exact physical scenarios.

## Migration Plan

1. Land measurement-input and contract-fixture changes first; they alter no printer behavior.
2. Land browser and touchscreen reuse changes with their existing unit, rendering, localization, accessibility, and browser scenarios.
3. Land QIDI inventory and GET-only status reuse, preserving exact interfaces and action freshness.
4. Land guarded RFID startup/report changes, then the GC policy, one independently revertible owner at a time.
5. Run `python3 scripts/check_changed.py` and `openspec validate --all --strict`; run the focused Rust, UI, Klipper, installer, contract, and interface checks selected by changed paths.
6. With explicit hardware authorization, install each printer-sensitive stage through `scripts/build_copy_dry_run.sh --host <printer-ip> --install` and run the physical gates above. Do not combine failed stages.
7. Release rollback uses the existing installer transaction and prior package. Source rollback removes each owner-local change; no persisted cache or data migration exists. Removing the obsolete startup marker is safe because no later behavior reads it.

No new user-visible text is planned. If implementation exposes a new failure, it must use the existing localized error path rather than raw implementation text. Browser keyboard order, focus, reduced motion, contrast, screen hit targets, and all English/Russian fixtures remain release checks.
