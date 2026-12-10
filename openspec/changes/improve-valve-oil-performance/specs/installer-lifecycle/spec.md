# Spec Delta

## ADDED Requirements

### Requirement: Read-only status consumers share live-state work
The status service SHALL coalesce concurrent read-only live-printer queries for no longer than one Klipper status tick and SHALL keep the remainder of each response independently current. Every mutating action SHALL perform its own fresh authoritative admission check and SHALL NOT use a read-only snapshot for safety decisions.

#### Scenario: Several status surfaces poll together
- **WHEN** Fluidd, Valve Oil UI, or the VO screen request status within the same Klipper status tick
- **THEN** their read-only responses share at most one underlying live-printer query
- **AND** each response preserves the existing schema, job progress, installer state, error, and unknown-value behavior

#### Scenario: A print or heater starts after the last read
- **WHEN** printer state changes after a read-only status response and a client asks for an update, switch, uninstall, or other mutating action
- **THEN** the action checks the current authoritative state
- **AND** it preserves every existing busy, print, heater, installer-lock, and firmware-update refusal

#### Scenario: A live query fails
- **WHEN** Moonraker disconnects, restarts, times out, or returns an error while read-only callers are coalesced
- **THEN** all affected callers receive the existing fallback or unknown result
- **AND** that failure is not reused after the coalescing interval or after the connection recovers
