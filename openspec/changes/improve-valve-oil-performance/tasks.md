# Tasks

## 1. Measurement integrity and shared contracts

- [x] 1.1 Make `VO_SCREEN_CONTROL` consume a regular file once and block/reopen for FIFO writers; add Rust tests for N-line files, separate FIFO writers, idle CPU/event counts, and wake-touch behavior, then verify with `cargo test` in `rust/`.
- [x] 1.2 Add the versioned data-only corpus under `openspec/contracts/client-parity/` for status edges/blockers, filament parse/edit/import, and move/extrude vectors; make the existing Rust and Valve Oil UI tests consume their applicable cases, and verify with `cargo test` in `rust/`, `npm test` in `ui/`, and a direct contract checker.
- [x] 1.3 Validate the applicable corpus subset against pinned Fluidd commit `96b7980ebc9eff7bad6c6599fd92869a50088231`, record explicit intentional exclusions, and correct the stale provenance comment; verify the pinned source SHA and corpus result are reported without changing the Fluidd pin.

## 2. Browser work

- [x] 2.1 Give the existing Fans/Lights choice ownership of one time-based LED preview clock, stop all hidden preview loops, and keep reduced motion static; add component/browser checks for zero hidden mutations, at most 15 visible updates/s, unchanged effect parameters, keyboard focus, card geometry, and the same-fixture `TaskDuration <= 1.0 s / 30 s`, then run `npm test`, `npm run typecheck`, and `npm run build` in `ui/`.
- [x] 2.2 Split bed-soak loading into newest-per-target/active-run data and on-demand Past runs batches through the existing cache; add tests for closed-history requests, active-run refresh, bounded archive concurrency, sort/open/delete behavior, and error/retry paths, then run `npm test`, `npm run typecheck`, and `npm run build` in `ui/`.

## 3. Touchscreen reuse

- [x] 3.1 Pass Home's already-derived QIDI `BoxState` into the existing `BoxModel` derivation and remove the duplicate call without adding a cache; add a one-call assertion plus exact pixel/hit-target fixtures for slot, climate, task, filament, warning, English, and Russian states, then verify with `cargo test` in `rust/`.

## 4. Native service reuse

- [x] 4.1 Add one ordered QIDI file inventory snapshot to the existing `Files` owner, invalidate it on `notify_filelist_changed`, expire it after one second for unnotified USB/external changes, share concurrent rebuilds, and derive stats without cloning the list; extend interface tests for 0/100/1,000/target-sized libraries and every file edge in the design, then run `cargo test` and `python3 scripts/check_vo_services.py`.
- [x] 4.2 Retain one service-scoped Moonraker HTTP client for `vo-status` and prove healthy sequential status polls reuse connections while preserving HTTP/socket fallback errors; extend `FakeMoonraker` connection/route counts and run `cargo test` plus `python3 scripts/check_vo_services.py`.
- [x] 4.3 Coalesce only read-only `live_printer` work for at most one Klipper status tick, leaving each status body's other fields current and every action on a fresh check; test 1/2/3 synchronized consumers, healthy/delayed/disconnected/503/restart paths, and state changes between GET and every mutating action, then run `cargo test` plus `python3 scripts/check_vo_services.py`.
- [x] 4.4 Re-run the exact local file and status scenarios from the audit with the same fixtures, record scan/query/connection counts plus wall/CPU/RSS and response bytes before and after, and verify the report labels them host/fake measurements rather than printer acceleration.

## 5. RFID startup and report I/O

