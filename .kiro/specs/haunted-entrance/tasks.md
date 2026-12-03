# Tasks — Haunted Entrance

Tasks are ordered so each one is independently shippable. HTML structure first, then CSS, then JavaScript, then integration polish. All work modifies the existing three files in place.

---

## TASK-HE-01 — Add Splash Screen HTML
**Requirements:** REQ-HE-01, REQ-HE-07, NF-HE-01, NF-HE-02

Modify `index.html`:

- Wrap the entire existing `<body>` content in a new `<section id="graveyard-screen">` element. Add the `hidden` attribute to it.
- Before that section, insert `<section id="splash-screen">` containing:
  - `<button id="splash-mute-btn" aria-label="Mute sounds">🔊</button>` positioned top-right.
  - A `<div id="splash-ghost" role="button" tabindex="0" aria-label="Tap to hear the dead">` containing the inline SVG ghost (see design for SVG markup: translucent body, two orange-class eyes with class `ghost-eye`).
  - A `<p class="splash-tagline">Here is the end…</p>` using Nosifer font.
  - A `<button id="enter-btn" aria-label="Enter the graveyard">ENTER</button>`.
  - A `<p class="splash-hint">Tap the ghost to hear the dead</p>`.
  - Three fog `<div>` elements: `class="splash-fog splash-fog-1"`, `splash-fog-2`, `splash-fog-3`.
- Add `Nosifer` to the existing Google Fonts `<link>`:
  `family=Creepster&family=Nosifer&family=Special+Elite`.
- Add the condemn form inside `#graveyard-screen`, directly above the existing `.graveyard` section:
  - `<div class="condemn-wrap">` containing `<form id="condemn-form">` with:
    - `<label for="soul-input" class="sr-only">Name or deed</label>`
    - `<input id="soul-input" type="text" placeholder="Write a name or a deed…" maxlength="80" autocomplete="off">`
    - `<p id="condemn-error" role="alert" aria-live="polite" class="condemn-error hidden"></p>`
    - Fate selector `<div class="fate-selector" role="group" aria-label="Choose a fate">` with three `<button type="button" class="fate-card">` elements for Haunt (selected, `aria-pressed="true"`), Curse, Doom.
    - `<button type="submit" id="condemn-btn" aria-label="Condemn this soul">Condemn</button>`.
- Add the central decorative tombstone `<div class="central-tombstone" aria-hidden="true">` with the engraved text above the condemn form.
- Remove `id="add-form"` and `id="task-input"` from the old form (they are superseded by the condemn form). The old form HTML can be deleted entirely; the new condemn form replaces it and the `candle-glow-wrap`.

**Done when:** The page loads showing only the splash (the graveyard section is hidden). DevTools shows correct structure for both sections with no console errors.

---

## TASK-HE-02 — Style the Splash Screen
**Requirements:** REQ-HE-01, REQ-HE-12, NF-HE-02

Add to `style.css`:

- Add `--accent-orange: #ff6d00` and `--accent-orange-glow: rgba(255, 109, 0, 0.6)` and `--font-nosifer: 'Nosifer', cursive` to `:root`.
- `#splash-screen`: `position: fixed; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1.5rem; background: linear-gradient(to bottom, #0a0a0c 0%, #240046 100%); z-index: 100; overflow: hidden; transition: opacity 0.6s ease`.
- `#splash-screen.fading-out`: `opacity: 0; pointer-events: none`.
- `#splash-mute-btn`: top-right corner via `position: absolute; top: 1rem; right: 1rem`, same styling as the existing `#mute-btn`.
- `#splash-ghost`: `cursor: pointer; display: block; width: clamp(100px, 20vw, 160px)`.
- Ghost bob animation in `@media (prefers-reduced-motion: no-preference)`: `ghostBobSplash` keyframe, 3 s ease-in-out infinite.
- `.ghost-eye` pulse animation in `@media (prefers-reduced-motion: no-preference)`: `eyePulse` keyframe (opacity and drop-shadow cycling between dim and bright orange), 2 s ease-in-out infinite.
- `.splash-tagline`: `font-family: var(--font-nosifer); color: var(--accent-orange); font-size: clamp(1.4rem, 5vw, 2.2rem); text-align: center; text-shadow: 0 0 16px var(--accent-orange-glow)`.
- Text flicker animation in `@media (prefers-reduced-motion: no-preference)`: `textFlicker` keyframe over 2 s (cycle ≥ 400 ms, effective flash rate < 3 Hz).
- `#enter-btn`: orange border and color, glow box-shadow, Creepster font, `min-height: 44px; padding: 0.7rem 2rem`.
- Shake animation in `@media (prefers-reduced-motion: no-preference)`: `btnShake` keyframe (0.4 s translateX), applied on `#enter-btn:hover` and `#enter-btn:focus-visible`.
- `.splash-hint`: Special Elite, `color: var(--text-muted); font-size: 0.9rem; font-style: italic; text-align: center`.
- Splash fog: same radial-gradient technique as existing `.fog` layers, with `splash-fogDrift` keyframes inside `@media (prefers-reduced-motion: no-preference)`.
- `#graveyard-screen`: `transition: opacity 0.6s ease`. `.fading-in`: not needed as a class if the JS uses the reflow trick; at minimum ensure the screen is not hidden with `display:none` by default — use `hidden` attribute (handled by HTML) and `opacity` for the fade.

