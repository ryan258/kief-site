# Verification history

## 2026-10-14 — Direct slot buttons and rest shortcuts

- Replaced the bottom bar's slot-summary opener with nine 44×44 buttons, grouped by level with available/total counts. Filled/solid slots are available; hollow/dashed slots are spent. Dock and panel copies share the existing saved slot state and Undo. Accessible labels name the next action and the current state.
- Added Short rest and Long rest buttons to the bar. Short rest opens an explanation and the shared Sorcerous Restoration action (up to 2 SP, once per Long Rest; disabled when full/used). Long rest uses the existing reset confirmation. Hit Dice and resulting healing remain manually recorded; no new rest rules were introduced.
- Targeted tests: 12 matching app tests passed (`slot|rest|recovery|table dock`), including synchronized duplicate slot controls, spend/restore/Undo, cross-tab updates, rest-dialog routing, canceled reset, recovery limits, and gold/companion preservation.
- Hugo build, local links/assets across 287 HTML pages, and `git diff --check` passed.
- Separate browser test context: clicked slots without opening the sheet, verified panel synchronization and saved level counts, navigated to Rules and verified the spent slot remained; opened Short rest and recovered 2 SP; opened/canceled Long rest confirmation. Desktop and 390px mobile views retained the fixed bar, nine slot buttons, 44px slot targets, and no horizontal page overflow. The dock rows themselves scroll horizontally on narrow screens.
- Scope: focused local implementation checks. Full suites and actual-device/assistive-technology acceptance were not run.

## 2026-10-14 — Shared bottom table controller

- Moved existing resource, focus, turn, reaction, and recovery/casting dialogs into shared partials rendered by the base layout. Added a fixed bottom controller, an expandable nonmodal sheet, ability/save reference, and optional gold/Mr. Big notes on every route. Old saves retain their original counters; absent optional notes default to unset. Long Rest preserves gold and Mr. Big's recorded HP/location.
- Targeted Node checks: 38 tests passed across `tests/state.test.cjs` and `tests/app.test.cjs`, including optional-field validation, backward compatibility, Long Rest preservation, dock actions/Undo on reference pages, cross-tab notes, invalid input handling, and pagehide gold flushing. JavaScript syntax checks passed.
- Generated HTML check: one controller and one instance of each checked core tracker ID on all 287 HTML pages. Internal link/asset and whitespace checks passed.
- Browser checks in a separate test context: damage entered on Learn persisted after navigation to Spellbook; manual slot changes persisted; casting Web from an individual play deducted the slot and updated concentration on both open pages; another-tab changes invalidated stale Undo. Gold and Mr. Big notes survived a confirmed Long Rest. Dock SP spending and Undo worked.
- Layout checks at desktop 1440px and mobile 320/390px: no page overflow in inspected views, dock stayed at the viewport bottom, checked dock buttons were at least 44px tall, and bottom content cleared the dock. Escape closed the sheet and returned focus to its opener. Header/tabs remain fixed while sheet content scrolls.
- Offline browser check: after service-worker installation, reloaded Learn with network emulation Offline, spent SP through the dock, and verified the change was saved. The controller stylesheet is included in shell precaching.
- Scope: local focused checks only. Full suites, actual mobile devices, dictation, assistive technology, and publication remain untested. The existing session-picks `site.Data` Hugo deprecation is unchanged.

## 2026-10-14 — Sugar & Shadow artwork expansion

- Generated six coordinated illustrations with the built-in image generator: spellbook, crossroads, Mr. Big's garden, beginner practice table, reference ledger, and tea kettle. Saved twelve WebP exports (1440×960 and 480×320), totaling 1,047,386 bytes. Exact prompts and export settings are in `docs/theme-art-prompts.json`.
- Added route-specific backgrounds through `data/theme_art.json`, decorative heading scenes, dashboard kettle artwork, and a lazy-loaded Mr. Big image. Strengthened the dark overlay behind text and applied plum overlays to existing spell-card art. Existing source images remain intact.
- Precached all twelve new exports and included their content hashes in service-worker versioning. Decorative imagery has empty alt text, mobile sizing, and print suppression; no tracking/controller logic or canonical character/rules content changed.
- Targeted local checks passed: Hugo build, internal links/assets across 287 HTML pages, RIFF/WebP signatures and exact dimensions for all twelve exports, and `git diff --check`.
- Browser checks: inspected desktop dashboard/spellbook and mobile lesson layouts. Confirmed correct section artwork, loaded heading images, and no horizontal page overflow at 320px for spellbook, plays, familiar, character, playbook, and dashboard; also checked lessons at 390px. Confirmed the dashboard familiar image loads when scrolled into view. Dashboard console had no errors/warnings.
- Offline check in an isolated local browser context: all twelve new WebP URLs returned successfully with network emulation set to Offline after service-worker installation.
- Scope: local artwork/layout checks only; full runtime tests, actual mobile devices, assistive technology, and publication were not tested. Hugo reports the existing `site.Data` deprecation in `layouts/partials/session-picks.html`.

