/* ==============================================================
   GRAVEYARD TASKS — script.js
   Plain vanilla JS. No frameworks, no libraries.
   ============================================================ */

/* ------------------------------------------------------------
   STATE
   tasks        — array of { id, name, completed, fate }
   muted        — boolean; when true no Web Audio sounds play
   selectedFate — string; the currently chosen fate card
   ------------------------------------------------------------ */
let tasks        = [];
let muted        = false;
let selectedFate = 'Haunt'; // reset to default on every page load

/* ------------------------------------------------------------
   STORAGE
   All persistence goes through localStorage.
   ------------------------------------------------------------ */

// Read tasks from localStorage. Falls back to empty array if
// the key is missing or the JSON is corrupted.
function loadTasks() {
  try {
    const raw = localStorage.getItem('graveyardTasks');
    tasks = raw ? JSON.parse(raw) : [];
    // Backwards compat: legacy tasks without a fate field get null
    tasks = tasks.map(t => ({ fate: null, ...t }));
  } catch (e) {
    tasks = [];
  }
}

// Write the tasks array to localStorage.
function saveTasks() {
  localStorage.setItem('graveyardTasks', JSON.stringify(tasks));
}

// Read the mute preference.
function loadMuted() {
  muted = localStorage.getItem('graveyardMuted') === 'true';
}

// Write the mute preference.
function saveMuted() {
  localStorage.setItem('graveyardMuted', String(muted));
}

/* ------------------------------------------------------------
   SOUND
   All audio synthesised with the Web Audio API.
   No audio files, no <audio> tags.
   ------------------------------------------------------------ */

// Shared AudioContext created lazily on the first user interaction.
let audioCtx = null;

// Creates (or returns existing) AudioContext.
// Never call this before a user gesture — the context starts suspended in most browsers.
function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

// Route the right one-shot sound. Returns immediately when muted.
// Wrapped in try/catch so a sound error never blocks other code.
function playSound(type) {
  if (muted) return;
  try {
    if (type === 'add')      playThudSound();
    if (type === 'complete') playWailSound();
    if (type === 'delete')   playRumbleSound();
  } catch (e) {
    // Sound failure must never interrupt navigation or state changes.
  }
}

// ADD sound: low hollow thud — a coffin lowered into earth.
function playThudSound() {
  try {
    const ctx  = getAudioContext();
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(80, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.3);
  } catch (e) { /* audio failure — ignore */ }
}

// COMPLETE sound: eerie ascending wail — a spirit leaving the body.
// Two detuned oscillators create an unsettling beating effect.
function playWailSound() {
  try {
    const ctx  = getAudioContext();
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.detune.setValueAtTime( 5, ctx.currentTime);
    osc2.detune.setValueAtTime(-5, ctx.currentTime);
    osc1.frequency.setValueAtTime(220, ctx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 1.0);
    osc2.frequency.setValueAtTime(220, ctx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 1.0);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.0);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc1.start(ctx.currentTime); osc1.stop(ctx.currentTime + 1.0);
    osc2.start(ctx.currentTime); osc2.stop(ctx.currentTime + 1.0);
  } catch (e) { /* audio failure — ignore */ }
}

// DELETE sound: short low rumble — stone cracking, earth shifting.
function playRumbleSound() {
  try {
    const ctx    = getAudioContext();
    const osc    = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain   = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(55, ctx.currentTime);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(120, ctx.currentTime);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.4);
  } catch (e) { /* audio failure — ignore */ }
}

