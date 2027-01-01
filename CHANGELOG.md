# Changelog

Versioning follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Up to `v1.0.0`, minor releases (`v0.1.0`, `v0.2.0`, ...) correspond to the project's milestones, as outlined in the [README](./README.md); later minor releases add new functionality. Fixes made within a given minor release are collapsed underneath it as patches rather than listed as separate top-level entries, keeping the project's main timeline readable.

---

## [v1.3.0] - Game Feedback | 2026-12-31

### Added
- A game log for assistive technologies: one live region announces a new game, what you drew (with its cost, type and value), that your selection was cleared when the draw made the selected card too expensive, what you played and its effect, what the enemy played (a repeated card is counted, e.g. "Lightning twice") or that it played nothing, and whose turn it is; your own moves and the start of your turn state the mana you have left
- Explanations for rejected actions (not enough mana, a full hand or board, a card already drawn this turn, not your turn, no selected card, no card at the pressed number): announced in the game log and shown briefly on screen
- A warning sound for rejected actions, following the sound mute toggle
- A card, slot or button you clicked, tapped or activated with the keyboard shakes when the game turns the action down (a quick fade instead of movement with `prefers-reduced-motion`); a card dropped away from a free slot is reported too; a keyboard shortcut that is turned down shakes the card or button it was meant for
- Keyboard shortcuts confirm what they did when nothing else announces it: selecting or clearing a card, muting and unmuting sound

### Changed
- HP and Mana in the player panels are no longer announced as bare numbers by assistive technologies; the game log reports every change with context instead
- Draw Card, End Turn and filled player slots stay focusable when unavailable, so keyboard focus is not lost and they can explain why
- After the rules or the game-over screen closes, screen readers hear the page title instead of the whole page

<details>
<summary><strong>Patches on top of v1.3.0</strong> - v1.3.1 - v1.3.2</summary>

**[v1.3.2] | 2027-01-01**
- Fixed: keys and taps are ignored while a card is being dragged, so they can no longer swap the dragged card, play it early or end the turn mid-gesture

**[v1.3.1] | 2027-01-01**
- Fixed: holding `Enter` through the final blow no longer presses "Play Again" and skips the result screen
</details>

---

## [v1.2.0] - Keyboard Shortcuts | 2026-11-22

### Added
- Keyboard shortcuts for the core actions: `1`-`5` select a card from the hand, `S` plays the selected card in the first free slot, `D` draws a card, `E` ends the turn, `Esc` clears the selection and `M` toggles sound
- Shortcuts pause while an overlay covers the board, so a key press never acts on a board the player can't see
- Shortcut hints on the cards and buttons, shown while navigating with the keyboard (`Tab`, `Enter` or `Space`) and hidden again on the next click or tap
- Shortcuts toggle, revealed when it receives keyboard focus (the first stop for `Tab`), with the choice remembered between visits
- Shortcut keys exposed to assistive technologies through `aria-keyshortcuts`
- A line in the rules overlay pointing keyboard players to the shortcuts
- Letter shortcuts follow the character printed on the key, so they match the hints on non-QWERTY layouts (e.g. Dvorak, AZERTY); non-Latin layouts (e.g. Cyrillic) use the key's position instead

<details>
<summary><strong>Patches on top of v1.2.0</strong> - v1.2.1 - v1.2.2</summary>

**[v1.2.2] | 2026-11-22**
- Fixed: cards the player can't afford now show the "not allowed" cursor with a mouse instead of the grab cursor

**[v1.2.1] | 2026-11-22**
- Fixed: holding `Enter` or `Space` on a focused card no longer toggles its selection repeatedly
</details>

---

## [v1.1.0] - Sound Controls | 2026-10-27

### Added
- Mute toggle for sound effects in the game controls, with the choice remembered between visits (switching sound back on plays a confirmation click)
- Click sound on the "Begin the Duel" and "Play Again" buttons

### Changed
- The game controls are now announced to assistive technologies as a "Game controls" group instead of a "Turn actions" toolbar, matching how they behave with the keyboard (each button is its own Tab stop)
- On very narrow screens (352 px wide or narrower at the default font size) Draw Card and End Turn stack vertically to leave room for the mute toggle

