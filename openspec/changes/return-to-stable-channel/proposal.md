# Proposal

## Why

Turning experimental updates off currently leaves a development build installed until stable catches up numerically. Operators need that switch to select the latest stable build for installation instead, including when its version is lower.

## What Changes

- Offer the latest stable release when leaving an installed dev build, even if its version is lower; use the existing automatic-update and Update now paths.
- Keep automatic enrollment, update windows, printer-idle guards, archive verification, installer compatibility checks and failure recovery unchanged.
- Retain the older-version refusal outside a verified dev-to-stable channel transition, and refuse a downloaded candidate if the operator changed channels during download.
- Reuse the existing channel-change UI state and remove the obsolete waiting-for-stable message; update all existing translations and operator documentation.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `installer-lifecycle`: Safe unattended updates return an installed dev build to stable when experimental updates are disabled, without bypassing installation safeguards or automatic-update enrollment.

## Impact

Existing release discovery and the shared archive installer, their two entry points, the Updates UI projection and translations, lifecycle/host/UI regression tests, operator documentation and release notes. No new updater, persistent state, API field, dependency or migration.
