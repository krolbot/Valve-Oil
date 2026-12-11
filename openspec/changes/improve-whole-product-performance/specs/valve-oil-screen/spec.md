# Spec Delta

## ADDED Requirements

### Requirement: Time-sorted file folders avoid per-reply full reordering
The VO screen SHALL keep metadata retrieval concurrency bounded and SHALL present the exact requested time order once metadata for the visible folder is resolved. It SHALL not rebuild the complete folder order after every individual metadata response, including while printing.

#### Scenario: Metadata replies arrive for an idle printer
- **WHEN** a large folder is sorted by time and metadata replies arrive
- **THEN** the screen avoids a complete reorder for every reply and produces the exact final time order

#### Scenario: Metadata replies arrive while printing
- **WHEN** a large folder is sorted by time while printing and metadata replies arrive one at a time
- **THEN** the screen avoids a complete reorder for every reply and produces the exact final time order

#### Scenario: The operator leaves the folder
- **WHEN** the operator leaves a folder before all metadata replies arrive
- **THEN** stale replies do not change the newly visible folder order
