## 1. VO screen requests

- [x] 1.1 Sleeping subscription sets by screensaver; widening at once, narrowing after 1 s and sent twice; Objects and Move through the same tick.
- [x] 1.2 Field lists for fans, the Box controller, the RFID tag write, the load alert, and `vo_box_flow_recovery.wiping`.
- [x] 1.3 One listing per Klipper start; a subscription answered while Klipper starts doesn't mark it ready.
- [x] 1.4 Lost request marks cleared on reconnect; case light's saved sleep read once per connection.
- [x] 1.5 Klipper's state every 30 s in shutdown or error; Valve Oil's status once a minute for the stop screen alone; Settings with Never sleep stops asking after 10 minutes.
- [x] 1.6 Screensaver data per part, fresh on answer; timelapse folder read once per Gallery list.
- [x] 1.7 Files: thumbnail decode run number; print history kept across visits.
- [x] 1.8 One-pass message read in `vo_moonraker::rpc`; 128 KB kept buffer; reconnect backoff reset after 10 s connected.
- [x] 1.9 Files: file times kept across visits and invalidated per file; precomputed sort keys and a cursor for the time sort's requests; 1 request in flight while printing; frames only for answers on the screen; metadata of the files shown and a small listing kept across visits; a screen of pictures kept for scrolling back; late answers dropped; no metadata rescan while printing or for a file already scanned for tools.
- [x] 1.10 Tests for each of the above.

## 2. Printer checks

- [ ] 2.1 On a Box printer, let the VO screen sleep on Clock and read Klipper's subscription with `printer.objects.subscribe` from a second client after 5 s: no `toolhead`, `box_extras.boxes`, or fan tachometer. Touch it and check Home shows current values within a second.
- [ ] 2.2 Run a Box load with flow recovery and check the VO screen shows **Purging** during the purge.
- [ ] 2.3 `FIRMWARE_RESTART` with the VO screen on Home and check one `printer.objects.list` in `moonraker.log` for the restart.
- [ ] 2.4 Shut Klipper down with `M112` and check `moonraker.log` shows `server.info` from the VO screen about every 30 s, and that **Firmware restart** brings Home back.
- [ ] 2.5 With Files sorted by **Print time** on a folder of a few hundred files, open Files, wait for the order to settle, leave, and open it again: `moonraker.log` shows no `server.files.metadata` or `server.history.list` from the VO screen on the second visit, and uploading a file asks only that file's metadata.
