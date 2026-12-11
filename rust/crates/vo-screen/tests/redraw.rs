//! Every screen drawn from its fixture: each as its status changes, and each after the one before it, redrawn only where
//! it changed, gives the same pixels as drawing it whole, and a status update on a print screen redraws only a small
//! part of the screen.

use std::path::{Path, PathBuf};
use vo_screen::fixture;
use vo_screen::screens::{self, Look};
use vo_screen::ui::frame::{MemoryPanel, Renderer};
use vo_screen::ui::step::Step;

fn fixture_path(name: &str) -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures").join(format!("{name}.json"))
}

/// Draws `name` through a print's status changes; returns the most pixels one update redrew. Every third update is
/// a second's sample, which moves the sparklines and the chart and, as the app reads it once a second, the toolhead.
fn updates_match_whole_frames(name: &str) -> i64 {
    let (mut state, view) = fixture::load(&fixture_path(name)).expect("fixture");
    let look = Look::new(&state.identity);
    let mut partial = Renderer::new();
    let mut panel = MemoryPanel::new(800, 480);
    let frame = screens::build(&state, &look, &view, &partial.fonts, None);
    partial.draw(frame.items, look.theme.page, &mut panel);
    let mut most = 0;
    for i in 0..12 {
        let f = i as f64;
        state.printer.merge(&serde_json::json!({
            "extruder": {"temperature": 250.0 + (f * 1.7).sin() * 0.6, "power": 0.45 + (f * 0.9).sin() * 0.05},
            "heater_bed": {"temperature": 60.0 + (f * 1.3).sin() * 0.3},
            "motion_report": {"live_velocity": 150.0 + f * 7.0},
            "print_stats": {"filament_used": 18230.0 + f * 7.0, "print_duration": 8040.0 + f},
        }));
        if i % 3 == 0 {
            state.printer.sample();
            state
                .printer
                .merge(&serde_json::json!({"toolhead": {"position": [214.0 + f * 3.0, 178.0 - f * 2.0, 25.6]}}));
        }
        let frame = screens::build(&state, &look, &view, &partial.fonts, None);
        let stats = partial.draw(frame.items, look.theme.page, &mut panel);
        most = most.max(stats.pixels);
        let mut whole = Renderer::new();
        let mut reference = MemoryPanel::new(800, 480);
        let frame = screens::build(&state, &look, &view, &whole.fonts, None);
        whole.draw(frame.items, look.theme.page, &mut reference);
        assert!(panel.bgra == reference.bgra, "{name}: update {i} redrawn in part differs from drawing it whole");
    }
    most
}

#[test]
fn print_screens_redraw_exactly_and_little() {
    for (name, limit) in [
        ("print-start", 40_000),
        ("tune", 10_000),
        // The toolhead's crosshairs span the plate: a move redraws the two lines, old and new, and the outlines they
        // cross, once a second.
        ("objects", 70_000),
        ("runout", 30_000),
        ("runout-external", 30_000),
        ("runout-to-external", 30_000),
        ("finished", 50_000),
        ("temps-chart", 100_000),
        ("cancel-ask", 30_000),
    ] {
        let most = updates_match_whole_frames(name);
        assert!(most <= limit, "{name}: an update redrew {most} px");
    }
}

/// Every fixture's name, in order.
fn all_fixtures() -> Vec<String> {
    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures");
    let mut names: Vec<String> = std::fs::read_dir(dir)
        .expect("fixtures")
        .filter_map(|e| e.ok()?.file_name().to_str()?.strip_suffix(".json").map(String::from))
        .collect();
    names.sort();
    names
}

#[test]
fn scrolling_screen_settings_keeps_navigation_unchanged() {
    for name in ["settings-screen", "settings-screen-ru", "settings-screen-failed-ru"] {
        let (state, mut view) = fixture::load(&fixture_path(name)).expect("fixture");
        let look = Look::new(&state.identity);
        let mut renderer = Renderer::new();
        let mut panel = MemoryPanel::new(800, 480);
        view.settings.screen_scroll = 0.0;
        let frame = screens::build(&state, &look, &view, &renderer.fonts, None);
        renderer.draw(frame.items, look.theme.page, &mut panel);
        let header = panel.bgra[..800 * screens::frame::BAR as usize * 4].to_vec();
        view.settings.screen_scroll = f32::MAX;
        let frame = screens::build(&state, &look, &view, &renderer.fonts, None);
        renderer.draw(frame.items, look.theme.page, &mut panel);
        assert!(header == panel.bgra[..header.len()], "{name}: scrolling painted over navigation");
    }
}

#[test]
fn every_screen_redraws_exactly_as_its_status_changes() {
    for name in all_fixtures() {
        updates_match_whole_frames(&name);
    }
}

