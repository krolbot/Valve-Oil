## 1. Printer store and connection

- [x] 1.1 Slim subscription after `HIDDEN_NARROW_MS` hidden, sent twice; full subscription and temperature store on return; narrow again after a Klipper restart while hidden.
- [x] 1.2 Status, host statistics and the temperature sample in one store write per frame, by timer while hidden; one copy per appended sample.
- [x] 1.3 Temperature store read on return after missed samples.
- [x] 1.4 Websocket liveness check, spread reconnect delays, reconnect at once on show and online.
- [x] 1.5 Screens stay up with a strip after a dropped connection.
- [x] 1.6 Unread objects out of the subscription; 10 s Klipper check in error and shutdown.
- [x] 1.7 Shared Box derivation, cached console error scan, command set; narrow selectors in the top bar's status and the Control temperature chart.
- [x] 1.8 Tests: hide/show cycle, slim set, second slim subscribe, Klipper restart while hidden, missed samples, batching, Klipper check intervals, liveness, reconnect spread, shared Box.

## 2. Printer checks

- [ ] 2.1 On a Box printer with only one Valve Oil UI tab open, hide the tab for 2 minutes and read Moonraker's websocket traffic to it (browser devtools): status frames drop to the slim set after a minute, and showing it again brings the full state without a reload.
- [ ] 2.2 Heat the bed with the tab hidden for 5 minutes, show it, and check the chart shows the rise.
- [ ] 2.3 With a print running, hide the tab and watch its title's percentage move.
- [ ] 2.4 Unplug the printer's network with a tab open: the strip and Offline appear within 20 s, the screen stays, and plugging it back reconnects.
