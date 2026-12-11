# Spec Delta

## ADDED Requirements

### Requirement: Visible light previews have a bounded update rate
An animated Home light preview SHALL update only while visible, SHALL stop during printing, SHALL respect the user's reduced-motion preference, and SHALL not draw more than 30 preview frames per second. The selected light effect and live printer light behavior SHALL remain unchanged.

#### Scenario: An animated preview is visible
- **WHEN** an animated light preview is visible on Home and the printer is not printing
- **THEN** the preview updates at no more than 30 frames per second

#### Scenario: The preview leaves the viewport
- **WHEN** the animated light preview is no longer visible
- **THEN** its preview updates stop until it becomes visible again

#### Scenario: Reduced motion is requested
- **WHEN** the user requests reduced motion
- **THEN** the light preview remains still while the selected effect remains available

#### Scenario: Printing starts
- **WHEN** printing starts while Home shows an animated light preview
- **THEN** the preview stops updating without changing the printer's selected light effect