**Done when:** The splash displays correctly at 375 px and 1024 px width. Ghost bobs, eyes pulse orange, tagline flickers slowly, ENTER button shakes on hover/focus. Fog layers drift. No motion plays when `prefers-reduced-motion: reduce` is active in DevTools.

---

## TASK-HE-03 — Style the Condemn Form and Central Tombstone
**Requirements:** REQ-HE-06, REQ-HE-07, REQ-HE-12, NF-HE-02

Add to `style.css`:

- `.central-tombstone`: same multi-layer stone gradient as `.tombstone`, tombstone border-radius (`50% 50% 6px 6px / 18% 18% 6px 6px`), `max-width: 480px; margin: 2rem auto 1.5rem; padding: 2.5rem 2rem; text-align: center; box-shadow: 0 0 24px rgba(255,109,0,0.1), ...`.
- `.central-stone-text`: Special Elite, `color: rgba(180, 160, 210, 0.75)`, engraved `text-shadow`, `font-size: clamp(0.9rem, 2.5vw, 1.1rem); line-height: 1.6`.
- `.condemn-wrap`: `max-width: 540px; margin: 0 auto 2rem; padding: 0 1.25rem`.
- `#soul-input`: parchment scroll style — `background: rgba(30, 20, 10, 0.85); border: 1px solid #8b6914; border-radius: 4px; color: #e8d9b0; font-family: var(--font-body)`. Placeholder color warm muted. Focus glow in orange.
- `#condemn-error`: `color: var(--danger); font-size: 0.9rem; margin-top: 0.4rem`. `.hidden`: `display: none`.
- `.fate-selector`: flex row, centered, `gap: 0.75rem; flex-wrap: wrap; margin: 1rem 0`.
- `.fate-card`: grave-marker border-radius, `--stone-mid` background, `var(--border)` border, `min-width: 80px; min-height: 44px; padding: 0.5rem 0.75rem; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 0.25rem; transition: border-color 0.2s, box-shadow 0.2s, color 0.2s`.
- `.fate-card.selected` / `.fate-card[aria-pressed="true"]`: `border-color: var(--accent-orange); color: var(--accent-orange); box-shadow: 0 0 10px var(--accent-orange-glow)`.
- `.fate-card:hover, .fate-card:focus-visible`: orange border, `outline: none`.
- `.fate-name`: Special Elite, `font-size: 0.85rem`.
- `.fate-icon`: `font-size: 1rem; line-height: 1`.
- `#condemn-btn`: same orange styling as `#enter-btn` but smaller; full-width on mobile.
- `.fate-badge`: `font-size: 0.75rem; color: var(--accent-orange); border: 1px solid var(--accent-orange); border-radius: 4px; padding: 0.1rem 0.4rem; text-shadow: 0 0 6px var(--accent-orange-glow); display: inline-block; margin-top: 0.25rem`.

**Done when:** The condemn form looks correct at both breakpoints. All three fate cards are visible and the selected card glows orange. The parchment input is distinct from the rest of the form. No horizontal overflow at 320 px.

---

