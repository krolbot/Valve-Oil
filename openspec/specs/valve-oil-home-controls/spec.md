# valve-oil-home-controls Specification

## Purpose

Keep print actions and fan controls on the Valve Oil Home screen readable and usable as labels, card width, and printer status change.

## Requirements

### Requirement: Home actions contain their complete labels

Home's action buttons SHALL display their complete localized labels within their own buttons without overlapping adjacent controls. Labels or action rows that cannot fit SHALL wrap within the card instead of being clipped, abbreviated, or reduced in font size. At a fixed card width, homing, motor-state and no-homing-toggle changes SHALL NOT move or resize the step column, jog wheel or Z controls.

#### Scenario: Unequal labels in a narrow print card

- **WHEN** a printing, paused, or resuming job is displayed in a card too narrow for all action labels on one row
- **THEN** each action and its label remain inside the card and its own button
- **AND** actions wrap in their reading order
- **AND** Pause pauses the print, Resume continues a paused print, Resume is disabled while resuming, and Tune opens the print controls
- **AND** tapping Cancel asks for confirmation, while holding it cancels the print

#### Scenario: Sufficient width for a single action row

- **WHEN** the current-print card can accommodate all action labels and spacing on one row
- **THEN** the actions occupy one row with their complete labels visible

#### Scenario: Long movement labels

- **WHEN** the operator opens Home's movement controls on a phone or touchscreen with long localized action labels
- **THEN** every label is fully readable inside its button, with words on separate lines where needed
- **AND** the buttons, jog wheel and Z controls remain inside the card without overlapping

#### Scenario: Homing or motor state changes

- **WHEN** homing completes, motors are switched off, or the operator toggles movement without homing at a fixed card width
- **THEN** the step column, jog wheel and Z controls keep their position and size
- **AND** every visible action label remains fully readable inside its button

### Requirement: Fan status updates preserve the control layout

In Home's expanded Fans and lights card, the Fans tab SHALL show the shutdown action whenever controllable fans exist, disabling it when none are running. The action SHALL sit beside the title when space permits. The tab selector SHALL sit on its own row below the switch and light power pills, directly above the panes it chooses between. Narrower layouts SHALL keep all controls and labels contained.

#### Scenario: A controllable fan starts or stops

- **WHEN** fan status changes between all controllable fans stopped and at least one running, at a fixed card width
- **THEN** only the shutdown action's enabled state changes, without moving or resizing the title, action, or tab selector
- **AND** activating the enabled action retains the existing fan shutdown commands

#### Scenario: Light controls or a folded phone card

- **WHEN** the operator selects Light control or folds the card on a phone
- **THEN** the fan shutdown action is not shown
- **AND** switching tabs does not change the title row's height
- **AND** the existing tab selection and folding behavior is preserved

### Requirement: Home's print card shows the print start's stages
While a print start runs, Home's print card SHALL list the start's stages as the printer reports them, in order, with those done ticked, the current one marked, and the ones to come plain, in place of the print's progress, and SHALL say the print is starting. Heating stages SHALL show their targets, loading filament the Box slot, and the bed mesh the saved mesh or that it is adaptive. The card SHALL keep its print actions during the start and SHALL show the progress again once the start ends.

#### Scenario: Start under way
- **WHEN** a print started from any UI is in its start
- **THEN** the card lists the stages with the current one marked, and Pause, Tune, and Cancel work as during the print

#### Scenario: Start ends
- **WHEN** the start ends and the print begins, or the print is cancelled or fails
- **THEN** the card shows no stages

### Requirement: Box slot actions fit where the filament is
VO UI's Box card SHALL show a Box slot's Unload and Eject while its filament is at the toolhead, its Load and Eject while its filament is at the slot, Cut only for the filament at the toolhead, and none of them for an empty slot. With no Box, the external spool SHALL show Load or Unload as the toolhead's filament sensor reads, and both when the sensor reads nothing.

#### Scenario: Filament waiting at its slot
- **WHEN** an operator selects a slot whose filament is at the slot and not loaded
- **THEN** the card shows Load and Eject, and no Unload or Cut

#### Scenario: Filament at the toolhead
- **WHEN** an operator selects the slot whose filament is loaded to the toolhead
- **THEN** the card shows Unload, Eject, and Cut, and no Load

### Requirement: The external spool shows as not loaded away from the toolhead
VO UI's Box card and External spool card, and the VO screen's Box tab, SHALL show the external spool as not loaded, with an empty spool and its saved filament dimmed, while the printer reports that the external spool's filament isn't at the toolhead. They SHALL show it as before while it is loaded, and while the toolhead's filament sensor reads nothing.

#### Scenario: A Box slot is loaded
- **WHEN** a Box slot feeds the toolhead
- **THEN** the external spool reads not loaded, with an empty spool and its saved filament dimmed