<details>
<summary><strong>Patches on top of v1.1.0</strong> - v1.1.1 - v1.1.2 - v1.1.3 - v1.1.4</summary>

**[v1.1.4] | 2026-11-13**
- Fixed: free player slots are highlighted while a card is selected

**[v1.1.3] | 2026-11-13**
- Fixed: overlays now scroll when their content is taller than the screen, instead of being cut off

**[v1.1.2] | 2026-11-06**
- Fixed: cards in hand no longer use an invalid combination of `<article>` and the `button` role for assistive technologies

**[v1.1.1] | 2026-11-06**
- Fixed: enemy board slots no longer carry an invalid `aria-label` for assistive technologies
</details>

---

## [v1.0.0] - React Migration | 2026-09-16

### Changed
- Entire codebase rewritten in React with TypeScript, built with Vite (previously vanilla JavaScript/CSS)
- Game state centralized in a single reducer, replacing module-scope mutable variables with explicit state transitions
- Styling rebuilt with CSS Modules, sharing base styles across overlays and buttons via `composes` instead of duplication
- All gameplay, accessibility, and visual behavior preserved from `v0.4.4`

<details>
<summary><strong>Patches on top of v1.0.0</strong> - v1.0.1 - v1.0.2 - v1.0.3 - v1.0.4 - v1.0.5 - v1.0.6 - v1.0.7 - v1.0.8 - v1.0.9 - v1.0.10 - v1.0.11 - v1.0.12 - v1.0.13 - v1.0.14 - v1.0.15 - v1.0.16</summary>

**[v1.0.16] | 2026-10-25**
- Fixed: cards now show a visible focus ring for keyboard navigation on touch-first devices (tablets and phones with a keyboard)

**[v1.0.15] | 2026-10-25**
- Fixed: the screen-guard overlay now appears when the browser window is too short, instead of staying hidden

**[v1.0.14] | 2026-10-18**
- Fixed: card content padding now scales with card width as intended, so descriptions wrap consistently across cards on wide screens

**[v1.0.13] | 2026-10-18**
- Fixed: cards the player can't afford are now announced as unavailable to assistive technologies, with the reason included in their name

**[v1.0.12] | 2026-10-18**
- Fixed: the app no longer fails to load when the browser blocks access to sessionStorage; the rules overlay simply shows again on each load

**[v1.0.11] | 2026-10-18**
- Fixed: the game-over overlay no longer loses its content while fading out after "Play Again"

**[v1.0.10] | 2026-10-15**
- Fixed: the card preview sound is now also suppressed for touch input on hybrid devices (e.g. touchscreen laptops)

**[v1.0.9] | 2026-10-15**
- Fixed: a selected card no longer stays selected after drawing a card leaves it unaffordable

**[v1.0.8] | 2026-10-14**
- Fixed: the "Play Again" button now receives focus when the game-over overlay opens

**[v1.0.7] | 2026-10-13**
- Fixed: a card that was already selected can now be placed by dragging it onto a slot

**[v1.0.6] | 2026-10-13**
- Fixed: card content overflowing when the system font size is enlarged. The card content is now properly constrained, with longer names truncated with an ellipsis

**[v1.0.5] | 2026-10-13**
- Fixed: game board now stays within the screen when the system font size is enlarged

**[v1.0.4] | 2026-10-13**
- Fixed: the hand scrollbar now appears correctly in the Messenger in-app browser

**[v1.0.3] | 2026-10-12**
- Fixed: cards in hand now expose accessible names and selection state to assistive technologies via `role="button"`, an `aria-label` (*name*, *mana*, *type* and *stat*) and `aria-pressed` reflecting whether the card is selected

**[v1.0.2] | 2026-10-11**
- Fixed: the preview sound now plays only for mouse pointers

**[v1.0.1] | 2026-10-11**
- Fixed: sound files now load correctly in the deployed GitHub Pages build
</details>

---