// EVIL LAUGH: four "ha" bursts synthesised entirely with Web Audio.
// Each burst uses a sawtooth oscillator routed through a lowpass filter
// for a harsh vocal colour, with a fast pitch wobble to sell the cackle.
// Total duration ~2 seconds. No speechSynthesis — it is too unreliable.
function playEvilLaugh() {
  if (muted) return;
  try {
    const ctx = getAudioContext();

    // Shared lowpass filter colours all bursts like a rough throat
    const filter = ctx.createBiquadFilter();
    filter.type            = 'lowpass';
    filter.frequency.value = 1800; // lets harmonics through but cuts harshness
    filter.Q.value         = 2;

    // Master gain for the whole laugh
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.55, ctx.currentTime);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Four "ha" bursts. Each: pitch drops from high to low (the "ha" vowel shape),
    // with a fast tremolo wobble applied via a second oscillator modulating gain.
    const bursts   = 4;
    const burstLen = 0.22;  // seconds each "ha" lasts
    const burstGap = 0.18;  // silence between bursts (the rhythm: ha-ha-ha-ha)

    for (let i = 0; i < bursts; i++) {
      const t0 = ctx.currentTime + i * (burstLen + burstGap);
      const t1 = t0 + burstLen;

      // --- Oscillator: sawtooth pitched like a shouted "ha" ---
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      // Pitch starts high (open vowel attack) and falls to a lower growl
      osc.frequency.setValueAtTime(220,  t0);
      osc.frequency.exponentialRampToValueAtTime(130, t1);

      // --- Pitch wobble: very fast (12 Hz) small FM gives the cackle shimmer ---
      const wobble     = ctx.createOscillator();
      const wobbleGain = ctx.createGain();
      wobble.type = 'sine';
      wobble.frequency.setValueAtTime(12, t0);
      wobbleGain.gain.setValueAtTime(18, t0); // ±18 Hz wobble depth
      wobble.connect(wobbleGain);
      wobbleGain.connect(osc.frequency); // modulate the main osc's frequency

      // --- Amplitude envelope: sharp attack, quick decay — the "ha" shape ---
      const env = ctx.createGain();
      env.gain.setValueAtTime(0,   t0);
      env.gain.linearRampToValueAtTime(1,    t0 + 0.015); // hard attack
      env.gain.exponentialRampToValueAtTime(0.0001, t1);  // decay to silence

      osc.connect(env);
      env.connect(filter);

      osc.start(t0);     wobble.start(t0);
      osc.stop(t1 + 0.01); wobble.stop(t1 + 0.01);
    }
  } catch (e) { /* audio failure — ignore */ }
}

/* ------------------------------------------------------------
   SCREENS
   #splash-screen starts visible (no .screen-hidden).
   #graveyard-screen starts hidden (has .screen-hidden in HTML).
   enterGraveyard() is the only function that changes either screen.
   .screen-hidden uses display:none !important so no other CSS rule
   can override it — this was the root cause of the original bug
   (the ID-specificity rule display:flex on #splash-screen was
   overriding the [hidden] attribute's UA-stylesheet display:none).
   ------------------------------------------------------------ */

// Guards against double-trigger while the transition is in progress.
let transitionInProgress = false;

// Hides the splash, shows the graveyard, starts ambient audio.
// This is the ONLY function that changes screen visibility.
// Audio errors are fully caught so they can never prevent the switch.
function enterGraveyard() {
  console.log('[enterGraveyard] called, transitionInProgress =', transitionInProgress);

  // Prevent double-trigger if already running
  if (transitionInProgress) {
    console.log('[enterGraveyard] blocked — transition already in progress');
    return;
  }
  transitionInProgress = true;

  const splash    = document.getElementById('splash-screen');
  const graveyard = document.getElementById('graveyard-screen');

  // Safety: if either element is missing something is very wrong — bail out.
  if (!splash || !graveyard) {
    console.error('[enterGraveyard] screen element(s) missing — aborting');
    transitionInProgress = false;
    return;
  }

  // Attempt audio unlock. This must never block the screen switch.
  try {
    unlockAudio()
      .then(() => { startAmbient(); })
      .catch(() => { /* audio unlock failed — graveyard still opens */ });
  } catch (e) {
    // getAudioContext() threw synchronously (no Web Audio support) — ignore.
  }

  // Reduced-motion users get an instant switch with no animation.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    console.log('[enterGraveyard] reduced-motion: instant switch');
    // Hide splash, show graveyard — both via the .screen-hidden class only.
    splash.classList.add('screen-hidden');
    graveyard.classList.remove('screen-hidden');
    transitionInProgress = false;
    return;
  }

  // ---- Animated path ----
  // Step 1: fade the splash out by reducing its opacity via CSS class.
  splash.classList.add('fading-out');
  console.log('[enterGraveyard] splash fade-out started');

  // splashDone prevents showGraveyard() from running twice if both
  // transitionend and the safety timeout fire.
  let splashDone = false;

  // Step 2: once the splash is invisible, hide it and reveal the graveyard.
  // Called by transitionend (primary) or the 700 ms safety timeout (fallback).
  function showGraveyard() {
    if (splashDone) return; // idempotent — only the first caller proceeds
    splashDone = true;
    console.log('[showGraveyard] hiding splash, revealing graveyard');

    // Hide the splash permanently.
    // Remove fading-out first so it does not hold opacity:0 after display:none
    // would otherwise hide it — both changes land in the same style flush.
    splash.classList.remove('fading-out');
    splash.classList.add('screen-hidden'); // display:none !important

    // Show the graveyard: remove screen-hidden to lift display:none,
    // then set opacity to 0 for one frame so the CSS transition has a
    // known start value, then clear it so the transition runs 0 → 1.
    graveyard.classList.remove('screen-hidden');
    graveyard.style.opacity = '0';
    void graveyard.offsetHeight; // force reflow — commits the opacity:0 frame
    graveyard.style.opacity = ''; // clear inline style → CSS transition fires 0→1

    transitionInProgress = false;
    console.log('[showGraveyard] done — graveyard is now visible');
  }

  // Primary trigger: listen for the splash's fade-out transition to end.
  splash.addEventListener('transitionend', showGraveyard, { once: true });

  // Safety fallback: if transitionend never fires (e.g. tab was backgrounded,
  // browser quirk), switch anyway after 700 ms (> 600 ms transition duration).
  setTimeout(showGraveyard, 700);
}

