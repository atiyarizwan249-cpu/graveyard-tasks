# Graveyard Tasks

> A haunted to-do list where every task is a tombstone.

---

## Description

Graveyard Tasks is a haunted to-do app set across two eerie scenes.

The **splash screen** greets you with fog, a floating ghost with glowing eyes, the words *"Here is the end…"*, and an ENTER button that pulls you in.

The **graveyard screen** puts you in front of a moonlit graveyard. Write a name or a deed, choose a fate — **Haunt**, **Curse**, or **Doom** — and condemn it. Each task becomes a tombstone. When you're ready to be rid of it, banish it: the tombstone cracks, a ghost floats away into the dark, and the soul is counted among the departed.

---

## Features

- **Splash screen** — fog, floating ghost, glowing eyes, and a dramatic entrance
- **Graveyard scene** — moonlit background with atmospheric depth
- **Fate cards** — choose Haunt, Curse, or Doom before condemning a task
- **Tombstone tasks** — each task renders as a weathered tombstone card
- **Banish animation** — cracking tombstone and ascending ghost on completion
- **Souls Saved counter** — tracks how many tasks have been banished
- **localStorage saving** — tasks and mute state persist across page reloads
- **Mute button** — silences all Web Audio API sounds globally
- **Responsive** — single-column on phone, grid on desktop
- **Keyboard accessible** — all controls reachable and operable without a mouse
- **Respects `prefers-reduced-motion`** — animations are suppressed for users who opt out

---

## Tech

- Plain HTML, CSS, and JavaScript — no frameworks, no build tools, no dependencies
- All sounds generated with the **Web Audio API** — no audio files

---

## How to Run

1. Download or clone this repository.
2. Open `index.html` in any modern browser.

No server, no install step, no build.

---

## Live Demo

[(link here)]()

---

## How Kiro Was Used

This project was built with [Kiro](https://kiro.dev), an agentic IDE.

Two specs drove the work:

- **`graveyard-tasks`** — the core app: tombstone cards, fate selection, banish animation, localStorage, the Souls Saved counter, and the mute button.
- **`haunted-entrance`** — the splash screen and graveyard redesign: the fog effect, floating ghost with glowing eyes, the *"Here is the end…"* line, and the moonlit scene.

A **steering file** (`project-rules`) kept every agent and chat response aligned on the orange-and-purple haunted theme, WCAG AA accessibility requirements, code style conventions (short single-purpose functions, beginner-friendly comments, no inline styles or handlers), and the Web Audio sound rules.

An **agent hook** (`js-review-on-save`) runs automatically whenever a `.js` file is saved. It reviews the changed JavaScript for bugs, unnecessary complexity, and safe `localStorage` use, and reports findings inline without modifying the file.

All configuration lives in the `.kiro` folder.

---

## Screenshots

| Splash Screen | Graveyard |
|---|---|
| *(screenshot placeholder)* | *(screenshot placeholder)* |

---

## License

MIT
