# Spec Delta

## MODIFIED Requirements

### Requirement: Startup tag read waits for the vendor Box controller
Valve Oil's configuration SHALL keep `INIT_RFID_READ` from raising an internal error when it runs before the vendor Box controller's ready callback, by running the vendor command once the controller has its saved variables and Box adapter. If the controller has neither within 60 seconds, or Klipper shuts down first, the read SHALL be left out and logged. Normal startup SHALL NOT invoke a full-slot read automatically.

#### Scenario: Startup read runs before the controller is ready
- **WHEN** an operator or another explicit caller runs `INIT_RFID_READ` before the vendor Box controller's ready callback has run
- **THEN** Klipper does not shut down
- **AND** the vendor `INIT_RFID_READ` runs once after the controller is ready

#### Scenario: Controller is ready
- **WHEN** an operator or another explicit caller runs `INIT_RFID_READ` after the vendor Box controller's ready callback
- **THEN** the vendor command runs at once, unchanged

#### Scenario: Normal startup with unreadable tags
- **WHEN** Klipper becomes ready with one or more occupied Box slots whose tags QIDI cannot read
- **THEN** startup does not enqueue a full-slot `INIT_RFID_READ`
- **AND** unrelated G-code sent after ready is not held behind a startup tag scan
- **AND** a slot insertion, QIDI's normal slot-read path, or an explicit read still updates that slot as before

## ADDED Requirements

### Requirement: Full garbage collection stays off the active print path
Valve Oil's Klipper SHALL defer a generation-2 garbage collection requested while `print_stats.state` is `printing` until the print pauses, ends, or fails. Lower generations SHALL continue to run, and the deferred collection SHALL run at the first non-printing opportunity without changing print state or motion.

#### Scenario: Full collection becomes due during a print
- **WHEN** generation-2 collection becomes due while a print is actively printing
- **THEN** Klipper records it as deferred and continues the print without running that collection in the reactor pass
- **AND** generation-0 and generation-1 collection continue under their existing policy

#### Scenario: The print leaves its active state
- **WHEN** a generation-2 collection is deferred and the print pauses, ends, or fails
- **THEN** Klipper runs the deferred collection at the first reactor-idle opportunity
- **AND** the collection changes no printer, heater, motion, or print state

### Requirement: Automatic unknown-tag reports do not block tag reads
An automatic report for an unknown or unusable spool tag SHALL be written after the tag callback returns, through one bounded serial writer. Reports SHALL remain unique and redacted, and an explicit `VO_BOX_RFID_REPORT` SHALL still answer only after its requested report is saved.

#### Scenario: Several unknown tags arrive while storage is slow
- **WHEN** automatic reads encounter distinct unknown tags faster than their reports can be written
- **THEN** each tag callback returns without waiting for file serialization
- **AND** the bounded writer saves at most one redacted report per distinct tag in deterministic order
- **AND** exhausting the bound is logged without delaying or changing the tag result

#### Scenario: Operator asks for a report
- **WHEN** an operator runs `VO_BOX_RFID_REPORT` and completes the requested read
- **THEN** the command answers only after its report has been saved
- **AND** the report and console response preserve the existing redaction and filename behavior

## REMOVED Requirements

### Requirement: Startup tag read during an install

**Reason**: Normal startup no longer invokes a full-slot read, so an install-only marker that suppresses that startup call has no behavior left to guard.

**Migration**: Remove the package-owned marker and its installer/runtime handling. Explicit `INIT_RFID_READ`, normal slot reads, and per-slot operator actions remain available and do not depend on the marker.
