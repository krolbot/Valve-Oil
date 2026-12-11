# Design

## Context

See `proposal.md` for motivation. The implementation base is Valve Oil `a5d5b23e03cf4c331a558a03bae5f7bd842af774`; the external Fluidd reference is pinned at `96b7980ebc9eff7bad6c6599fd92869a50088231`. Draft PR #640 at `17830c487e19a15d0d75dbfc35ec86b1c988f90f` is evidence and a source of reusable diffs, not the implementation base and not deployed on the audited printer.

The corrected audit covers 2,844 Valve Oil paths and all 934 pinned Fluidd paths. It separates source-proven mechanisms from target measurements in:

- `synthesis/report.md`, `synthesis/findings.json`, and `synthesis/scenario-matrix.json`;
- `core-firmware/`, `printer-flows/`, `host-lifecycle/`, `services/`, `web/`, `printer-runtime/`, and the separately rooted `screen/` audit;
- `synthesis/evidence/coverage-validation.json`, `synthesis/evidence/vendored-runtime-review.json`, `synthesis/evidence/runtime-evidence-reconciliation.json`, and `synthesis/evidence/delivery-map.json`.

The Max 4 finished at the audited commit after an automatic dev update; its installed release label remained `26.12.06.1`. Safe measurements cover standby/idle process use, one fixed-delay `/vo-status` series, Moonraker and remote-screen WebSockets, and MJPEG transport. The 50 status requests slept one second after each response and achieved 0.920337 Hz completion cadence; the probe did not count internal Moonraker calls. These measurements do not cover printing, motion, heating, calibration, physical touchscreen control, a visible/hidden current-browser comparison, or per-process I/O.

## Goals / Non-Goals

**Goals:**

- Implement only mechanisms with enough source evidence and bounded behavioral contracts.
- Rebase reusable PR #640 changes on the current base rather than transplanting the stale branch wholesale.
- Keep each change separately measurable, reversible, and owned by its existing subsystem.
- Verify exact output behavior before comparing cost.

**Non-Goals:**

- No Fluidd source change, dependency-pin change, printer deployment, installation, flash, motion, heating, or printing.
- No implementation for a source hypothesis whose user-visible cost, reachability, or safe acceptance threshold is still unknown.
- No reopening of the accepted startup RFID removal, asynchronous RFID writer, or cross-client parity corpus exclusions.

## Decisions

### 1. Bound QIDI Z second-home with the existing retry configuration

`CF-001` is a source-proven unbounded loop: after repeated disagreement, the path changes the home reference but does not stop retrying. Reuse the existing retry count as the single bound; preserve both validation touches and the existing disagreement threshold.

Alternative considered: add a new retry setting. Rejected because the existing configuration already expresses the operator's bound and another setting would duplicate it.

### 2. Rebase, do not cherry-pick, the four accepted PR #640 mechanisms

Recreate the QIDI inventory snapshot, visible light-preview rate limit, and lazy bed-soak history on `a5d5b23e`, then refresh generated SDK/types and the committed binary through current repository workflows. Do not copy the full draft commit: its merge base is stale and it also contains accepted exclusions.

Alternative considered: merge PR #640 unchanged. Rejected because the current audited base has already moved past its merge base and each mechanism needs current callers and tests rechecked.

### 3. Batch screen time ordering at the state owner

For `SCR-005`, keep metadata requests and their concurrency unchanged. Record metadata answers without invoking a complete sort for each answer; trigger reordering only at bounded progress points and when the current folder's metadata is complete. A test-only counter SHALL count actual sort calls at `Files::sort`, including `META_AT_ONCE_PRINTING = 1`, instead of inferring calls from a formula.

Alternative considered: reduce metadata concurrency. Rejected because it trades repeated sorting for slower metadata completion and does not remove the root cause.

### 4. Measurement gates stay outside implementation work

The following are measurement tasks, not code tasks:

| Finding | Required gate before implementation |
|---|---|
| `CF-002` | Instrument actual partial catch-up delivery and queue depth on an authorized non-motion scenario; prove a user-visible or safety impact before changing protocol flow. |
| `CF-003` | Measure GC pause distribution on the target model/revision during representative idle and active paths; the prior 62-144 ms Smart5 observation is not a Max 4 result. |
| `CF-004` | Measure real closed-loop poll latency and main-loop cost; do not use the synthetic 60 ms model as field evidence. |
| `SVC-003` | Count concurrent CLI refreshes and waiting requests under natural operator concurrency; a source stampede window alone is not field degradation. |
| `SVC-004` | Verify authenticated nginx-to-backend admission, slow-header reachability, and resource thresholds without a production flood. |
| `X-001` | Count `/vo-status` downstream calls at their actual call sites and attribute request causes/consumers, cache hits, and safety reads before proposing cadence or caching changes; compare any candidate against UI freshness. |
| `X-002` | Instrument remote-screen capture, changed-message delivery, and visible-browser drawing; distinguish changed-message cadence from end-to-end frame age before proposing a capture change. |
| `WEB-003` | Count executed callbacks, geometry reads, and CPU separately for visible, offscreen-visible-page, and hidden-tab states on the target browser. A queued `requestAnimationFrame` is not executed work. |
| `WEB-004` | Compare initial-route transfer and user-perceived load on the normally connected path; the disconnected shell import is not proof of normal-path harm. |
| `WEB-005` | Measure install/update competition before changing the PWA offline precache contract. |

### 5. Treat delivery boundaries explicitly

Valve Oil-owned source and its committed artifacts are implementation scope. Of the 91 readable vendored PyYAML/Rich/typing_extensions sources, 36 with observed product-phase calls on Linux/Python 3.9 received path-specific behavior/cost/I/O review; 55 optional, platform/version-excluded or cold-import-only modules remain supporting. External ownership does not make readable source opaque, but changing those libraries still requires separate authorization. Pinned Fluidd and absent apt/PyPI/system implementations remain external-owner boundaries. The readable QIDI Box header and kernel defconfig are classified by their own behavior; the absent QIDI Box handler source and exact QIDI as-built kernel implementation are separate versioned external boundaries. This plan may adjust only Valve Oil-owned callers without a new ownership decision.

## Risks / Trade-offs

- **[Bounded Z retries expose a persistent sensor/mechanical failure sooner]** → Preserve the current two-touch validation and error details; add persistent-disagreement and recovered-retry tests.
- **[A shared QIDI inventory can return stale data]** → Share only within a short bounded window and invalidate on the current filesystem freshness signals; retain schema and malformed-file fixtures.
- **[Deferred screen sorting can briefly show an intermediate order]** → Preserve the current stable visible rows and assert exact final order; test navigation away and late replies.
- **[Rate limiting changes animation cadence]** → Keep the cap at 30 fps, stop only invisible/printing/reduced-motion work, and test the selected live effect separately from its preview.
- **[History paging can miss new runs or duplicate rows]** → Keep live/new-run insertion independent of older-page cursors and test deduplication and ordering.
- **[Committed binary or generated clients drift from source]** → Regenerate through repository workflows and require clean-tree/generated-diff checks.

## Migration Plan

1. Fetch the current target branch before implementation and recheck all PR #640 mechanisms against its actual callers and specs; keep this audit SHA immutable.
2. Implement the independent changes in current subsystem ownership order: Z retry bound; QIDI inventory; screen sort batching; light preview; bed-soak paging.
3. Run focused unit/contract tests for each subsystem, then the existing full affected suites and generated-artifact checks.
4. Compare the same host/browser fixtures before and after. Keep printer-dependent gates pending until an explicitly authorized safe scenario is available.
5. Deploy through the existing release workflow only after source review and target-safe acceptance. Roll back by reverting the individual subsystem change; no data migration is required.