## 2026-10-13 — Table enjoyment pass, session selections & template quote hygiene

- **Feature & Architecture:**
  - Injected three persistent session selections (Combat, Exploration, Whimsy) directly onto the dashboard (`layouts/partials/session-picks.html`), loaded from `data/session_picks.json`.
  - Stored selections independently under `kief-firelight.level5.session-picks.v1` in `assets/app.js`, decoupled from combat counters, rests, Undo history, and backup archives.
  - Fail-safe defaults render without JavaScript; unreadable or invalid localStorage data falls back to default choices; cross-tab `storage` events update cleanly.
  - Reorganized six signature companion plays (`K-2`, `K-20`, `K-24`, `K-25`, `K-51`, `K-73`) into a 4-phase flow: *Opening*, *Follow-through*, *Fallback*, and *Who gets the next moment?* (teammate handoff).
  - Aligned `content/rules.md` (table card) around six familiar choices, emergency reactions, and turn resumption sequence.
  - Reorganized `content/familiar.md` around jobs starting beside Kief before bounded tasks.
  - Fixed syntax error in `layouts/spellbook/list.html` where nested double quotes inside attribute values broke CSS styling and HTML parsing; scoped template variables (`$slug`, `$bg`, `$href`).
  - Synchronized canonical records from `../kief` (`content/checks.md`, `content/growth.md`, `content/familiar.md`, `content/greatest-hits.md`, `content/rules.md`, `data/sources.json`) via `scripts/sync_content.py` with zero drift.
- **Automated gates passed quietly:**
  - `node --test tests/*.cjs` passed (39/39 across `app.test.cjs`, `session-picks.test.cjs`, `state.test.cjs`, `storage.test.cjs`).
  - `python3 tests/sync_test.py` passed (4/4).
  - `python3 scripts/sync_content.py --check` in sync.
  - Hugo build (`hugo --minify`) built 287 pages cleanly.
  - `python3 scripts/check_links.py public` checked all links and assets across 286 HTML pages with 0 errors.

## 2026-10-07 — Dashboard ability scores & skills quick-reference card