## TASK-HE-04 — Implement Screen Management in `script.js`
**Requirements:** REQ-HE-04, REQ-HE-12, NF-HE-01

Add a `// --- SCREENS ---` section to `script.js`:

- Module-level `let transitionInProgress = false`.
- `enterGraveyard()`:
  1. Guard: if `transitionInProgress` return early.
  2. Set `transitionInProgress = true`.
  3. Call `startAmbient()`.
  4. Add class `fading-out` to `#splash-screen`.
  5. Listen for `transitionend` on `#splash-screen` (once). In the handler:
     - Set `splashScreen.hidden = true`; remove `fading-out`.
     - Set `graveyardScreen.hidden = false`.
     - Force reflow: `graveyardScreen.offsetHeight` (read, discard result).
     - Add class `fading-in` to `graveyardScreen`. Wait one frame (rAF), remove it so transition runs 0 → 1.
     - Set `transitionInProgress = false` after graveyard `transitionend`.
  6. For `prefers-reduced-motion: reduce`: check `window.matchMedia('(prefers-reduced-motion: reduce)').matches`. If true, skip fade and switch instantly.
- Wire `#enter-btn` click → `enterGraveyard()`.
- Wire `#splash-ghost` click and `keydown` (Enter/Space) → `unlockAudio()` (creates AudioContext, calls `startAmbient()`).

**Done when:** Clicking ENTER transitions from splash to graveyard with a visible fade. The transition cannot be triggered twice. Reduced-motion mode switches instantly. Ghost tap unlocks audio (confirmed in DevTools AudioContext state).

---

## TASK-HE-05 — Implement Ambient Sound
**Requirements:** REQ-HE-02, REQ-HE-03, NF-HE-03

Add a `// --- AMBIENT ---` section to `script.js`:

- Module-level ambient node references: `let ambientDroneOsc = null`, `let ambientDroneGain = null`, `let ambientWindSource = null`, `let ambientWindGain = null`, `let ambientWailInterval = null`.
- `createNoiseBuffer(ctx)`: fills a 2-second `AudioBuffer` with `Math.random() * 2 - 1` white noise, returns the buffer.
- `startAmbient()`:
  - Return immediately if `muted` or if `audioCtx` is null/suspended (audio not yet unlocked).
  - If `ambientDroneOsc` is already running, return (idempotent).
  - Drone: `OscillatorNode` (sine, 65 Hz), `GainNode` (0.05). Connect osc → gain → destination. `osc.start()`.
  - Wind: `AudioBufferSourceNode` (noise buffer, `loop: true`) → `BiquadFilterNode` (bandpass, 600 Hz, Q 0.8) → `GainNode` (0.04) → destination. `source.start()`.
  - Wail interval: `setInterval(() => { if (!muted) playWailSound(); }, randomBetween(8000, 15000))`. Use a function that re-schedules on each wail so the interval is variable.
  - Store all references.
- `stopAmbient()`:
  - If drone osc exists: `ambientDroneOsc.stop(); ambientDroneOsc.disconnect(); ambientDroneOsc = null; ambientDroneGain.disconnect(); ambientDroneGain = null`.
  - Same pattern for wind source and gain.
  - `clearInterval(ambientWailInterval); ambientWailInterval = null`.
- Modify `toggleMute()`: after flipping `muted`, if `muted` call `stopAmbient()`, else call `startAmbient()`.
- Add `window.addEventListener('beforeunload', stopAmbient)` to clean up nodes on page exit.

**Done when:** After clicking ENTER (or tapping the ghost), drone and wind are audible (barely, atmospheric). Toggling mute stops/resumes them. Ghost wail fires periodically. Page unload causes no Web Audio errors.

---

## TASK-HE-06 — Implement the Condemn Form Logic
**Requirements:** REQ-HE-07, REQ-HE-08, REQ-HE-09, REQ-HE-10, REQ-HE-11, NF-HE-02

Modify `script.js`:

- Add module-level `let selectedFate = 'Haunt'`.
- `selectFate(fateName)`:
  - Set `selectedFate = fateName`.
  - For each `.fate-card`: if `card.dataset.fate === fateName` add class `selected` and set `aria-pressed="true"`, else remove `selected` and set `aria-pressed="false"`.
- Extend `addTask(name, fate)`:
  - Task object now includes `fate: fate || null`.
  - `saveTasks()` and `renderTasks()` unchanged in flow.
