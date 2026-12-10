## MODIFIED Requirements

### Requirement: The add-ons page reads add-ons' state without repeating work
The add-ons service SHALL keep the add-on list it read across its own restarts and the printer's, while the package, the add-ons' folders and records, the unit files, and the home folder stay as they were when it was read and the service's program is the same. Each installed add-on's service state SHALL be read when the list is asked for. Tailscale's and ZeroTier's connection state SHALL be at most one poll of the page old, and SHALL be current after an action of theirs.

#### Scenario: The printer starts with nothing changed
- **WHEN** the add-ons service starts and the list it kept was read by the same program from what is on disk now
- **THEN** it answers with that list at once, without running `addons.sh list`
- **AND** a changed package, add-on, unit, or home folder, or another program build, reads the list again as at a first start

#### Scenario: An add-on's service stops
- **WHEN** an installed add-on's service stops or fails after the list was read
- **THEN** the next list the page gets shows the service's state now

#### Scenario: Several viewers or a running change
- **WHEN** the page polls more often than every 10 seconds, because a change runs or more than one page is open
- **THEN** Tailscale's and ZeroTier's programs are asked once in 10 seconds, and their actions (log in, log out, join, leave) and finished add-on changes are followed by a fresh answer

## ADDED Requirements

### Requirement: The add-ons page polls at the pace of what changes
The add-ons page SHALL poll the add-on list every 30 seconds, every 10 seconds while an add-on waits on something done away from the printer (a sign-in, a link, or a network's approval), every 2 seconds while a change runs, and at once when a print starts or ends. It SHALL NOT poll while its tab is hidden.

#### Scenario: Signing in away from the printer
- **WHEN** Tailscale on the printer waits for its sign-in, or OctoEverywhere or Obico isn't linked yet, and the operator finishes it in another tab
- **THEN** the add-ons page shows the add-on signed in or linked within about 10 seconds

### Requirement: Valve Oil UI's Settings read Valve Oil's status only as often as it changes
Valve Oil UI SHALL read Valve Oil's status for Settings' Valve Oil row and for About once when they open. It SHALL poll it for Settings → Klipper and Touchscreen every 30 seconds and when a print starts or ends, for the Updates screen every 10 seconds, and every 2 seconds while an update or another job runs. The printer's clock SHALL come with each status answer and be read on its own only when it is a minute old and the tab is shown.

#### Scenario: Settings left open during a print
- **WHEN** an operator leaves Settings → General open in a browser tab for an hour of printing
- **THEN** the page reads Valve Oil's status once, when Settings opened, plus once for each change in Valve Oil's printer warnings

#### Scenario: A print ends with Settings → Klipper open
- **WHEN** a print ends while Settings → Klipper is shown
- **THEN** the page reads the status at once, and the switch is offered again as soon as the printer allows it

### Requirement: The Spoolman setup card reads on events
The Spoolman setup card SHALL read its state when it opens, when Moonraker reports a change in its Spoolman connection or reconnects, when a print starts or ends, and when the tab is shown again. After a save it SHALL read every 3 seconds for up to a minute, until the saved address connects.

#### Scenario: Add-ons left open
- **WHEN** an operator leaves Settings → Add-ons open with Spoolman connected and nothing changes
- **THEN** the card reads its state once

### Requirement: Settings' camera stills follow the link
Camera stills in Settings SHALL be asked for one at a time, each after the last has loaded or failed and no sooner than the camera's pace, and not while the tab is hidden. A still that failed SHALL be tried again.

#### Scenario: The camera form on a slow link
- **WHEN** an operator previews an adaptive camera in the camera form over a link slower than the camera's frame rate
- **THEN** the preview shows each still whole, as fast as the link carries them, and asks for no still while another is on its way
