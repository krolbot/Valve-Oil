# Client parity vectors

Versioned data-only examples for contracts that are independently implemented by Valve Oil UI, the VO screen, and the pinned Fluidd fork. They are test input, not a generated SDK or a runtime dependency.

- `status-v1.json`: status parser edges, blockers, unknown values, and forward-compatible fields.
- `filament-v1.json`: QIDI filament parsing, editing, and importing.
- `motion-v1.json`: exact move/extrude G-code, including fractional and boundary values.
- `manifest.json`: applicable consumers, explicit exclusions, and the pinned Fluidd commit.

Validate structure and the package pin:

```sh
python3 scripts/check_client_parity.py
```

Also validate the applicable status and filament cases against a clean checkout of the pinned Fluidd commit:

```sh
python3 scripts/check_client_parity.py --fluidd /path/to/fluidd
```

The checker only reads the Fluidd checkout. Valve Oil UI and VO screen consume the same files in their existing test suites.
