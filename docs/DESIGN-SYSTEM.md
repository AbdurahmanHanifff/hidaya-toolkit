# Interface design system

The Muslim's Companion uses a dependency-free visual system in `public/ui.css`, with matching native Android window styling and Windows desktop controls. Feature logic and bundled religious datasets are kept separate from this design layer.

## Direction

A quiet, high-trust editorial interface: deep botanical green, warm paper neutrals, restrained brass accents, clear typographic hierarchy, subtle depth and generous spacing. The experience should feel like a carefully crafted desktop application without losing the speed and familiarity of the mobile app.

## Responsive behaviour

- **Android phone:** compact header, single-column content, persistent bottom navigation and system-bar colours synchronised with the selected page theme.
- **Tablet:** wider reading surfaces, roomier cards and responsive two-column collections where the existing feature layout supports them; landscape uses a navigation rail.
- **Windows / wide landscape:** fixed branded application sidebar, sticky page header, wider work area, two-column home dashboard and native desktop menus.

## Interaction and accessibility

- Keep every existing feature action, bridge contract and local-storage key intact.
- Keep Arabic and Quran typography, verse colours, reading modes and selected theme behaviour intact.
- Use visible keyboard focus, comfortable touch targets, reduced-motion handling and forced-colour fallbacks.
- Retain the Android app's explicit edge-to-edge inset handling and validated page-to-system-bar theme bridge.
- Do not add tracking, external font dependencies, accounts or remote design assets.
- Do not introduce religious content or alter citations, grades, licences or calculation rules as part of a visual redesign.

## Maintenance

Add future visual changes to `public/ui.css` rather than growing the large legacy style block in `public/index.html`. Keep the stylesheet dependency-free and update `tests/design-system.test.js`, `tests/desktop-ui.js` and the Android shell tests when the supported layout or accessibility contract changes.
