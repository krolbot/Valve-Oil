# firmware-artifacts Specification

## Purpose
Generate narrowly patched Max 4 firmware artifacts while preserving vendor components outside the approved fix.

## Requirements

### Requirement: Firmware generation is bound to a known release
The generator SHALL accept only the supported vendor archive and THR image, preserve the input, reject existing output destinations, and emit separately identified artifacts with checksums and provenance. Unknown, modified, or already-patched inputs MUST fail without producing a firmware package.

#### Scenario: Known release produces traceable artifacts
- **WHEN** the operator supplies the recognized vendor archive and a new output destination
- **THEN** generation produces a patched firmware ZIP, standalone THR image, checksums, and a provenance report identifying the input and output hashes
- **AND** the original archive remains unchanged

#### Scenario: Unsafe input or destination is rejected
- **WHEN** the input is unrecognized, modified, already patched, or the destination already exists
- **THEN** generation fails without overwriting existing data or emitting a firmware package

### Requirement: THR changes are limited to the FIFO correction and its version
The generated THR SHALL request another task when the LIS2DW FIFO holds samples and rearm polling when it is empty, preserving scheduler wake semantics. Its dictionary SHALL differ from stock only in the version, with matching `identify` lengths. The package MUST keep every other payload, the firmware manifest, and internal filenames. Generation MUST NOT flash hardware or invoke the installer.

#### Scenario: FIFO handling changes without replacing vendor components
- **WHEN** a recognized package is patched and verified
- **THEN** the THR differs only at the approved instruction edits and its data dictionary, and handles empty and nonempty FIFO states correctly
- **AND** sample reporting and overflow accounting remain intact
- **AND** the dictionary the THR serves through `identify` is identical to stock apart from the version
- **AND** all other archive members are byte-identical to the input

### Requirement: Each THR image has its own patch manifest
The THR fix SHALL be generated from one of QIDI's THR images with that image's own patch manifest: `02.02.01.08` for the Max 4, Plus 5, and Q2, versioned `02.02.01.08-valve-oil.1`, or `02.02.01.09` for the Smart 5, versioned `02.02.01.09-valve-oil.1`.

#### Scenario: Smart 5 THR image
- **WHEN** QIDI's Smart 5 `02.02.01.09` THR image is patched with the Smart 5 manifest
- **THEN** the result reports `02.02.01.09-valve-oil.1` and differs from QIDI's image only in the FIFO correction and the version

#### Scenario: Q2 THR image
- **WHEN** a Q2 on firmware `01.01.03.04`, whose package carries the same `02.02.01.08` THR image as the Max 4's, has its THR brought to its pinned image
- **THEN** the pinned image is the `02.02.01.08-valve-oil.1` build from `max4-thr-valve-oil-v1.json`

### Requirement: Box changes are limited to the shutdown fix, RFID commands, reader wait bound, tag read status, and auto-feed fixes
The Box image SHALL be generated only from the pinned stock `02.03.01.21` application. It SHALL differ from it only in the shutdown fix, the RFID commands, the reader wait bound, the tag read status, the auto-feed fixes, the handler bodies and command-table entries that hold their code, and its data dictionary. The bundle MUST NOT contain a QIDI Box image; the installer generates the patched image on the printer.

#### Scenario: Patched Box handles a shutdown
- **WHEN** a Box running the patched image shuts down
- **THEN** it completes its shutdown handlers and reports the original shutdown reason instead of re-entering shutdown

#### Scenario: Reader stops answering during an exchange
- **WHEN** a Box reader stops raising its interrupt bits at any exchange of any RFID command or of QIDI's card poll, including a tag read that runs several exchanges and a task loop pass that runs several commands or both readers
- **THEN** every reader wait in that pass ends 200 ms after the Box last reloaded its watchdog, as the reader's own timer timeout does, with error `0x20` and nothing received, and the Box keeps running instead of being reset by its watchdog
- **AND** while the reader answers, every command and the card poll behave exactly as stock, also in a pass that starts 100 ms after the reload

#### Scenario: Auto-feed with the slot motor idle
- **WHEN** the buffer signal asks for filament and the bound slot stepper has no steps to run
- **THEN** the feed runs exactly as stock, with the same messages at the same clocks and the same step clock afterwards

