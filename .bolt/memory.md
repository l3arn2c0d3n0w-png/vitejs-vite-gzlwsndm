# Project memory

## Product intent & audience

- 2D RPG game called "Ashes of the Crown" inspired by Suikoden II's movement and visual presentation
- Web-based project with title screen and playable scenes
- Player experience: title screen → New Game → playable starting room with character movement

## Brand personality & voice

- Pixel-art RPG with atmospheric, dark fantasy tone ("Ashes of the Crown")
- Suikoden II-style presentation: centered character on walkable floor, subtle UI, control hints

## Visual design & UX direction

- **Title screen**: must be preserved exactly — existing artwork (`title-bg.png`), layout, fonts, embers effect; Continue disabled, Settings unchanged
- **Pixel-art rendering**: crisp, no blurry scaling (`image-rendering: pixelated`)
- **Room scene**: full background displayed without stretching/distortion; character centered on walkable floor, scaled appropriately to room
- **No extra objects**: no added doors, decorations, or environments beyond uploaded artwork
- **Sprite sheet format**: `hero-walk.png` expected as 4-row × 3-frame walk sheet; row order: down / left / right / up
- **Transition**: 1.4-second crossfade from title screen to game scene
- **Controls**: WASD + arrow keys; four-directional walking with diagonal support; simple directional bob animation
- **Missing-asset handling**: dark placeholder grid + on-screen banner naming the missing file; never substitute alternative images

## Decisions, constraints & rationale

- **New Game activation**: clickable + Enter/Space key while selected; triggers crossfade transition
- **Asset paths**: `public/assets/room-start.png` (room background), `public/assets/hero-walk.png` (character sprite sheet) — auto-detected when present
- **Title screen untouched**: per explicit user instruction, no redesign of artwork, layout, or fonts
- **No artwork substitution**: if assets missing, clearly identify which; do not generate replacements
- **Existing artwork location**: only `title-screen-stackblitz/assets/title-bg.png` confirmed present
- **GitHub search performed**: no repo found containing sprite sheet or room background; user may need to provide correct repo/URL

## Open questions & assumptions

- Main character sprite sheet and starting-room background not yet provided — user needs to add files to `public/assets/` or supply correct GitHub URL
- Exact dimensions of room background unknown; scene layout assumes it can be displayed full without distortion
- Sprite sheet frame dimensions assumed standard 4×3 grid; exact frame size may need adjustment once asset is provided
- Character scale relative to room is approximate ("similar to Suikoden II") — may need tuning once art is in place
- No collision detection or boundary logic implemented yet (not requested)