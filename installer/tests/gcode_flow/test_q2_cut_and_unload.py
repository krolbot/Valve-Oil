"""The Q2's cold cut and the touchscreen's unload and load (M603, M604) between prints. The cut is QIDI's Q2 cut, two
presses at the front-left cutter moving no filament, run through Valve Oil's cold cut. QIDI's Q2 M603 and M604 started
with _CG28, a full home that probes Z at the bed's centre, onto a part still on the plate after a print."""
from __future__ import annotations

import unittest

from installer.tests.gcode_flow import checks
from installer.tests.gcode_flow.printer import FlowPrinter
from installer.tests.gcode_flow.qidi import EMPTY_SLOT, BoxSetup

LOADED = dict(boxes=1, enable_box=1, tools={0: "slot0"}, loaded_slot="slot0", current_tool=0)
EXTERNAL = dict(boxes=1, enable_box=0, tools={0: "slot0"}, loaded_slot=EMPTY_SLOT, hub=None)
CHUTE = (85., 287.5)
# QIDI's Q2 cut moves at up to F15000.
QIDI_TOP_SPEED = 15000. / 60.


class Q2CutAndUnloadTests(checks.FlowTestCase):
    def printer(self, box, at, homed):
        printer = FlowPrinter("q2", box=box)
        printer.idle(at=at, homed=homed)
        printer.toolhead.extruder.heater.targets.clear()
        return printer

    def assert_z_never_homed(self, printer):
        self.assertEqual([c.line for c in printer.trace
                          if c.name.upper().startswith("G28") and "Z" in c.line.upper().split()[1:]], [])
        self.assertNotIn("_CG28", [c.name.upper() for c in printer.trace])
        self.assertNotIn("z", printer.toolhead.homed)

    def assert_x_moves_in_front_of_the_pocket(self, printer):
        """Behind Y270 the toolhead fits only in line with the chute, so the cut enters and leaves the pocket
        along Y."""
        for move in printer.toolhead.moves:
            if move.start[0] != move.end[0]:
                self.assertLessEqual(max(move.start[1], move.end[1]), 270., move)
        checks.assert_rear_moves_around_the_chute(self, printer)

    def test_the_cut_presses_twice_cold_and_never_homes_z(self):
        """VO_CUT_FILAMENT with the nozzle cold and Z not homed, from the chute's pocket and from over the bed:
        QIDI's two presses to X-0.5, no filament moved, no faster than QIDI's moves, and off the cutter to X15."""
        for name, at in (("from the chute", (*CHUTE, 30.)), ("from the bed", (150., 150., 30.))):
            with self.subTest(start=name):
                printer = self.printer(BoxSetup(), at, homed=False)
                printer.toolhead.set_position([*at, 0.], homing_axes=(0, 1))
                printer.trace.clear()
                printer.toolhead.moves.clear()
                printer.command("VO_CUT_FILAMENT")
                checks.assert_no_errors(self, printer)
                self.assert_z_never_homed(printer)
                moves = printer.toolhead.moves
                self.assertEqual(checks.cuts(printer), 1)
                self.assertEqual([t for t in printer.toolhead.extruder.heater.targets if t > 0], [])
                self.assertEqual({move.end[3] - move.start[3] for move in moves}, {0.})
                self.assertEqual({move.end[2] for move in moves}, {at[2]})
                self.assertEqual(sum(1 for move in moves if move.end[:2] == (-.5, .5)), 2)
                self.assertEqual(moves[-1].end[:2], (15., .5))
                self.assertLessEqual(max(move.speed for move in moves), QIDI_TOP_SPEED + 1e-6)
                if at[:2] == CHUTE:
                    self.assertEqual(moves[0].end[:2], (CHUTE[0], .5))
                self.assert_x_moves_in_front_of_the_pocket(printer)

    def test_the_touchscreen_unload_runs_cold_and_never_homes_z(self):
        """M603 after a print, Z not homed and a part on the plate: the Box slot's or the external spool's filament
        is cut and pulled back cold, the bed is dropped first, and only X and Y are homed. QIDI's touchscreen still
        gets its states and messages."""
        for name, box in (("Box slot", LOADED), ("external spool", EXTERNAL)):
            with self.subTest(filament=name):
                printer = self.printer(BoxSetup(**box), (150., 150., 100.), homed=False)
                if box is EXTERNAL:
                    printer.set_filament_detected(True)
                printer.command("M603")
                checks.assert_no_errors(self, printer)
                self.assert_z_never_homed(printer)
                self.assertEqual([t for t in printer.toolhead.extruder.heater.targets if t > 0], [])
                self.assertEqual(checks.cuts(printer), 1)
                self.assertEqual(printer.status("extruder")["target"], 0.)
                self.assertLess(sum(move.end[3] - move.start[3] for move in printer.toolhead.moves), 0.)
                self.assertGreater(printer.toolhead.moves[0].end[2], 100.)
                self.assertEqual({move.end[2] for move in printer.toolhead.moves[1:]}, {110.})
                self.assertEqual(printer.variables()["last_load_slot"], EMPTY_SLOT if box is LOADED else "slot16")
                self.assertIn("Unload finish", printer.responses.lines[-1])
                checks.assert_rear_moves_around_the_chute(self, printer)

    def test_the_touchscreen_load_heats_and_purges_at_the_chute_and_never_homes_z(self):
        """M604's three steps after a print, Z not homed: heat at the chute, push, then purge and turn off."""
        printer = self.printer(BoxSetup(), (150., 150., 100.), homed=False)
        printer.command("M604 T0 S220")
        checks.assert_no_errors(self, printer)
        self.assertEqual(printer.status("extruder")["target"], 220.)
        self.assertTrue(checks.at_chute(printer, printer.toolhead.commanded_pos[:2]))
        printer.command("M604 T1 S220")
        printer.command("M604 T2 S220")
        checks.assert_no_errors(self, printer)
        self.assert_z_never_homed(printer)
        self.assertEqual({move.end[2] for move in printer.toolhead.moves}, {100.})
        self.assertEqual(sum(move.end[3] - move.start[3] for move in printer.toolhead.moves), 160.)
        checks.assert_purges_only_at_the_chute(self, printer, 0, len(printer.toolhead.moves))
        self.assertEqual(printer.status("extruder")["target"], 0.)
        self.assertIn("Load finish", printer.responses.lines[-1])
        checks.assert_rear_moves_around_the_chute(self, printer)


if __name__ == "__main__":
    unittest.main()
