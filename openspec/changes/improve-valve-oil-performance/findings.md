# Audited Findings and Dispositions

## Scope and evidence

All findings come from the five audit outputs under `/home/hermes/workspaces/valve-oil-performance-audit/`. Baseline findings refer to Valve Oil commit `fbe867bd1d13855b8e28330de2d2e8ac8de022b8` and tree `98650550ccc65e8ebef7412d16d0fc3af278681f`; cross-layer Fluidd references use pinned commit `96b7980ebc9eff7bad6c6599fd92869a50088231`. `SCR-002` and `SCR-003` refer only to PR #636 commit `b9824a02e604db005aa38b6a8572242050a0e2dd` and are not baseline findings.

Evidence labels are deliberately separate:

- **measured-local**: host, browser, fake service, or synthetic fixture; not a printer result;
- **source-proven**: the mechanism and ownership follow directly from the named source;
- **target-observed**: preserved printer traces tied to the named source blob or revision;
- **hypothesis**: target cost is not established and must pass a physical-printer gate;
- **maintainability**: correctness/reuse risk, not a measured bottleneck.

The machine-readable records and primary source references are in `findings.json`. The table records the original audit dispositions. Implementation starts from `origin/dev` at `0f42b102`, after PR #636 merged and PR #639 synchronized its spec. The two PR-only findings remain out of scope; their historical decisions below do not require changes to the now-merged Clock or Settings behavior.

## Disposition matrix

| ID | Evidence | Disposition | Unique root | Decision and implementation boundary |
|---|---|---|---|---|
| `FW-001` | source-proven, target-observed | **Accept** | RFID startup queue | Remove only the unconditional startup caller through guarded package patches; keep normal slot and explicit reads; do not patch QIDI binaries. |
| `FW-002` | source-proven, target-observed | **Accept, target-gated** | reactor full GC | Defer generation-2 collection only during active printing; ship only with bounded memory and no motion/command regression on all supported printers. |
| `FW-003` | source-proven, measured-local, hypothesis | **Defer** | closed-loop idle polling | Keep cadence unchanged until target queue traces exceed the design threshold; preserve all detection and reset paths if the gate passes. |
| `FW-004` | source-proven | **Accept** | RFID callback file I/O | Queue only already-redacted automatic reports to one bounded serial writer; explicit reports remain synchronous. |
| `SVC-001` | source-proven, measured-local | **Accept** | QIDI file inventory | Reuse one owner-local list/stats snapshot with existing notification invalidation and a one-second external-change bound. |
| `SVC-002` | source-proven, measured-local | **Accept, merged with X-001** | status live-query amplification | Reuse the service HTTP client and coalesce GET-only live state; do not add a separate cache or reuse it for actions. |
| `SCR-001` | source-proven, measured-local | **Accept** | screen control replay | Consume a regular control file once and block between FIFO writers before using the path for later measurements. |
| `SCR-002` | source-proven, measured-local, PR-only | **Defer, outside this series** | PR Clock cadence | Historical audit finding; PR #636 is merged and PR #639 specifies 4 frames per second. Preserve the current contract. |
| `SCR-003` | source-proven, measured-local, PR-only | **Defer, outside this series** | PR Settings allocation | Historical audit finding; preserve merged Settings behavior. Any further allocation work needs separate scope. |
| `SCR-004` | source-proven, measured-local | **Accept** | Home QIDI Box derivation | Pass the already-derived `BoxState` into the existing model owner; no cache or new abstraction. |
| `WEB-001` | source-proven, measured-local | **Accept** | hidden LED animation | Stop hidden loops, use a bounded visible decorative clock, and preserve reduced motion and card geometry. |
| `WEB-002` | source-proven, measured-local | **Accept** | eager bed-soak history | Keep latest/active runs current and load the archive only when Past runs opens, through the existing cache. |
| `X-001` | source-proven, hypothesis | **Accept, merged with SVC-002** | status live-query amplification | One status-pipeline change covers both IDs; target measurement quantifies benefit but is not needed to prove duplicate calls. |
| `X-002` | source-proven, hypothesis | **Defer** | subscription breadth | Measure notifications, bytes, Moonraker CPU, and client parse/store work before removing any named field; keep diagnostics explicit. |
| `X-003` | source-proven, maintainability | **Accept** | cross-client contract drift | Add a small producer-owned data corpus; keep platform implementations separate and add no runtime shared library. |

## Coverage and deduplication

- Findings read: **15** across firmware (4), services (2), screen (4), web (2), and cross-layer (3).
- Dispositions: **11 accepted**, **4 deferred**, **0 rejected**.
- Unique root causes: **14**. `SVC-002` and `X-001` are one status live-query amplification root and receive one implementation lane.
- Accepted implementation roots: **10** after that merge.
- Deferred roots: step-loss cadence and subscription breadth wait for target evidence; the two historical PR #636 roots remain outside this series, although that PR is now part of its implementation base.

No finding is treated as an acceleration merely because its mechanism exists. Physical CPU, RSS/PSS, I/O, panel cadence, reactor latency, and closed-loop queue claims remain future gates where the audits lacked target measurements.
