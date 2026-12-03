# Requirements — Haunted Entrance

## Introduction
This feature adds a two-screen flow to the existing Graveyard Tasks app. The first screen is a full-page haunted splash. The second screen is the existing graveyard, enhanced with a thematic scene, a "condemn a soul" input, fate cards, and updated tombstone interactions. All existing features (add, complete, delete, localStorage, Souls Saved counter, mute) are preserved and extended, not replaced. No new HTML files. Screen switching is handled with JavaScript by showing and hiding sections.

---

## Requirements

### REQ-HE-01 — Splash Screen Structure
**User story:** When I open the app I see a dramatic full-page splash before the graveyard.

- On page load, only the splash screen is visible. The graveyard screen is hidden (`display: none` or equivalent).
- The splash fills the entire viewport with a background gradient from `#0a0a0c` at the top to `#240046` at the bottom.
- Three CSS fog layers drift across the splash at different speeds and opacities, using the same animated-gradient fog technique as the existing scene.
- A glowing inline-SVG ghost floats at the vertical center of the splash, with two orange (`#ff6d00`) pulsing eyes and a gentle up-and-down bob animation.
- Below the ghost the text "Here is the end…" is displayed in the Nosifer font with a slow flicker animation. The flicker interval must not exceed 3 times per second (minimum cycle period of ~333 ms, in practice the CSS animation duration must be ≥ 400 ms).
- A glowing orange "ENTER" button sits below the text. On hover and keyboard focus it plays a short left-right shake animation.
- A hint line reads "Tap the ghost to hear the dead" in Special Elite, muted, beneath the ENTER button.
- A mute/unmute icon button is in the top-right corner of the splash, sharing state with the graveyard mute button.

### REQ-HE-02 — Splash Audio Unlock
**User story:** Interacting with the splash starts the ambient sound.

- No sound plays before the first user click or tap (browser autoplay policy).
- Clicking or tapping the ghost SVG triggers the ambient sound package: low drone, synthesised wind, and a periodic faint ghost wail (every 8–15 seconds at random). The AudioContext is created or resumed here.
- Pressing the ENTER button also unlocks audio (transitions to the graveyard and starts ambient sound).
- If muted, no sound starts even on ghost tap or ENTER.

### REQ-HE-03 — Ambient Sound Package
**User story:** The graveyard has a persistent eerie atmosphere.

- The ambient package consists of three layered sounds, all synthesised with the Web Audio API:
  1. **Low drone:** a continuous sine-wave tone around 55–80 Hz, very low gain (~0.05), looped.
  2. **Wind noise:** filtered white noise (bandpass or lowpass around 400–800 Hz), very low gain (~0.04), looped. The wind gain slowly modulates up and down.
  3. **Periodic ghost wail:** the existing `playWailSound()` function called on a random interval (8–15 s). Only plays when not muted.
- All ambient nodes are stored so they can be stopped when mute is toggled on and resumed when toggled off.
- The global mute toggle stops all ambient nodes immediately and restarts them on unmute (if audio was already unlocked).

### REQ-HE-04 — Screen Transition
**User story:** Clicking ENTER transitions smoothly from the splash to the graveyard.

- Clicking ENTER fades the splash out (CSS opacity 0, `pointer-events: none`) over ~600 ms then hides it (`display: none`).
- The graveyard screen fades in simultaneously or immediately after.
- The transition uses CSS classes and `transitionend` listeners rather than `setTimeout` where possible.
- The ENTER button is not re-triggered if the transition is already in progress (guard flag).

### REQ-HE-05 — Graveyard Scene Background
**User story:** The graveyard has a painted scene backdrop.

- The existing background scene (moon, trees, distant tombstones, fog) is retained and enhanced:
  - The moon gains an additional outer glow matching the orange accent (`#ff6d00`) at very low opacity.
  - Three fog layers drift across the graveyard at the same cadence as the splash fog.
- The scene is `position: fixed`, `z-index: 0`, pointer-events none, covering the full viewport.

### REQ-HE-06 — Central Weathered Tombstone
**User story:** A large engraved tombstone anchors the top of the graveyard.

- A large decorative tombstone element sits above the input area, styled with the existing stone texture CSS.
- It displays the engraved text: "Who do you want to face the hell? Ahahaha!"
- The text uses Special Elite, in a muted stone-engraved style (desaturated, slight text-shadow inset).
- This tombstone is purely decorative and has `aria-hidden="true"`.