## [v0.4.0] - Rules Overlay | 2026-08-08

### Added
- Rules overlay shown on page load (including after "Play Again"), introducing new players to the core mechanics before their first move
- Numbered rules list, with `HP` and `Mana` highlighted in the same colours used throughout the interface
- Link to the full ruleset on GitHub

### Fixed
- Hover sound effects not playing before the first user interaction (a limitation present since audio feedback was introduced in v0.3.0) - resolved as a side effect of the overlay's required first interaction, which unlocks audio for the rest of the session

<details>
<summary><strong>Patches on top of v0.4.0</strong> - v0.4.1 - v0.4.2 - v0.4.3 - v0.4.4</summary>

**[v0.4.4] | 2026-09-15**
- Fixed: rules overlay's "Begin the Duel" button now matches the game-over overlay's "Play Again" button in font size (previously smaller), since only the game-over button had the larger `font-size` applied

**[v0.4.3] | 2026-08-15**
- Fixed: audio feedback no longer plays while the `screen-guard` overlay is covering the board, avoiding the impression that something is happening off-screen when the player can't see it

**[v0.4.2] | 2026-08-10**
- Fixed: hover preview sound (`cardPreview`) no longer replays when hovering a card that's already selected

**[v0.4.1] | 2026-08-09**
- Fixed: rules overlay now shown only once per browser session (`sessionStorage`), instead of reappearing on every "Play Again" reload
</details>

---

## [v0.3.0] - UI Improvements | 2026-08-06

### Added
- Distinct victory/defeat icons on the game-over overlay
- Card entrance animation and spell-cast icon glow effect
- Floating damage/heal popups over player stat panels, summing damage when the enemy plays multiple cards in one turn
- Pointer-based drag-and-drop card placement, alongside existing click-to-place
- Audio feedback for card interactions, turn actions, and match outcomes

### Changed
- Overlay text and icons now scale fluidly across the full screen size range, not just large screens
- Player panel stat labels visually differentiated from their values through colour contrast

### Fixed
- Layout no longer shifts when the hand is emptied of cards (regression from the hand system introduced in v0.2.0)

<details>
<summary><strong>Patches on top of v0.3.0</strong> - v0.3.1 - v0.3.2 - v0.3.3</summary>

**[v0.3.3] | 2026-08-08**
- Changed: simplified the game-over victory icon to a cleaner crossed-swords design

**[v0.3.2] | 2026-08-08**
- Fixed: scheduled turn handoff (`endEnemyTurn`) could resume game state after the match had already ended, even though the game-over overlay was already shown

**[v0.3.1] | 2026-08-08**
- Fixed: card placement cleanup (hand state, selection) was skipped when the placed card was the finishing blow of the match
</details>

---

## [v0.2.0] - JavaScript Core | 2026-07-19

### Added
- Dynamic card rendering from a data array (`cards.js` / `icons.js`), replacing static HTML
- Dynamic fan-layout scaling based on hand size
- Card placement system (guarded against overwriting an occupied slot), mana system, turn management
- Draw card mechanic with mana cost and once-per-turn limit
- Health system and win/lose conditions, with a game-over overlay
- Enemy turn logic (randomised attack card AI)
- Focus trap on the game-over overlay (accessibility)

---

## [v0.1.0] - HTML/CSS Foundation | 2026-06-07

### Added
- Initial responsive game layout (CSS Grid battlefield, board slots, player hand)
- Fan-style card hand layout, mana cost badges
- Screen-guard overlay for short viewports / unsupported orientation
- Semantic HTML structure and initial accessibility landmarks
- Initial CSS design token system

<details>
<summary><strong>Patches on top of v0.1.0</strong> - v0.1.1 - v0.1.2 - v0.1.3</summary>

**[v0.1.3] | 2026-06-29**
- Fixed: card title/description font now scales via `cqi` instead of `vw`

**[v0.1.2] | 2026-06-21**
- Fixed: card overlap margin synced with card width to prevent scaling desync between the two

**[v0.1.1] | 2026-06-21**
- Fixed: font-weight values corrected to match the loaded Google Fonts variants
</details>

