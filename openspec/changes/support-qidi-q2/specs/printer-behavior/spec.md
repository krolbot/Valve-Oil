## ADDED Requirements

### Requirement: Q2 motion follows its own hardware
On the Q2, Valve Oil's macros SHALL use QIDI's Q2 homing sequence, positions, cutter, wiper, scrape, and waste-chute moves under the same macro names as on the other printers, at QIDI's Q2 speeds and accelerations except in the common moves, which keep their own speeds up to QIDI's fastest Q2 travel speed, and SHALL issue no QIDI closed-loop driver command.

#### Scenario: Q2 homing keeps QIDI's sequence without staging moves
- **WHEN** X or Y homes on a Q2
- **THEN** X and Y don't move before they home, and a full or X/Y home homes Y, then X, then Y again, as QIDI's Q2 does
- **AND** both X/Y drivers use QIDI's 0.9 A homing current during each home, `run_current` is restored afterwards, and each axis backs off 10 mm as QIDI's Q2 macros do
- **AND** a full home first lowers the bed 5 mm and waits 2 seconds, as QIDI's does
- **AND** an axis a full home has given a made-up position counts as unhomed until a home finds it, so X alone homes Y first while Y's position is made up, and Z alone is a full home while X's or Y's is, and a lazy home (`G28 O`, as before the cut and the move to the chute, QIDI's names included) homes it again; a lazy home left with Z and one of X and Y is a full home

#### Scenario: Q2 cut keeps QIDI's presses
- **WHEN** the filament is cut on a Q2, by QIDI's tool change and unload or by Valve Oil's macros
- **THEN** the toolhead homes only X and Y if they aren't homed, presses the front-left cutter twice with QIDI's 1 second holds, and makes no extruder move

#### Scenario: Q2 stock-named cut and chute moves set absolute positioning
- **WHEN** the stock-named cutter macro `CUT_FILAMENT_1` or chute macro `MOVE_TO_TRASH` runs on a Q2
- **THEN** it switches to absolute positioning before its moves and leaves absolute positioning set for its caller
- **AND** it otherwise leaves the same modal state as stock

#### Scenario: Q2 nozzle moves stay within its travel
- **WHEN** Valve Oil's cut, wipe, chute, scrape, park, or print-start moves run on a Q2
- **THEN** they use QIDI's Q2 coordinates, all inside its configured X −1–275 and Y −1–295 travel

#### Scenario: Q2 rear moves stay inside QIDI's chute range
- **WHEN** a Valve Oil macro or a project Q2 slicer pack moves the toolhead behind Y 270 on a Q2
- **THEN** the toolhead stays between X 85 and X 180, and behind Y 283 no further right than X 141.5, just past QIDI's scrape arcs, which reach X 141.2

#### Scenario: Q2 Z tilt starts from QIDI's first Z tilt point
- **WHEN** Valve Oil's Box print start or the bed soak test moves the toolhead for Z tilt on a Q2
- **THEN** it moves to X 10 Y 137, QIDI's first Z tilt point

#### Scenario: Q2 mainboard fan runs with the X/Y motors
- **WHEN** any X, Y, or Z motor is on on a Q2
- **THEN** the mainboard fan runs, where QIDI ran it only with the Z motors

#### Scenario: Q2 speed and homing values stay at QIDI's
- **WHEN** install or update runs on a Q2
- **THEN** `max_velocity` stays QIDI's 600 mm/s, and X/Y homing speeds and Z homing retract keep the Q2's own values

#### Scenario: Q2 probing travel runs at the measured speed
- **WHEN** install or update runs on a Q2
- **THEN** a Z tilt `speed` of QIDI's 150 and a bed mesh `speed` of QIDI's 100 become 500
- **AND** another `speed` above 500 in either is lowered to 500, and a lower one is kept
- **AND** uninstall puts back the values it changed, while they are still 500

#### Scenario: Q2 X/Y moves run no faster than QIDI's Q2 travel
- **WHEN** a Valve Oil macro, the bed soak test, or a project Q2 slicer pack moves X or Y on a Q2
- **THEN** no move's feed rate is above the fastest X/Y travel in QIDI's Q2 macros, 500 mm/s in its `PRINT_START`
- **AND** the travel to the Z tilt wait of a Box print start or the bed soak test runs at that 500 mm/s, where the other printers' macros ask for 565 mm/s
- **AND** the travel to the Z-home point before every Z home runs at QIDI's speed for it in its Q2 `homing_override`, 130 mm/s