#[test]
fn every_screen_redraws_exactly_after_the_one_before() {
    let names = all_fixtures();
    let mut partial = Renderer::new();
    let mut panel = MemoryPanel::new(800, 480);
    // Forwards, then back, so each screen follows two others.
    for name in names.iter().chain(names.iter().rev()) {
        let (state, view) = fixture::load(&fixture_path(name)).expect("fixture");
        let look = Look::new(&state.identity);
        let frame = screens::build(&state, &look, &view, &partial.fonts, None);
        partial.draw(frame.items, look.theme.page, &mut panel);
        let mut whole = Renderer::new();
        let mut reference = MemoryPanel::new(800, 480);
        let frame = screens::build(&state, &look, &view, &whole.fonts, None);
        whole.draw(frame.items, look.theme.page, &mut reference);
        assert!(panel.bgra == reference.bgra, "{name}: drawn over the screen before it differs from drawing it whole");
    }
}

#[test]
fn russian_settings_copy_is_visible_without_ellipsis() {
    for name in [
        "settings-screen-ru",
        "settings-screen-failed-ru",
        "settings-printer-heartbeat-ru",
        "settings-timelapse-locked-ru",
        "settings-timelapse-parking-ru",
        "settings-timelapse-render-end-ru",
        "settings-printer-ru",
        "settings-printer-tune-ru",
        "settings-timelapse-ru",
        "settings-timelapse-loading-ru",
        "settings-timelapse-error-ru",
        "settings-timelapse-parking-scroll-ru",
        "settings-timelapse-render-ru",
        "settings-timelapse-park-picker-ru",
        "settings-timelapse-camera-picker-ru",
    ] {
        let (state, view) = fixture::load(&fixture_path(name)).expect("fixture");
        let look = Look::new(&state.identity);
        let renderer = Renderer::new();
        let frame = screens::build(&state, &look, &view, &renderer.fonts, None);
        let text: Vec<&str> = frame
            .items
            .iter()
            .filter_map(|item| match &item.step {
                Step::Text { text, .. } => Some(text.as_str()),
                _ => None,
            })
            .collect();
        let intentional_ellipsis = ["Чтение настроек таймлапса…"];
        assert!(
            text.iter().all(|text| !text.contains('…') || intentional_ellipsis.contains(text)),
            "{name} contains truncated text: {text:?}"
        );
        if !name.contains("picker") && name != "settings-printer-tune-ru" {
            let content = vo_screen::screens::frame::CONTENT;
            for (index, item) in frame.items.iter().enumerate() {
                let Step::Text { text: label, .. } = &item.step else { continue };
                let b = item.bounds;
                if (b.y as f32) < content.y || ((b.y + b.h) as f32) > content.bottom() {
                    continue;
                }
                for later in &frame.items[index + 1..] {
                    if let Step::Box { r, radius, .. } = &later.step {
                        if *radius > 0.0 {
                            let b = item.bounds;
                            assert!(
                                b.x as f32 >= r.right()
                                    || (b.x + b.w) as f32 <= r.x
                                    || b.y as f32 >= r.bottom()
                                    || (b.y + b.h) as f32 <= r.y,
                                "{name}: {label:?} is covered by a later control {r:?}"
                            );
                        }
                    }
                }
            }
        }
        if name == "settings-timelapse-camera-picker-ru" {
            assert!(text.contains(&"Settings"), "external camera name changed: {text:?}");
        }
    }
}

/// Each moving screensaver through some of its frames: every frame redrawn in part matches drawing it whole, and
/// returns the most pixels one frame redrew and how long the slowest took here.
fn saver_frames(name: &str, every: f64, frames: usize) -> (i64, f64) {
    let (mut state, view) = fixture::load(&fixture_path(name)).expect("fixture");
    let look = Look::new(&state.identity);
    let mut partial = Renderer::new();
    let mut panel = MemoryPanel::new(800, 480);
    let frame = screens::build(&state, &look, &view, &partial.fonts, None);
    partial.draw(frame.items, look.theme.page, &mut panel);
    let (mut most, mut slowest) = (0, 0.0f64);
    for i in 0..frames {
        state.now += every;
        let t = std::time::Instant::now();
        let frame = screens::build(&state, &look, &view, &partial.fonts, None);
        let stats = partial.draw(frame.items, look.theme.page, &mut panel);
        slowest = slowest.max(t.elapsed().as_secs_f64() * 1000.0);
        most = most.max(stats.pixels);
        if i % 7 == 0 {
            let mut whole = Renderer::new();
            let mut reference = MemoryPanel::new(800, 480);
            let frame = screens::build(&state, &look, &view, &whole.fonts, None);
            whole.draw(frame.items, look.theme.page, &mut reference);
            assert!(panel.bgra == reference.bgra, "{name}: frame {i} redrawn in part differs from drawing it whole");
        }
    }
    (most, slowest)
}

