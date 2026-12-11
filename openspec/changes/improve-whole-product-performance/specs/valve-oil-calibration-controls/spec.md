# Spec Delta

## ADDED Requirements

### Requirement: Bed-soak history is loaded in bounded pages
Bed setup SHALL load only the latest runs needed for its summary. The Past runs view SHALL load the first page when opened and SHALL load older pages only on operator request. New and live runs SHALL still appear promptly, and each page SHALL preserve the current ordering and details.

#### Scenario: Bed setup opens
- **WHEN** the operator opens Bed setup
- **THEN** the summary is built from the latest required runs without loading the complete archive

#### Scenario: Past runs opens
- **WHEN** the operator opens Past runs
- **THEN** the latest page is shown without loading all older runs

#### Scenario: The operator requests older runs
- **WHEN** the operator asks for more Past runs
- **THEN** the next bounded page is appended in the same order with the same run details

#### Scenario: A live run changes
- **WHEN** a current bed-soak run produces new live data
- **THEN** the visible current run updates without waiting for another history page