#### Scenario: Q2 slicer start follows its contract
- **WHEN** a print sliced with the project's Q2 OrcaSlicer or QIDI Studio pack starts
- **THEN** its start path follows the Q2 start-print contract, with no `M1006` nozzle-temperature Z compensation, which the Q2 lacks
- **AND** print start clears the resume temperature `RESUME_PRINT` kept from an earlier pause
- **AND** the prime line and every pack move keep out of the front-left corner QIDI's Q2 slicer profile keeps clear for the cutter

### Requirement: Paused state and resume temperature follow stock PAUSE
Valve Oil's cancel of a paused print SHALL restore the G-code state named by the printer profile's `pause_state`, or `_KM_PAUSE_OVERRIDE_STATE` when the profile sets none. Valve Oil's resume of a paused Box print SHALL heat the nozzle in the chute to `RESUME_PRINT`'s `saved_extruder_temp`, or to its `etemp` where the firmware's `RESUME_PRINT` keeps the paused temperature there.

#### Scenario: Cancelling a paused print on a Q2
- **WHEN** a paused print is cancelled on a Q2
- **THEN** the G-code state QIDI's Q2 `PAUSE` saved as `PAUSE` is restored

#### Scenario: Resuming a Box print on firmware that keeps `etemp`
- **WHEN** a paused Box print resumes and `RESUME_PRINT` holds its paused temperature in `etemp`
- **THEN** the nozzle heats to that temperature in the chute before QIDI's Box resume cuts

#### Scenario: Pausing a Q2 print fed from the Box
- **WHEN** a Q2 print pauses while a Box slot feeds the extruder
- **THEN** every step of QIDI's Q2 `PAUSE` runs except the one that disables the Box feeder under a name Klipper does not know
- **AND** while a stopped home's made-up position stands, the lift and the park to QIDI's clear position are skipped, and the moves to the chute are absolute
- **AND** the pause raises no error

#### Scenario: Travelling away from the Q2 waste chute
- **WHEN** a print start, a lone X or Z home, or the bed soak test travels on a Q2 whose toolhead is behind the bed
- **THEN** the toolhead first moves straight forward to the bed's rear edge, Y270
- **AND** a lone X or Z home on another printer is unchanged

### Requirement: Chamber heating stays within the printer's cap
Where a printer profile sets `chamber_max_temp`, Valve Oil's chamber wait, the staggered start, and the bed soak test SHALL lower a higher chamber target to it, and the chamber wait SHALL wait for at most 3 °C below it. Printers without the value SHALL behave as before.

#### Scenario: A chamber target above the Q2's cap
- **WHEN** a print start or bed soak test asks a Q2 for a chamber above 65 °C
- **THEN** the chamber heats to 65 °C, as QIDI's Q2 `M141` does, and print start waits for no more than 62 °C

## MODIFIED Requirements

### Requirement: Filament cut with the nozzle cold
Valve Oil's configuration SHALL provide a console command that cuts the filament at the toolhead with Valve Oil's cutter sequence at any nozzle temperature, without changing the heater, and SHALL refuse it while a print is running or paused or a vendor Box task is running or paused. While the cut runs, Klipper's cold-extrusion check SHALL let extruder retracts through and SHALL still refuse extrusion below `min_extrude_temp`; outside the cut the check SHALL be unchanged.

#### Scenario: A cut with the nozzle cold
- **WHEN** the printer is idle and the nozzle is below `min_extrude_temp`
- **THEN** X and Y are homed first if either is not, then the cutter sequence runs, including its 4 mm extruder retract
- **AND** the acceleration and G-code state are restored afterwards, also when the cut ends with an error
- **AND** after the cut, extruder moves below `min_extrude_temp` are refused again

#### Scenario: Extrusion during a cold cut
- **WHEN** an extruder move that extrudes is queued during the cut with the nozzle below `min_extrude_temp`
- **THEN** it is refused as Klipper refuses cold extrusion

#### Scenario: A cut while the printer or Box is busy
- **WHEN** a print is running or paused, or a vendor Box task is running or paused at a failed step
- **THEN** the command refuses without moving, and the console says why

#### Scenario: A printer whose managed tree leaves out `cold_cut.cfg`
- **WHEN** Valve Oil is installed on a printer whose managed tree leaves out `cold_cut.cfg`, as the Q2's does
- **THEN** its configuration provides no cold cut command, and Klipper's cold-extrusion check is unchanged

### Requirement: Cuts never stop at the cutter
On every printer whose managed tree includes `cold_cut.cfg`, Valve Oil's cut and the stock-named cutter macro SHALL let their post-cut retract through the cold-extrusion check as the cold-cut command does, wherever they run, and SHALL move the toolhead off the cutter when a cut ends with an error.

