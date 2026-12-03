# Graveyard Tasks — Project Rules

## Overview
Graveyard Tasks is a haunted to-do web app. Every task is a tombstone card in a dark, spooky graveyard. Completing a task cracks the tombstone and sends a ghost floating away.

---

## Tech Stack
- **Plain HTML, CSS, and vanilla JavaScript only.**
- No frameworks (no React, Vue, Angular, etc.).
- No build tools (no Webpack, Vite, Parcel, etc.).
- No external libraries of any kind.
- Must deploy as a static site with zero dependencies.

---

## File Structure
All files live in the project root:
```
index.html
style.css
script.js
```
Do not create subdirectories for source files.

---

## Visual Theme
- **Background:** deep black `#0a0a0c`.
- **Base dark color:** dark midnight purple `#240046`.
- **Accent / glow color:** haunted orange `#ff6d00`. This replaces all previous purple and green accents.
- **Fonts from Google Fonts** (loaded via `<link>` in `index.html`), each with a matching generic fallback:
  - `Creepster` — big titles and the app heading. Fallback: `cursive`.
  - `Nosifer` — used only for the single splash line "Here is the end…". Fallback: `cursive`.
  - `Special Elite` — body text, task labels, buttons, all other copy. Fallback: `serif`.
- Atmosphere should feel like a haunted graveyard at night: deep black, midnight purple shadows, and orange-glow accents.

---

## Tombstone Cards
- Each task is rendered as a tombstone-shaped card.
- **Completing a task** triggers two visual effects:
  1. The tombstone cracks (CSS class + animation showing crack lines).
  2. A ghost element floats upward and fades out (CSS keyframe animation).
- Completed tombstones remain visible in a "departed" state (cracked, dimmed) until deleted.

---

## Sounds
- **No audio files.** No `<audio>` tags. Do not fetch or embed any external audio.
- Generate all sounds with the **Web Audio API**. Sounds to implement:
  - **Low ambient drone** — plays softly in the background after the first user interaction.
  - **Wind noise** — synthesized with filtered noise, used atmospherically.
  - **Ghost wail** — eerie ascending tone triggered when a task is completed.
  - **Crack sound** — short low rumble / crack triggered when a task is deleted.
- **Evil laugh** — use the browser `speechSynthesis` API (low pitch, slow rate) to speak a laugh string. If no voice is available (feature detection before calling `speak()`), fall back to a synthesized Web Audio cackle instead.
- **Audio unlock rule:** no sound may start before a user click or tap. Set up a one-time `click`/`touchend` listener on `document` to create and resume the `AudioContext`, then remove the listener.
- **Global mute toggle:** one mute button controls all sounds. Its state (`true`/`false`) is persisted in `localStorage` under a consistent key (e.g. `graveyardMuted`). Read and apply the stored value on page load. All sound-triggering functions must check this flag before playing anything.

---

## Code Style
- **Simple, short functions** — one job per function.
- **Comments on every logical block** explaining what it does and why, written so a beginner can follow along.
- Prefer `const` and `let`; avoid `var`.
- No minification — keep code readable.
- No inline styles in HTML; all styling goes in `style.css`.
- No inline event handlers in HTML (`onclick="..."`); attach all events in `script.js`.

---

## Responsive & Mobile First
- Design for small screens first, then scale up with media queries.
- Tombstone cards should stack in a single column on mobile, and form a grid on wider screens.
- Touch targets (buttons) must be at least 44×44 px.

---

## Accessibility
- Color contrast must meet WCAG AA (4.5:1 for normal text, 3:1 for large text) against the dark background.
- All interactive elements must be reachable and operable by keyboard alone.
- Every `<button>` and icon control must have a descriptive `aria-label`.
- Use semantic HTML elements (`<main>`, `<section>`, `<article>`, `<button>`, etc.).
- Animations must respect `prefers-reduced-motion`: wrap all motion-heavy `@keyframes` inside a `@media (prefers-reduced-motion: no-preference)` block and provide a no-motion fallback outside it.
- No animation or flashing effect may cycle faster than 3 times per second (i.e. no flash interval below ~333 ms).
