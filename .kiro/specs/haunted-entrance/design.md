# Design — Haunted Entrance

## Overview
The existing three-file app (`index.html`, `style.css`, `script.js`) is modified in place. No new files. Two logical screens live in `index.html` as sibling sections; JavaScript shows one and hides the other.

---

## HTML Structure Changes

```
<body>
  <!-- SCREEN 1: Splash -->
  <section id="splash-screen">
    <button id="splash-mute-btn" aria-label="Mute sounds">🔊</button>

    <!-- Inline SVG ghost, tappable, aria-label for ghost-tap interaction -->
    <div id="splash-ghost" role="button" tabindex="0" aria-label="Tap to hear the dead">
      <svg ...> <!-- ghost body, orange pulsing eyes --> </svg>
    </div>

    <p class="splash-tagline">Here is the end…</p>  <!-- Nosifer font, flicker -->

    <button id="enter-btn" aria-label="Enter the graveyard">ENTER</button>

    <p class="splash-hint">Tap the ghost to hear the dead</p>

    <!-- Three fog layers (same technique as bg-scene) -->
    <div class="splash-fog splash-fog-1"></div>
    <div class="splash-fog splash-fog-2"></div>
    <div class="splash-fog splash-fog-3"></div>
  </section>

  <!-- SCREEN 2: Graveyard (existing content, restructured) -->
  <section id="graveyard-screen" hidden>

    <!-- Existing bg-scene moved inside graveyard-screen -->
    <div class="bg-scene" aria-hidden="true"> ... </div>

    <header> ... </header>   <!-- existing header, souls counter, mute btn -->

    <main>
      <!-- New: decorative central tombstone -->
      <div class="central-tombstone" aria-hidden="true">
        <p class="central-stone-text">Who do you want to face the hell? Ahahaha!</p>
      </div>

      <!-- New: condemn form (replaces / extends existing add-form area) -->
      <div class="condemn-wrap">
        <form id="condemn-form" aria-label="Condemn a soul">
          <label for="soul-input" class="sr-only">Name or deed</label>
          <input id="soul-input" type="text"
                 placeholder="Write a name or a deed…"
                 maxlength="80" autocomplete="off"
                 aria-label="Name or deed to condemn">
          <p id="condemn-error" role="alert" aria-live="polite" class="condemn-error hidden"></p>

          <!-- Fate selector -->
          <div class="fate-selector" role="group" aria-label="Choose a fate">
            <button type="button" class="fate-card selected"
                    data-fate="Haunt" aria-label="Fate: Haunt" aria-pressed="true">
              <span class="fate-icon">👁</span>
              <span class="fate-name">Haunt</span>
            </button>
            <button type="button" class="fate-card"
                    data-fate="Curse" aria-label="Fate: Curse" aria-pressed="false">
              <span class="fate-icon">🩸</span>
              <span class="fate-name">Curse</span>
            </button>
            <button type="button" class="fate-card"
                    data-fate="Doom" aria-label="Fate: Doom" aria-pressed="false">
              <span class="fate-icon">💀</span>
              <span class="fate-name">Doom</span>
            </button>
          </div>

          <button type="submit" id="condemn-btn" aria-label="Condemn this soul">
            Condemn
          </button>
        </form>
      </div>

      <!-- Existing graveyard section (task grid + empty state) -->
      <section class="graveyard" aria-label="Graveyard task list"> ... </section>
    </main>

    <footer> ... </footer>
  </section>
</body>
```

**Key structural decisions:**
- `hidden` attribute on `#graveyard-screen` on page load; JS removes it and sets `#splash-screen` to `display:none` after the fade.
- The existing `#add-form` is replaced by `#condemn-form`. The add logic reuses the same `addTask()` function signature but is called from the new form's submit handler with the selected fate attached.
- Mute state is shared: a single `muted` boolean; both `#mute-btn` (graveyard header) and `#splash-mute-btn` call the same `toggleMute()`. Both are updated by `updateMuteButton()`.

---

## Data Model Changes