#### Scenario: Any cut with the nozzle cold
- **WHEN** Valve Oil's cut or the stock-named cutter macro runs, by hand, while a print is paused, in a filament change, or in a vendor Box flow, with the nozzle below `min_extrude_temp`
- **THEN** its post-cut retract passes the cold-extrusion check as during the cold-cut command, and extrusion below `min_extrude_temp` is still refused

#### Scenario: A cut that ends with an error
- **WHEN** a cut ends with an error after the toolhead reached the cutter, and Klipper is not shut down
- **THEN** the toolhead still moves off the cutter to the cut's normal exit position before the error is reported

### Requirement: QIDI Box eject without an unneeded toolhead park
On every printer whose managed tree includes `box_eject.cfg`, Valve Oil's configuration SHALL keep the toolhead still during a QIDI Box eject that the vendor runs as its eject step alone, and SHALL leave the rest of that eject and every other vendor Box flow unchanged.

#### Scenario: A Box-only eject leaves the toolhead alone
- **WHEN** the vendor runs an eject as its eject step alone, such as with the Box hub clear
- **THEN** the toolhead neither homes nor parks
- **AND** the slot retract, hotend-off, extruder-disable, and flow completion are unchanged

#### Scenario: An eject that unloads first keeps the vendor park
- **WHEN** the vendor heats or unloads before ejecting
- **THEN** the eject parks over the waste chute as the vendor eject does

#### Scenario: Other flows and unrecognized controllers are unchanged
- **WHEN** a Box load, unload, or other vendor flow runs, or QIDI's Box controller lacks the traced flow structure
- **THEN** its G-code runs unchanged

### Requirement: Unknown QIDI Box filament IDs do not shut Klipper down
On every printer whose managed tree includes `box_filament_guard.cfg`, Valve Oil's configuration SHALL let a QIDI Box load, unload, or swap proceed when a saved filament ID is missing from the vendor filament database, using QIDI PLA Basic (`QFA00`) temperatures for that ID as the vendor does for saved IDs that are not strings, and SHALL refuse an external-spool filament update whose filament and vendor the database does not know, as the vendor does for a Box slot.

#### Scenario: A saved filament ID the database doesn't know
- **WHEN** a Box operation compares the temperatures of a saved filament ID that is missing from the vendor filament database, such as `filament_slot16 = 'None'`
- **THEN** the operation proceeds with QIDI PLA Basic temperatures for that ID instead of shutting Klipper down
- **AND** the console names the ID and says to set the slot's filament

#### Scenario: Known filament IDs are unchanged
- **WHEN** both compared filament IDs are in the vendor filament database
- **THEN** the vendor temperature comparison runs unchanged

#### Scenario: An unknown external-spool filament is refused
- **WHEN** the external spool's filament is set to a filament and vendor missing from the vendor filament database
- **THEN** neither its filament nor its color is saved
- **AND** the console says the external spool filament was not changed and names the filament

#### Scenario: Known external-spool filaments and Box slots are unchanged
- **WHEN** the external spool's filament is set to a known filament, or a Box slot's filament is set
- **THEN** the vendor update runs unchanged

#### Scenario: Unrecognized controllers are unchanged
- **WHEN** QIDI's Box controller lacks the traced filament database or external spool adapter
- **THEN** the corresponding vendor behavior is unchanged

### Requirement: QIDI Box unload of hub filament with no recorded slot
Valve Oil's configuration SHALL record which QIDI Box slot's own motion brought filament to the Box hub sensor, so that record survives a Box disconnect or Klipper restart. When the vendor Box unload would refuse because filament is at the hub while `last_load_slot` is `slot16` or missing, it SHALL log the Box state to `klippy.log` and SHALL name the hub's slot only from that record or from the only slot holding filament, never by guessing among several.

#### Scenario: A slot motion brings filament to the hub
- **WHEN** a slot's own motion starts with the hub sensor clear and ends with filament at it, such as the automatic slot load on insertion or a load
- **THEN** that slot is saved as `vo_box_hub_slot`
- **AND** a slot motion that ends with the hub clear clears it

#### Scenario: The recorded slot still has filament
- **WHEN** the vendor Box unload would refuse with `无法识别到已进料耗材`, and the recorded slot's inlet sensor detects filament
- **THEN** that slot is saved as `last_load_slot` before the vendor unload runs, so the vendor unload retracts it and the flow continues
- **AND** the console names the slot

#### Scenario: Only one slot holds filament
- **WHEN** the vendor Box unload would refuse, nothing usable is recorded, and every slot inlet sensor reports, with exactly one detecting filament
- **THEN** that slot is saved as `last_load_slot` and the vendor unload retracts it

