# Design

## Context

See proposal.md. `update_check.discover` suppresses older versions and `run_latest_installer` rejects them before bundle replacement. Both automatic checks and Update now already use that installer. Installed build provenance and selected channel already exist; the UI also has a channel-change projection and pending items carry `source_change`.

## Goals / Non-Goals

**Goal:** Reuse these paths with one bounded exception, not a second rollback workflow.
**Non-goals:** Arbitrary version selection, downgrading an installed stable release, changing enrollment or update windows, adding state/API fields, or bypassing target-installer compatibility and recovery checks.

## Decisions

- Share the dev-to-stable predicate between discovery and download admission. Require recorded installed `dev` provenance and selected `release`; an unknown installed channel does not authorize an older version.
- Pass the chosen channel into the shared downloader so a downloaded dev archive cannot gain a stable-return exception after a setting change. Recheck the selection before bundle replacement and keep checksum/path validation and previous-bundle recovery.
- Keep the installer and automatic/manual scheduling unchanged. Disabling experimental updates selects the target, not immediate installation. Existing idle/paused/heater/recovery checks still govern installation.
- Use the existing `sourceChanged` UI projection in both directions. Delete `leavingDev` and its messages instead of introducing a return-to-stable state machine. Keep installed-channel display authoritative until installation succeeds.
- Extend the existing lifecycle, host and UI test modules. The current dev and stable installer compatibility/state contracts agree; future incompatible target installers must still fail their admission rather than receive a bypass.

## Risks / Trade-offs

- A stable target can reject an installed configuration or firmware → retain its native checks and the existing previous-bundle recovery before state changes.
- A channel change can race downloading → bind the candidate to its selected channel and check again before replacement.
- Unknown build provenance → keep the older-version refusal rather than infer dev from the version number.

## Migration Plan

Ship through the normal package release. No stored-data migration is needed. The existing channel marker, enrollment, installed provenance and update status remain authoritative. Keep the OpenSpec change open for PR review.