#### Scenario: Auto-feed behind a slot move Klipper queued ahead
- **WHEN** the buffer signal asks for filament while the bound slot stepper still has steps to run
- **THEN** no feed starts until the stepper has none left, a feed ends only once its own steps have run, and the Box's move queue holds at most one feed's chunks

#### Scenario: Auto-feed armed again or moved to another slot during a feed
- **WHEN** `mcb_auto_start` or `mcb_config_stepper` arrives while a feed runs, has all its steps queued, or is being aborted
- **THEN** the feed's queued steps are dropped, the slot's step clock and direction are put back to those saved when the feed started, and the slot motor is switched off, before the command does what it does on stock

#### Scenario: Auto-feed aborted once a feed's steps are all queued
- **WHEN** `mcb_auto_abort` arrives while a feed has all its steps queued
- **THEN** the feed is stopped and its slot's step clock put back as for a feed still queuing steps, and auto-feed is left disarmed

#### Scenario: Move queue full
- **WHEN** a step or PWM command finds no free move slot
- **THEN** the Box reports `Move queue overflow`, drops that command as stock does, and leaves interrupts masked or unmasked as they were before the command

### Requirement: Box RFID commands replace QIDI's unused reader commands
The `fm17550_select` and `fm17550_transceive` handlers built from `firmware/box-rfid/` SHALL replace the bodies of QIDI's `fm17550_write_card_cb`, `fm17550_init_cb`, and `fm17550_read_regs_cb`, and commands whose old bodies hold new code MUST be dispatched to `debug_nop`. The data dictionary SHALL differ from stock only in those commands and responses, without `sdio_set_speed` and `sdio_read_data_buffer`, and the version `02.03.01.21-valve-oil.5`, with matching `identify` length constants.

#### Scenario: Select reports any ISO14443A tag
- **WHEN** the host sends `fm17550_select` for a reader with a tag in its field, including a tag halted by an earlier read
- **THEN** the Box wakes the tag with WUPA, selects it through every cascade level, and returns status 1 with its ATQA, UID bytes, and SAK
- **AND** with no tag it returns status 0, and with an unresponsive reader status 2

#### Scenario: Transceive runs one reader exchange
- **WHEN** the host sends `fm17550_transceive` with Transceive or MFAuthent and a frame of 1 to 32 bytes
- **THEN** the Box runs that exchange on the selected tag and returns the reader's error flags, Status2, the received bit count, and at most 44 received bytes
- **AND** any other reader command or frame length is refused without touching the reader

#### Scenario: QIDI's read is unchanged
- **WHEN** QIDI's host software reads a tag with `fm17550_read_card_cb` and the tag's block 4 is read
- **THEN** the Box behaves exactly as stock

#### Scenario: QIDI's read fails after the select
- **WHEN** QIDI's host software reads a tag with `fm17550_read_card_cb`, the tag is selected, and the login to block 4 or its read gets no answer
- **THEN** the Box answers status 0 with 16 zero bytes, as when no tag is selected, instead of status 1 with data from an earlier read

### Requirement: Mainboard changes are limited to the closed-loop reply fix
The Max 4 mainboard image SHALL be generated only from the pinned stock `02.01.01.12` application and SHALL differ from it only in its closed-loop reply-length lookup, the dictionary version `02.01.01.12-valve-oil.1` with matching `identify` lengths, and the lookup placed in the space the recompressed dictionary frees. The lookup MUST list only function codes whose driver replies have one fixed length. The bundle MUST NOT contain a QIDI mainboard image.

#### Scenario: Listed replies reach the host on their last byte
- **WHEN** a closed-loop driver reply with a listed function code arrives at a mainboard running the patched image
- **THEN** the mainboard forwards it to the host as soon as its last byte is parsed, instead of after 50 ms of bus silence
- **AND** the data dictionary it serves is identical to stock apart from the version

#### Scenario: Patched image comes from the board's own readback
- **WHEN** the mainboard fix is installed
- **THEN** the patched image is generated on the printer from the mainboard's verified stock readback

#### Scenario: Other replies are unchanged
- **WHEN** a reply with any other function code, malformed bytes, or noise arrives
- **THEN** the patched mainboard forwards exactly what stock forwards, at the same time