#### Scenario: The slot cannot be told
- **WHEN** the vendor Box unload would refuse and neither rule above names a slot
- **THEN** the vendor refusal and flow pause are unchanged
- **AND** the console explains how to save the slot as `last_load_slot` and continue with `FLOW_RETRY`, and lists the slots with filament
- **AND** when no print is running or paused, the hotend target is set to 0

#### Scenario: Other unloads and unrecognized controllers are unchanged
- **WHEN** the hub is clear, `last_load_slot` names a Box slot, the Box adapter is not the USB adapter, or QIDI's Box controller lacks the traced flow structure
- **THEN** the vendor unload runs unchanged

#### Scenario: A printer whose managed tree leaves out `box_loaded_slot.cfg`
- **WHEN** the vendor Box unload runs on a printer whose managed tree leaves out `box_loaded_slot.cfg`
- **THEN** no slot is recorded for the hub, and the vendor Box unload is unchanged

### Requirement: Manual QIDI Box slot jog
On every printer whose managed tree includes `box_slot_jog.cfg`, Valve Oil's configuration SHALL provide a console command that moves one USB QIDI Box slot's filament a requested distance toward the toolhead or back toward the spool regardless of the slot, hub, and toolhead sensors and of saved Box state, and SHALL refuse it while a print is printing or a vendor Box task is moving. It SHALL run while a print is paused and while a vendor Box task is paused at a failed step.

#### Scenario: An idle jog
- **WHEN** the printer is idle and the command names a configured slot, a distance, and optionally a speed
- **THEN** that slot's motor moves the distance, positive toward the toolhead, with the extruder still
- **AND** the motor is handed back to the vendor Box code afterwards, disabled again if it was disabled
- **AND** saved vendor Box state is unchanged and no runout pause runs

#### Scenario: A jog while the printer or Box is busy
- **WHEN** a print is printing, or a vendor Box task is running and not paused
- **THEN** the command refuses without moving the slot

#### Scenario: A jog while a print or a failed Box step is paused
- **WHEN** a print is paused, or a vendor Box task is paused at a failed step, such as an unload that stopped with filament caught
- **THEN** the slot moves as for an idle jog and the motor is handed back afterwards, so `RESUME` or `FLOW_RETRY` carries on from the sensors

#### Scenario: A jog of the slot auto-feed is set up on
- **WHEN** a slot move of this command, an RFID spool turn, or a stranded-filament pull-back moves the slot the vendor's auto-feed is set up on
- **THEN** auto-feed on that slot's Box is stopped and the slot's step clock reset before the move, so no feed steps the slot during it
- **AND** when the vendor had auto-feed armed on that slot, it is armed again afterwards with the vendor's last arguments for it, except after a stranded-filament pull-back, and saved vendor Box state is unchanged
- **AND** a move of another slot leaves auto-feed as it is

#### Scenario: A jog changes the hub sensor
- **WHEN** a jog starts with the hub sensor clear and ends with filament at it, or ends with it clear
- **THEN** the hub record updates as it does for the slot's own vendor motion

#### Scenario: The vendor takes the motor during a jog
- **WHEN** the vendor Box code takes the slot motor before the jog ends
- **THEN** the motor is left with the vendor code
- **AND** the console reports an error that says to run `FIRMWARE_RESTART` before using the Box

### Requirement: QIDI Box unload and eject with the nozzle cold
Valve Oil's configuration SHALL run `UNLOAD_FILAMENT_CONTROL` and `EJECT_FILAMENT_CONTROL` of a Box slot or the external spool without heating the hotend while no print is running or paused, with `COLD=1` or no `COLD`, when the vendor flow has only heat, cut, unload, and eject steps of the Box or the external spool; `COLD=0` SHALL leave them unchanged. Cold extruder retracts SHALL pass as during a cold cut, and extrusion below `min_extrude_temp` SHALL still be refused.

#### Scenario: A cold unload or eject
- **WHEN** a Box slot's unload or eject runs with `COLD=1` or no `COLD`, no print is running or paused, and the nozzle is below `min_extrude_temp`
- **THEN** the vendor flow parks, cuts, retracts, and unloads or ejects without any `M109`, and finishes with the hotend off and without the vendor's post-heat dwell and wipe
- **AND** afterwards extruder moves below `min_extrude_temp` are refused again

#### Scenario: A cold external spool unload
- **WHEN** the external spool's unload runs with `COLD=1` or no `COLD`, and no print is running or paused
- **THEN** the vendor flow parks, cuts, retracts, and wipes without any `M109`, and finishes with the hotend off