- Extend `createTombstoneCard(task)`:
  - After the task name `<p>`, if `task.fate` is not null, append `<span class="fate-badge">${task.fate}</span>`.
  - Rename complete button text from "✓ Rest" to "👻 Banish".
- Update empty-state message to "The graveyard is quiet… condemn a soul."
- Wire `#condemn-form` submit:
  1. `event.preventDefault()`.
  2. Read `soul-input` value, trim.
  3. If empty: show `#condemn-error` (remove `.hidden`, set text "A name must be given to condemn a soul."), focus input, return.
  4. Hide `#condemn-error` (add `.hidden`).
  5. Call `addTask(trimmed, selectedFate)`.
  6. Call `playEvilLaugh()`.
  7. Clear and focus `#soul-input`.
- Wire `.fate-selector` click via event delegation on the container: on click of a `.fate-card`, call `selectFate(card.dataset.fate)`.
- Keyboard: `.fate-selector` keydown — left/right arrow key on a `.fate-card` moves focus and selection to the previous/next card (wrapping).
- Remove old `#add-form` submit listener (the form no longer exists in HTML).

**Done when:** Submitting with a valid input adds a tombstone with the correct fate badge. Submitting empty shows the error message. Fate cards are selectable by click and arrow keys. The error is announced by screen readers (confirmed in DevTools accessibility tree). All existing complete/delete flows still work.

---

## TASK-HE-07 — Implement Evil Laugh Sound
**Requirements:** REQ-HE-07, NF-HE-03

Add to the `// --- SOUND ---` section of `script.js`:

- `playEvilLaugh()`:
  1. Return if `muted`.
  2. Feature-detect: `if (!('speechSynthesis' in window)) { playWailCackle(); return; }`.
  3. Create `new SpeechSynthesisUtterance('Mwahahaha! Another soul condemned!')`.
  4. Set `utter.pitch = 0.4; utter.rate = 0.7; utter.volume = 0.9`.
  5. `speechSynthesis.speak(utter)`.
- `playWailCackle()`:
  - Web Audio fallback: three short bursts of a sawtooth oscillator at 180 Hz, each burst 0.12 s long, 0.08 s apart, with a quick gain envelope (0 → 0.3 → 0).
  - Connect osc → gain → destination for each burst using scheduled times.

**Done when:** Clicking Condemn with a valid input triggers a speech synthesis laugh (or the cackle fallback if speechSynthesis is absent). Both paths play without console errors. No sound plays when muted.

---

## TASK-HE-08 — Integration, Accessibility, and Smoke Test
**Requirements:** All REQ-HE-*, NF-HE-01, NF-HE-02

Final integration pass across all three files:

- Verify `updateMuteButton()` updates both `#mute-btn` and `#splash-mute-btn`.
- Confirm `loadMuted()` / `saveMuted()` still use the same `graveyardMuted` key.
- Confirm `loadTasks()` handles legacy tasks (no `fate` field) without errors.
- Keyboard walkthrough (no mouse):
  1. Tab to ENTER button on splash → Enter → graveyard appears.
  2. Tab to soul-input → type a name → Tab to fate cards → arrow keys cycle fates → Tab to Condemn → Enter → tombstone appears with fate badge, laugh plays.
  3. Tab to new tombstone's Banish button → Enter → ghost floats, wail plays, counter increments.
  4. Tab to Delete button → Enter → tombstone removed.
  5. Tab to mute button (both splash and graveyard) → Space → sounds stop.
- Confirm `prefers-reduced-motion: reduce` in DevTools: splash → graveyard switch is instant, no ghost bob, no flicker, no fog drift, no button shake.
- Open `index.html` from filesystem (no server). Confirm no mixed-content or CORS errors beyond the Google Fonts request.
- At 375 px: single column, all buttons ≥ 44 px, no overflow.
- At 1024 px: fate cards in a row, tombstone grid multi-column, central tombstone centred.
- Refresh page with tasks saved: tasks reload with fate badges; Souls Saved count is correct; mute state is restored.

**Done when:** All interactions complete successfully via keyboard alone, no console errors at any breakpoint, reduced-motion path is fully static, and localStorage round-trips correctly with the extended task schema.
