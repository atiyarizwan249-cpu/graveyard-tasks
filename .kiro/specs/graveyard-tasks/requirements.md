# Requirements — Graveyard Tasks

## Introduction
Graveyard Tasks is a haunted to-do web app delivered as three static files (`index.html`, `style.css`, `script.js`). Each task is a tombstone card. Completing a task cracks the tombstone and floats a ghost away. The app uses no frameworks, no build tools, and no external libraries.

---

## Requirements

### REQ-01 — Add a Task
**User story:** As a user, I can type a task and add it so that it appears as a tombstone card with the task name.

- The page has a text input and an "Add" button in a visible form.
- Submitting the form (button click or Enter key) with a non-empty value creates a new task.
- Leading and trailing whitespace is trimmed; a blank or whitespace-only input does not create a task.
- The new tombstone card renders immediately in the task grid without a page reload.
- The input is cleared and focused after a task is added.
- A synthesized "hollow thud" sound plays on add (unless muted).

### REQ-02 — Complete a Task
**User story:** As a user, I can complete a task so that the tombstone cracks, a ghost floats up and fades away, and a spooky sound plays.

- Each tombstone card has a "Complete" button.
- Clicking it marks the task complete and triggers:
  1. A crack animation on the tombstone (CSS class applied, keyframe plays).
  2. A ghost element that floats upward and fades out (CSS keyframe animation).
  3. A synthesized "eerie ascending" sound (unless muted).
- After the animation the tombstone remains in a cracked, dimmed "departed" state.
- The "Complete" button is hidden or disabled on an already-completed task.
- The "Souls Saved" counter increments immediately when the task is completed.

### REQ-03 — Delete a Task
**User story:** As a user, I can delete a task with a clearly labeled button.

- Each tombstone card has a "Delete" button with an `aria-label` of "Delete task: [task name]".
- Clicking it removes the card from the DOM and from localStorage.
- A synthesized "low rumble" sound plays on delete (unless muted).
- Deletion is available for both active and completed tasks.

### REQ-04 — Persistent Storage
**User story:** My tasks stay after refreshing the page.

- The full task list (name, completed state) is written to `localStorage` under the key `graveyardTasks` after every add, complete, or delete.
- On page load the app reads `localStorage` and renders any saved tasks.
- If `localStorage` is empty or missing, the app starts with an empty task list.

### REQ-05 — Souls Saved Counter
**User story:** A "Souls Saved" counter shows how many tasks I completed.

- A counter labelled "Souls Saved" is always visible in the header area.
- It shows the count of completed tasks across the current list.
- It updates immediately when a task is completed or deleted.
- On page load the counter is derived from the restored task list.

### REQ-06 — Mute Toggle
**User story:** A mute button turns sounds on and off, and remembers my choice.

- A mute/unmute button is always visible (e.g. in the header).
- It has an `aria-label` of "Mute sounds" or "Unmute sounds" matching the current state.
- The mute preference is saved to `localStorage` under the key `graveyardMuted`.
- The preference is restored on page load — if the user muted sounds, they stay muted after refresh.
- When muted, no Web Audio API sounds play.

### REQ-07 — Responsive Layout
**User story:** The app works well on phone and desktop.

- Layout is mobile-first: tombstone cards stack in a single column on viewports narrower than 600 px.
- On viewports 600 px and wider, cards form a multi-column grid (minimum card width ~260 px, auto-fill).
- Touch targets (buttons, input) are at least 44×44 px.
- Text remains legible without horizontal scrolling down to 320 px wide.

### REQ-08 — Empty State
**User story:** When there are no tasks, a message tells me the graveyard is quiet.

- When the task list is empty, a message reads: *"The graveyard is quiet… add a soul."*
- The message is hidden as soon as one or more tasks exist.
- The message reappears if all tasks are deleted.

---

## Non-Functional Requirements

### NF-01 — Tech Constraints
- Plain HTML, CSS, and vanilla JavaScript only.
- No external libraries, no CDN scripts beyond Google Fonts.
- Deployable by opening `index.html` directly in a browser (no server required).

### NF-02 — Accessibility
- Color contrast meets WCAG AA: ≥ 4.5:1 for normal text, ≥ 3:1 for large text, against the dark background.
- All interactive elements are reachable and operable by keyboard alone (Tab, Enter, Space).
- Every `<button>` has a descriptive `aria-label`.
- Semantic HTML elements are used throughout (`<main>`, `<section>`, `<article>`, `<button>`, `<form>`, etc.).
- Animations are wrapped in `@media (prefers-reduced-motion: no-preference)` so they do not play for users who prefer reduced motion.

### NF-03 — Audio
- All sounds are generated at runtime with the Web Audio API.
- No audio files are loaded or embedded.

### NF-04 — Code Readability
- Functions are short and single-purpose.
- Every logical block has a comment explaining what it does, written for a beginner audience.
- No minification; code stays human-readable.
