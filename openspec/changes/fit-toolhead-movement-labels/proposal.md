# Proposal

## Why

Home's “No homing” button has a fixed-width column that is narrower than the Russian label's longest word. The full label paints outside the button.

## What Changes

- Let the existing movement-control column accommodate its labels while preserving the current minimum width.
- Keep full translations, typography, command behavior, confirmation and print/pause restrictions unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `valve-oil-home-controls`: movement buttons contain their full localized labels.

## Impact

The movement grid in `ui/src/components/home-deck/deck.css`. No component, state, command, dependency or translation changes.
