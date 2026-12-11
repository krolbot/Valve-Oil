## 1. vo-status

- [x] 1.1 Share a status answer for 1 s under a single-flight lock, and make a fresh one after any POST. The screen POST reuses the answer's Klipper read.
- [x] 1.2 One Moonraker client for the process, units' states kept for 9 s and forgotten after a POST that wasn't refused, Wi-Fi's printer state from the last read up to 5 s old.
- [x] 1.3 Job log only while a page can show it, with the log's tail kept by its file identity. Diagnostics answer kept by its record's identity. Time zones spliced from the cached list.
- [x] 1.4 Zone name and country kept by their files, the clock block worked out once per answer, the settle thread hourly or on a country change, and Moonraker read outside the shared lock.
- [x] 1.5 A USB drive's zip members kept by each zip's identity.
- [x] 1.6 Live accelerometer: one Klipper connection per session, a 10 s check while printing, a longer socket wait while nothing streams, levels to 200 Hz.
- [x] 1.7 Interface tests: shared answers, the job log window, a print checked every 10 s on one connection, and the fake Klipper answering several requests per connection.

## 2. vo-addons

- [x] 2.1 One Moonraker client, service states kept for 9 s, Tailscale's and ZeroTier's state for 25 s from the read's end, and the page's print state for 2 s.
- [x] 2.2 The list's signature uses the paths add-ons installed outside Valve Oil use, not the home folder.
- [x] 2.3 Spoolman's saved address kept for 60 s by Moonraker's files' times, and forgotten on a save.
- [x] 2.4 Interface tests: home folder changes, foreign paths, shared print state, service states after a change, and the kept Spoolman address.

## 3. Remote screen

- [x] 3.1 Damage as at most four 16-pixel-aligned parts, encoded and placed upright, and sent only to pages that answered the hello.
- [x] 3.2 Whole screen on join, after a queue overflow, and for parts over half the screen. Encoded only when a page needs it.
- [x] 3.3 Sampling every 300 ms after 2 s without a change or a touch.
- [x] 3.4 Valve Oil UI's ScreenView answers the hello, and draws parts in order and whole screens.
- [x] 3.5 Tests: pixel equality outside the seam for landscape and turned screens, the fixture the UI test reads, interface tests for parts, turned parts, whole screens for pages that don't answer, and for large changes.

## 4. SSH console

- [x] 4.1 Scrollback as a ring buffer, sends outside the session's lock, and pings that never block.

## 5. On the printers

- [ ] 5.1 On a Plus 5 and a Max 4, open Valve Oil UI's System → Printer screen and the Fluidd card together. Check that both show the screen, that taps land, and that a changing temperature updates both. Measure vo-remote-screen's CPU with a 96x96 change 4 times a second against the 19.8 to 24.7% before.
- [ ] 5.2 With the VO screen, Valve Oil UI and Fluidd all on Settings, measure vo-status's CPU and Moonraker's requests over 10 minutes against dev.
- [ ] 5.3 Run Update now from Valve Oil UI and check that the steps, the log and the result show as before, then check the log is still there the next day and gone after 25 hours.
- [ ] 5.4 Open Settings → Add-ons with Tailscale installed. Log in and out and check the state follows at once, then stop `tailscaled` by hand and check the page shows it within 10 s.
- [ ] 5.5 Keep Tune → Motion open through the end of a print, and check that the live view waits during it and comes back within 10 s after it.
- [ ] 5.6 Fill the SSH console's scrollback (`yes | head -c 2000000`) and check typing stays responsive and the replay after a reconnect ends with the newest output.
