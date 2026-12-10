# Design

## Context

The VO screen already localizes only owned literals through `Ui::tr` and the `data::i18n` catalog. Settings rows localize their titles through `row`, but direct text, `Label`, segmented controls, pickers, and option tables retain their supplied strings.

## Goals / Non-Goals

**Goals:**
- Localize the remaining owned Settings → Printer and Timelapse copy at its producer.
- Preserve Moonraker keys, commands, numeric units, camera names, and unknown saved values.
- Exercise visible Russian states with normal fixtures and the native renderer.

**Non-Goals:**
- Translating common renderer primitives, user/external content, brands, or unrelated settings screens.
- Redesigning unrelated screens, reducing font size, or changing actions or persistence.

## Decisions

- Use the existing `Ui::tr` catalog for direct owned literals and make the Timelapse metadata expose localized display labels selected by the current language. This keeps identifiers separate from display copy and avoids a renderer-wide translation path.
- Keep camera names and unmatched saved values on their current raw path. They originate outside Valve Oil and can be intentionally named in another language.
- Add focused Russian fixtures by copying representative existing printer/Timelapse states and selecting `language: "ru"`; cover loading, failed read, scrollable parking, and picker overlays. The redraw fixture test will include each file automatically.
- Render every changed fixture at 800×480 with the existing `vo-services screen render` command. Fix text space by normal layout/translation choices, not smaller type or truncation.
- When the localized printer row title and its measured controls do not fit side by side, place the title above the controls. Apply this to motors-off choices and load-alert tunes; retain the compact row where it fits. Check that later controls do not cover text, including the longest tune name.

## Risks / Trade-offs

- [A longer Russian option may collide with the fixed row controls] → measure the actual localized labels in the existing layout and inspect native renders; retain readable controls rather than truncating.
- [A generic translation could alter external data] → translate only owned literals before data is merged into controls, and keep camera/saved fallback values raw.

## Migration Plan

No stored format, command, or rollout change is required. Reverting the catalog/display changes restores English presentation without affecting persisted settings.
