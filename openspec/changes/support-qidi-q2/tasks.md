## 1. From QIDI's package and a Q2's stock files

- [x] 1.1 Read config files from a Q2 running QIDI's `01.01.03.02` package (`QD_Q2_01.01.03.02_20261023_Release.zip`, SHA-256 `b42f83d0e1bbc002e62db6276c2a5739fb3343522ee071829ff8c5f56f7f2fcb`, 245,739,996 bytes), whose package files on that printer match QIDI's zip byte for byte, and record what they show in the platform observations. No `01.01.03.02` snapshot is kept, since the project's Q2 package mirror holds no `01.01.03.02` release for its restore set, and the Q2 is supported on `01.01.03.04` only.
- [x] 1.2 Install every common macro file on the Q2, as on the other printers, after checking the Box flow recovery, the cold cut, and turning spools while the Box heats against the names and strings in the Q2's compiled Box modules and QIDI's Q2 Klipper files.
- [x] 1.3 Trim the shared preflight to `printer.cfg`, `[save_variables]`, and `[include klipper-macros-qd/*.cfg]`.
- [x] 1.4 Read the paused state's name from the printer profile and the resume temperature from `etemp` where stock `RESUME_PRINT` keeps it there.
- [x] 1.5 Cap chamber heating at the printer profile's `chamber_max_temp`.
- [x] 1.6 Check that every macro name the installed tree calls resolves on each printer.
- [x] 1.7 Manage a USB Box only where a Box manifest pins it for the printer's target firmware.
- [x] 1.8 Draw the installer's touchscreen screens and static images on an 800x480 panel, upright or turned, and shrunk by 9/16 on the Q2's 480x272 panel, without QR codes and with taps mapped back; quit a Q2 USB installer screen left untouched for 10 minutes; stop the USB installer without installing anything on another screen, removing what the hand-off left.
- [x] 1.9 Write `installer/klipper/printers/q2/` (`homing.cfg`, `nozzle_motion.cfg`, `printer_profile.cfg`, `stock_compat.cfg`) from QIDI's Q2 macros.
- [x] 1.10 Add the `q2` printer to `installer/package.yaml` with its variants, macro folder, target firmware, restore set, and the THR target. Update `installer/supported_upgrade_sources.yaml`.
- [x] 1.11 Add the Q2 OrcaSlicer and QIDI Studio packs and the Q2 start-print contract.
- [x] 1.12 Extend the lifecycle, matrix, contract, call-graph, USB, and screen tests to the Q2 snapshot.
- [x] 1.13 Recognize the Q2's Fluidd nginx site, whose root is `/home/mks/fluidd`, and restore it as QIDI wrote it.
- [x] 1.14 Run privileged steps through `su mks -c 'sudo …'`, with QIDI's default `mks` password, where `sudo` refuses the printer user and `mks` exists, and keep every command line and its input unchanged elsewhere.
- [x] 1.15 Offer the VO screen on 480x272, with QIDI's app the Q2's default.
- [x] 1.16 Turn the Q2's motors off after `vo_motors_off_minutes` idle minutes, with the shared `vo_motors_off`.
- [x] 1.17 Install the sweeping resonance test on the Q2, with QIDI's `SHAPER_CALIBRATE` replaced by one at 130 mm/s² per Hz.
- [x] 1.18 Write the boot logo into a Q2 boot partition whose logos are 480x272, shrunk as the install screens are, and play the boot animation shrunk on a 480x272 framebuffer.
- [x] 1.19 Undo a boot partition write that fails, keep a pending record while one can't be undone, recover from it on the next install or uninstall, and pin boot images whose logos carry hashes to reviewed stock images.
- [x] 1.20 Use the existing `installer/stock/qidi-q2-defaults/firmwares/01.01.03.04/` snapshot of QIDI's `01.01.03.04` package (`QD_Q2_01.01.03.04_20261123_Release.zip`, SHA-256 `fef2290a30f7d19cb725f182829b05698a7c15c9e08ad0d762ccc69f610507bd`, 242,617,367 bytes), admit `q2-01.01.03.04` with its variants, and make it the Q2's target firmware.
- [x] 1.21 On every printer, refuse a firmware the release doesn't list on a printer it knows by its SOC file name by naming the firmware it runs and the firmware the release supports there, and on an older one, saying to update with QIDI's update first. Show it on the USB installer's screen, and report it from an automatic update or **Update now** whose installer stops on it.
- [x] 1.22 Replace QIDI's Q2 `M603` and `M604`, which start with a full home that probes Z, with ones that home only X and Y, the unload running the cold Box unload of slot 16.

