<div align="center">

# ✦ Card ⚔️ Duel ✦

![Status](https://img.shields.io/badge/Status-Complete-brightgreen)
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=flat&logo=git&logoColor=white)

[🚀 Live Demo](https://pparys93.github.io/card-duel) · [📜 Game Rules](#-game-rules) · [✨ Current Features](#-current-features)
</div>

A browser-based fantasy card game built as a frontend portfolio project. With `v1.0.0`, the project is complete: every milestone on the original roadmap has been delivered, culminating in a full migration of the architecture from vanilla JavaScript to React with TypeScript. Reaching this point marks the completion of the project's original goals, but not necessarily its end. The nature of a card game leaves plenty of room for new mechanics, features, and directions, so the project may continue to evolve beyond the original roadmap as new possibilities emerge (see [Project Status](#-project-status) for the current version).

---

## ℹ️ About The Project

Card Duel is a turn-based fantasy card game built in the browser. The player faces an AI opponent across a battlefield, placing cards, managing mana, and fighting to reduce the opponent's HP to zero.
The project aims to deliver a fully playable game experience - from a polished UI to complete game logic entirely in the browser.

### 📜 Game Rules

1. Reduce your opponent's HP to 0 to win.
2. Attack cards deal damage to the enemy; heal cards restore your own HP.
3. Your hand can hold up to 5 cards.
4. Both sides start with 1 Mana and gain +2 Mana at the start of each subsequent turn, up to a maximum of 10.
5. Drawing a card is optional, costs 1 Mana, and can only be done once per turn.
6. Playing a card costs its Mana value. Board slots limit you to 4 cards per turn.
7. Cards placed on the board cannot be moved or returned to your hand.
8. Card effects resolve immediately when played.
9. HP starts at 20 and cannot exceed this cap.

---

## 🎯 Development Goals

This project is also used to practice a professional frontend workflow:
- version control with Git,
- regular commits,
- responsive UI architecture,
- writing maintainable code,
- accessibility-first thinking,
- scalable frontend structure,
- production-like project organization,
- migrating a working application to a modern framework without regressions.

---

## 🛠️ Current Tech Stack
- React
- TypeScript
- Vite
- CSS Modules
- CSS3
- HTML5
- Git & GitHub
- Visual Studio Code
- Vitest

---

## ✨ Current Features

### 📐 Responsive Game Layout
- CSS Grid-based battlefield structure,
- separate enemy and player sections,
- center action area for game controls,
- responsive spacing using `clamp()`,
- horizontal scrolling for the hand on touch devices.

### 🃏 Game Board
- interactive board slots,
- hover animations,
- keyboard focus support,
- player hand interface,
- fan-style hand layout by default, classic overlap on touch devices,
- enemy and player status panels with HP and mana indicators plus a static card counter for enemy,
- drag-and-drop card placement alongside click-to-place.

### 🎨 UI & Visual Design
- fantasy-inspired visual style,
- dark gradient background,
- smooth transitions and hover effects,
- custom typography using Google Fonts,
- minimalist stroke-based icon system, spanning card spell and overlay screens,
- glassmorphism-inspired UI containers,
- subtle depth effects using shadows and backdrop blur,
- animated card entrances and spell-cast glow effects,
- floating damage/heal indicators over stat panels,
- a brief on-screen message and a shake of the card, slot or button involved when an action is rejected.

### 🔊 Sound Design
- audio feedback for core card interactions, including drawing, previewing, selecting, and playing cards,
- distinct sound cues for interface actions, spell effects, and match outcomes,
- sound mute toggle with the choice remembered between visits,
- a warning sound for rejected actions.

### ♿ Accessibility & UX
- semantic HTML structure,
- keyboard-accessible interactive elements,
- `focus-visible` states,
- ARIA markup for screen reader support,
- touch-friendly controls,
- `prefers-reduced-motion` support,
- main heading using the `visuallyHidden` class for screen readers,
- screen-guard overlay when the browser window is too short or the device is in a non-optimal orientation,
- game rules overlay shown on load, introducing new players to the mechanics before their first move,
- keyboard shortcuts for the core actions, exposed through `aria-keyshortcuts`, with a toggle to turn them off,
- shortcut hints shown only during keyboard navigation,
- a game log read by screen readers that reports what happens in the duel, such as cards drawn and played, the enemy's turn and how much mana is left,
- explanations for rejected actions in the same log (not enough mana, a full hand, not your turn and more),
- spoken confirmations for shortcuts that otherwise change nothing audible (selecting a card, muting).

### 🧱 CSS Architecture
- CSS Modules for component-scoped styling, colocated with each component,
- shared design tokens (`tokens.css`) and global reset/base styles (`global.css`),
- style composition (`composes`) for cross-component base styles (overlays, buttons) without duplication,
- CSS custom properties for the design token system,
- container queries (`cqi`) for card sizing proportionate to its container, not the viewport.

### ⚙️ Application Architecture
- component-based UI (React + TypeScript), organized by responsibility (`components/`, `game/`, `hooks/`, `data/`, `utils/`),
- centralized game state via a single reducer (`useReducer`), with every game rule expressed as a state transition,
- strict typing throughout - card data, icon data, and game state all fully typed, catching data-shape mistakes at compile time,
- side effects (timers, sound, focus, keyboard input) kept out of the reducer and handled in dedicated hooks and effects,
- game events (`getGameEvents`) and rejection reasons (`explainRejection`) derived as pure, unit-tested functions, with all the wording kept in one place (`formatGameEvent`, `formatRejection`),
- dynamic card rendering, fan-layout scaling, card placement, mana system, turn management, draw mechanic, health system, enemy turn AI, win/lose conditions, pointer-based drag and drop, and an audio feedback system - all ported from the original vanilla JS implementation.

---

## 🗺️ Roadmap to v1.0.0

| Version | Milestone | Status |
|---|---|---|
| [`v0.1.0`](https://github.com/pparys93/card-duel/releases/tag/v0.1.0) | HTML/CSS Foundation | ✅ Done |
| [`v0.2.0`](https://github.com/pparys93/card-duel/releases/tag/v0.2.0) | JavaScript Core | ✅ Done |
| [`v0.3.0`](https://github.com/pparys93/card-duel/releases/tag/v0.3.0) | UI Improvements | ✅ Done |
| [`v0.4.0`](https://github.com/pparys93/card-duel/releases/tag/v0.4.0) | Rules Overlay | ✅ Done |
| [`v1.0.0`](https://github.com/pparys93/card-duel/releases/tag/v1.0.0) | React Migration | ✅ Done |

---

## 📁 Project Structure

```
card-duel/
│
├── .github/
│   └── workflows/
│       ├── deploy.yml
│       └── ci.yml
│
├── index.html
├── vite.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── eslint.config.js
├── .gitignore
├── package.json
│
├── public/
│   ├── favicon.ico
│   └── assets/
│       ├── audio/
│       └── favicons/
│
├── assets/
│   └── images/
│
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── App.module.css
│   │
│   ├── components/
│   │   ├── Announcer/
│   │   ├── Board/
│   │   ├── BoardCard/
│   │   ├── BoardSlot/
│   │   ├── Card/
│   │   ├── CardArt/
│   │   ├── CardContent/
│   │   ├── CardManaBadge/
│   │   ├── CardStat/
│   │   ├── FeedbackMessage/
│   │   ├── GameControls/
│   │   ├── GameOverOverlay/
│   │   ├── Hand/
│   │   ├── Icon/
│   │   ├── KeyHint/
│   │   ├── PlayerPanel/
│   │   ├── RulesOverlay/
│   │   ├── ScreenGuard/
│   │   └── ShortcutsToggle/
│   │   (each with a colocated .tsx + .module.css)
│   │
│   ├── game/
│   │   ├── confirmations.ts
│   │   ├── confirmations.test.ts
│   │   ├── constants.ts
│   │   ├── events.ts
│   │   ├── events.test.ts
│   │   ├── initialState.ts
│   │   ├── reducer.ts
│   │   ├── reducer.test.ts
│   │   ├── reducer.invariants.test.ts
│   │   ├── rejection.ts
│   │   ├── rejection.test.ts
│   │   ├── shortcuts.ts
│   │   ├── shortcuts.test.ts
│   │   └── types.ts
│   │
│   ├── hooks/
│   │   ├── useGameLog.ts
│   │   ├── useInputMode.ts
│   │   ├── useKeyboardShortcuts.ts
│   │   ├── useShake.ts
│   │   └── useSoundEffects.ts
│   │
│   ├── data/
│   │   ├── cards.ts
│   │   └── icons.ts
│   │
│   ├── test/
│   │   └── helpers.ts
│   │   (unit tests are colocated with the modules they cover: *.test.ts)
│   │ 
│   ├── types/
│   │   └── card.ts
│   │
│   ├── utils/
│   │   ├── announcer.ts
│   │   ├── announcer.test.ts
│   │   ├── deepFreeze.ts
│   │   ├── describeCard.ts
│   │   ├── drawHand.ts
│   │   ├── drawHand.test.ts
│   │   ├── getCardFanTransform.ts
│   │   ├── ignoreHeldEnter.ts
│   │   ├── pickRandom.ts
│   │   ├── screenGuard.ts
│   │   ├── shakeRequests.ts
│   │   ├── shakeRequests.test.ts
│   │   ├── shortcutsPreference.ts
│   │   ├── shortcutsPreference.test.ts
│   │   └── sounds.ts
│   │
│   └── styles/
│       ├── tokens.css
│       ├── global.css
│       ├── a11y.module.css
│       ├── button.module.css
│       └── overlay.module.css
│
├── README.md
├── CHANGELOG.md
├── LICENSE
└── THIRD_PARTY_LICENSES.md
```
---

## 🌱 Component Tree

```
App
├── RulesOverlay
├── ScreenGuard
├── Announcer
├── GameOverOverlay
│
└── <main> (CSS Grid battlefield)
    │
    ├── ShortcutsToggle
    ├── PlayerPanel (enemy)
    ├── Board (enemy)
    │   └── BoardSlot × 4 → BoardCard
    ├── FeedbackMessage
    │
    ├── GameControls
    │   └── KeyHint × 3
    │
    ├── Board (player)
    │   └── BoardSlot × 4 → BoardCard
    ├── Hand
    │   └── Card × N (max 5)
    │       ├── CardManaBadge
    │       ├── CardArt → Icon
    │       ├── CardContent
    │       ├── CardStat
    │       └── KeyHint
    └── PlayerPanel (player)
```

---

## 🚧 Project Status

Current version: [`v1.3.0`](./CHANGELOG.md) - complete

> 🚀 **[Live Demo](https://pparys93.github.io/card-duel)**

---

## 📸 Preview

### 🖼️ Layout

| Desktop | Mobile |
|---|---|
| <img src="assets/images/desktop-ui.png" width="400" alt="Desktop UI"> | <img src="assets/images/mobile-ui.png" width="200" alt="Mobile UI"> |

### 🎭 Overlays

| Game Rules | Game Over |
|---|---|
| <img src="assets/images/game-rules.png" width="200" alt="Rules overlay shown on page load, listing core game rules with a link to the full ruleset"> | <img src="assets/images/game-over.gif" width="200" alt="Game over screen showing outcome based on match result"> |

| Screen Guard |
|---|
| <img src="assets/images/screen-guard.gif" width="400" alt="Screen guard overlay prompting to rotate device or resize window"> |

### 🃏 Card Placement Mechanics

| Drag & Drop | Tap to Place |
|---|---|
| <img src="assets/images/drag-drop.gif" width="200" alt="Dragging a card from the hand to a board slot"> | <img src="assets/images/tap-place.gif" width="200" alt="Tap to select and place a card on the board"> |

### ✨ Card Animations & Spell Effects

| Card Entrance | Stats Update |
|---|---|
| <img src="assets/images/card-entrance.gif" width="300" alt="A played card fading in on a board slot"> | <img src="assets/images/popup.gif" width="220" alt="Floating damage and heal numbers above a player's HP; Mana changes without them"> |

### 💬 Game Feedback

| Rejected Action |
|---|
| <img src="assets/images/rejected-action.gif" width="200" alt="Clicking a card that costs too much: the card shakes and a message appears under the enemy panel"> |

### 📊 Quality

| Desktop | Mobile |
|---|---|
| <img src="assets/images/lighthouse-desktop.png" width="360" alt="Lighthouse desktop report: Performance 99, Accessibility 100, Best Practices 100, SEO 100"> | <img src="assets/images/lighthouse-mobile.png" width="360" alt="Lighthouse mobile report: Performance 85, Accessibility 100, Best Practices 100, SEO 100"> |

<sub>Lighthouse 13.5.0 (Chrome DevTools), navigation mode, median of three runs per device, 2026-11-06.</sub>

---

## 🎓 What I'm Learning Through This Project

This isn't just a game. It's a structured self-education path through the joy of coding.😄
- semantic HTML,
- modern CSS architecture, including CSS Modules and container queries,
- responsive layouts, CSS Grid & Flexbox,
- accessibility fundamentals (ARIA, focus management, `prefers-reduced-motion`, character key shortcuts),
- UI/UX principles,
- Git & GitHub workflow,
- scalable frontend structure and component thinking,
- JavaScript: DOM manipulation, event handling, closures, game logic,
- React: components, state, hooks (`useState`, `useReducer`, `useEffect`, `useRef`, `useSyncExternalStore`, `useEffectEvent`), dynamic rendering,
- TypeScript: static typing, discriminated unions, generics,
- state management with reducers (`useReducer`), keeping side effects (timers, sound, focus) out of the reducer,
- CI/CD basics: automated checks on pull requests (lint, tests, build) and automated deployment with GitHub Actions,
- working with AI as a development assistant: defining the architecture and rules myself, critically evaluating its suggestions, independently debugging and validating the resulting code, and rejecting or revising solutions that don't hold up under testing,
- unit testing with Vitest: testing a reducer in isolation, mocking randomness, and seeded randomized tests that check the game rules after every action and keep the rejection messages in sync with the reducer.

This project taught me a lot about modern frontend development, but just as importantly, it showed me how much further there still is to go. That's exactly why I keep learning, experimenting, making mistakes, figuring out why things break, and improving the way I approach coding.

---

## 🙏 Credits & Licenses

The project's own code is released under the [MIT License](./LICENSE). Full license texts for Lucide and Feather are in [THIRD_PARTY_LICENSES.md](./THIRD_PARTY_LICENSES.md).

### 🏷️ Icons

| Asset | Source | Author | License |
|---|---|---|---|
| Rules overlay icon | [Lucide: `scroll-text`](https://lucide.dev/icons/scroll-text) | Lucide Contributors | [ISC][isc] |
| Victory icon (modified) | [Lucide: `swords`](https://lucide.dev/icons/swords) | Lucide Contributors | [ISC][isc] |
| Defeat icon | [Lucide: `skull`](https://lucide.dev/icons/skull) | Lucide Contributors | [ISC][isc] |
| Sound toggle icons | [Feather: `volume-2`, `volume-x`](https://feathericons.com/?query=volume) | Cole Bemis | [MIT][mit-feather] |
| Other card icons | Claude / ChatGPT | AI-generated | [MIT][mit-project] |
| Shield card icon | [Feather: `shield`](https://feathericons.com/?query=shield) | Cole Bemis | [MIT][mit-feather] |
| Favicon set (modified) | [Twemoji](https://github.com/jdecked/twemoji/blob/main/assets/svg/2694.svg) | Twemoji authors | [CC BY 4.0][cc-by] |

### 🔊 Sound Effects

| Asset | Source | Author | License |
|---|---|---|---|
| `action-rejected.mp3` | [Pixabay](https://pixabay.com/pl/sound-effects/filmy-i-efekty-specjalne-error-126627/) | u_31vnwfmzt6 | [Pixabay Content License][pixabay] |
| `button-click.mp3` | [Pixabay](https://pixabay.com/pl/sound-effects/filmy-i-efekty-specjalne-keyboard-press-351952/) | KoiRoylers | [Pixabay Content License][pixabay] |
| `card-preview.mp3` | [Pixabay](https://pixabay.com/pl/sound-effects/filmy-i-efekty-specjalne-card-mixing-48088/) | krnfa (Freesound) | [Pixabay Content License][pixabay] |
| `spell-effect.mp3` | [Pixabay](https://pixabay.com/pl/sound-effects/filmy-i-efekty-specjalne-spell-casting-229208/) | Universfield | [Pixabay Content License][pixabay] |
| `card-draw.mp3` | [Pixabay](https://pixabay.com/pl/sound-effects/filmy-i-efekty-specjalne-taking-playing-card-2-522516/) | OxidVideos | [Pixabay Content License][pixabay] |
| `card-place.mp3` | [Pixabay](https://pixabay.com/pl/sound-effects/filmy-i-efekty-specjalne-placing-playing-card-522514/) | OxidVideos | [Pixabay Content License][pixabay] |
| `card-select.mp3` | [Pixabay](https://pixabay.com/pl/sound-effects/filmy-i-efekty-specjalne-minimal-pop-click-ui-3-198303/) | floraphonic | [Pixabay Content License][pixabay] |
| `game-over.mp3` | [Pixabay](https://pixabay.com/pl/sound-effects/filmy-i-efekty-specjalne-new-notification-067-138695/) | Universfield | [Pixabay Content License][pixabay] |

### 🔤 Fonts

| Asset | Source | Author | License |
|---|---|---|---|
| Cinzel | [Google Fonts](https://fonts.google.com/specimen/Cinzel) | Natanael Gama (The Cinzel Project Authors) | [SIL OFL 1.1][ofl] |

[isc]: ./THIRD_PARTY_LICENSES.md#lucide
[mit-feather]: ./THIRD_PARTY_LICENSES.md#feather
[mit-project]: ./LICENSE
[cc-by]: https://creativecommons.org/licenses/by/4.0/
[pixabay]: https://pixabay.com/service/license-summary/
[ofl]: https://scripts.sil.org/OFL

---

## 👤 Author

[![GitHub](https://img.shields.io/badge/GitHub-pparys93-181717?style=flat&logo=github)](https://github.com/pparys93)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Przemysław%20Parys-0077B5?style=flat&logo=linkedin)](https://linkedin.com/in/przemys%C5%82aw-parys-85a47621a)