```js
// Task object — fate field added
{
  id:        string,   // 'task-' + Date.now()
  name:      string,
  completed: boolean,
  fate:      string | null  // 'Haunt' | 'Curse' | 'Doom' | null (legacy tasks)
}
```

localStorage key `graveyardTasks` stores the extended objects. Legacy tasks (no `fate`) load with `fate: null` and render without a badge.

---

## Screen Management

```js
// --- SCREENS ---
let transitionInProgress = false;

function enterGraveyard() {
  if (transitionInProgress) return;
  transitionInProgress = true;

  // 1. Start ambient sound (respects mute flag)
  startAmbient();

  // 2. Fade splash out via CSS class
  const splash = document.getElementById('splash-screen');
  splash.classList.add('fading-out');  // triggers opacity: 0 transition (600ms)

  splash.addEventListener('transitionend', function handler() {
    splash.removeEventListener('transitionend', handler);
    splash.hidden = true;
    splash.classList.remove('fading-out');

    // 3. Show graveyard
    const graveyard = document.getElementById('graveyard-screen');
    graveyard.hidden = false;
    graveyard.classList.add('fading-in');  // opacity 0 → 1

    // Remove fading-in after transition completes
    graveyard.addEventListener('transitionend', function h2() {
      graveyard.removeEventListener('transitionend', h2);
      graveyard.classList.remove('fading-in');
      transitionInProgress = false;
    }, { once: true });
  }, { once: true });
}
```

For `prefers-reduced-motion: reduce`, the transition skips opacity animation (instant switch).

---

## CSS Architecture Changes

### New CSS custom properties
```css
:root {
  /* existing tokens unchanged */
  --accent-orange:      #ff6d00;
  --accent-orange-glow: rgba(255, 109, 0, 0.6);
  --font-nosifer:       'Nosifer', cursive;
}
```

### Splash screen layout
```css
#splash-screen {
  position: fixed;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  background: linear-gradient(to bottom, #0a0a0c 0%, #240046 100%);
  z-index: 100;
  transition: opacity 0.6s ease;
}
#splash-screen.fading-out { opacity: 0; pointer-events: none; }
```

### Splash ghost
```css
#splash-ghost {
  cursor: pointer;
  /* bob animation */
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes ghostBobSplash {
    0%, 100% { transform: translateY(0); }
    50%       { transform: translateY(-16px); }
  }
  #splash-ghost { animation: ghostBobSplash 3s ease-in-out infinite; }
}
/* Orange pulsing eyes — the SVG eye ellipses have class .ghost-eye */
@media (prefers-reduced-motion: no-preference) {
  @keyframes eyePulse {
    0%, 100% { opacity: 0.9; filter: drop-shadow(0 0 4px #ff6d00); }
    50%       { opacity: 0.5; filter: drop-shadow(0 0 10px #ff6d00); }
  }
  .ghost-eye { animation: eyePulse 2s ease-in-out infinite; }
}
```

### Text flicker (Nosifer tagline)
```css
.splash-tagline {
  font-family: var(--font-nosifer);
  color: var(--accent-orange);
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes textFlicker {
    0%, 100% { opacity: 1; }
    /* Steps chosen so the full cycle is 2 s — well above the 333ms/3Hz cap */
    40%       { opacity: 0.85; }
    42%       { opacity: 0.4; }
    44%       { opacity: 0.9; }
    80%       { opacity: 1; }
    82%       { opacity: 0.6; }
    84%       { opacity: 1; }
  }
  .splash-tagline { animation: textFlicker 2s ease-in-out infinite; }
}
```

The cycle is 2 s. Within that cycle there are two flicker dips; neither dip-and-recovery spans less than 40 ms, keeping the effective flash rate well below 3 Hz.

