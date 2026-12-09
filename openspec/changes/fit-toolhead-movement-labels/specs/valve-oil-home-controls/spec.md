# Spec Delta

## ADDED Requirements

### Requirement: Home movement actions contain their complete labels
Home's movement controls SHALL contain their complete localized labels within their buttons without clipping, abbreviation, smaller typography or overlap with the jog wheel and Z controls.

#### Scenario: A long label in the movement column
- **WHEN** a movement action's localized label is wider than the column's minimum width
- **THEN** the column accommodates the label's words, allowing wrapping between words
- **AND** all movement controls remain inside the card at supported phone and touchscreen widths

#### Scenario: Movement without homing is toggled
- **WHEN** the operator enables or disables movement without homing
- **THEN** the full label remains contained in either state
- **AND** the existing confirmation, movement commands and print/pause restrictions remain unchanged