## 2. On a Q2 on stock configuration

- [x] 2.1 Read the framebuffer geometry and the CPU count.
- [x] 2.2 Snapshot the THR bootloader and classify it.
- [x] 2.3 Run cold X/Y motion on both diagonals at QIDI's limits and above, and check for step loss.

## 3. Admission and validation

- [x] 3.1 Run the installer core tests, the known-versions check, the slicer macro check, and the start-print contract check.
- [x] 3.2 Run `openspec validate --all --strict`.
- [x] 3.3 Run the bundle smoke test.
- [x] 3.4 Flash the THR of a Q2 on `01.01.03.02` and verify readback and input shaper calibration afterwards.
- [x] 3.5 Run the THR restore procedure on a Q2.
- [x] 3.6 Install on a Q2 on `01.01.03.02`. Confirm admission, guarded patches, and homing.
- [x] 3.7 On a Q2, run print start through the OrcaSlicer pack, wipe, rear-bed scrape, pause, resume, cancel, end print, and the chamber cap. The QIDI Studio pack has not been run.
- [x] 3.8 Update, uninstall, and reinstall on a Q2 on `01.01.03.02` through `mks` with QIDI's default password.
- [x] 3.9 Restore a backup on a Q2.
- [ ] 3.10 Check the Box firmware against a Q2 with a USB Box before Valve Oil flashes it.
- [x] 3.11 Update `docs/`, the README's supported printers, and `CHANGELOG.md`. The version number is left to the maintainer.
- [x] 3.12 Run the sweeping resonance test and Shake&Tune's input shaper test, belt comparison, and vibrations profile on a Q2.
- [ ] 3.13 Run `TEST_RESONANCES` on its own, `EXCITATE_AXIS_AT_FREQ`, `AXES_MAP_CALIBRATION`, and `VO_SHAKETUNE_HOLD` on a Q2.
- [x] 3.14 On a Q2 on `01.01.03.02`, run the USB installer: check that its screens fill the panel and that each button is hit where it is drawn.
- [x] 3.15 On a Q2, install over SSH and check the install and update screens, the boot logo at power-on, and the boot animation until the VO screen draws.
- [x] 3.16 On a Q2, uninstall and check that QIDI's boot image is back byte for byte, then reinstall.
- [x] 3.17 On a Q2, check the boot logo and the boot animation.
- [x] 3.18 Run the QIDI firmware update from `01.01.03.02` to `01.01.03.04` on a Q2.
- [ ] 3.19 Exercise automatic updates and Update now on a Q2.
- [ ] 3.20 On a Q2, check a boot logo write that fails and is undone or put back by the next run.
- [ ] 3.21 On a Q2 on `01.01.03.02`, check that an install over SSH and from a USB drive installs nothing and says to update to `01.01.03.04` with QIDI's update first.
- [ ] 3.22 On a Q2, cut with `VO_CUT_FILAMENT` and the nozzle cold, and check that QIDI's two presses cut PLA and PETG all the way through, and that the cut is above the hotend, so a cold unload pulls the filament out of the extruder.
- [ ] 3.23 On a Q2 with a USB Box, unload and eject a Box slot, and unload the external spool, between prints with the nozzle cold, from Valve Oil UI, Fluidd, and QIDI's touchscreen, and check that the bed drops first, Z isn't homed, and the filament leaves the toolhead.
- [ ] 3.24 On a Q2 with a USB Box, stop a cold unload with filament caught at the toolhead, then check that the slot's motor doesn't turn with the extruder and that `FLOW_RETRY` finishes the unload cold.
- [ ] 3.25 On a Q2 without a Box, unload from QIDI's touchscreen and check that it cuts and pulls the filament out with the nozzle cold.
- [ ] 3.26 On a Q2, load from QIDI's touchscreen after a print and check that Z isn't homed.
- [ ] 3.27 On a Q2 with a USB Box, heat the Box with empty slots and check that their spools turn back every 300 s.
- [ ] 3.28 On a Q2, resume a print after a power loss with a part cancelled, and check that the part stays skipped.