---

[v1.3.0]: https://github.com/pparys93/card-duel/releases/tag/v1.3.0
[v1.3.1]: https://github.com/pparys93/card-duel/releases/tag/v1.3.1
[v1.3.2]: https://github.com/pparys93/card-duel/releases/tag/v1.3.2
[v1.2.0]: https://github.com/pparys93/card-duel/releases/tag/v1.2.0
[v1.2.1]: https://github.com/pparys93/card-duel/releases/tag/v1.2.1
[v1.2.2]: https://github.com/pparys93/card-duel/releases/tag/v1.2.2
[v1.1.0]: https://github.com/pparys93/card-duel/releases/tag/v1.1.0
[v1.1.1]: https://github.com/pparys93/card-duel/releases/tag/v1.1.1
[v1.1.2]: https://github.com/pparys93/card-duel/releases/tag/v1.1.2
[v1.1.3]: https://github.com/pparys93/card-duel/releases/tag/v1.1.3
[v1.1.4]: https://github.com/pparys93/card-duel/releases/tag/v1.1.4
[v1.0.0]: https://github.com/pparys93/card-duel/releases/tag/v1.0.0
[v1.0.1]: https://github.com/pparys93/card-duel/releases/tag/v1.0.1
[v1.0.2]: https://github.com/pparys93/card-duel/releases/tag/v1.0.2
[v1.0.3]: https://github.com/pparys93/card-duel/releases/tag/v1.0.3
[v1.0.4]: https://github.com/pparys93/card-duel/releases/tag/v1.0.4
[v1.0.5]: https://github.com/pparys93/card-duel/releases/tag/v1.0.5
[v1.0.6]: https://github.com/pparys93/card-duel/releases/tag/v1.0.6
[v1.0.7]: https://github.com/pparys93/card-duel/releases/tag/v1.0.7
[v1.0.8]: https://github.com/pparys93/card-duel/releases/tag/v1.0.8
[v1.0.9]: https://github.com/pparys93/card-duel/releases/tag/v1.0.9
[v1.0.10]: https://github.com/pparys93/card-duel/releases/tag/v1.0.10
[v1.0.11]: https://github.com/pparys93/card-duel/releases/tag/v1.0.11
[v1.0.12]: https://github.com/pparys93/card-duel/releases/tag/v1.0.12
[v1.0.13]: https://github.com/pparys93/card-duel/releases/tag/v1.0.13
[v1.0.14]: https://github.com/pparys93/card-duel/releases/tag/v1.0.14
[v1.0.15]: https://github.com/pparys93/card-duel/releases/tag/v1.0.15
[v1.0.16]: https://github.com/pparys93/card-duel/releases/tag/v1.0.16
[v0.4.0]: https://github.com/pparys93/card-duel/releases/tag/v0.4.0
[v0.4.1]: https://github.com/pparys93/card-duel/releases/tag/v0.4.1
[v0.4.2]: https://github.com/pparys93/card-duel/releases/tag/v0.4.2
[v0.4.3]: https://github.com/pparys93/card-duel/releases/tag/v0.4.3
[v0.4.4]: https://github.com/pparys93/card-duel/releases/tag/v0.4.4
[v0.3.0]: https://github.com/pparys93/card-duel/releases/tag/v0.3.0
[v0.3.1]: https://github.com/pparys93/card-duel/releases/tag/v0.3.1
[v0.3.2]: https://github.com/pparys93/card-duel/releases/tag/v0.3.2
[v0.3.3]: https://github.com/pparys93/card-duel/releases/tag/v0.3.3
[v0.2.0]: https://github.com/pparys93/card-duel/releases/tag/v0.2.0
[v0.1.0]: https://github.com/pparys93/card-duel/releases/tag/v0.1.0
[v0.1.1]: https://github.com/pparys93/card-duel/releases/tag/v0.1.1
[v0.1.2]: https://github.com/pparys93/card-duel/releases/tag/v0.1.2
[v0.1.3]: https://github.com/pparys93/card-duel/releases/tag/v0.1.3