- **Feature:** Exposed all 6 ability scores and saving throws directly beneath core combat numbers in `layouts/index.html`, paired with an expandable quick-reference card detailing passive senses (Perception 10, Insight 13, Investigation 9), proficiencies/lineage traits (CON/CHA saves, Calligrapher's supplies, simple weapons, Common/Draconic/Gnomish languages, Gnomish Cunning), and a complete 18-skill alphabetical grid with proficient skills (Arcana +2, History +2, Insight +3, Persuasion +6) highlighted with star icons and badges.
- **Navigation & Shortcuts:** Injected a `Stats & Skills ◈` shortcut in the sticky top combat bar (`#combat-skills`), wired in `assets/app.js` to smoothly scroll to and auto-expand `#skills-reference`.
- **Styling & Accessibility:** Added responsive SCSS rules in `assets/style.scss` maintaining dark aesthetic harmony, 44px min-touch targets on interactive summaries/buttons, and mobile responsive collapsing.
- **Automated gates passed quietly:**
  - `node --test tests/app.test.cjs tests/state.test.cjs` passed (33/33).
  - `python3 tests/sync_test.py` passed (4/4).
  - `python3 scripts/sync_content.py --check` in sync.
  - Hugo build (`hugo --minify`) built 287 pages cleanly.
  - `python3 scripts/check_links.py public` checked all links and assets across 286 HTML pages with 0 errors.

## 2026-10-07 — Character review and canonical sync

- Found and fixed: `assets/state.js` still listed Mind Sliver and Light, so the cast workflow rejected Elementalism and Shape Water and the spell-parity test failed. `assets/app.js` "holding" guidance also told the player to use Mind Sliver; it now names Ray of Frost and Elementalism.
- Full run after the fix: `node --test tests/*.cjs` 35/35, `python3 tests/sync_test.py` 4/4, `sync_content.py --check` clean, Hugo build and `check_links.py` clean over 286 HTML pages.
- Remaining Mind Sliver/Light mentions in content are deliberate history of the swap; plays k-44, k-171, mb-94 correctly say Light is gone.
- Rules rechecked against 5e24srd and D&D Beyond: Sorcerer L5 table, Font of Magic, Sorcerous Restoration, Draconic Resilience, 2024 Cat block (Climb 40, Darkvision 60), Web, Shape Water. No discrepancies.

## 2026-11-04 — Mr. Big Candy Land plays (MB-101–MB-200)

- Added exactly MB-101–MB-200 in ten groups of ten. Total: 283 Kief plays plus 200 Mr. Big plays, 483 directory cards. Existing routes unchanged.
- Stats, telepathy, and touch delivery follow the provisional familiar notes; the familiar-ruling banner renders on every Mr. Big play.

## 2026-11-04 — Candy Land plays (K-184–K-283) and learning guide

- Added exactly K-184–K-283 in ten groups of ten. Total: 283 Kief plays plus 100 Mr. Big plays, 383 directory cards. Existing routes unchanged.
- Added `content/candyland-guide.md` and a sidebar link.

## 2026-11-04 — Combos and showpieces (K-174–K-183)

- Added 10 Kief plays in the new "Combos and showpieces" group. Total: 183 Kief plays plus 100 Mr. Big plays, 283 directory cards. Existing play routes are unchanged.
- Spell claims were written against `data/spells.json` (Elementalism, Shape Water, Prestidigitation, Minor Illusion, Mage Hand, Alter Self). Steam, slippery ice, darkness-based stealth, and contest allowances are marked as DM calls.

## 2026-10-07 — 101 additional Kief plays

- Added exactly K-73–K-173, across eight groups. Total: 173 Kief plays plus 100 Mr. Big plays, 273 directory cards. Existing play routes remain intact.
- Checked the 101 new TOML headers, IDs, weights, unique titles, four required sections, and italic spell references against the current 25-spell data. New prose distinguishes proposed consequences from guaranteed spell effects and uses the recorded liquid/familiar rulings.
- Source sync check passed. Hugo built 287 pages; local links/assets passed across 286 HTML files. Whitespace checks passed in both repositories.
- Live local browser spot checks: 273 directory cards; searching K-173 returns one card; actor filters return 173 and 100; clearing filters restores 273. K-73 and K-173 render all four play sections without desktop horizontal overflow; K-73 links to the current Shape Water card and displays its spell mini-card.
- This is local content and browser validation, not DM approval, a live-session trial, mobile/assistive-technology acceptance, or publication. No full test suite was run for this content expansion.


## Familiar campaign override, spell table-flow guidance, and link fragment preservation — 2026-10-07 (local)

This entry records verification of the DM familiar campaign override, spell table-flow guidance, tactical plays audit, and importer link fragment preservation:

- **Familiar Campaign Override & Table Rulings**:
  - Recorded confirmed DM (Binyled) ruling: Mr. Big is an actual physical, intelligent companion; permanent death penalty; will not willingly sacrifice himself on command; provisional 2024 Cat mechanics.
  - Recorded DM table-flow guidance on *Mind Sliver*: permitted without ban/cap, but spamming prompts unusual enemy resistances/immunities; guidance directs use for coordinated setups.
  - Injected dynamic warning callout banner on all Mr. Big tactical plays in `layouts/plays/single.html`.
  - Updated dashboard familiar panel (`layouts/index.html`) and playbook team advice (`layouts/playbook/single.html`).
- **Tactical Plays Alignment**:
  - Audited 25+ plays across `content/plays/kief/` and `content/plays/mr-big/`, replacing disposable-familiar assumptions, suicide distraction tactics, and unsupported Intelligence 3 limits with companion agency, negotiated tasks, and provisional mechanics.
- **Importer Anchor Fragment Preservation**:
  - In `scripts/sync_content.py`, updated markdown link rewriting to preserve `#` fragments across both plain and URL-encoded targets.
  - Added `test_source_links_preserve_fragments` in `tests/sync_test.py`.
- **Automated gates: 37 targeted tests passed quietly**:
  - 13 pure state tests in `tests/state.test.cjs`.
  - 20 DOM controller tests in `tests/app.test.cjs`.
  - 4 importer contract tests in `tests/sync_test.py`.
- **Synchronization**: `python3 scripts/sync_content.py --check` in-sync across all 9 records, 25 spell references, and source fingerprints.
- **Static build & links**: Hugo production-shaped build (`--minify`) succeeded in 250ms without warnings (186 pages); link and asset audit verified across 185 generated HTML pages (`scripts/check_links.py`).

## Full-viewport modal windows, D&D 5.5e designer spellbook cards, and atmospheric background artwork — 2026-09-17 (local)

This entry records verification of the expanded modal dialog layout, designer D&D 5.5e spellbook card presentation, bespoke 25-spell WebP artwork library, faint card covers, and main page background covers:

- **Expanded 20px-Margin Modal Dialogs**: In `assets/style.scss`, `.card-modal` sizes to `width: calc(100vw - 40px - var(--depth)*16px)` and `height: calc(100dvh - 40px - var(--depth)*16px)` on desktop (12px on mobile), leaving exactly 20px margins on all sides. Topbar replaced with a floating top-right `×` close button. Nested card links unwrap cleanly inside `.card-body` to prevent click traps.
- **Designer D&D 5.5e Spellbook Modal Cards**: In `layouts/spellbook/list.html`, implemented the full designer layout (`.spell-modal-layout`) with spell glyph, badge row (Level, School, Reaction/Action, Role, Concentration), right-hand italic flavor quote with golden diamond divider (`--- ◇ ---`), left-hand description and note callouts with 4 Quick Use action tiles (Add/Cast, Copy Text, Share Link, Favorite), right-hand At a Glance specs table, Effect/Scaling card, Target card, cross-linked tactical plays, and D&D 5.5e reference footer.
- **Unique 25-Spell WebP Artwork & Faint Directory Covers**:
  - Generated and installed 25 bespoke 1376×768 WebPs under `static/spells/<slug>.webp` (~50–160 KB each, ~2.4 MB total).
  - In `assets/app.js`, dynamically reads `data-spell-bg` and injects `--spell-bg` on open.
  - In `assets/style.scss`, `.card-grid .spell-card` displays a subtle, atmospheric background cover via `radial-gradient(..., var(--spell-bg))` that brightens on hover while keeping 100% text contrast.
- **Main Page Atmospheric Background Covers**:
  - Created 6 dedicated high-resolution WebP landscapes under `static/pages/<page>.webp` (~49–96 KB) for Dashboard, Spellbook, Plays, Familiar, Rules, and Character.
  - In `layouts/_default/baseof.html`, detects `$pageKey` and emits `<body class="page-{{ $pageKey }}" data-page="{{ $pageKey }}">`.
  - In `assets/style.scss`, applies background artwork to `body.page-<name> .workspace` beneath deep radial vignettes with frosted topbar glassmorphism.
- **Automated gates: 35 targeted tests passed quietly**:
  - 13 pure state tests in `tests/state.test.cjs`.
  - 20 DOM controller tests in `tests/app.test.cjs`.
  - 2 storage engine tests in `tests/storage.test.cjs`.
  - 3 importer contract tests in `tests/sync_test.py`.
- **Static build & links**: Hugo build succeeded in 161ms without warnings (186 pages, 38 static files); link and asset audit verified clean across 185 generated HTML pages (`scripts/check_links.py public`).

## Scannable reading layouts, play/spell dashboards, and motor accessibility tap targets — 2026-09-17 (local)

This entry records verification of scannable reading dashboards, glance-first spell cards, reference dashboards, and motor accessibility touch targets:

- **Play Dashboards**: `layouts/plays/single.html` parses each play's 4 canonical H3 sections (`when-to-use-it`, `mechanics`, `at-the-table`, `the-rule-underneath`) into a container-queried dashboard (`.play-wrap`, `.play-dash`). Splits out `.play-lead` across the top, `.play-main` for when-to-use and mechanics, and `.play-side` for script dialogue, auto-detected `SPELLS IN THIS PLAY` mini-cards (`.spell-mini`) with casting/range/duration stats, collapsible `the-rule-underneath` fold, and cross-references. Verified on all 172 play pages.
- **Glance-First Spellbook**: `layouts/spellbook/list.html` formats spell cards with an immediate `.spell-glance` grid (Cast, Range, Duration) and critical cautions up front, tucking target, components, roll, effect, scaling, and source links into `<details class="fold">`. In `assets/app.js`, opening a spell via hash automatically unfolds details so modal views show full spell text immediately.
- **Reference Dashboards & TOC**: `layouts/_default/single.html` automatically detects long reference documents (4+ `<h2>` sections) and transforms them into a dashboard grid (`.ref-dash`) with an "ON THIS PAGE" chip navigation bar (`.toc`) driven by Hugo's goldmark Table of Contents.
- **Motor Accessibility & 44px Tap Targets**: In `assets/style.scss`, enforced a strict 44px minimum touch target height across all interactive elements (`button`, `summary`, `select`, `input`, `.toggle`, navigation links, chips, `.setup-link`, `.spell-mini`, `.text-link`, `.card-links a`), with 44px min-width on buttons, stretched full-card tap targets on play directory cards (`.card-link::after`), and non-reflowing inline link padding (`padding-block: 10px`), specifically accommodating players with motor impairments/MS.
- **Automated gates: 35 targeted tests passed quietly**:
  - 13 pure state tests in `tests/state.test.cjs`.
  - 20 DOM controller tests in `tests/app.test.cjs`.
  - 2 storage engine tests in `tests/storage.test.cjs`.
  - 3 importer contract tests in `tests/sync_test.py`.
- **Synchronization**: `python3 scripts/sync_content.py --check` in-sync across all 9 records, 25 spell references, and source fingerprints.
- **Static build & links**: Hugo production-shaped build (`--gc --minify`) succeeded in 205ms without warnings (186 pages); link and asset audit verified across 185 generated HTML pages (`scripts/check_links.py ./public`).

## Local state persistence & iPad tabletop reliability — 2026-09-17 (local)

This entry records verification of local state persistence, review findings resolution, and iPad tabletop resilience:

- **Review Fixes (2026-09-17 review resolution)**:
  - **[P1] Undo throws with storage engine loaded**: Exported `clearUndo` in `assets/storage.js` (calling `saveUndo(null)`). Injected `storageEngine` into `tests/app.test.cjs` harness by default so controller tests exercise the live storage API. Verified undo clears storage durably and restores saved session counters.
  - **[P1] Delayed startup recovery overwriting user edits**: Added `stateRevision` monotonic counter in `assets/app.js`. If user makes any change (`change()`, input, rest, import) while asynchronous `loadMirror()` is pending, the delayed mirror resolution detects `stateRevision !== startupRev` and discards the stale read, preserving user edits.
  - **[P1] Offline first-visit caching & async fallback bug**: In `assets/sw.js` (rendered by Hugo to `/sw.js`), precached the dashboard and all fingerprinted assets during worker `install`. Fixed `caches.match('./') || caches.match('/')` truthy Promise bug by properly awaiting the fallback chain.
  - **[P1] Service worker origin cache isolation**: Restricted cache activation deletion strictly to caches starting with `kief-site-`, preventing deletion of sibling apps on the shared GitHub Pages origin.
  - **[P2] Archival failure stops import and snapshot restoration**: In `importConfirm` and snapshot card restoration, checked `invalidStored` and called `model.backupUnreadable(localStorage)`. If unreadable preservation or current save archival fails (e.g. storage quota), the action halts immediately, reports error to the user, and leaves existing state untouched.
  - **[P2] Storage and wake-lock indicators distinguish actual states**:
    - Storage badge (`#storage-status`): distinguishes `Persistent 🔒` (granted non-evictable), `Mirrored ⚡` (IndexedDB confirmed working), `Local only 💾` (IndexedDB unavailable), and `Storage warning ⚠️` (write failure on either store).
    - Table mode (`#wake-lock-btn`): distinguishes confirmed ON (only when `wakeLock` successfully acquired), unavailable (when API is missing), and failed (when request rejects), notifying appropriately without falsely claiming screen will stay awake.
  - **Refined persistence claims**: Documented in `docs/architecture.md` that WebKit eviction deletes an origin's data as a whole. Dual-storage mirroring protects against single-store corruption or locks, but persistent storage permission and external file exports remain the defenses against origin-wide clearing.
- **Automated gates: 34 targeted tests passed quietly**:
  - 13 pure state tests in `tests/state.test.cjs`.
  - 16 DOM controller tests in `tests/app.test.cjs` (including undo with storage engine, startup race guard, archival failure blocks, import validation, and wake-lock unavailable handling).
  - 2 storage engine tests in `tests/storage.test.cjs` (exercising fallback and connected in-memory IndexedDB mock verifying mirroring, undo, and snapshot pruning at 10 items).
  - 3 importer contract tests in `tests/sync_test.py`.
- **Static build & links**: Hugo build succeeded in 172ms without warnings (186 pages); link and asset audit verified across 185 generated HTML pages (`scripts/check_links.py ./public`).

## Review bug fixes: turn context reload, hidden override clearing, and Subtle label — 2026-09-17 (local)

This entry records verification of three P2 fixes addressing review findings in the staged/unstaged changes:

- **Saved turn context persistence across reload/sync (Issue 1)**:
  - Added `kiefSlotSpent: false` to the pure state model contract in `assets/state.js` (`fresh()`, `normalize()` `turnDefaults`, `startTurn()`, `endTurn()`, and `cast()`).
  - When switching to off-turn, `model.endTurn(state)` preserves `kiefSlotSpent`. When switching back to Kief's turn, `slotSpentThisTurn` is restored from `state.kiefSlotSpent`.
  - Added regression tests in `tests/state.test.cjs` and `tests/app.test.cjs` verifying that an off-turn save round-tripping through `JSON.stringify` and `normalize()` retains `kiefSlotSpent: true`, so switching back to Kief's turn restores `slotSpentThisTurn: true` and blocks casting a second slot spell.
- **Hidden override clearance & storage event refresh (Issue 2)**:
  - In `assets/app.js`, cleared `castOverride.checked = false` whenever `castSpell`, `castMethod`, or `castMetamagic` change, and whenever `updateCastPreview()` hides the override control.
  - Guarded form submission so `const override = !castOverrideWrap.hidden && castOverride.checked;`, preventing hidden controls from bypassing restrictions.
  - Added `refreshOpenCast()` callback invoked on `storage` events, updating methods and refreshing preview when another tab saves changes while the cast modal is open, requiring renewed confirmation if restrictions are introduced.
  - Added regression test in `tests/app.test.cjs` reproducing the Subtle override -> no Metamagic -> cross-tab 0 HP update sequence, verifying that consent is cleared, the 0-HP restriction warning is displayed, and submit fails closed.
- **Subtle Spell material component exception label (Issue 3)**:
  - Updated `<option value="Subtle">` in `layouts/index.html` to `"Subtle Spell (1 SP) · Removes components except priced or consumed materials"`, aligning with `content/rulings.md:53`.
- Automated gates: 26 targeted tests passed:
  - 13 pure state tests in `tests/state.test.cjs`.
  - 10 DOM controller tests in `tests/app.test.cjs`.
  - 3 importer contract tests in `tests/sync_test.py`.
- Static build & links: Hugo build succeeded without warnings; link and asset audit verified across all 185 generated HTML pages.
- Synchronization: `python3 scripts/sync_content.py --check` in-sync across all 10 sources.

## Turn state implementation & review refinements — 2026-09-17 (local)

This entry records verification of the Turn State milestone and subsequent code-review refinements:

- Pure state model: extended `fresh()` and `normalize()` with `turnActive`, `actionReady`, `bonusActionReady`, and `slotSpentThisTurn` (with backward-compatible defaulting for prior saves). Added pure `model.startTurn(state)` and `model.endTurn(state)`.
- Bug fixes & rules alignment:
  - **Reaction checkbox restored**: Restored the change listener on `#reaction-ready` (layouts/index.html:35), maintaining full two-way synchronization between the checkbox, combat bar shortcut, and `#turn-reaction` pill.
  - **Override slot cost reporting**: When casting with table override and no slot available, `cast()` accurately reports `override (no ... slot spent)` instead of claiming a slot was spent.
  - **Ritual action economy**: Ritual casting (`method === 'ritual'`) and non-combat casting times skip action economy deduction, preserving Action and Bonus Action.
  - **Structural validation separation**: Table override permits bypassing resource limits (0 HP, exhausted slots, 0 SP, spent reaction, slot-per-turn limit) but strictly rejects invalid choices (invalid slot level, free method on spells without free uses, invalid rituals, unknown metamagic).
  - **One-slot-per-turn rule**: Enforced across all turns (Kief's turn and off-turns), aligning implementation with `docs/rules-arbitration.md:10`.
  - **Accidental reset prevention**: Turn context toggling (`#toggle-turn-btn` / `#combat-turn-btn`) preserves spent action economy and slot state across switches rather than routing through `startTurn()`. Dedicated advance button (`#advance-turn-btn` / `#new-turn`) remains the sole path for starting a new turn.
  - **Screen reader accessibility**: Replaced dynamic text replacement on action economy pills with fixed text labels (`Action`, `Bonus Action`, `Reaction`, `Spell slot`), allowing `aria-pressed` alone to carry state and eliminating conflicting screen-reader announcements.
- Cleanups:
  - Removed duplicate dot background color assignments in `render()`, relying on `.off-turn .live-dot` CSS.
  - Removed unnecessary DOM existence checks in `render()` after `#hp-input` early return.
  - Removed dead CSS rule `.combat-bar a:first-child{font-weight:bold;color:var(--text)}`.
  - Migrated styling pipeline to SCSS (`assets/style.scss`) with Hugo Pipes (`toCSS (dict "targetPath" "style.css") | minify | fingerprint`), utilizing SCSS nesting for combat bar, cast dialog, turn bar, and pills.
  - Migrated `#open-cast`, `#advance-turn-btn`, and `#cast-warning` inline styles into stylesheet.
  - Added spell list parity test in `tests/state.test.cjs` checking `data/spells.json` against `model.spells`.
  - Removed redundant `len(spells) != 25` check from `scripts/sync_content.py`.
- Automated gates: 24 targeted tests passed:
  - 12 pure state tests in `tests/state.test.cjs` (covering turn initialization, backward-compatible normalization, start/end turn transitions, one-slot-per-turn rule across turns, cantrip allowance, ritual action preservation, override slot deduction reporting, structural validation, and spell list parity).
  - 9 DOM controller tests in `tests/app.test.cjs` (covering turn advance, pill toggling, reaction checkbox synchronization, fixed accessibility labels, on-turn casting and slot locking, off-turn context switching without accidental reset, and Undo).
  - 3 importer contract tests in `tests/sync_test.py`.
- Static build & links: Hugo build succeeded without warnings; link and asset audit verified across all 185 generated HTML pages.
- Synchronization: `python3 scripts/sync_content.py --check` in-sync across all 10 sources.

## Cast workflow implementation — 2026-09-17 (local)

This entry records verification of the interactive Cast Workflow milestone:

- Pure state model: added `model.spells`, `model.previewCast`, and `model.cast` to `assets/state.js`. Validates slot spending, upcasting, Metamagic SP, concentration replacement, reaction deduction, and free-cast features (*Speak with Animals*, *Find Familiar*, rituals) with support for table overrides.
- Cast dialog UI & controller: added `<dialog id="cast-dialog">` with compile-time spell selector grouped by level, dynamic casting method/slot select, Metamagic picker, live pre-flight preview, resource exhaustion warnings, table override toggle, and atomic undoable execution. Integrated cast shortcut into the sticky combat bar, reserves panel, and modal spell reference cards.
- Automated gates: 20 targeted tests passed:
  - 9 pure state tests in `tests/state.test.cjs` (including cantrip/slot spending, upcasting, Metamagic, concentration replacement, reaction deduction, free features, and 0 HP checks).
  - 8 DOM controller tests in `tests/app.test.cjs` (including cast dialog opening, spell selection, slot/SP/concentration deduction, atomic Undo, reaction spending, and table overrides).
  - 3 importer contract tests in `tests/sync_test.py`.
- Static build & links: Hugo production-shaped build (`--gc --minify`) passed without warnings; link and asset audit succeeded across all 185 generated HTML pages.
- Synchronization: `python3 scripts/sync_content.py --check` passed in-sync across 9 records, 25 spell references, and source fingerprints.

## Trusted companion implementation — 2026-09-17 (local)

This entry is current for the local implementation; earlier entries below describe older versions and deployments.

- Shared authority: imported nine current Markdown records plus `../kief/spell-reference.json`; `sync_content.py --check` confirms exact generated-output agreement, including the engineering rules mirror and all ten input fingerprints. Existing sibling edits were preserved; archives and historical exports were not rewritten.
- Rules work: compared the linked 2024 rules and spell descriptions, separated pending DM interpretations, and corrected related site-authored plays. Each of the 25 spell records includes casting, targets, components, duration, resolution/effects, scaling, caution, source URL, and check date. This is not exhaustive adjudication of every possible interaction in 172 plays.
- Automated checks: seven state-model tests, six controller-event tests, and three importer-contract tests passed. These include invalid-save preservation, backup-write failure, recovery without rest, reset/Undo persistence, concentration damage, export payload, cross-tab update invalidation, changed-build rejection, incomplete/duplicate spell rejection, and read-only drift detection. Controller tests use a small DOM adapter; they do not substitute for browser tests.
- Build: Hugo 0.166.0 production-shaped build under `/kief-site/`, 186 generated pages; link/asset/anchor audit across 185 HTML files. Output was isolated under `/tmp`, not deployed.
- In-app browser: reopened a play after closing it; opened, closed, and reopened a nested Hypnotic Pattern card. Reopened cards retained the expected content and the spell card contained only that spell.
- In-app browser: Fly + 23 damage produced 24 HP and a CON +7 / DC 11 prompt. Undo restored 47 HP and Fly across reload. A real keyboard HP edit committed on focus change.
- In-app browser on isolated localhost port 18766: seeded malformed test data, tracked HP 19 temporarily, recovered without resting, and retained HP 19 after reload. Separately repeated malformed data → HP 19 → confirmed Long Rest → Undo → reload; HP remained 19.
- Backup: the automatic-download event did not complete in the embedded browser. Export now opens a dialog with an explicit download link and copyable JSON. Inspected payload contained visible HP 19, active raw save HP 19, and both exact malformed originals. The download-to-disk path remains unverified; copying the displayed JSON is the fallback. Backup import is not implemented.
- Mobile: actual viewports 375×812 and 320×740 reported document widths equal to viewport widths. HP appeared around document y=629 and y=637 respectively. The sticky Reaction shortcut placed its control below the bar. Spellbook and play-directory samples also fit at 320 px.
- Discovery: spell search for “diamond” isolated Chromatic Orb; play search for “critical hit” found three matching body-text entries. No browser console errors were observed in checked flows.
- Isolated preview counters were reset to full HP and no concentration after testing. Tests did not change any production browser save.

Not established: all browsers/devices, full keyboard or screen-reader acceptance, downloaded-file restoration, long-session durability, offline availability, full casting enforcement, real D&D Beyond state, or DM approval. Actual quota exhaustion was simulated in controller/model tests, not induced in the browser. No staging, commit, push, deployment, or publication occurred in this implementation.

## Original dashboard — 2026-09-16

Verified against the current local Kief level 5 records, with Hugo 0.166.0 and Node's built-in test runner.

- Production-shaped build under `/kief-site/` completed without warnings.
- Generated internal links, same-page anchors, and stylesheet/script paths checked across 12 HTML pages. The check caught and prompted repair of reference links that initially escaped the deployment subpath.
- Four focused state tests passed: counter bounds, capped once-per-rest restoration, persisted state roundtrip, and rejection of malformed/out-of-build state.
- In-app browser: HP 46, SP 4, Fly concentration, and active Innate Sorcery survived reload; DC displayed 15 while active.
- Long Rest reset showed full HP/SP, no concentration, and DC 14. Undo restored the preceding values. Cancellation left the prior tracker available.
- Play search displayed the empty state for a no-match query; direct `#k-1` navigation revealed the matching play. Third-level spell filtering displayed five spells.
- Dashboard at 375px and directories at 320px had no horizontal document overflow. Screenshots inspected at desktop and mobile sizes.
- No browser console errors were observed in the checked flows.

These checks do not establish full screen-reader compatibility, all-device coverage, blocked/quota-exhausted browser storage behavior, hosting availability, offline behavior, or live D&D Beyond correctness. Storage failures have explicit UI paths, but only malformed persisted data validation was exercised by the automated tests. No external deployment was performed.

## Play library expansion — 2026-09-16

- Added 172 play pages (72 Kief, 100 Mr. Big) adapted from the archived level 7 guides; the directory now lists pages instead of `data/plays.json`, which was removed along with its import step.
- Production-shaped build: 185 pages, no warnings. Internal links, anchors, and assets passed across 184 HTML pages, including every play-to-play cross-link.
- Importer rerun against `../kief` left content and data unchanged. State tests: 4 passed.
- Checked in generated HTML: previous/next play links run K-1 → K-72 → MB-1 → MB-100.
- Not yet checked in a browser: directory search/filter on 172 cards, `#k-1`-style anchors, and play pages at phone width.
- The play text is a manual rules adaptation, not an independent audit. It was reviewed against the current local record and 2024 rules as recalled, not against live D&D Beyond or the books.

## Internal links and stacked cards — 2026-09-16

- Build: no warnings; internal links and spell anchors passed across 184 HTML pages; state tests 4 passed. 180 spell autolinks (first mention per page).
- Chrome, local server: play card → spell card stacked (2 open, page scroll locked); spell card backlinks show 21 plays for Web; reopening an already-stacked card collapsed the stack; dashboard situation link updates (caster → K-4); reaction-list spell link opens a card. With real mouse clicks, Esc closed only the top card and focus returned to the triggering link. No console errors.
- Scripted (non-user) clicks let Chrome close the whole stack on one Esc; real clicks behaved correctly.
- Not checked: phone width (the window resize did not take effect), screen readers, and browser back-button behavior (back leaves the page rather than closing a card).

## GitHub Pages deployment — 2026-09-17

- Configured GitHub Pages deployment via GitHub Actions (`.github/workflows/deploy.yml`) on `ryan258/kief-site`.
- Verified CI pipeline: Hugo Extended production build (`--gc --minify`), 4/4 passing state machine tests (`tests/state.test.cjs`), and zero link/anchor audit errors across 184 HTML pages (`scripts/check_links.py ./public`).
- Artifact upload and deployment completed cleanly (GitHub Actions run `35232512094`).
- Live production endpoints verified returning HTTP 200:
  - Root HUD: <https://ryan258.github.io/kief-site/>
  - Tactical Plays: <https://ryan258.github.io/kief-site/plays/>
  - Spellbook: <https://ryan258.github.io/kief-site/spellbook/>


## Candy Land theme, rules audit, and content sync — 2026-09-23

- **Content Synchronization:** Ran `python3 scripts/sync_content.py --check` against canonical records in `../kief`: in sync across 9 records, 25 spell references, and SHA-256 source fingerprints.
- **Automated State & App Tests:** Ran all 33 focused Node tests (`tests/state.test.cjs`, `tests/app.test.cjs`) and 3 sync tests (`tests/sync_test.py`): 36 total tests passed, 0 failed.
- **Production Build:** Ran `hugo --minify --cleanDestinationDir --noBuildLock` producing 186 pages in 275ms with zero warnings.
- **Link & Anchor Audit:** Checked internal routes, assets, and page anchors across 185 HTML pages via `scripts/check_links.py`: 0 errors found.
- **Visual Design & Assets:** Verified `candyland.css` theme and `candyland-night.webp` background asset loading, service worker precaching list updates, SVG icon, and WebManifest branding.

## Beginner lessons and contextual help — 2026-10-14

Scope: source-imported `/learn/`, dashboard turn-resumption card, question-mark explanations, and offline learning shell. Character state and casting rules were not edited.

- Five targeted importer contract tests passed, including nested lesson paths, URL-encoded ampersands/spaces, fragment preservation, source drift, build rejection, and invalid spell references. `sync_content.py --check` reports ten current Markdown records and 25 spell references in sync.
- `node --check assets/learning.js`, a production Hugo build into `/tmp/kief-learning-final`, and `git diff --check` passed. Generated internal routes, assets, and anchors passed across 287 HTML pages. Hugo emits an existing `site.Data` deprecation warning from the session-picks partial.
- Chromium checks: 14 native lesson disclosures render; direct concentration, practice, and resume anchors open their containing lesson. Hover and keyboard focus open hints; Tab reaches their named summaries; Escape dismisses them. Escape inside the cast dialog closes the hint and leaves the cast dialog open. Reading a hint leaves session storage and HP unchanged.
- A 390×844 touch viewport showed no page-wide horizontal overflow on the dashboard or lesson page. Hint summaries measure 44×44 pixels; the visible explanation stayed inside the viewport. Desktop and touch screenshots were visually inspected in the tool output.
- A fresh isolated browser context loaded only the dashboard online, then reached the previously unvisited learning page with network emulation set to Offline. The guide, styles, and learning script loaded and the practice anchor expanded. After restarting Hugo to pick up its refreshed generated service worker, the final worker cache (`43b36b28f673e9a7ff22d97e82695f7d`) and final learning script were checked, followed by another offline practice-page load.
- Simulated before/after-print events open all lesson disclosures and restore their prior fold state. Actual print output, screen-reader use, real-device behavior, and table play have not been assessed. Native disclosure fallback is present; no separate JavaScript-disabled browser trial was run. No full test suite was run.

The guide and curated hint content contribute to the service-worker cache version, so their changes invalidate the precached learning content. Offline use still requires a successful first online cache installation. Linked reference pages are only available offline when separately cached.
