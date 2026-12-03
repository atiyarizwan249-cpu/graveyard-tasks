# Design — Graveyard Tasks

## Architecture Overview
Three files, no build step.

```
index.html   — structure and content
style.css    — all visual styling and animations
script.js    — all behaviour, state, storage, and sound
```

`script.js` owns all state. The DOM is the rendered view of that state. `localStorage` is the persistence layer.

---

## Data Model

Tasks live in a plain JavaScript array called `tasks`. Each task is an object:

```js
{
  id: string,        // crypto.randomUUID() or Date.now().toString()
  name: string,      // trimmed user input
  completed: boolean // false on create, true after completing
}
```

The array is serialised to JSON and stored in `localStorage` under the key `graveyardTasks`.

The mute state is a single boolean stored under the key `graveyardMuted`.

---

## State Management

All state changes follow the same pattern:

1. Mutate the `tasks` array (or the `muted` flag).
2. Call `saveTasks()` / `saveMuted()` to write to `localStorage`.
3. Call `renderTasks()` to redraw the DOM from the current array.

There is no partial DOM update — `renderTasks()` rebuilds the task grid each time. For the small scale of this app this is simpler and correct.

---

## HTML Structure (`index.html`)

```
<body>
  <header>
    <h1>              — App title "Graveyard Tasks" (Creepster font)
    <div.header-meta>
      <span#souls-counter>  — "Souls Saved: N"
      <button#mute-btn>     — Mute/unmute toggle
  <main>
    <section.add-section>
      <form#add-form>
        <input#task-input>  — Text input
        <button[type=submit]> — "Add Soul" button
    <section.graveyard>
      <p#empty-state>       — Hidden when tasks exist
      <div#task-grid>       — Tombstone cards injected here
  <footer>                  — Optional: tagline
```

---

## CSS Design (`style.css`)

### Colour Tokens (CSS custom properties)
```css
--bg:          #0a0a0f   /* near-black background */
--surface:     #13131a   /* card background */
--border:      #2a1a4a   /* subtle purple border */
--accent-purple: #7b2fff /* purple glow */
--accent-green:  #00ff88 /* green glow */
--text-primary:  #e8e0f0 /* light lavender — readable on dark bg */
--text-muted:    #7a7090 /* dimmed text for completed tasks */
--danger:        #ff4466 /* delete button */
```

### Tombstone Card Shape
The card uses `border-radius` to give it a tombstone silhouette: rounded top corners, square bottom corners. A `box-shadow` with the purple accent colour provides the glow effect.

```
╭─────╮
│ RIP │
│     │
│     │
└─────┘
```

### Animations
All motion keyframes are inside `@media (prefers-reduced-motion: no-preference)`.

**Crack animation** (`.tombstone.completed`):
- Applies a pseudo-element (`::after`) with an SVG crack-line pattern or CSS border trick that fades in.
- Tombstone opacity reduces to 0.6 and `--border` colour shifts to `--text-muted`.

**Ghost float** (`.ghost`):
- A `<span>` containing the ghost emoji (👻) or a small CSS ghost shape.
- Keyframe: starts at the tombstone's vertical centre, translates upward ~120 px, fades out over 1.2 s.
- Removed from the DOM via a `animationend` listener.

**Card appear** (new tombstone):
- Fades in and slides up slightly over 0.3 s.

### Responsive Grid
```css
/* Mobile first — single column */
#task-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;
}

/* 600 px and up — auto-fill grid */
@media (min-width: 600px) {
  #task-grid {
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  }
}
```

---

## JavaScript Design (`script.js`)

### Module Structure (all in one file, organised by comment sections)

```
// --- STATE ---
// --- STORAGE ---
// --- SOUND ---
// --- RENDER ---
// --- ACTIONS ---
// --- EVENTS ---
// --- INIT ---
```

### Key Functions

| Function | Responsibility |
|---|---|
| `loadTasks()` | Read and parse tasks from `localStorage`. |
| `saveTasks()` | Serialise `tasks` array to `localStorage`. |
| `loadMuted()` | Read mute flag from `localStorage`. |
| `saveMuted()` | Write mute flag to `localStorage`. |
| `renderTasks()` | Rebuild `#task-grid` from `tasks` array; show/hide empty state; update counter. |
| `createTombstoneCard(task)` | Return a DOM `<article>` element for one task. |
| `addTask(name)` | Push new task object, save, render. |
| `completeTask(id)` | Set `completed = true`, save, render, trigger ghost animation + sound. |
| `deleteTask(id)` | Remove task from array, save, render, play delete sound. |
| `updateCounter()` | Count completed tasks and update `#souls-counter` text. |
| `playSound(type)` | Gate on mute flag, then call the appropriate Web Audio function. |
| `playThudSound()` | Web Audio: low hollow thud (add task). |
| `playWailSound()` | Web Audio: ascending eerie tone (complete task). |
| `playRumbleSound()` | Web Audio: short low rumble (delete task). |
| `spawnGhost(cardEl)` | Create ghost `<span>`, append near card, animate, remove on end. |
| `toggleMute()` | Flip mute flag, save, update button label. |

### Sound Synthesis Details

All sounds use a shared `AudioContext` created lazily on first interaction (required by browser autoplay policy).

**Thud (add):** `OscillatorNode` type `sine`, frequency sweep 80 Hz → 40 Hz over 0.3 s, with a `GainNode` envelope that cuts to zero at 0.3 s.

**Wail (complete):** Two `OscillatorNode`s, types `sine` and `triangle`, frequency sweep 220 Hz → 660 Hz over 1.0 s, slight detune between them for an eerie warble, gain fades to zero at 1.0 s.

**Rumble (delete):** `OscillatorNode` type `sawtooth`, frequency 55 Hz, `BiquadFilterNode` type `lowpass` at 120 Hz, gain envelope 0 → 0.4 → 0 over 0.4 s.

### Event Wiring (all in `script.js`, no inline HTML handlers)

| Event | Element | Handler |
|---|---|---|
| `submit` | `#add-form` | `addTask(input.value)` |
| `click` | `#mute-btn` | `toggleMute()` |
| `click` | `.complete-btn` (delegated to `#task-grid`) | `completeTask(id)` |
| `click` | `.delete-btn` (delegated to `#task-grid`) | `deleteTask(id)` |

Event delegation is used for task buttons so the single listener survives DOM rebuilds.

---

## Accessibility Notes

- `<form>` submission handles both button click and Enter key natively.
- `#mute-btn` `aria-label` is updated to "Mute sounds" or "Unmute sounds" on every toggle.
- Each delete button's `aria-label` is `"Delete task: " + task.name`.
- Each complete button's `aria-label` is `"Complete task: " + task.name`.
- `#task-grid` has `role="list"` and each `<article>` has `role="listitem"` to communicate structure to screen readers.
- The ghost `<span>` is `aria-hidden="true"` — it is purely decorative.
- The crack pseudo-element is `aria-hidden` via the parent card's existing accessible name.

---

## File Load Order (`index.html`)

```html
<head>
  <!-- Google Fonts: Creepster + Special Elite -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Creepster&family=Special+Elite&display=swap">
  <!-- App styles -->
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <!-- ... markup ... -->
  <!-- Script at end of body so the DOM is ready -->
  <script src="script.js"></script>
</body>
```
