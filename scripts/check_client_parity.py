#!/usr/bin/env python3
"""Validate the data-only client parity corpus and its pinned Fluidd subset."""

from __future__ import annotations

import argparse
import json
from pathlib import Path
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
CONTRACT = ROOT / "openspec" / "contracts" / "client-parity"
PIN = ROOT / "installer" / "package.yaml"


def load(name: str):
    with (CONTRACT / name).open(encoding="utf-8") as handle:
        return json.load(handle)


def validate_data() -> str:
    manifest = load("manifest.json")
    if manifest.get("schema") != 1:
        raise SystemExit("client parity manifest schema is not 1")
    expected = {"status-v1.json", "filament-v1.json", "motion-v1.json"}
    if set(manifest.get("contracts", {})) != expected:
        raise SystemExit("client parity manifest does not name exactly the versioned contracts")
    for name in sorted(expected):
        data = load(name)
        if data.get("schema") != 1:
            raise SystemExit(f"{name}: schema is not 1")
        cases = data.get("cases")
        if cases is not None:
            ids = [case.get("id") for case in cases]
            if not ids or any(not isinstance(case_id, str) or not case_id for case_id in ids):
                raise SystemExit(f"{name}: every case needs an id")
            if len(ids) != len(set(ids)):
                raise SystemExit(f"{name}: duplicate case id")
    pin = manifest.get("pinned_fluidd")
    if not isinstance(pin, str) or not re.fullmatch(r"[0-9a-f]{40}", pin):
        raise SystemExit("manifest pinned_fluidd is not a full Git commit")
    package = PIN.read_text(encoding="utf-8")
    version = re.search(r"^\s+version: v[^\n]*-([0-9a-f]{7,40})\s*$", package, re.MULTILINE)
    if version is None or not pin.startswith(version.group(1)):
        raise SystemExit("installer Fluidd version does not match the client parity pin")
    return pin


def validate_fluidd(fluidd: Path, pin: str) -> None:
    head = subprocess.run(
        ["git", "-C", str(fluidd), "rev-parse", "HEAD"],
        check=True,
        capture_output=True,
        text=True,
    ).stdout.strip()
    if head != pin:
        raise SystemExit(f"Fluidd HEAD is {head}, expected {pin}")
    sources = [fluidd / "src" / "util" / "vo-status.ts", fluidd / "src" / "util" / "qidi-filament-config.ts"]
    if not all(path.is_file() for path in sources):
        raise SystemExit("Fluidd checkout lacks the applicable client sources")
    tsc = ROOT / "ui" / "node_modules" / ".bin" / "tsc"
    if not tsc.is_file():
        raise SystemExit("ui dependencies are required for --fluidd (run npm ci in ui)")
    with tempfile.TemporaryDirectory(prefix="client-parity-") as temp_name:
        temp = Path(temp_name)
        subprocess.run(
            [
                str(tsc),
                "--target", "ES2022",
                "--module", "ES2022",
                "--moduleResolution", "bundler",
                "--skipLibCheck",
                "--outDir", str(temp),
                *map(str, sources),
            ],
            check=True,
        )
        runner = temp / "check.mjs"
        runner.write_text(
            """import fs from 'node:fs'
import assert from 'node:assert/strict'
import * as statusApi from './vo-status.js'
import * as filamentApi from './qidi-filament-config.js'

const read = path => JSON.parse(fs.readFileSync(path, 'utf8'))
const partial = (actual, expected, path = '') => {
  if (expected === null || typeof expected !== 'object') return assert.equal(actual, expected, path)
  assert.ok(actual !== null && typeof actual === 'object', path)
  for (const [key, value] of Object.entries(expected)) partial(actual[key], value, `${path}.${key}`)
}
const status = read(process.argv[2])
for (const test of status.cases) {
  const actual = statusApi.parseVoStatus(test.input)
  test.expected === null ? assert.equal(actual, null, test.id) : partial(actual, test.expected, test.id)
}
const corpus = read(process.argv[3])
const parsed = filamentApi.parseQidiFilamentConfig(JSON.stringify(corpus.base))
assert.ok(parsed)
assert.deepEqual(filamentApi.qidiFilamentRows(parsed), corpus.expected_rows)
for (const text of corpus.invalid) assert.equal(filamentApi.parseQidiFilamentConfig(text), null)
const edited = filamentApi.setQidiFilament(parsed, corpus.edit.draft, { previousKey: corpus.edit.previous_key })
assert.deepEqual(edited[corpus.edit.expected_key], corpus.edit.expected_entry)
assert.deepEqual(filamentApi.diffQidiFilamentImport(parsed, corpus.import.candidate), corpus.import.expected_diff)
const imported = filamentApi.applyQidiFilamentImport(parsed, corpus.import.candidate, corpus.import.selected)
assert.deepEqual(Object.keys(imported), corpus.import.expected_keys)
""",
            encoding="utf-8",
        )
        subprocess.run(
            [
                "node",
                str(runner),
                str(CONTRACT / "status-v1.json"),
                str(CONTRACT / "filament-v1.json"),
            ],
            check=True,
        )


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--fluidd", type=Path)
    args = parser.parse_args()
    pin = validate_data()
    if args.fluidd is not None:
        validate_fluidd(args.fluidd.resolve(), pin)
    print(f"client parity: schema 1, Fluidd {pin}, " + ("subset passed" if args.fluidd else "pin passed"))


if __name__ == "__main__":
    main()