#### Scenario: Retrying a cold flow
- **WHEN** a cold flow pauses at a failed step and `FLOW_RETRY` runs
- **THEN** the step reruns cold, without heating

#### Scenario: A flow with other steps
- **WHEN** the vendor chooses a flow with steps other than heat, cut, unload, and eject, such as one that loads
- **THEN** the flow runs and heats as the vendor's does, and with `COLD=1` the console says why it heats

#### Scenario: A heated unload or eject
- **WHEN** an unload or eject runs with `COLD=0`, during a print, or without `vo_cold_cut`, and gives no `COLD=1`
- **THEN** the vendor flow runs and heats as the vendor's does

#### Scenario: Cold during a print
- **WHEN** `COLD=1` is given while a print is running or paused
- **THEN** the command refuses without moving, and the console says why

#### Scenario: A printer whose managed tree leaves out `box_flow_recovery.cfg`
- **WHEN** a Box slot or the external spool is unloaded or ejected on a printer whose managed tree leaves out `box_flow_recovery.cfg`, as the Q2's does
- **THEN** the vendor flow runs unchanged and heats the hotend as QIDI's does

### Requirement: QIDI Box flow stop
Valve Oil's configuration SHALL let a vendor Box flow stop, from `FLOW_STOP` or the vendor's flow-stop endpoint, end the flow and return without blocking later G-code, SHALL turn the hotend off after stopping a flow only when no print is running or paused, and SHALL leave `FLOW_RETRY` unchanged. A vendor Box flow step that raises an error instead of failing SHALL leave the flow paused on that step, as a failed step does, so `FLOW_RETRY` and `FLOW_STOP` apply.

#### Scenario: Stopping a paused flow while idle
- **WHEN** `FLOW_STOP` runs while a vendor Box flow is paused at a failed step and no print is running or paused
- **THEN** the flow ends, the command returns, and later commands run
- **AND** the hotend target is set to 0 and the console says the flow stopped and the heater is off

#### Scenario: Stopping a flow during a print
- **WHEN** a vendor Box flow is stopped while a print is running or paused
- **THEN** the flow ends and the command returns
- **AND** the hotend target is unchanged and the console says the nozzle stays hot for the print

#### Scenario: Stopping with no flow
- **WHEN** `FLOW_STOP` runs with no vendor Box flow running or paused
- **THEN** nothing changes and the console says there is nothing to stop

#### Scenario: Stopping from the vendor endpoint
- **WHEN** the vendor flow-stop endpoint stops a flow
- **THEN** its G-code waits for any running G-code command as the vendor stop does, and the heater rule above applies

#### Scenario: A step raises an error
- **WHEN** a vendor Box flow step raises an error, such as `Communication timeout during homing` from a Box motor move
- **THEN** the flow is paused on that step with the hotend target unchanged, the console says `Step <step> failed. Pausing flow.`, and the error still reaches the command that ran the flow
- **AND** `FLOW_RETRY` reruns the step and `FLOW_STOP` ends the flow as for any paused flow

#### Scenario: A printer whose managed tree leaves out `box_flow_recovery.cfg`
- **WHEN** a vendor Box flow is stopped, or one of its steps raises an error on a printer whose managed tree leaves out `box_flow_recovery.cfg`, as the Q2's does
- **THEN** the vendor's flow stop and step handling are unchanged

### Requirement: QIDI Box filament stranded between the hub and the toolhead
When the USB Box hub sensor detects filament, the toolhead filament sensor does not, and no print is running or paused, Valve Oil configuration SHALL make `UNLOAD_FILAMENT_CONTROL` and `EJECT_FILAMENT_CONTROL` of the hub's slot pull that slot's filament back until the hub sensor clears, without heating the hotend and after stopping a paused vendor Box flow. Whenever neither the vendor command nor this recovery would move filament, the console SHALL say why.

#### Scenario: Naming the hub's slot
- **WHEN** an unload or eject runs in that state
- **THEN** the hub's slot is the recorded hub slot or `last_load_slot`, or else the only slot holding filament, each only while that slot's inlet detects filament, never a guess among several

#### Scenario: Unload of the stranded slot
- **WHEN** the operator unloads the hub's slot in that state
- **THEN** the slot retracts until the hub sensor clears, then far enough to park the filament in the Box, as the vendor's slot unload does
- **AND** `last_load_slot` becomes `slot16` if it named that slot, the slot's vendor state becomes loaded-in-Box, the hub record clears, and the console says the slot was unloaded

#### Scenario: Eject of the stranded slot
- **WHEN** the operator ejects the hub's slot in that state
- **THEN** the slot retracts until the hub sensor clears, then the vendor eject runs as its eject step alone

