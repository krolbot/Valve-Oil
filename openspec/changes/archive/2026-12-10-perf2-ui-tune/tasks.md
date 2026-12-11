## 1. Valve Oil UI

- [x] 1.1 Keep the live connection closed while a print is printing or paused, and after vo-status pauses the stream until Resume
- [x] 1.2 Close a hidden page's connection after 5 seconds, at once during a hold, and back off reconnects to 30 seconds
- [x] 1.3 Draw Motion's scope and meters only while something they show changes, and not while scrolled out of view
- [x] 1.4 Share Tune's folder listings, bed soak runs, Shake&Tune results, phase reports and camera list between cards and visits
- [x] 1.5 Unit tests for the connection policy, the frame loop's settling, and the shared caches

## 2. On a printer

- [ ] 2.1 On a printer with an accelerometer, open Tune → Motion and start a print: the veil says the live view waits for the print, the browser's developer tools show the `/vo-status/live` WebSocket closed until the print ends, and the stream comes back then
- [ ] 2.2 Leave Motion open 10 minutes idle: it pauses, the `/vo-status/live` WebSocket closes, and Resume streams again within 2 seconds
- [ ] 2.3 Switch to another browser tab for 3 seconds and back: the spectrum keeps going without the Connecting veil. Hidden for 10 seconds, the stream stops and comes back on return
- [ ] 2.4 Hold X at 40 Hz, then switch browser tabs: the toolhead stops within a second
- [ ] 2.5 With Motion open and the stream paused or a print running, the browser's performance monitor shows no canvas painting
