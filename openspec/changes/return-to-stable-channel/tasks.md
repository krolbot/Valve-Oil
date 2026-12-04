# Tasks

## 1. Stable return in the existing updater

- [x] 1.1 Admit older stable releases only for an identified dev-to-stable return in discovery and the shared downloader; verify both automatic and Update now paths, retained refusal for other transitions, failures and channel changes during download in existing lifecycle/host tests.
- [x] 1.2 Preserve unenrolled checks, update windows and printing/paused safety; verify no installation is attempted in blocked cases and update the installation documentation.

## 2. Existing Updates UI

- [x] 2.1 Reuse channel-change status in both directions and remove the obsolete leaving-dev state and translations; verify Update now availability, disabled states and older stable pending items in UI/host tests, and update all existing locale descriptions and UI documentation.

## 3. Integration and publication

- [x] 3.1 Run installer core tests, UI typecheck/tests/build, relevant version/identifier checks and strict OpenSpec validation; update release notes and verify the built Updates screen against fake Moonraker.
- [x] 3.2 Review the final scoped diff, publish the branch and open a separate PR targeting dev; verify its exact head and description.

## Workflow follow-up

- Keep the change open until accepted; archive after review.
