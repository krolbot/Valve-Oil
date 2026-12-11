from __future__ import annotations

import unittest

from installer.runtime import klipper_cfg
from installer.runtime.manifest import load_manifest, patch_applies_to_firmware
from installer.tests.helpers import REPO_ROOT


class StartupRfidPatchTests(unittest.TestCase):
    def test_every_supported_stock_variant_removes_only_the_startup_read_and_restores_exactly(self):
        manifest = load_manifest(REPO_ROOT / "installer/package.yaml")
        patches = manifest.patches.delete_lines
        self.assertEqual({patch.id for patch in patches}, {"startup_rfid_read", "startup_rfid_read_in_box_guard"})

        for firmware in manifest.firmware.supported:
            with self.subTest(firmware=firmware):
                active = [patch for patch in patches if patch_applies_to_firmware(patch, firmware)]
                self.assertEqual(len(active), 1)
                patch = active[0]
                printer = manifest.printer_for_firmware(firmware)
                self.assertIsNotNone(printer)
                assert printer is not None
                path = REPO_ROOT / "installer" / printer.stock_snapshot(firmware) / patch.file
                stock = path.read_text(encoding="utf-8")
                self.assertTrue(patch_applies_to_firmware(patch, firmware))
                self.assertEqual(klipper_cfg.line_value(stock, patch.section, patch.line), patch.line)
                installed = klipper_cfg.delete_line(stock, patch.section, patch.line)
                self.assertEqual(installed.count(patch.line), 0)
                self.assertEqual(
                    klipper_cfg.add_line(installed, patch.section, patch.line, after=patch.after), stock
                )


if __name__ == "__main__":
    unittest.main()