// Creates the AudioContext on the first user gesture (browser autoplay policy)
// and resumes it if suspended. Returns a Promise that resolves once the context
// is in the 'running' state — callers should await this before scheduling audio.
function unlockAudio() {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'running') {
      return Promise.resolve();
    }
    // resume() returns a Promise; the context moves to 'running' when it settles.
    return ctx.resume();
  } catch (e) {
    return Promise.resolve(); // audio not available — resolve so callers don't hang
  }
}

/* ------------------------------------------------------------
   FATE SELECTION
   Exactly one fate card is selected at all times.
   ------------------------------------------------------------ */

// Updates selectedFate and syncs aria-pressed / .selected on all cards.
function selectFate(fateName) {
  selectedFate = fateName;
  const cards = document.querySelectorAll('.fate-card');
  cards.forEach(card => {
    const isSelected = card.dataset.fate === fateName;
    card.classList.toggle('selected', isSelected);
    card.setAttribute('aria-pressed', String(isSelected));
  });
}

/* ------------------------------------------------------------
   RENDER
   Builds the DOM from the tasks array on every state change.
   ------------------------------------------------------------ */

// Creates a single tombstone <article> for a task object.
function createTombstoneCard(task) {
  const article = document.createElement('article');
  article.className = 'tombstone' + (task.completed ? ' completed' : '');
  article.setAttribute('role', 'listitem');
  article.setAttribute('data-id', task.id);

  // Cross decoration at the top of the stone
  const cross = document.createElement('span');
  cross.className = 'cross-deco';
  cross.textContent = '✝';
  cross.setAttribute('aria-hidden', 'true');
  article.appendChild(cross);

  // "RIP" label in engraved style (purely decorative)
  const rip = document.createElement('span');
  rip.className = 'rip-label';
  rip.textContent = 'R.I.P.';
  rip.setAttribute('aria-hidden', 'true');
  article.appendChild(rip);

  // The task name displayed on the stone surface
  const name = document.createElement('p');
  name.className = 'task-name';
  name.textContent = task.name;
  article.appendChild(name);

  // Fate badge — only shown when a fate was assigned (legacy tasks have null)
  if (task.fate) {
    const badge = document.createElement('span');
    badge.className = 'fate-badge';
    badge.textContent = task.fate;
    article.appendChild(badge);
  }

  // Action buttons row
  const actions = document.createElement('div');
  actions.className = 'card-actions';

  // Banish button — hidden once already completed
  if (!task.completed) {
    const completeBtn = document.createElement('button');
    completeBtn.className = 'complete-btn';
    completeBtn.setAttribute('aria-label', 'Banish task: ' + task.name);
    completeBtn.textContent = '👻 Banish';
    actions.appendChild(completeBtn);
  }

  // Delete button — always present so completed tasks can be cleared
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'delete-btn';
  deleteBtn.setAttribute('aria-label', 'Delete task: ' + task.name);
  deleteBtn.textContent = '✕ Delete';
  actions.appendChild(deleteBtn);

  article.appendChild(actions);
  return article;
}

// Rebuilds the entire task grid. Called after every state change.
function renderTasks() {
  const grid       = document.getElementById('task-grid');
  const emptyState = document.getElementById('empty-state');

  // Guard: if elements are missing (e.g. graveyard not yet shown) skip render.
  if (!grid || !emptyState) return;

  // Clear existing cards
  grid.innerHTML = '';

  if (tasks.length === 0) {
    // Show the ghost empty-state illustration
    emptyState.style.display = 'block';
  } else {
    emptyState.style.display = 'none';
    tasks.forEach(task => {
      const card = createTombstoneCard(task);
      grid.appendChild(card);
    });
  }

  updateCounter();
}

