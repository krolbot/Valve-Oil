# Tasks

## 1. Previews and pacing

- [x] 1.1 Hold Control → Lights' effect previews and the effect picker still while `print_progress` shows a print, stop their 75 ms timer then, and leave them animating between prints; test the timer and that two frames a moment apart match while printing.
- [x] 1.2 Show a finger's drag at most every 16 ms with only the latest drag counted, show a waiting drag before any other gesture, and test that a paced drag ends where one whole drag does.
- [x] 1.3 Start the Clock's next quarter second from the status sample's frame and test four wakes a second with the updates among them.

## 2. Same pixels for less work

- [x] 2.1 Blend translucent fills and coverage masks with NEON and test both against the per-pixel blend.
- [x] 2.2 Grow damage areas only for polygons, merge areas only when their union is at most 1.5 times their areas plus 4096 px, work out each area's steps once for its bands, and extend `tests/redraw.rs` with exact scrolling redraws.
- [x] 2.3 Keep spool layers across whole-pixel scrolls, glyph extents per glyph, and `/proc/self/smaps` ranges after the first read.
- [x] 2.4 Work out each page's data once a frame (Home, the print screen and its bar, Objects, the print setup's right column, Files' items and results, Settings → Screen, Time zone regions, Updates, filament lists) and test the new helpers against the old results.
- [x] 2.5 Keep Updates' install progress steps inside their card.

## 3. Checks

- [x] 3.1 Run `cargo test -p vo-screen --release`, `cargo fmt --check`, clippy, `openspec validate perf2-screen-frames --strict` and `scripts/check_docs.py`.

## 4. On the printers

- [ ] 4.1 Measure the VO screen's CPU on Control → Lights and its effect picker during a print and between prints on the Smart 5 and the Plus 5.
- [ ] 4.2 Measure the Clock, Rain and Spools screensavers' CPU in standby on the Smart 5.
- [ ] 4.3 Compare `tap-stages` panel and raster times on the Plus 5 and the Smart 5 to choose the band height for turned panels.
- [ ] 4.4 Check that scrolling Files, the print setup and Settings feels as smooth as before with drags shown every 16 ms.
- [ ] 4.5 Time a dialog opening and closing from tap to panel on each printer.