#### Scenario: The external spool is loaded
- **WHEN** the external spool's filament is at the toolhead
- **THEN** it shows its filament's color and name as loaded

### Requirement: Use QIDI Box is switched on the Box card
VO UI's Box card and the VO screen's Box tab SHALL show whether Use QIDI Box is on and SHALL switch it for every later print, whichever client starts it. The switch SHALL be offered only while a Box is attached and Klipper is ready, and SHALL be disabled while a print is running or paused. VO UI's Box settings dialog SHALL NOT list it.

#### Scenario: Turned off for the external spool
- **WHEN** an operator turns Use QIDI Box off on the Box card while the printer is idle
- **THEN** later prints, including prints sent from a slicer, print from the external spool until it is turned back on

#### Scenario: During a print
- **WHEN** a print is running or paused
- **THEN** the switch shows the current setting and can't be changed

#### Scenario: Box slots while Use QIDI Box is off
- **WHEN** Use QIDI Box is off
- **THEN** VO UI's Box card and the VO screen's Box tab show no Load for any Box slot, and still show Unload and Eject where the slot's filament allows them

#### Scenario: Either UI shows the same setting
- **WHEN** Use QIDI Box changes from any client
- **THEN** VO UI's Box card and the VO screen's Box tab both show the new setting

### Requirement: The camera streams only while seen
Valve Oil UI's cameras on Home and on Tune SHALL stream only while the browser tab is shown and the camera is on screen or about to scroll onto it, and SHALL end their stream when they leave the page. A camera that comes back into view SHALL start streaming again on its own.

#### Scenario: Tab hidden or camera scrolled away
- **WHEN** the operator switches to another tab, or scrolls the camera off screen
- **THEN** the printer stops sending that camera's stream to the page
- **AND** coming back shows the live camera again without a reload

#### Scenario: Leaving Home
- **WHEN** the operator opens another screen
- **THEN** Home's camera stream ends

### Requirement: The light effect preview holds still during a print
Home's Fans and lights card SHALL animate its light effect previews only while the Light control tab is shown and on screen, and SHALL hold them still while a print is running or paused. Outside prints the previews SHALL move as the effects do.

#### Scenario: A print starts
- **WHEN** a print starts with the Light control tab shown
- **THEN** the previews stop moving and the real light carries on with its effect

#### Scenario: Between prints
- **WHEN** no print is running or paused and the Light control tab is shown
- **THEN** the previews move at the effect's speed

### Requirement: Quick input on steppers and sliders is kept
Valve Oil UI's − and + steppers SHALL step each click from the value the previous click asked for, show it at once, and send one change once the clicks stop. A slider SHALL keep the value being dragged, or set with arrow keys, when the printer reports a new value meanwhile, and SHALL send it when the drag or the keys end. A jog made before the printer reports the previous one SHALL be limited to the axis travel from where the previous jog went.

#### Scenario: Three quick clicks on a heater target
- **WHEN** the operator clicks + three times within a second on a nozzle target of 200 °C with 5 °C steps
- **THEN** the target shows 215 °C and the printer is set to 215 °C

#### Scenario: A print changes the fan mid-drag
- **WHEN** the operator drags the part fan's slider and the print changes the fan's speed before the release
- **THEN** the thumb stays where it is dragged and the release sets the fan to it

#### Scenario: Two quick jogs at the end of travel
- **WHEN** the operator jogs X by 25 mm twice within a second, ending past the axis maximum
- **THEN** the second jog stops at the axis maximum, or says the toolhead is at the end of travel, instead of failing as out of range

### Requirement: Home says why the print paused
While `vo_load_alert` reports a pause reason other than `box_runout` or `spool_choice`, Valve Oil UI's Home SHALL show, on the print card above the progress, why the print paused and what to do, with Resume.

#### Scenario: External spool runout
- **WHEN** the reason is `external_runout`
- **THEN** the card says the external spool ran out at the toolhead and to load filament before resuming

#### Scenario: A Box step failed
- **WHEN** the reason is `box_step`
- **THEN** the card names the Box step and shows the Box's last error when there is one

#### Scenario: The operator's own pause
- **WHEN** no reason is reported
- **THEN** no card shows

### Requirement: Runout choices on Home
Valve Oil UI's Home SHALL list the sources a runout can continue from, as `VO_RUNOUT_CONTINUE` accepts them: the matching Box slots, the one QIDI's reload would pick first, and the external spool after a Box slot runout. It SHALL show for an external spool runout when a Box is connected, and say before a Box slot is chosen that it loads through the hub.

#### Scenario: External runout with a Box
- **WHEN** the external spool runs out with a Box connected
- **THEN** the runout screen lists the matching Box slots instead of the pause card
