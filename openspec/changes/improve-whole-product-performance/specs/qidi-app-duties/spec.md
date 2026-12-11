# Spec Delta

## ADDED Requirements

### Requirement: Related QIDI file queries share one inventory
When QIDI requests file list and statistics for the same unchanged folder within one short request window, Valve Oil SHALL answer both from one fresh inventory of that folder. The answers SHALL preserve current schemas, ordering, USB and symlink behavior, malformed-file tolerance, and freshness after filesystem change.

#### Scenario: List and statistics are requested together
- **WHEN** QIDI requests file list and statistics for the same unchanged folder within the sharing window
- **THEN** both answers are derived from one fresh folder inventory

#### Scenario: The folder changes between requests
- **WHEN** the folder contents change before a later list or statistics request
- **THEN** the later answer is derived from a fresh inventory and reflects the change

#### Scenario: The folder contains an invalid entry
- **WHEN** an entry cannot be parsed under the existing file rules
- **THEN** list and statistics preserve the current malformed-entry behavior without failing the complete request