#### Scenario: The slot cannot be told, or another slot is requested
- **WHEN** the rules name no slot, name two different slots, or name a slot other than the requested one
- **THEN** nothing moves and the console gives the reason, the slots with filament or the slot to unload first, and how to proceed
- **AND** a paused vendor Box flow is stopped as `FLOW_STOP` would

#### Scenario: The hub filament is not the slot's
- **WHEN** the slot's inlet sensor clears before the hub sensor does, or the hub sensor still detects filament after 1500 mm
- **THEN** the retraction stops, saved slot state is unchanged, and the console reports an error that says to remove the filament by hand

#### Scenario: Unload with nothing past the hub
- **WHEN** a slot is unloaded with the hub and toolhead sensors both clear
- **THEN** nothing moves, instead of the vendor flow that runs no steps and parks the toolhead, and the console says the filament is already in the Box
- **AND** with no print running or paused, a paused vendor Box flow is stopped as `FLOW_STOP` would

#### Scenario: Prints, loaded toolheads, and unrecognized controllers are unchanged
- **WHEN** a print is running or paused, the toolhead sensor detects filament, a vendor Box flow is running, the Box adapter is not the USB adapter, or QIDI's Box controller lacks the traced flow structure
- **THEN** the vendor command runs unchanged, except that an unload with nothing past the hub does not run, as above, and an unload of stranded filament during a print does not run and the console says to resume or cancel the print first

#### Scenario: A printer whose managed tree leaves out `box_flow_recovery.cfg`
- **WHEN** filament is stranded between the Box hub and the toolhead on a printer whose managed tree leaves out `box_flow_recovery.cfg`, as the Q2's does
- **THEN** `UNLOAD_FILAMENT_CONTROL` and `EJECT_FILAMENT_CONTROL` run as the vendor's do, without this recovery

### Requirement: QIDI Box tool change only during a print
On every printer whose managed tree includes `box_flow_recovery.cfg`, Valve Oil's configuration SHALL run the vendor tool change, `T_MANAGER` as called by `T0`–`T15`, only while a print is running or paused. Otherwise it SHALL move nothing and the console SHALL say how to load a slot instead. During a print, a vendor tool-change step that raises an error instead of failing SHALL pause the tool-change flow on that step and pause the print, as a failed step does, unless Klipper has shut down.

#### Scenario: Tool change outside a print
- **WHEN** `T<n>` or `T_MANAGER T=<n>` runs with no print running or paused
- **THEN** no vendor Box flow starts, no heater target changes, and the console names the tool and says to use the QIDI Box card's Load or `LOAD_FILAMENT_CONTROL SLOT=<n>`

#### Scenario: Tool change during a print
- **WHEN** `T<n>` runs while a print is running or paused
- **THEN** the vendor tool change runs unchanged

#### Scenario: A tool-change step raises during a print
- **WHEN** a step of the vendor tool change raises an error during a print, such as `Communication timeout during homing` from a Box motor move, and Klipper has not shut down
- **THEN** the print pauses instead of ending, the tool-change flow is paused on that step, and the console names the tool, the step, and the error
- **AND** `RESUME` runs the vendor's resume, which finishes the tool change before printing continues

#### Scenario: The vendor tool change fails after a slot runs out
- **WHEN** the vendor tool change raises its `'loaded_stepper'` `AttributeError` after the loaded slot ran out, with `last_load_slot` naming a Box slot
- **THEN** the print pauses as above, and the console names the slot that ran out, says `RESUME` loads the new tool's slot, and says to put filament in the slot that ran out before the print needs it again

### Requirement: QIDI Box processor temperature
On every printer whose managed tree includes `box_mcu_temperature.cfg`, Valve Oil's configuration SHALL provide a temperature sensor named `BoxN_MCU` for the processor of each USB QIDI Box Klipper is configured with, numbered as that Box's MCU, and none when no Box is configured. These sensors SHALL set no temperature limits.

#### Scenario: One sensor per configured Box
- **WHEN** Klipper starts with zero to four USB Boxes configured
- **THEN** Fluidd's temperature card and graph show one `BoxN_MCU` sensor for each of them and no others

#### Scenario: A Box processor temperature never stops a print
- **WHEN** a Box processor temperature reads unusually high or low
- **THEN** the reading is reported and no shutdown or print error results from it

### Requirement: Optional QIDI Box link monitor evidence
On every printer whose managed tree includes `box_link_monitor.cfg`, the optional QIDI Box link monitor SHALL stay inert until its saved variable enables it. While enabled, it SHALL record each Box's reset reason labeled with the Box that reported it, link counters and print, heater, and Box processor temperature context for up to four Boxes, and, at the first link-failure line in `klippy.log`, each Box's recent sent and received messages with their times together with the kernel USB lines.

