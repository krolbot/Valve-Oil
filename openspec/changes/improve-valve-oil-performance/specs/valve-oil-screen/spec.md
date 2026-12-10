# Spec Delta

## ADDED Requirements

### Requirement: Screen control input has finite file semantics
When `VO_SCREEN_CONTROL` names a regular file, the VO screen SHALL consume its valid control lines once and then stop reading it. When it names a FIFO, the VO screen SHALL wait without polling for a writer, consume each writer through end-of-file, and wait for a later writer. Invalid lines SHALL retain their existing handling.

#### Scenario: A regular control file drives a measurement
- **WHEN** `VO_SCREEN_CONTROL` names a regular file containing N valid control lines
- **THEN** the VO screen emits exactly N corresponding control events
- **AND** it performs no further read or event work after reaching end-of-file

#### Scenario: FIFO writers arrive separately
- **WHEN** `VO_SCREEN_CONTROL` names a FIFO and one writer closes before another writer connects
- **THEN** the VO screen consumes each writer's lines once
- **AND** it blocks without consuming CPU or emitting events between writers

#### Scenario: A control input wakes the screen
- **WHEN** a scripted control event wakes a sleeping screen
- **THEN** the waking event does not also activate the control that was under it
- **AND** subsequent scripted taps preserve the same press and release behavior as touchscreen taps
