# Source and conversion notes

## Original artwork

`assets/title-bg.png` is an unchanged copy of `artifacts/ashes-of-the-crown/public/title-bg.png` from the Replit project. It is the only image asset required by the title screen: a 1024 × 1024 RGB PNG. The menu sword is inline SVG in the original `Menu.tsx`, reproduced inline in `index.html`; no separate icon file exists. The screen has no portrait or logo image; the title is live text.

## Original files included

- `original-source/TitleScreen.tsx` — complete original `artifacts/ashes-of-the-crown/src/components/game/TitleScreen.tsx`.
- `original-source/Menu.tsx` — complete original `artifacts/ashes-of-the-crown/src/components/game/Menu.tsx`, including original interaction logic for reference. It is not used by this static reproduction.
- `original-source/index.html` — complete original `artifacts/ashes-of-the-crown/index.html`.
- `original-source/title-screen.css` — title-screen-related CSS extracted from `artifacts/ashes-of-the-crown/src/index.css`: global screen sizing, font utility mappings, pixel rendering, vignette, ember, entrance, and flicker styles. Unrelated app styles are omitted.

## Vanilla conversion

The screen layout and text are ordinary HTML. React JSX and `useMemo` were replaced by static markup and a short JavaScript loop that creates the same six decorative ember spans. Tailwind utility classes and inline component styles were translated to the standalone `styles.css`. The menu uses non-focusable `div` elements and has no handlers, so all three items remain visible but cannot be activated or selected. The sword remains an inline pixel SVG. Font imports use the original Google Fonts families: IM Fell English SC, Spectral, and Silkscreen.

The source screen's title image uses `object-fit: cover`, a `saturate(.7) sepia(.12)` filter, top/bottom and left/right dark gradients, and a radial vignette. Its source background is square and the displayed crop naturally changes with viewport aspect ratio.
