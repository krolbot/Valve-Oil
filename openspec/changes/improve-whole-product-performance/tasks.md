# Tasks

## 1. Reconcile the implementation base

- [ ] 1.1 Fetch the current target branch, record its exact SHA, and recheck `CF-001`, `SVC-001`, `SCR-005`, the light-preview path, and bed-soak history callers; verify a reconciliation artifact maps every accepted mechanism from audit SHA `a5d5b23e` and PR #640 to current source or marks it historical.
- [ ] 1.2 Recheck that startup RFID removal, asynchronous RFID writing, cross-client parity corpus work, and external Fluidd changes remain excluded; verify the implementation diff contains none of those surfaces.

## 2. P1 — Bound QIDI Z second-home

- [ ] 2.1 Apply the configured retry limit to persistent second-home disagreement while preserving both validation touches and the existing threshold; verify focused fake-endstop tests cover first-pass success, retry recovery, and failure after exactly the configured retries.
- [ ] 2.2 Run the affected Klipper/Valve Oil homing suites and verify no other homing path, mesh behavior, or axis state changes.

## 3. P1 — Share QIDI file inventory

- [ ] 3.1 Rebase the PR #640 inventory snapshot on current QIDI list/stats callers with bounded freshness and invalidation; verify an instrumented contract test observes one inventory scan for paired unchanged-folder requests and a fresh scan after mutation.
- [ ] 3.2 Preserve list/stats schemas, order, USB/symlink handling, malformed entries, and filesystem errors; verify existing QIDI snapshot/interface tests plus new mutation and malformed-entry cases pass.
- [ ] 3.3 Regenerate affected clients/types and the committed `vo-services` binary through repository workflows; verify generated checks and source/binary manifest checks leave no unexplained diff.

## 4. P2 — Bound VO screen time sorting

- [ ] 4.1 Move time-sort triggering to bounded metadata progress/completion points without changing metadata request concurrency; verify a test-only counter at the actual `Files::sort` call site reports no more than `1 + ceil(N/25)` full sorts for a folder load in both idle and printing modes.
- [ ] 4.2 Preserve exact final ordering, folder navigation, stale-reply rejection, non-time sorts, and USB behavior; verify deterministic tests cover out-of-order replies, `META_AT_ONCE_PRINTING = 1`, navigation away, and 0/1/24/25/26/large file counts.
- [ ] 4.3 Run the full `vo-screen` suite and repeat the existing host large-library probe; verify the same input produces the same final order and a lower measured sort-call count, reporting host wall time separately from printer latency.

## 5. P2 — Bound visible light previews

- [ ] 5.1 Rebase the PR #640 preview lifecycle and 30 fps cap on current Home controls; verify fake-timer/visibility tests count executed preview callbacks and prove zero updates offscreen, during printing, and under reduced motion.
- [ ] 5.2 Verify the selected effect, live printer light behavior, visible static previews, and Home layout remain unchanged by running the focused Home tests and the affected UI suite.

## 6. P2 — Page bed-soak history

- [ ] 6.1 Rebase the PR #640 latest-runs and cursor paging design on current Tune/Bed setup callers; verify Bed setup requests only its latest summary window and Past runs requests one bounded page at a time.
- [ ] 6.2 Preserve live/new run updates, ordering, deduplication, details, empty/error states, and cache invalidation; verify focused query/store/component tests cover first page, next page, concurrent live insert, retry, and exhaustion.
- [ ] 6.3 Regenerate affected SDK/types through repository workflows and run the complete affected UI suite; verify generated checks leave no unexplained diff.

## 7. Measurement gates — no speculative implementation

- [ ] 7.1 For `CF-002`, count real partial catch-up delivery, queue depth, and useful step payload in an authorized non-motion target scenario; publish a result that either demonstrates impact with a threshold for a separate change or rejects implementation.
- [ ] 7.2 For `CF-003` and `CF-004`, collect target-model GC pauses and closed-loop polling/main-loop cost in explicitly authorized representative states; keep Smart5 and synthetic 60 ms evidence separate and publish per-model distributions before proposing code.
- [ ] 7.3 For `SVC-003`, instrument natural concurrent `/vo-status` refreshes and prove duplicate CLI execution plus material latency/CPU before proposing single-flight behavior.
- [ ] 7.4 For `SVC-004`, verify authenticated nginx-to-backend admission and slow-header/resource thresholds with a bounded safe harness; do not generate a printer flood and do not propose a limit until normal reachability and a safe threshold are demonstrated.
- [ ] 7.5 For `X-001` and `X-002`, attribute `/vo-status` downstream calls, request causes, and remote-screen capture/delivery/render work at their actual call sites before proposing cadence, cache, safety-read, or capture changes. Re-run controlled freshness scenarios and publish request rate, cache/safety behavior, transferred bytes, renders, CPU, frame cadence/age, and stale-state failures separately. Treat the audit's 50 requests with a 1-second post-response delay and 0.920337 Hz completion cadence as absolute endpoint evidence, not a 1 Hz arrival-rate test or proof of four uncached GETs.
- [ ] 7.6 For `WEB-003`, count scheduled and executed callbacks, geometry reads, and CPU in visible, offscreen-visible-page, and hidden-tab states on the target browser; do not accept queued `requestAnimationFrame` work as hidden-tab CPU evidence.
- [ ] 7.7 For `WEB-004` and `WEB-005`, measure normal connected initial-route transfer/user latency and install/update precache competition; preserve the offline contract unless the measured scenario demonstrates material harm.

## 8. Cross-layer verification

- [ ] 8.1 Run each affected subsystem's full suite plus contract/generated-artifact checks, then verify the exact final source diff touches only planned owners and contains no new dependency, endpoint, process, setting, or Fluidd change.
- [ ] 8.2 Compare the same host/browser fixtures before and after for QIDI scan count, actual screen sort calls, preview callback count, and history page requests; publish raw measurements and functional equality checks without claiming unrun printer scenarios.
- [ ] 8.3 On an explicitly authorized release candidate, verify installation/rollback readiness and the safe non-motion target scenarios; keep printing, heating, motion, calibration, and physical-touchscreen acceptance pending unless each is separately authorized and actually run.

## Workflow follow-up

- Archive the change only after implementation review and all required non-deferred checks pass.
- Create separate OpenSpec changes for measurement-gated findings only when their evidence gate demonstrates a material issue and fixes are authorized.
