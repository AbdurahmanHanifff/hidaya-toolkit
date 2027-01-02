# Interface design system

The Muslim's Companion uses a visual-only design layer in `public/ui.css`. It is intentionally independent of the feature logic and bundled religious datasets.

## Direction

A quiet, high-trust editorial interface: deep botanical green, warm paper neutrals, restrained brass accents, clear typographic hierarchy, subtle depth and generous spacing. The experience should feel like a carefully crafted desktop application without losing the speed and familiarity of the mobile app.

## Responsive behaviour

- **Phone:** compact header, single-column content and bottom navigation with safe-area spacing.
- **Tablet:** wider reading surfaces, roomier cards and responsive two-column collections where the existing feature layout supports them.
- **Windows / wide landscape:** fixed application sidebar, sticky page header, wider work area and a two-column home dashboard.

## Interaction and accessibility

- Keep every existing feature action and local-storage key intact.
- Keep Arabic and Quran typography, verse colours, reading modes and the selected theme behaviour intact.
- Use visible keyboard focus, comfortable touch targets, reduced-motion handling and forced-colour fallbacks.
- Do not add tracking, external font dependencies, accounts or remote design assets.
- Do not introduce religious content or alter citations, grades, licences or calculation rules as part of a visual redesign.

## Maintenance

Add future visual changes to `public/ui.css` rather than growing the large legacy style block in `public/index.html`. Keep the stylesheet dependency-free and update `tests/design-system.test.js` when the supported layout or accessibility contract changes.