### ENTER button
```css
#enter-btn {
  font-family: var(--font-spooky);
  font-size: clamp(1.2rem, 4vw, 1.8rem);
  background: transparent;
  border: 2px solid var(--accent-orange);
  color: var(--accent-orange);
  border-radius: 8px;
  padding: 0.7rem 2rem;
  min-width: 44px; min-height: 44px;
  cursor: pointer;
  box-shadow: 0 0 16px var(--accent-orange-glow);
  transition: box-shadow 0.2s, transform 0.15s;
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes btnShake {
    0%, 100% { transform: translateX(0); }
    20%       { transform: translateX(-5px); }
    40%       { transform: translateX(5px); }
    60%       { transform: translateX(-4px); }
    80%       { transform: translateX(4px); }
  }
  #enter-btn:hover,
  #enter-btn:focus-visible {
    animation: btnShake 0.4s ease-in-out;
    box-shadow: 0 0 28px var(--accent-orange-glow);
  }
}
```

### Fate cards
```css
.fate-selector {
  display: flex;
  gap: 0.75rem;
  justify-content: center;
  flex-wrap: wrap;
}
.fate-card {
  /* grave-marker shape: rounded top, square bottom */
  border-radius: 50% 50% 4px 4px / 20% 20% 4px 4px;
  background: var(--stone-mid);
  border: 1px solid var(--border);
  color: var(--text-muted);
  font-family: var(--font-body);
  min-width: 80px; min-height: 44px;
  padding: 0.5rem 0.75rem;
  cursor: pointer;
  display: flex; flex-direction: column; align-items: center; gap: 0.25rem;
  transition: border-color 0.2s, box-shadow 0.2s, color 0.2s;
}
.fate-card.selected,
.fate-card[aria-pressed="true"] {
  border-color: var(--accent-orange);
  color: var(--accent-orange);
  box-shadow: 0 0 10px var(--accent-orange-glow);
}
.fate-card:hover, .fate-card:focus-visible {
  border-color: var(--accent-orange);
  outline: none;
}
```

### Fate badge
```css
.fate-badge {
  font-family: var(--font-body);
  font-size: 0.75rem;
  color: var(--accent-orange);
  border: 1px solid var(--accent-orange);
  border-radius: 4px;
  padding: 0.1rem 0.4rem;
  text-shadow: 0 0 6px var(--accent-orange-glow);
  box-shadow: 0 0 6px var(--accent-orange-glow);
  margin-top: 0.25rem;
}
```

### Central tombstone
```css
.central-tombstone {
  /* Oversized decorative stone */
  border-radius: 50% 50% 6px 6px / 18% 18% 6px 6px;
  background: /* same multi-layer stone gradient */;
  max-width: 480px;
  margin: 2rem auto 1.5rem;
  padding: 2.5rem 2rem;
  text-align: center;
}
.central-stone-text {
  font-family: var(--font-body);
  color: rgba(180, 160, 210, 0.75);
  font-size: clamp(0.9rem, 2.5vw, 1.1rem);
  text-shadow: 0 1px 0 rgba(0,0,0,0.9), 0 -1px 0 rgba(255,255,255,0.07);
  line-height: 1.6;
}
```

### Graveyard screen fade
```css
#graveyard-screen {
  opacity: 1;
  transition: opacity 0.6s ease;
}
#graveyard-screen.fading-in {
  opacity: 0;
  /* JS adds this class immediately before un-hiding, then removes it
     after the browser has painted the initial opacity: 0 frame */
  animation: none;
}
```

> Implementation note: to get the fade-in to work correctly, JS must:
> 1. Set `graveyard.hidden = false` and add `.fading-in` in the same frame.
> 2. Force a reflow (`graveyard.offsetHeight`).
> 3. Remove `.fading-in` so the transition runs from 0 → 1.

---

## JavaScript Architecture Changes

### New sections added to `script.js`

```
// --- SCREENS ---   screen state, enterGraveyard(), transition logic
// --- AMBIENT ---   startAmbient(), stopAmbient(), ambient node management
```

### Extended / modified functions

| Function | Change |
|---|---|
| `addTask(name)` | Now accepts `fate` parameter: `addTask(name, fate)`. Stores `fate` on the task object. |
| `createTombstoneCard(task)` | Renders `.fate-badge` when `task.fate` is not null. Labels complete button "Banish". |
| `renderTasks()` | Empty-state message updated to "The graveyard is quiet… condemn a soul." |
| `updateMuteButton()` | Updates both `#mute-btn` and `#splash-mute-btn`. |
| `toggleMute()` | Also calls `stopAmbient()` or `startAmbient()` depending on new state. |
| `init()` | Reads mute state, renders tasks, initialises fate-card selection, does NOT auto-start ambient (audio unlock required). |

