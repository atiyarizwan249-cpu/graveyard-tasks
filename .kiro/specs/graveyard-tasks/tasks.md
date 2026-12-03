# Tasks — Graveyard Tasks

Tasks are ordered for a clean build: structure first, then styling, then behaviour, then polish.

---

## TASK-01 — Scaffold `index.html`
**Requirement:** REQ-01, NF-01

Create `index.html` with:
- `<!DOCTYPE html>`, `lang="en"`, correct `<meta charset>` and `<meta name="viewport" content="width=device-width, initial-scale=1">`.
- `<link>` tags for Google Fonts (Creepster + Special Elite) and `style.css`.
- `<script src="script.js" defer>` at the bottom of `<body>`.
- Semantic structure: `<header>`, `<main>`, `<footer>`.
- Inside `<header>`: `<h1>` with app title, a `<span id="souls-counter">`, and `<button id="mute-btn">`.
- Inside `<main>`: a `<form id="add-form">` with `<input id="task-input">` and a submit button; a `<section class="graveyard">` containing `<p id="empty-state">` and `<div id="task-grid" role="list">`.
- No inline styles. No inline event handlers.

**Done when:** The page loads in a browser with correct document structure visible in DevTools, fonts load, and no console errors.

---

## TASK-02 — Write base CSS in `style.css`
**Requirement:** REQ-07, NF-02

- Declare CSS custom properties (colour tokens, font stacks) on `:root`.
- Apply `box-sizing: border-box` reset and `margin: 0` / `padding: 0` reset.
- Style `<body>`: dark background (`--bg`), `Special Elite` font, light text colour.
- Style `<header>`: flex row, space-between, padding, bottom border with glow.
- Style `<h1>`: `Creepster` font, purple glow `text-shadow`.
- Style `#souls-counter`: `Special Elite`, green accent colour.
- Style `#mute-btn`: minimal ghost-icon button, correct `min-width`/`min-height` (44 px).
- Style `#add-form`: flex row, gap, centered on page, max-width constrained.
- Style `#task-input`: dark surface, purple border, light text, focus ring using `--accent-purple`.
- Style the submit button: purple background, light text, hover state.
- Style `#empty-state`: centered, muted colour, italic, hidden by default (`display: none`).
- Mobile-first grid for `#task-grid` (single column); `@media (min-width: 600px)` auto-fill grid.
- All touch targets ≥ 44×44 px.

**Done when:** The page renders the correct colours, fonts, and layout at both 375 px and 1024 px wide.

---

## TASK-03 — Style tombstone cards
**Requirement:** REQ-01, REQ-02, REQ-07

Add to `style.css`:
- `.tombstone` card: `--surface` background, rounded top / square bottom (`border-radius`), `--border` box-shadow glow, padding, flex column layout.
- Task name: `Special Elite`, `--text-primary`, wraps correctly on small cards.
- `.complete-btn` and `.delete-btn`: sized to ≥ 44 px, correct colours (purple for complete, `--danger` for delete), `aria-label` handled in JS.
- `.tombstone.completed` state: reduced opacity (0.6), `--text-muted` text, border colour shift.
- Crack effect for `.tombstone.completed`: use a `::after` pseudo-element with a CSS-drawn crack (angled borders or clip-path lines) that appears on the completed card.
- Card appear animation (inside `@media (prefers-reduced-motion: no-preference)`): fade-in + slight upward translate over 0.3 s.

**Done when:** A hardcoded tombstone card in the HTML looks correct on mobile and desktop, and gains the cracked appearance when the `completed` class is added manually.

---

## TASK-04 — Ghost float animation
**Requirement:** REQ-02

Add to `style.css`:
- `.ghost` element: absolute position, font-size ~2 rem, pointer-events none, `aria-hidden` (set in JS).
- `@keyframes ghostFloat` (inside `prefers-reduced-motion: no-preference`): translate Y from 0 to −120 px, opacity 1 → 0, over 1.2 s ease-out.
- `.ghost` applies `ghostFloat` animation with `forwards` fill.
- Fallback for `prefers-reduced-motion: reduce`: ghost appears briefly and fades with just an opacity transition (no movement).

**Done when:** Adding the class `.ghost` to a positioned `<span>` near a card causes it to float up and disappear.

---

## TASK-05 — Bootstrap `script.js` with state and storage
**Requirement:** REQ-04, REQ-06

Create `script.js` with:
- `// --- STATE ---` section: `let tasks = []` and `let muted = false`.
- `// --- STORAGE ---` section:
  - `loadTasks()`: reads `graveyardTasks` from `localStorage`, parses JSON, assigns to `tasks`. Handles missing or invalid JSON gracefully (empty array fallback).
  - `saveTasks()`: serialises `tasks` to JSON and writes to `localStorage`.
  - `loadMuted()`: reads `graveyardMuted`, returns boolean.
  - `saveMuted()`: writes `muted` boolean to `localStorage`.
- `// --- INIT ---` section at the bottom: calls `loadTasks()`, `loadMuted()`, then `renderTasks()` (stubbed as empty function for now).

**Done when:** Opening the browser console after adding a task manually to `localStorage` logs the restored data on page refresh.

---

## TASK-06 — Implement `renderTasks()`
**Requirement:** REQ-01, REQ-03, REQ-05, REQ-08