### REQ-HE-07 — Condemn Form
**User story:** I can type a name or deed and choose a fate before condemning a soul.

- Below the central tombstone, a form contains:
  - A text input styled as a parchment scroll. Placeholder: "Write a name or a deed…". Max length 80 characters.
  - Three fate-selector cards styled as small grave markers: **Haunt**, **Curse**, **Doom**. Exactly one is selected at all times. "Haunt" is selected by default.
  - A glowing orange "Condemn" button.
- Fate cards are keyboard accessible: Tab reaches the group, arrow keys cycle between them (or Tab cycles if arrow key navigation is not implemented), Enter/Space selects. Each has an `aria-label` of "Fate: [name]" and the selected card has `aria-pressed="true"`.
- Submitting with an empty or whitespace-only input shows an inline error message ("A name must be given to condemn a soul.") and does not add a task.
- On submit with valid input: evil laugh plays, the new tombstone appears below with the text and a fate badge, input clears.

### REQ-HE-08 — Fate Badge
**User story:** Each task shows its assigned fate.

- Every task object gains a `fate` property: one of `"Haunt"`, `"Curse"`, `"Doom"`.
- Each tombstone card displays the fate as a small badge below the task name, styled with the orange accent glow.
- Existing tasks loaded from localStorage that have no `fate` property are displayed without a badge (backwards compatible).

### REQ-HE-09 — Banish and Delete Actions
**User story:** Each tombstone has Banish and Delete buttons with the correct effects.

- The complete button is relabelled **Banish** (existing `completeTask()` function, same logic).
- On banish: tombstone cracks, ghost floats up, ghost wail plays, Souls Saved counter increments.
- The delete button label remains **Delete** (or a skull icon with aria-label).
- Both buttons meet the 44×44 px touch target requirement.

### REQ-HE-10 — Empty State
**User story:** When no tasks exist the graveyard tells me it is quiet.

- The empty-state message reads: "The graveyard is quiet… condemn a soul."
- It is shown when `tasks.length === 0` and hidden otherwise.

### REQ-HE-11 — Persistence
**User story:** Tasks, fates, and mute state survive a page refresh.

- The existing `graveyardTasks` localStorage key is extended: each task now has `{ id, name, completed, fate }`.
- Existing saved tasks without a `fate` field load correctly (treat missing `fate` as `null`, render no badge).
- The mute preference key `graveyardMuted` is unchanged.
- The selected fate in the UI does not need to be persisted; it resets to "Haunt" on load.

### REQ-HE-12 — Responsive and Motion-Safe
**User story:** The app works on phone and desktop and respects motion preferences.

- All screens and new elements use the existing mobile-first approach (single column < 600 px, grid ≥ 600 px).
- Every new CSS animation (fog drift, ghost bob, text flicker, button shake, screen fade) is wrapped in `@media (prefers-reduced-motion: no-preference)`. Reduced-motion fallbacks: static display, instant show/hide.
- No new animation cycles faster than 3 times per second.
- All new touch targets are ≥ 44×44 px.

---

## Non-Functional Requirements (inherited + additions)

### NF-HE-01 — Tech Constraints
- Plain HTML, CSS, and vanilla JavaScript only. No new files beyond the existing three.
- Modify `index.html`, `style.css`, and `script.js` in place. Do not rewrite them from scratch.

### NF-HE-02 — Accessibility
- All new interactive elements (fate cards, ENTER button, ghost tap area) are keyboard reachable and have descriptive `aria-label` or `aria-pressed` attributes.
- Color contrast of all new text against its background meets WCAG AA (≥ 4.5:1 normal, ≥ 3:1 large).
- The ghost SVG and all purely decorative elements are `aria-hidden="true"`.
- The inline error message on empty condemn uses `role="alert"` or `aria-live="polite"` so screen readers announce it.

### NF-HE-03 — Audio
- No audio files. All sounds Web Audio API only.
- Evil laugh uses `speechSynthesis` with low pitch and slow rate. If `speechSynthesis` is unavailable, fall back to a synthesised Web Audio cackle.
- Ambient nodes are disconnected (not just muted) when the page unloads, to avoid resource leaks.
