# Spec Delta

## ADDED Requirements

### Requirement: Z second-home disagreement is bounded
When a printer uses the QIDI Z second-home validation, it SHALL perform no more than the configured number of retry attempts after the first validation touch. Each attempt SHALL retain the two-touch validation and the allowed disagreement threshold; exhausting the limit SHALL report homing failure instead of starting another attempt.

#### Scenario: Persistent disagreement reaches the retry limit
- **WHEN** every two-touch Z validation exceeds the allowed disagreement
- **THEN** homing stops after the configured retry count and reports the failure

#### Scenario: A retry validates Z
- **WHEN** a later two-touch Z validation falls within the allowed disagreement before the limit
- **THEN** Z homing completes using the validated result