#[test]
fn clock_bounces_inside_the_panel_and_localizes_its_preview() {
    use vo_screen::data::{i18n::Language, system::Saver};
    for language in [Language::English, Language::Russian] {
        for twelve_hour in [false, true] {
            let (mut state, view) = fixture::load(&fixture_path("standby")).expect("fixture");
            state.system.prefs.language = language;
            state.twelve_hour = twelve_hour;
            let look = Look::new(&state.identity);
            let renderer = Renderer::new();
            let start = state.now;
            let mut last: Option<[i32; 2]> = None;
            let mut directions = [(false, false); 2];
            for tick in 0..900 {
                state.now = start + tick as f64 / screens::saver::CLOCK_FPS;
                let frame = screens::build(&state, &look, &view, &renderer.fonts, None);
                for item in frame.items.iter().skip(1) {
                    let r = item.bounds;
                    assert!(
                        r.x >= 0 && r.y >= 0 && r.x + r.w <= 800 && r.y + r.h <= 480,
                        "{language:?}, {twelve_hour}, tick {tick}: content escaped the panel: {r:?}"
                    );
                }
                let clock = frame
                    .items
                    .iter()
                    .find(|item| {
                        matches!(&item.step,
                    Step::Text { text, .. } if text.contains(':'))
                    })
                    .unwrap()
                    .bounds;
                let position = [clock.x, clock.y];
                if let Some(previous) = last {
                    for axis in 0..2 {
                        let delta: i32 = position[axis] - previous[axis];
                        assert!(delta.abs() <= 4, "clock jumped instead of moving");
                        directions[axis].0 |= delta > 0;
                        directions[axis].1 |= delta < 0;
                    }
                }
                last = Some(position);
            }
            assert_eq!(directions, [(true, true); 2], "both axes reflect at their edges");
            let at = state.now;
            let (preview, _) = screens::settings::saver::record(&mut state, &look, &renderer.fonts, Saver::Clock, at);
            let wake = if language == Language::Russian { "Коснитесь экрана" } else { "Tap to wake" };
            assert!(preview.items.iter().any(|item| matches!(&item.step,
                Step::Text { text, .. } if text == wake)));
            let before = screens::saver::key(&state, &look);
            state.now += 1.0 / screens::saver::CLOCK_FPS + 0.01;
            assert_ne!(before, screens::saver::key(&state, &look));
        }
    }
}

#[test]
fn screensavers_move_exactly_and_redraw_little() {
    for (name, every, limit) in [
        // The clock's column where it is and where it was, a step of its own lines apart.
        ("standby-ru", 0.25, 60_000),
        ("standby-12-hour-ru", 0.25, 65_000),
        // The logo's box and where it was.
        ("saver-logo", 0.1, 40_000),
        // The hubs turn, and each spool's rings go round its hub, so each spool is redrawn.
        ("saver-spools", 0.5, 110_000),
        // Each column's head and the lines crossing a step of the fade.
        ("saver-rain", 1.0 / 6.0, 90_000),
        // The line toward the next print each second, and the next print every 20 seconds.
        ("saver-gallery", 1.0, 260_000),
    ] {
        let (most, slowest) = saver_frames(name, every, 40);
        eprintln!("{name}: at most {most} px a frame, slowest {slowest:.2} ms");
        assert!(most <= limit, "{name}: a frame redrew {most} px, more than {limit}");
    }
}

/// Scrolling screens, each scroll step drawn in part, match drawing them whole: the print setup's spools are kept as
/// pictures however far they scroll, and the Files grid's cards.
#[test]
fn scrolling_redraws_exactly() {
    for name in ["print-setup", "print-setup-external", "files-grid", "files-list"] {
        let (state, mut view) = fixture::load(&fixture_path(name)).expect("fixture");
        let look = Look::new(&state.identity);
        let mut partial = Renderer::new();
        let mut panel = MemoryPanel::new(800, 480);
        for i in 0..48 {
            // Down three pixels a step, half a pixel off on the way back, as a finger's drag moves.
            let scroll = if i < 24 { i as f32 * 3.0 } else { (48 - i) as f32 * 3.0 + 0.5 };
            match view.setup.as_mut() {
                Some(setup) => setup.scroll = scroll,
                None => view.files.scroll = scroll,
            }
            let frame = screens::build(&state, &look, &view, &partial.fonts, None);
            partial.draw(frame.items, look.theme.page, &mut panel);
            if i % 5 == 0 {
                let mut whole = Renderer::new();
                let mut reference = MemoryPanel::new(800, 480);
                let frame = screens::build(&state, &look, &view, &whole.fonts, None);
                whole.draw(frame.items, look.theme.page, &mut reference);
                assert!(
                    panel.bgra == reference.bgra,
                    "{name}: scroll step {i} redrawn in part differs from drawing it whole"
                );
            }
        }
    }
}