// Updates the "Souls Saved" counter in the header.
function updateCounter() {
  const count   = tasks.filter(t => t.completed).length;
  const counter = document.getElementById('souls-counter');
  if (counter) {
    counter.textContent = 'Souls Saved: ' + count;
  }
}

/* ------------------------------------------------------------
   ACTIONS
   Pure state mutations — each saves, re-renders, plays sound.
   ------------------------------------------------------------ */

// Adds a new task with an optional fate string.
// fate defaults to null for tasks added without the condemn form.
function addTask(name, fate) {
  const trimmed = name.trim();
  if (!trimmed) return;

  const task = {
    id:        'task-' + Date.now(),
    name:      trimmed,
    completed: false,
    fate:      fate || null,
  };

  tasks.push(task);
  saveTasks();
  renderTasks();
  playSound('add');
}

// Marks a task completed. Triggers shake → ghost → re-render.
function completeTask(id) {
  const cardEl = document.querySelector('[data-id="' + id + '"]');
  const task   = tasks.find(t => t.id === id);
  if (!task || task.completed) return;

  task.completed = true;
  saveTasks();
  playSound('complete');

  // 1. Add shake class to trigger the CSS shake animation.
  if (cardEl) {
    cardEl.classList.add('shaking');

    // 2. Spawn the glowing ghost halfway through the shake.
    setTimeout(() => {
      spawnGhost(cardEl);
    }, 200);

    // 3. Re-render (applies completed styles) after the shake ends.
    setTimeout(() => {
      renderTasks();
    }, 580);
  } else {
    renderTasks();
  }
}

// Removes a task from the state array entirely.
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
  playSound('delete');
}

// Creates a glowing ghost element anchored over the given card and
// animates it floating upward. Removes itself when animation ends.
function spawnGhost(cardEl) {
  const rect  = cardEl.getBoundingClientRect();
  const ghost = document.createElement('span');

  ghost.className = 'ghost';
  ghost.setAttribute('aria-hidden', 'true');

  // Inline SVG ghost — simple rounded body with glowing eye sockets.
  ghost.innerHTML = `
    <svg width="36" height="46" viewBox="0 0 36 46" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="18" cy="17" rx="13" ry="15" fill="#c8b8f0"/>
      <path d="M5 28 Q8 36 11 28 Q14 36 18 28 Q22 36 25 28 Q28 36 31 28 L31 34 Q28 44 25 34 Q22 44 18 34 Q14 44 11 34 Q8 44 5 34 Z" fill="#c8b8f0"/>
      <ellipse cx="12" cy="14" rx="3.5" ry="4" fill="#7b2fff" opacity="0.95"/>
      <ellipse cx="24" cy="14" rx="3.5" ry="4" fill="#7b2fff" opacity="0.95"/>
      <circle cx="12" cy="15" r="1.8" fill="#0a0a0f"/>
      <circle cx="24" cy="15" r="1.8" fill="#0a0a0f"/>
    </svg>`;

  // Centre the ghost on the top portion of the card using fixed coords.
  ghost.style.left = (rect.left + rect.width  / 2 - 18) + 'px';
  ghost.style.top  = (rect.top  + rect.height / 4     ) + 'px';

  document.body.appendChild(ghost);

  // Self-cleanup after the CSS animation finishes
  ghost.addEventListener('animationend', () => ghost.remove());
}

/* ------------------------------------------------------------
   MUTE TOGGLE
   Updates both the splash mute button and the graveyard mute button.
   Starts or stops ambient sound based on the new state.
   ------------------------------------------------------------ */

function toggleMute() {
  muted = !muted;
  saveMuted();
  updateMuteButton();

  // Ambient sound reacts immediately to mute state change
  if (muted) {
    stopAmbient();
  } else {
    // Only restart if audio has been unlocked (audioCtx exists and is running)
    startAmbient();
  }
}

// Keeps both mute buttons' visuals and accessible labels in sync.
function updateMuteButton() {
  const icon  = muted ? '🔇' : '🔊';
  const label = muted ? 'Unmute sounds' : 'Mute sounds';

  // Graveyard header mute button
  const muteBtn = document.getElementById('mute-btn');
  if (muteBtn) {
    muteBtn.textContent = icon;
    muteBtn.setAttribute('aria-label', label);
  }

  // Splash screen mute button
  const splashMuteBtn = document.getElementById('splash-mute-btn');
  if (splashMuteBtn) {
    splashMuteBtn.textContent = icon;
    splashMuteBtn.setAttribute('aria-label', label);
  }
}