### New functions

| Function | Responsibility |
|---|---|
| `enterGraveyard()` | Guards against double-trigger, fades splash out, fades graveyard in, calls `startAmbient()`. |
| `startAmbient()` | Creates (or resumes) drone, wind, and wail-interval nodes. Checks mute flag first. |
| `stopAmbient()` | Disconnects and nulls out all ambient nodes; clears the wail interval. |
| `playDroneSound()` | Returns an `OscillatorNode` (sine ~65 Hz, gain ~0.05) connected to destination, looped via `loop` on the oscillator. |
| `playWindSound()` | Returns a noise source (buffer of white noise) through a `BiquadFilterNode` (bandpass ~600 Hz, Q ~0.8), gain ~0.04, looped. |
| `playEvilLaugh()` | Calls `speechSynthesis.speak()` with low pitch (0.5) and slow rate (0.6). Falls back to `playWailCackle()` if `speechSynthesis` is absent. |
| `playWailCackle()` | Web Audio fallback: rapid tremolo on a sawtooth oscillator, 3–4 short bursts. |
| `selectFate(fateName)` | Updates `.fate-card` `aria-pressed` and `.selected` class; stores selected fate in module-level variable `let selectedFate = 'Haunt'`. |

### Evil laugh detail
```js
function playEvilLaugh() {
  if (muted) return;
  if (!('speechSynthesis' in window)) {
    playWailCackle();
    return;
  }
  const utter = new SpeechSynthesisUtterance('Mwahahaha! Another soul condemned!');
  utter.pitch = 0.4;   // very low
  utter.rate  = 0.7;   // slow
  utter.volume = 0.9;
  speechSynthesis.speak(utter);
}
```

### Ambient sound detail
```js
// White-noise buffer generator
function createNoiseBuffer(ctx) {
  const bufferSize = ctx.sampleRate * 2;  // 2 seconds of noise
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data   = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

// Wind: AudioBufferSourceNode (looped) → BiquadFilterNode → GainNode → destination
// Drone: OscillatorNode (sine, 65Hz, looped) → GainNode → destination
```

Ambient nodes are stored in module-level variables (`ambientDroneGain`, `ambientWindGain`, `ambientDroneOsc`, `ambientWindSource`, `ambientWailInterval`) so `stopAmbient()` can reach them.

---

## Event Wiring Additions

| Event | Element | Handler |
|---|---|---|
| `click` | `#enter-btn` | `enterGraveyard()` |
| `keydown` Enter/Space | `#splash-ghost` | `unlockAndPlayGhostTap()` |
| `click` | `#splash-ghost` | `unlockAndPlayGhostTap()` |
| `click` | `#splash-mute-btn` | `toggleMute()` |
| `click` | `.fate-card` (delegated) | `selectFate(card.dataset.fate)` |
| `submit` | `#condemn-form` | validate → `addTask(name, fate)` → `playEvilLaugh()` |

`unlockAndPlayGhostTap()`: creates/resumes AudioContext, calls `startAmbient()`.

---

## Accessibility Notes (additions)
- `#splash-ghost` has `role="button"` and `tabindex="0"` so it is keyboard reachable.
- `#condemn-error` has `role="alert"` so screen readers announce validation errors.
- Fate cards use `aria-pressed` to communicate selection state.
- The `.fate-selector` group has `role="group"` with an `aria-label`.
- All new buttons include `aria-label`.
- `prefers-reduced-motion: reduce` path: splash-to-graveyard transition is instant (no opacity fade).

---

## Google Fonts Addition

Add `Nosifer` to the existing Google Fonts `<link>` in `index.html`:
```
https://fonts.googleapis.com/css2?family=Creepster&family=Nosifer&family=Special+Elite&display=swap
```
