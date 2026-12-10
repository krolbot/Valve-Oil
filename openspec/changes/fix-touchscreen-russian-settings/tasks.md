# Tasks

## 1. Russian setting copy

- [x] 1.1 Localize the remaining Valve Oil-owned Settings → Printer and Timelapse labels, states, tabs, options, and picker titles at their producers while preserving raw external values; verify targeted `vo-screen` unit tests pass.
- [x] 1.2 Add focused catalog/data regression assertions for Russian owned copy and unmodified external camera/saved values; verify `cargo test -p vo-screen` collects and passes them.

## 2. Fixture-backed visual coverage

- [x] 2.1 Add Russian fixtures for printer load-alert controls and Timelapse loading, error, scroll, and picker states; verify redraw tests render all fixtures at 800×480 without mismatch.
- [x] 2.2 Render each changed Russian fixture with `vo-services screen render` into the task artifact directory and inspect that owned copy is legible without shrinkage or truncation. Include long tune names, locked rows, and both ends of scrolling settings; verify controls do not cover text.

## 3. Change validation

- [ ] 3.1 Run `openspec validate fix-touchscreen-russian-settings --strict`, scoped Rust tests/build, and `python3 scripts/check_changed.py`; record exact outcomes and artifact paths.

## Workflow follow-up

- Parent reviews the frozen diff and publishes a draft PR; archive only after review requirements are satisfied.