/* ------------------------------------------------------------
   EVENTS
   All listeners attached inside DOMContentLoaded so the DOM is
   guaranteed to be fully parsed before we query any element.
   Every querySelector result is null-checked before use so one
   missing element can never throw and block the rest.
   ------------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', function () {

  // --- Splash ghost: unlock audio on click or keyboard activation ---
  const splashGhost = document.getElementById('splash-ghost');
  if (splashGhost) {
    splashGhost.addEventListener('click', function () {
      unlockAudio().then(() => startAmbient()).catch(() => {});
    });

    // Enter / Space keyboard activation
    splashGhost.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault(); // prevent page scroll on Space
        unlockAudio().then(() => startAmbient()).catch(() => {});
      }
    });
  }

  // --- ENTER button: transition to the graveyard screen ---
  const enterBtn = document.getElementById('enter-btn');
  if (enterBtn) {
    enterBtn.addEventListener('click', enterGraveyard);
  }

  // --- Splash mute button ---
  const splashMuteBtn = document.getElementById('splash-mute-btn');
  if (splashMuteBtn) {
    splashMuteBtn.addEventListener('click', toggleMute);
  }

  // --- Graveyard mute button ---
  const muteBtn = document.getElementById('mute-btn');
  if (muteBtn) {
    muteBtn.addEventListener('click', toggleMute);
  }

  // --- Condemn form submit: validate, add task, play laugh ---
  const condemnForm  = document.getElementById('condemn-form');
  const soulInput    = document.getElementById('soul-input');
  const condemnError = document.getElementById('condemn-error');

  if (condemnForm && soulInput) {
    condemnForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const value = soulInput.value.trim();

      // Validation: name must not be blank
      if (!value) {
        if (condemnError) {
          condemnError.textContent = 'A name must be given to condemn a soul.';
          condemnError.classList.remove('hidden');
        }
        soulInput.focus();
        return;
      }

      // Clear error if previously shown
      if (condemnError) {
        condemnError.classList.add('hidden');
      }

      // Add the task with the currently selected fate
      addTask(value, selectedFate);

      // Evil laugh plays on each condemnation
      playEvilLaugh();

      // Reset the input
      soulInput.value = '';
      soulInput.focus();
    });
  }

  // --- Fate selector: click selects a fate card ---
  const fateSelector = document.querySelector('.fate-selector');
  if (fateSelector) {
    fateSelector.addEventListener('click', function (event) {
      const card = event.target.closest('.fate-card');
      if (card) {
        selectFate(card.dataset.fate);
      }
    });

    // Left/right arrows move focus and selection between fate cards.
    fateSelector.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

      const cards = Array.from(fateSelector.querySelectorAll('.fate-card'));
      const idx   = cards.indexOf(document.activeElement);
      if (idx === -1) return;

      event.preventDefault();
      let next;
      if (event.key === 'ArrowRight') {
        next = cards[(idx + 1) % cards.length];                    // wrap forward
      } else {
        next = cards[(idx - 1 + cards.length) % cards.length];    // wrap backward
      }
      next.focus();
      selectFate(next.dataset.fate);
    });
  }

  // --- Task grid: event delegation for Banish and Delete buttons ---
  const taskGrid = document.getElementById('task-grid');
  if (taskGrid) {
    taskGrid.addEventListener('click', function (event) {
      const completeBtn = event.target.closest('.complete-btn');
      const deleteBtn   = event.target.closest('.delete-btn');

      if (completeBtn) {
        const card = completeBtn.closest('[data-id]');
        if (card) completeTask(card.dataset.id);
      }

      if (deleteBtn) {
        const card = deleteBtn.closest('[data-id]');
        if (card) deleteTask(card.dataset.id);
      }
    });
  }

  /* ----------------------------------------------------------
     INIT
     Restore persisted state then paint the UI.
     Audio is NOT started here — it requires a user gesture first.
     ---------------------------------------------------------- */
  function init() {
    loadTasks();
    loadMuted();
    updateMuteButton();
    renderTasks();
    // selectFate syncs aria-pressed on the fate cards to match the default.
    selectFate(selectedFate);
  }

  init();

}); // end DOMContentLoaded