In `script.js`, `// --- RENDER ---` section:
- `createTombstoneCard(task)`: creates an `<article role="listitem" class="tombstone">` element. Adds `completed` class if `task.completed`. Populates: task name `<p>`, complete `<button>` (hidden if already completed), delete `<button>`. Sets correct `aria-label`s on both buttons. Stores `task.id` as `data-id` on the article.
- `renderTasks()`:
  1. Clears `#task-grid` innerHTML.
  2. Shows `#empty-state` if `tasks.length === 0`, hides it otherwise.
  3. Iterates `tasks`, calls `createTombstoneCard`, appends to grid.
  4. Calls `updateCounter()`.
- `updateCounter()`: counts `tasks.filter(t => t.completed).length`, updates `#souls-counter` text to `"Souls Saved: N"`.

**Done when:** Hardcoding two tasks into `tasks` and calling `renderTasks()` in the console renders two tombstone cards, the empty state hides, and the counter reads correctly.

---

## TASK-07 — Implement task actions
**Requirement:** REQ-01, REQ-02, REQ-03

In `script.js`, `// --- ACTIONS ---` section:
- `addTask(name)`: trims name, returns early if blank, creates task object (`id`, `name`, `completed: false`), pushes to `tasks`, calls `saveTasks()`, `renderTasks()`, plays add sound.
- `completeTask(id)`: finds task by id, sets `completed = true`, calls `saveTasks()`, `renderTasks()`, then `spawnGhost(cardEl)` and plays complete sound. `cardEl` is retrieved via `document.querySelector('[data-id="'+id+'"]')` before re-render, or ghost is spawned from a known position.
- `deleteTask(id)`: removes task from array with `tasks.filter`, calls `saveTasks()`, `renderTasks()`, plays delete sound.
- `spawnGhost(cardEl)`: creates a `<span class="ghost" aria-hidden="true">👻</span>`, positions it over `cardEl` using `getBoundingClientRect` and fixed positioning, appends to `<body>`, adds `animationend` listener that removes the element.

**Done when:** Adding, completing, and deleting tasks all update the displayed list and persist through page refresh.

---

## TASK-08 — Wire up events
**Requirement:** REQ-01, REQ-02, REQ-03, REQ-06

In `script.js`, `// --- EVENTS ---` section:
- `#add-form` `submit` listener: calls `event.preventDefault()`, calls `addTask(input.value)`, clears and focuses `#task-input`.
- `#task-grid` `click` listener (event delegation): checks `event.target.closest('.complete-btn')` and `.delete-btn`, reads `data-id` from the parent article, calls the appropriate action.
- `#mute-btn` `click` listener: calls `toggleMute()`.
- `toggleMute()`: flips `muted`, calls `saveMuted()`, updates `#mute-btn` `aria-label` and button text/icon.

**Done when:** All interactions work without page reload; mute preference survives refresh.

---

## TASK-09 — Implement Web Audio sounds
**Requirement:** REQ-01, REQ-02, REQ-03, NF-03

In `script.js`, `// --- SOUND ---` section:
- `getAudioContext()`: lazily creates and returns a single `AudioContext` instance (creates on first call, reuses after).
- `playSound(type)`: returns early if `muted`. Calls the matching function for `type` (`'add'`, `'complete'`, `'delete'`).
- `playThudSound()`: `OscillatorNode` (sine), frequency ramp 80 → 40 Hz over 0.3 s, gain envelope 0.4 → 0 over 0.3 s.
- `playWailSound()`: two oscillators (sine + triangle), frequency ramp 220 → 660 Hz over 1.0 s, slight detune (±5 cents), gain 0.3 → 0 over 1.0 s.
- `playRumbleSound()`: `OscillatorNode` (sawtooth) at 55 Hz through a lowpass `BiquadFilterNode` (cutoff 120 Hz), gain envelope 0 → 0.4 → 0 over 0.4 s.
- Each function connects its nodes: oscillator → gain (→ filter if needed) → `audioContext.destination`, then calls `oscillator.start()` and `oscillator.stop(currentTime + duration)`.

**Done when:** Each of the three sounds plays (with no errors in the console) when mute is off, and no sound plays when muted.

---

## TASK-10 — Accessibility pass
**Requirement:** NF-02

- Verify every `<button>` has a non-empty `aria-label` (check add, complete, delete, mute buttons).
- Verify Tab order is logical: title → counter → mute button → input → add button → first card's buttons.
- Check that the `#add-form` input has an associated `<label>` (visually hidden is fine: `class="sr-only"`). Add a `.sr-only` utility class to `style.css` if not already present.
- Confirm `prefers-reduced-motion` media queries exist for card-appear, ghost-float, and crack animations.
- Do a manual keyboard-only walkthrough: add a task, complete it, delete it, toggle mute — all without touching the mouse.

**Done when:** All buttons have `aria-label`s, the input has a label, keyboard navigation completes the full task lifecycle, and no animations run when `prefers-reduced-motion: reduce` is simulated in DevTools.

---

## TASK-11 — Cross-device smoke test and final polish
**Requirement:** REQ-07, NF-01

- Open `index.html` directly from the filesystem (no local server) and confirm it works.
- Test at 375 px width (mobile): single-column layout, all buttons reachable, no overflow.
- Test at 1024 px width (desktop): multi-column grid, header layout correct.
- Confirm Google Fonts load (requires network; fallback to system serif is acceptable offline).
- Confirm `localStorage` persists tasks after hard refresh.
- Confirm mute state persists after hard refresh.
- Confirm Souls Saved counter is correct after restoring tasks from storage.
- Fix any visual regressions found.

**Done when:** The app runs correctly from the filesystem on both a narrow and a wide viewport, with no console errors.