#### Scenario: Reset reasons name the reporting Box
- **WHEN** the monitor is enabled on a printer with two or more Boxes and Klipper connects
- **THEN** each Box's reset reason is recorded under that Box's name

#### Scenario: A link failure records what preceded it
- **WHEN** the monitor is enabled and `klippy.log` reports `Got EOF when reading from device`, `Timeout with MCU`, or `shutdown:`
- **THEN** the monitor log gains, once per Klipper connection, each Box's recent message history with host times, a clock reference for aligning them with kernel times, and the recent kernel USB lines

#### Scenario: Disabled monitor records nothing
- **WHEN** the monitor's saved variable is absent or false
- **THEN** no monitor log is written and printing is unaffected

### Requirement: Sweeping resonance test
On every printer whose managed tree includes `resonance_sweep.cfg`, Valve Oil's configuration SHALL run upstream Klipper's sweeping resonance test for `SHAPER_CALIBRATE` and `TEST_RESONANCES` unless the saved variable `vo_resonance_sweep` is false or the command passes `SWEEPING_PERIOD=0`, in which case the vendor test SHALL run unchanged.

#### Scenario: Changed vendor Klipper
- **WHEN** the vendor resonance tester, junction calculation, `M204`, or calibration-data normalization differs from the original this was written for
- **THEN** the vendor test stays in place and `klippy.log` says which code differs

#### Scenario: Default calibration
- **WHEN** `SHAPER_CALIBRATE` runs with no sweeping parameters and `vo_resonance_sweep` absent or true
- **THEN** the vendor vibration sweep runs with a slow 400 mm/s² back-and-forth of 1.2 s period added, along the tested axis only
- **AND** each move starts at the speed the previous one was planned to end at, with junctions planned as upstream does, for that run only
- **AND** that run's calibration data fades out below 10 Hz instead of being zeroed below 5 Hz
- **AND** the console names the test and its `ACCEL_PER_HZ`, `SWEEPING_PERIOD`, and `SWEEPING_ACCEL`

#### Scenario: Sweeping off
- **WHEN** `vo_resonance_sweep` is false, or the command passes `SWEEPING_PERIOD=0`
- **THEN** the vendor test runs with its own moves and calibration data, at the command's `ACCEL_PER_HZ` when given

#### Scenario: Default test beyond the acceleration limit
- **WHEN** a sweeping test needs more acceleration than `max_accel` and its command sets none of `ACCEL_PER_HZ`, `SWEEPING_ACCEL`, and `FREQ_END`
- **THEN** it runs at the largest whole `ACCEL_PER_HZ` that fits within `max_accel`
- **AND** the console says what it was lowered from and to

#### Scenario: Requested test beyond the acceleration limit
- **WHEN** a sweeping test needs more acceleration than `max_accel` and its command sets `ACCEL_PER_HZ`, `SWEEPING_ACCEL`, or `FREQ_END`
- **THEN** the command fails before any move and before the accelerometer starts measuring

#### Scenario: Failed run
- **WHEN** a move fails during a sweeping run
- **THEN** later moves are planned with the vendor junction calculation

#### Scenario: Q2 input shaper calibration
- **WHEN** `SHAPER_CALIBRATE` runs on a Q2
- **THEN** QIDI's Q2 range of 20 to 150 Hz runs at an `ACCEL_PER_HZ` of 130 instead of QIDI's 150, sweeping or not, which a sweeping run fits within `max_accel` 20000
- **AND** the command's own parameters are passed on, and its `FREQ_START`, `FREQ_END`, or `ACCEL_PER_HZ` replaces the Q2's
- **AND** uninstall puts back QIDI's Q2 `SHAPER_CALIBRATE`
- **AND** after a stopped home, `SHAPER_CALIBRATE` fails with "Home X, Y and Z first." before any move, and so does `TEST_RESONANCES` where the sweeping test is installed

### Requirement: Fast variable saves
On every printer whose managed tree includes `save_variables_fast.cfg`, Valve Oil's configuration SHALL make `SAVE_VARIABLE` and the vendor Box modules' own variable saves leave `saved_variables.cfg` and the saved values Klipper reports exactly as the vendor code would, without rewriting an unchanged file or re-reading it after a write. A completed write SHALL replace the file whole. Names and values whose round trip through the file is not exact SHALL use the vendor code unchanged.