- [x] 5.1 Add guarded `installer/package.yaml` patch variants that remove only stock startup `INIT_RFID_READ` from every supported firmware that carries it, without editing `config/` or `installer/stock/`; extend firmware/source matrices and install/uninstall restoration tests, then run `python3 scripts/run_installer_core_tests.py`.
- [x] 5.2 Remove the now-dead startup RFID install marker, runtime handling, `init_read` waiting/reporting branches, callers, tests, and internal documentation while preserving explicit and slot-triggered reads; verify installer, restore, board-update, and readiness tests no longer wait on the removed state and run `python3 scripts/run_installer_core_tests.py`.
- [x] 5.3 Move only automatic unknown-tag report serialization to one bounded serial writer fed with already-redacted dictionaries; keep `VO_BOX_RFID_REPORT` synchronous and add slow-directory, 20-tag, ordering, uniqueness, overflow, redaction, shutdown, and byte-equivalent recognized-tag tests, then run the focused RFID tests and `python3 scripts/run_installer_core_tests.py`.
- [ ] 5.4 With explicit printer authorization, install through `scripts/build_copy_dry_run.sh --host <printer-ip> --install` and run the Max 4 one-slot/four-slot startup gate, slot insertion, QIDI Studio, Valve Oil UI, explicit read, install, restore, and firmware-update readiness scenarios; record 20 ms probes and verify no post-ready command waits for a startup full-slot scan.

## 6. Garbage collection policy

- [ ] 6.1 Change Valve Oil's Klipper garbage-collection policy so a generation-2 request during active printing becomes one pending collection run at the first non-printing reactor-idle opportunity, while generations 0/1 remain unchanged; add fake-clock tests for printing, pause, complete, cancel, error, shutdown, and repeated requests, then run the focused Klipper tests and `python3 scripts/run_installer_core_tests.py`.
- [ ] 6.2 With explicit printer authorization, install the GC stage separately on Max 4, Plus 5, and Smart 5 and run the same 10-minute idle, startup/save, pause, and representative-print scenarios; verify generation/duration logs, RSS/PSS within existing protection, no full GC during active printing, a deferred full GC afterwards, no step underrun, and no new p95/p99/max probe or command regression.

## 7. Measurement-gated hypotheses

- [ ] 7.1 With explicit Max 4 authorization, trace closed-loop enqueue/send/reply events for idle, print start, steady print, phase correction, homing, and the safe fixture slip; record queue service occupancy, competing-owner p95 wait, and run variation, then verify the `FW-003` go/no-go decision uses the 10%/20 ms thresholds from `design.md`.
- [ ] 7.2 Apply the recorded `FW-003` decision: if the gate passes, slow only normal standstill polling while preserving 0.25 s motion/start/tail cadence, immediate underrun reads, homing/strike resets, and two-read confirmation; otherwise leave cadence unchanged and record the no-change result. Verify detection delay, phase correction, homing, and queue latency on the same target scenarios.
- [ ] 7.3 With explicit printer authorization, measure notification count/bytes, Moonraker CPU, and browser parse/store time for idle, Home, Move, diagnostics, and active print with one and multiple clients; narrow only named fields whose cost passes the 5%-plus-variation gate, otherwise leave subscriptions unchanged, and verify State Explorer, charts, controls, settings, and diagnostics remain current.

## 8. Integration and release gates

- [x] 8.1 Compare this series against its current `origin/dev` implementation base, which already includes PR #636 and the PR #639 spec synchronization; verify this change preserves the merged Clock and Settings behavior and leaves historical `SCR-002` and `SCR-003` outside its scope.
- [x] 8.2 Run `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, and `cargo test` in `rust/`; run `npm run typecheck`, `npm test`, and `npm run build` in `ui/`; run `python3 scripts/run_installer_core_tests.py`; fix every changed-owner failure before proceeding.
- [x] 8.3 Rebuild/install the committed `vo-services` binary when Rust source changed with `python3 scripts/build_vo_services.py --install`, verify reproducibility through `python3 scripts/check_vo_services.py`, and confirm no dependency change requires a license update.
- [x] 8.4 Run `openspec validate --all --strict` and `python3 scripts/check_changed.py`; verify every changed path is covered, the client-parity corpus is current, source diffs contain no stock-config edit or unplanned architecture, and physical gates are attached before any target-sensitive stage is released.
- [x] 8.5 Add the operator-visible release notes only for behavior that actually ships, state target measurements without extrapolated percentages, and verify no new UI text bypasses English/Spanish/Russian localization or accessibility checks.

## Workflow follow-up

- Archive this change only after every shipped implementation task and required physical gate is complete.
- A failed or unavailable physical gate leaves its target-sensitive stage unreleased; it does not turn host evidence into target verification.
