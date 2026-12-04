# Spec Delta

## MODIFIED Requirements

### Requirement: Safe unattended updates
The update check SHALL be scheduled on every installation. Installing a release, starting a firmware update, or flashing a board unattended SHALL require durable operator enrollment; without it the check only publishes what is waiting. Unattended work SHALL use the same admission, ownership, recovery, activation, and persisted host-policy rules as direct installation, and advance release state only after successful activation.

#### Scenario: Enrolled release installation is idle and integrity checked
- **WHEN** an enrolled updater observes a new release checksum, a published release newer than the installed one, or missing or drifted Valve Oil installation state
- **THEN** update proceeds only while the printer is idle, with Klipper ready, no print running or paused, and every heater target 0, and after archive integrity and path safety are verified
- **AND** missing or drifted state runs the current release installer even when its checksum is unchanged, unless a dev-to-stable return is waiting; that transition installs the selected stable release
- **AND** the release is downloaded and unpacked under the installer's cache in the printer user's home, never `/tmp`, and nothing of the download is left once the bundle is in place or the attempt fails
- **AND** the bundled noninteractive installer performs the change
- **AND** release state advances only after install and required Klipper activation succeed
- **AND** any host reboot is considered only after that state is durable and printer idleness is revalidated

#### Scenario: No-op and failure paths preserve release state
- **WHEN** release discovery fails, durable enrollment is absent, activation remains pending, or child installation fails
- **THEN** no release is falsely recorded as installed and no reboot is scheduled
- **AND** absent enrollment records the fetched checksum without installing whether checksum state is missing or changed
- **AND** a matching enrolled release reports current only after critical Valve Oil installation state passes verification
- **AND** an already-current release reconciles the OS optimizations while idle

#### Scenario: Update plumbing is ownership-bound
- **WHEN** Valve Oil is installed, repaired, or uninstalled
- **THEN** only installer-owned scheduling, durable enrollment, and checksum state is created, repaired, or removed
- **AND** enrollment is recorded outside firmware-cleaned configuration
- **AND** an earlier release's automatic-update units, which it wrote only when automatic updates were turned on, keep the printer enrolled when an install replaces them
- **AND** uninstall removes enrollment before privileged timer cleanup so a surviving service cannot install or reconcile
- **AND** plumbing failure is reported separately from successful configuration or uninstall work

#### Scenario: Nothing is updated onto a Klipper that isn't ready
- **WHEN** an enrolled update check, Update now, or a QIDI firmware update finds Klipper halted on an error or shut down
- **THEN** it installs no release, starts no firmware update, reconciles nothing, flashes no board, and completes no pending Klipper activation
- **AND** what is waiting is published with the `klipper_not_ready` reason, which the printer warnings, Fluidd, and Valve Oil UI show

#### Scenario: A check without enrollment changes nothing
- **WHEN** the update check runs on a printer that is not enrolled
- **THEN** it publishes what is waiting and records the fetched checksum
- **AND** it installs no release, starts no firmware update, reconciles nothing, reads or flashes no board, starts, stops, or restarts no service, uses no sudo, and schedules no reboot

#### Scenario: An install ends the wait for the releases it reaches
- **WHEN** a release is installed while the last update check listed it, or an older release, as waiting
- **THEN** the printer warnings, Fluidd, and Valve Oil UI stop listing every waiting release no newer than the installed one, without waiting for the next check
- **AND** a newer waiting release stays listed

#### Scenario: Experimental updates follow the dev prerelease
- **WHEN** the operator turns on experimental updates in Valve Oil UI
- **THEN** the update check and Update now fetch the dev prerelease instead of the latest release, and the check finds a new prerelease by its archive checksum even when its package version is unchanged
- **AND** the setting is recorded outside firmware-cleaned configuration, kept by updates and reinstalls, and removed by uninstall
- **AND** a manual install, which records no archive checksum, is not taken for a new release by the next check when the latest release is its version

#### Scenario: Leaving experimental updates installs nothing older
- **WHEN** experimental updates are off but the installed build is stable or its channel cannot be identified
- **THEN** a stable release older than the installed version is not listed as waiting or installed
- **AND** selecting stable alone does not authorize an arbitrary downgrade

#### Scenario: Leaving experimental updates returns to stable
- **WHEN** the operator turns experimental updates off on a printer with an identified installed dev build
- **THEN** the latest stable release is listed as waiting even when its version is lower than the installed dev version
- **AND** Update now is offered for the channel transition before the next check; it remains disabled while the printer is unsafe to update
- **AND** with automatic updates enabled the existing check installs it only when idle and within the configured update window
- **AND** without automatic enrollment the transition waits for Update now; changing the channel itself starts no installation
- **AND** the UI describes returning to stable rather than waiting for its version to catch up

#### Scenario: An older release is refused before it replaces the installed bundle
- **WHEN** an update check or Update now downloads a release whose version is older than the installed one outside an identified dev-to-stable return
- **THEN** it is refused before it replaces the installed bundle, and nothing is installed
- **AND** the same archive is not downloaded again until the feed publishes another or the installed release changes
- **AND** a child installer that fails before it changes the installed state gets the previous bundle back, and one that fails after leaves its own bundle in place

#### Scenario: Automatic updates are switched on or off
- **WHEN** the operator switches automatic updates in Fluidd, in Valve Oil UI, or with `auto-update.sh`
- **THEN** only the enrollment changes, without a password, and it takes effect at the next check
- **AND** the check stays scheduled either way

#### Scenario: An update window limits when enrolled work starts
- **WHEN** the operator has set an update window of whole hours, which may wrap past midnight, and an enrolled check runs outside it in the window's saved timezone, or in UTC without one
- **THEN** the check publishes what is waiting, with every waiting item blocked by `outside_window` naming the window and timezone, and returns without installing, reconciling, finishing a pending Klipper activation, starting a firmware update, reading or flashing a board, or advancing release state
- **AND** inside the window, or without one, the check proceeds as before
- **AND** Update now, direct installs, and a firmware update continuing after a power loss ignore the window
- **AND** the status service reports the window, its timezone and where that came from, and whether now is inside it, and judges `outside_window` from the saved window and the clock rather than from the last check

#### Scenario: The window's timezone is saved once
- **WHEN** an install finds no timezone saved for the update window
- **THEN** it asks a geolocation service for the timezone of the printer's public address, trying a second when the first fails, and saves an answer the printer's zone database knows, recorded as looked up
- **AND** a failed or unknown answer leaves the timezone unset without failing the install
- **AND** a saved timezone is never looked up again; a browser's saved with a window in Fluidd or Valve Oil UI, or one given to `auto-update.sh --timezone`, replaces it
- **AND** the window and timezone are kept outside firmware-cleaned configuration and removed by uninstall

#### Scenario: An automatic update keeps a chamber light that was off, off
- **WHEN** an enrolled check is about to install, finish a pending Klipper activation, start a firmware update, or flash boards, and Klipper reports `output_pin caselight` at 0
- **THEN** it records a hold that ends 3 hours later, and while it lasts every Klipper start turns the chamber light off again
- **AND** an ended hold is removed at the next Klipper start, a light that is on or can't be read gets no hold, and a check that holds the light and then changes nothing removes the hold it wrote

#### Scenario: The channel changes during a download
- **WHEN** the selected channel changes while an update archive is being downloaded
- **THEN** that candidate is refused before replacing the installed bundle
- **AND** a later attempt uses the selected channel