#### Scenario: Unchanged value
- **WHEN** `SAVE_VARIABLE` stores the value a variable already has, such as print end resetting retained-filament state that is already reset
- **THEN** the file is not rewritten and the saved values are unchanged

#### Scenario: Changed value
- **WHEN** `SAVE_VARIABLE` stores a new value
- **THEN** the file contents and the saved values Klipper reports match what QIDI's handler produces

#### Scenario: Box print start and tool changes
- **WHEN** `box_extras` or `box2base` `save_variable`, or `box485` `_save_variable`, saves retry, runout, slot, and tool-change variables, most of them unchanged
- **THEN** only saves that change the file write it, and the file and saved values match what the vendor save produces, including a mixed-case name such as `BOX_DRYING_ROLL_ENABLE`

### Requirement: QIDI Box heater refresh
On every printer whose managed tree includes `box_heater_refresh.cfg`, Valve Oil's configuration SHALL make each USB QIDI Box heater resend an unchanged output at most about one second after the last one it sent, so that a Klipper main-loop stall of up to about three seconds does not let the Box MCU's 5 s heater limit expire. Other heaters, heater limits, and heater verification SHALL be unchanged.

#### Scenario: Steady Box heater through a host stall
- **WHEN** a Box heater holds a steady output, including full power, and Klipper's main loop stalls for up to about three seconds
- **THEN** the Box heater output is refreshed before its MCU limit expires and the Box stays connected

#### Scenario: Other heaters keep Klipper's timing
- **WHEN** the extruder, bed, or chamber heater holds a steady output
- **THEN** it is resent on Klipper's normal schedule

### Requirement: QIDI Box heater switching speed
On every printer whose managed tree includes `box_heater_refresh.cfg`, Valve Oil's configuration SHALL let the saved variable `vo_box_heater_pwm_cycle_time` set the PWM cycle time of every USB QIDI Box heater, from 0.01 s to 0.1 s and no longer than the heater sensor's report time, taking effect when Klipper next configures the Box MCUs. Without the variable, or with any other value, Box heaters SHALL keep QIDI's 0.1 s. Other heaters SHALL be unchanged.

#### Scenario: Faster Box heater switching
- **WHEN** `vo_box_heater_pwm_cycle_time` is `0.02` and Klipper restarts
- **THEN** each USB Box heater is configured with a 0.02 s cycle and the bed, chamber, and extruder heaters keep theirs

#### Scenario: Unusable setting
- **WHEN** `vo_box_heater_pwm_cycle_time` is missing, not a number, or outside 0.01 s to 0.1 s
- **THEN** Box heaters keep a 0.1 s cycle and `klippy.log` says why for a value that was set

### Requirement: Turning empty QIDI Box slots' spools while the Box heats
On every printer whose managed tree includes `box_spool_roll.cfg`, while a USB QIDI Box heater has a nonzero target, Valve Oil configuration SHALL turn each empty slot of that Box back 25 mm at 20 mm/s every 300 s, one slot at a time, starting 300 s after the target is set. A slot is empty only when its saved vendor state is `0`, it is neither `slot_sync` nor `last_load_slot`, and its inlet sensor reads no filament. Turns SHALL NOT hold back or reorder toolhead motion.

#### Scenario: Box heat on during a print
- **WHEN** a print runs from a Box slot with that Box's heater target set, and other slots of the Box hold spools with no filament fed
- **THEN** each of those slots turns its spool every 300 s, scheduled on the slot motor's own motion queue after every step Klipper has already generated, and the print does not pause or slow
- **AND** slots with filament at the inlet, parked at the hub, or loaded do not move

#### Scenario: Turning switched off or not due
- **WHEN** the Box heater target is 0, the print is paused, or a vendor Box task or tool change is running
- **THEN** no slot of that Box starts a turn

#### Scenario: The motor after a turn
- **WHEN** a turn has run
- **THEN** the slot motor is handed back to the vendor Box code, disabled again if it was disabled
- **AND** a motor the vendor Box code took during the turn stays enabled and gets its vendor kinematics back once the vendor's moves have run

### Requirement: Box heater sensors stop polling after a shutdown
On every printer whose managed tree includes `box_heater_refresh.cfg`, once Klipper has shut down, a failed read of a Box heater's AHT20 SHALL stop that sensor's polling instead of raising, so Klipper stays in its shutdown state with the original reason. While Klipper is not shut down, sensor read errors SHALL propagate unchanged.

#### Scenario: Box stays connected through a shutdown
- **WHEN** Klipper shuts down while a Box running the shutdown-fix firmware stays connected and refuses sensor reads
- **THEN** Klipper remains in its shutdown state showing the original reason and does not restart itself

