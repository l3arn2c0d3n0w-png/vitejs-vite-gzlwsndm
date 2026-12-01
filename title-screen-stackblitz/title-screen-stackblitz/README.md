# Ashes of the Crown — title screen

Vanilla HTML, CSS, and JavaScript reproduction of the existing Replit title screen. The menu is deliberately decorative and non-interactive: New Game stays selected, Continue stays disabled, and Settings stays unselected. The rising ember effect remains animated.

## Open in StackBlitz

1. Create a new **Static / Vanilla** project in StackBlitz.
2. Upload the contents of this folder, keeping `assets/title-bg.png` at that path.
3. Open `index.html` in the preview.

The Google Fonts import needs an internet connection. If it is unavailable, the declared Georgia/serif and monospace fallbacks are used.

## Files

- `index.html`, `styles.css`, `main.js`: standalone screen.
- `assets/title-bg.png`: exact original title background image, copied without modification.
- `original-source/`: original React/TypeScript source and relevant CSS/font configuration for reference.
- `SOURCE-NOTES.md`: conversion notes, original file paths, and original asset details.

This bundle has no game engine, navigation, settings dialog, keyboard controls, audio, or menu handlers.
