# Spec Delta

## ADDED Requirements

### Requirement: LED previews animate only while visible
Home SHALL keep the Fans and Lights panes mounted at the same size, but an LED preview in a hidden pane SHALL draw once and then perform no animation-frame or style-update work until visible. Visible decorative previews SHALL update at no more than 15 frames per second, and reduced-motion previews SHALL remain static.

#### Scenario: Fans is the active pane
- **WHEN** the operator leaves the Fans pane selected for five seconds
- **THEN** hidden Lights previews do not mutate their cell styles or schedule a continuing animation loop
- **AND** the card and surrounding cards keep the same size and position

#### Scenario: Lights is the active pane
- **WHEN** the operator selects Lights and reduced motion is not requested
- **THEN** each visible preview continues to show its selected effect, speed, direction, color, and brightness
- **AND** decorative updates occur no more than 15 times per second

#### Scenario: Reduced motion is requested
- **WHEN** the browser reports `prefers-reduced-motion: reduce`
- **THEN** every LED preview remains static in either pane
- **AND** the light controls and printer commands remain unchanged
