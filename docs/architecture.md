# Companion architecture

The companion is a Hugo static site with vanilla JavaScript and SCSS (processed via Hugo Pipes `toCSS`). It has no external runtime dependencies, backend, account system, or cloud synchronization. The current product is a level-5 character reference and manual session tracker; it is not a complete rules engine. An offline service worker and Web App Manifest (`static/manifest.webmanifest`) cache the static shell for uninterrupted tabletop play when offline or between iPad WebKit process purges. `assets/sw.js` is rendered by Hugo with the build's fingerprinted asset list, precaches it on install, and names its cache from those URLs, so each deploy replaces the previous cache.

## Authority and data flow

```text
../kief/current character documents ─┐
../kief/rules-arbitration.md ─────────┼─ sync_content.py ─ content/*.md
../kief/spell-reference.json ─────────┘                  data/spells.json
                                                       data/sources.json
                                                       docs/rules-arbitration.md
content/plays/{kief,mr-big}/*.md ─ site-authored tactics ─┐
layouts/ + assets/ + imported data ─────────────────────┴─ Hugo → static site
browser localStorage + IndexedDB mirror ↔ validated session state ↔ table controller & dashboard reference
```

Nine current Markdown records and one spell-reference JSON file are fingerprinted. Rules arbitration is also mirrored byte-for-byte into this directory. Edit shared character/rules material in `../kief`, then import; do not fix only the generated copies. Historical level-7 records, exports, and gear are excluded.

The importer merges the character's eight cantrips and nine preparations with six curated subclass spells and two origin spells. It requires all 25 names to match the detailed shared spell references, rejects missing fields and duplicate names, and checks the current HP, AC, save/attack, slots/SP, Constitution save, speed, Innate Sorcery, and restoration expectations before writing. Markdown cross-links are rewritten to target site routes while preserving anchor fragments (`#...`). `--check` compares every expected output without writing. This remains a curated import, not an arbitrary character-sheet parser.

The dashboard limits and labels remain explicit in `assets/state.js` and `layouts/index.html`. A changed build deliberately requires reviewing those consumers. Source fingerprints alone do not prove every tactical claim correct. Site-authored plays must be reviewed when character choices or table rulings change (for example, the confirmed 2026-10-07 familiar campaign override establishing Mr. Big as an actual physical, intelligent companion whose death harms Kief and who refuses suicidal tasks; the cantrip selections of *Elementalism* and *Shape Water* replacing *Mind Sliver* and *Light* under the DM's wit-and-whimsy guidance; and the expansion to 483 tactical plays across K-1–K-283 and MB-1–MB-200, alongside the dedicated Candy Land learning guide).

## Runtime state

`layouts/partials/table-controller.html` supplies one fixed bottom controller and expandable nonmodal sheet on every route, including individual plays. The dock exposes nine directly clickable spell slot buttons with synchronized glyphs (`●`/`○`), accessible labels, live count badges, and shortcuts for Short Rest (with modal SP recovery) and Long Rest confirmation. Existing resource/focus controls and dialogs are shared through `tracker-resources.html`, `tracker-focus.html`, and `tracker-dialogs.html`; all slot controls stay synchronized via shared data attributes. `assets/table-controller.css` keeps the bar fixed, sizes the sheet above it, and reserves page space using a measured CSS custom property. The dashboard retains its reference content and recommendations while live tracking lives in the shared controller.

Version-1 saves retain the same key and core validation. Optional `gold` (nonnegative GP, at most two decimal places), `cowHp` (nonnegative whole-number note), and `cowStatus` (unknown/beside/away/scouting) default to unset/unknown when absent in old saves. They share mirroring, backups, Undo, and cross-tab synchronization. `longRest` restores Kief's resources while preserving these table notes; it does not infer familiar recovery or death.

`assets/state.js` exports the same pure API to browsers and Node tests. The persisted key remains `kief-firelight.level5.session.v1`; existing valid saves remain compatible. State includes HP 0–47, SP 0–5, daily uses, Hit Dice, fixed 4/3/2 slot booleans, concentration, Innate effect, Reaction, restoration-used flag, turn context (`turnActive`), Action/Bonus Action readiness (`actionReady`, `bonusActionReady`), turn slot spending (`slotSpentThisTurn`), turn slot persistence (`kiefSlotSpent`), and a save timestamp.

- `fresh`, `normalize`, `adjust`, and `restore` create, validate, or adjust bounded state without DOM access.
- `startTurn` and `endTurn` advance turns, restoring Action, Bonus Action, Reaction, and clearing on-turn slot limits while preserving Kief's slot expenditure state.
- `damage` uses the entered final damage, rounds half damage down, and caps concentration DC at 30. At 0 HP it clears concentration. Resolve temporary HP, resistances, separate damage sources, massive damage, and death saves at the table; they are not modeled.
- `guidance` warns about unavailable third-level slots, Careful SP, spent Reactions, ally-mobility slots, concentration replacement, and 0 HP. It does not select targets or enforce casting legality.
- `previewCast` and `cast` calculate and execute atomic casting transactions: validating slots, Metamagic SP, free uses, concentration replacement, Reaction consumption, and the 2024 one-slot-per-turn rule across all turns. Table overrides allow explicit bypass of resource constraints while strictly separating non-bypassable structural validation. Override consent is automatically cleared when casting choices change or controls become hidden, and open previews refresh on cross-tab storage events with renewed consent required when restrictions are introduced.
- `backupUnreadable` is the small storage adapter: it preserves exact unreadable bytes under a unique recovery key before an explicitly approved replacement. A failed backup blocks replacement.
- `validateBackup` parses and validates both raw state objects and complete export backup envelopes, guaranteeing schema compatibility before restoration.

`assets/storage.js` provides zero-dependency storage mirroring, persistent storage requests, and snapshot management:
- Mirrored persistence: every change commits synchronously to `localStorage` and asynchronously to IndexedDB (`kief-companion-v1`, `session` store). If `localStorage` is unreadable or empty on startup (and no edits have occurred since load), the app rescues and restores state from IndexedDB. This protects against single-store corruption, transient storage locks, or isolated clearing, but WebKit eviction normally deletes an origin's data as a whole. Mirroring is not an independent defense against whole-origin eviction.
- WebKit eviction defense: requests non-evictable storage classification via `navigator.storage.persist()`. When granted, persistent storage prevents browser-driven eviction under device storage pressure.
- Rolling snapshots: captures up to 10 recent historical states (validated with `normalize` and rendered as text before display, since same-origin pages can write the store) with timestamps and descriptions in IndexedDB (`snapshots` store) for 1-click recovery from accidental table resets or mistaps.
- Persistent undo: writes undo state durably to storage so one-step undo survives page reloads.

`assets/app.js` owns DOM events, persistence, Table Mode (Screen Wake Lock), lifecycle flushes, and dialogs. A normal edit snapshots preceding state. Rest Undo writes previous counters durably; it never reinstates a stale “do not save” flag after recovery. Reload and external storage events update the view. Valid same-origin saves update other tabs; removed or malformed external saves put the current tab into visibly temporary tracking.

Every change saves synchronously, so lifecycle guards on `visibilitychange` (hidden) and `pagehide` only commit an HP edit still focused in its input; they never re-save unchanged state or add snapshots. When the page becomes visible again it resyncs from `localStorage` through the same path as cross-tab `storage` events, which also invalidates in-memory Undo. Table mode (`navigator.wakeLock`) keeps the iPad screen awake when supported and confirmed, and reports unavailable/failed when unsupported or denied. Recover save preserves unreadable data and saves visible counters without a rest. Export tracking produces a downloadable or copyable JSON backup; an export kept outside the browser remains the ultimate recovery mechanism if an entire origin's storage is cleared. Import tracking parses JSON files or pasted text, validates counters, displays a preview, and requires successful archival of existing counters before applying. An archival failure blocks replacement.

### Session selections (table enjoyment)

The dashboard presents three curated session picks (Combat, Exploration, Whimsy) directly beneath the hero via `layouts/partials/session-picks.html` and `data/session_picks.json`.
- **Decoupled browser preferences:** User choices are persisted under `kief-firelight.level5.session-picks.v1` in `localStorage`. They are strictly isolated from character combat state, rest resets, Undo history, and tracking import/export archives.
- **Fail-safe resilience:** Default choices (e.g. *Pattern*, *The invisible scout*, *The Syrup Witness*) render statically and remain fully navigable without JavaScript. If stored JSON is unreadable, malformed, or missing, options fall back cleanly to defaults without throwing or corrupting valid tracking state. Write errors or quota blocks keep controls interactive for the active visit. Cross-tab storage updates synchronize live without resetting combat counters.
- **Pure reference links:** Selecting an option immediately points its launch button to the corresponding play route. Activating a play simply opens its card modal; it does not cast spells or consume resources.
- **Signature plays alignment:** Six core companion plays (`K-2`, `K-20`, `K-24`, `K-25`, `K-51`, `K-73`) follow a structured 4-phase flow: *Opening*, *Follow-through*, *Fallback*, and *Who gets the next moment?* (teammate handoff).

## Reference cards and discovery

Internal play and spell links retain real URLs. JavaScript intercepts eligible links and fetches/caches parsed pages. Each opening clones the cached nodes instead of moving them. Opens are serialized to avoid duplicate dialogs from overlapping fetches. Unique title IDs label each native dialog. A link to an already-open card closes cards above it; failed fetches and unsupported dialogs fall back to page navigation.

Cards retain native Escape/close behavior. Browser Back still navigates page history; it is not a modal-stack control. Deep stacks and full screen-reader behavior need broader acceptance testing.

The play directory searches titles, summaries, groups, IDs, and rendered body text across all 483 plays (283 Kief, 200 Mr. Big). Spell search includes purpose, effects, components, and cautions. Query whitespace is normalized. First italic spell mentions are linked at build time, allowing whitespace across lines and apostrophe variants. Spell backlinks use the same matching pattern. This is formatting-dependent: unitalicized mentions are not guaranteed links or backlinks.

The shared table dock provides sticky HP/concentration/Reaction/Action/Bonus/slots shortcuts and status on every route, while the dashboard retains its core stat strip, ability scores strip, and collapsible 18-skill reference card with a jump shortcut. Mobile presents resources in the dock and scrollable bottom sheet, compresses decorative hero artwork, and preserves 44px touch targets across all controls.

## Reading layouts and tabletop accessibility

- **Dashboard Ability Scores & 18-Skill Quick Reference Card:**
  - Placed directly under the core combat stat strip in `layouts/index.html`.
  - **Ability Scores Strip (`.ability-strip`):** 6 responsive cards displaying STR 8 (-1), DEX 14 (+2), CON 18 (+4), INT 9 (-1), WIS 10 (+0), and CHA 16 (+3). Proficient saves (CON +7 and CHA +6) feature distinctive sage tags; mental saving throws note advantage from *Gnomish Cunning*.
  - **Expandable Skills & Proficiencies Card (`<details class="skills-ref-card" id="skills-reference">`):** Native collapsible container (open by default) presenting:
    - *Passive Senses:* Passive Perception (10), Passive Insight (13), and Passive Investigation (9).
    - *Proficiencies & Traits:* Saving throws, Calligrapher's Supplies, Simple Weapons, Common/Draconic/Gnomish languages, and *Gnomish Cunning*.
    - *Complete 18-Skill Grid:* Responsive 3-column alphabetical layout mapping each skill to its governing attribute and net modifier, with the four proficient skills (Arcana +2, History +2, Insight +3, Persuasion +6) highlighted via badges and stars.
  - **Sticky Combat Bar Shortcut:** The persistent header bar includes a `Stats & Skills ◈` link that smoothly scrolls to and auto-expands the reference card via `assets/app.js`.

- **Candy Land Theme ("Sugar & Shadow") & Dark Fairytale Styling (`assets/candyland.css`):**
  - An overlay styling layer loaded alongside `style.scss`, minified and fingerprinted via Hugo Pipes.
  - Transforms the visual aesthetic from forest emerald to an atmospheric Candy Land fairytale: deep obsidian plum (`#100d17`), burnt caramel/molasses (`#cf7a3e`), frosted mint (`#5ce1b6`), cotton candy rose (`#e493b6`), and spun-sugar highlights.
  - Features radiant card borders, candy-cane decorative accents, deep shadow vignettes, and atmospheric night landscape background artwork (`static/pages/candyland-night.webp`).
  - Precached in the Service Worker (`sw.js`) alongside `assets/table-controller.css` and core application shell assets for tabletop offline resilience.

- **Full-Viewport Modal Windows (20px Margins):** Modal `<dialog class="card-modal">` containers expand to fill the full screen leaving exactly 20px margins (`width: calc(100vw - 40px - var(--depth)*16px)`, `height: calc(100dvh - 40px - var(--depth)*16px)` on desktop, 12px on mobile). A transparent header with a floating top-right `×` close button replaces the old gray top bar, integrating cleanly over the artwork without obscuring card contents.
- **Play Dashboards:** `layouts/plays/single.html` parses each play's four canonical H3 sections (`when-to-use-it`, `mechanics`, `at-the-table`, `the-rule-underneath`) into a container-queried dashboard (`.play-wrap`, `.play-dash`). At `>= 860px`, the pitch displays full width (`.play-lead`), action mechanics occupy the primary panel (`.play-main`), and table dialogue (`.play-script`), detected spell mini-cards (`.spell-mini`), foldable underlying rules (`<details class="fold">`), and cross-references occupy the sidebar (`.play-side`). In the expanded modal window, plays render natively in this rich multi-column dashboard.
- **Designer D&D 5.5e Spellbook Modal Cards:** `layouts/spellbook/list.html` formats each spell for both directory scanning and full-dashboard modal review (`.spell-modal-layout`):
  - **Hero Banner:** Spell glyph, `• SPELLS` eyebrow, large serif title, pitch line, badge row (Level, School, amber-tinted Reaction/Action, Role, Concentration), and right-hand italic flavor quote with a golden diamond divider (`--- ◇ ---`).
  - **Left Column:** *Spell Description* with typography and "ⓘ Note" callout box (e.g. Subtle Spell / Reaction reminders); *Quick Use* 4-tile grid (**Add to Spellbook / Cast**, **Copy Text**, **Share Link**, **Favorite / In Plays**).
  - **Right Column:** *At a Glance* spec table (Cast, Range, Duration, Components, Roll); *Effect & Scaling* card; *Target* card; *Referenced Plays* card.
  - **Footer:** 🎲 D&D 5.5e Spell Reference + external "View full rules ↗" link.
- **Unique Spell WebP Artwork & Faint Card Covers:**
  - `static/spells/<slug>.webp`: Bespoke 1376×768 compressed WebP artwork (~50–160 KB) for all 25 spells in Kief's spellbook.
  - `assets/app.js`: Injects `--spell-bg: url('<path>')` dynamically on open, rendering each spell's artwork beneath a dark emerald radial vignette with glassmorphism panels.
  - `layouts/spellbook/list.html` & `assets/style.scss`: Directory cards (`.card-grid .spell-card`) receive `--spell-bg` as a faint, atmospheric background cover (`radial-gradient(..., var(--spell-bg))`) that subtly illuminates the top-right corner while maintaining 100% text contrast across glance stats and cautions.
- **Main Page Atmospheric Background Covers:**
  - `static/pages/<page>.webp`: Dedicated high-resolution WebP landscapes (~49–96 KB) for all primary destinations: `dashboard.webp` (hearth & embers), `spellbook.webp` (divination runes), `plays.webp` (tactical sorcery), `familiar.webp` (pastoral glade), `rules.webp` (archival ledger), and `character.webp` (gnomish contemplation & dragon scales).
  - `layouts/_default/baseof.html`: Detects page context and applies semantic `page-<name>` classes to `<body>`.
  - `assets/style.scss`: Sets each page background on `body.page-<name> .workspace` beneath a deep radial vignette, with frosted glassmorphism across the topbar (`backdrop-filter: blur(8px)`).
- **Reference Dashboards & TOC:** `layouts/_default/single.html` automatically transforms reference documents with 4+ `<h2>` sections into a dashboard grid (`.ref-dash`) with an "ON THIS PAGE" chip navigation bar (`.toc`) generated from Hugo's Table of Contents.
- **Motor Accessibility & 44px Tap Targets:** Calibrated for tabletop stability and motor impairments (including Multiple Sclerosis), all interactive elements (`button`, `summary`, `select`, `input`, `.toggle`, navigation links, chips, `.setup-link`, `.spell-mini`, `.text-link`, `.card-links a`, `.quick-tile`) enforce a strict `min-height: 44px` (and `min-width: 44px` for buttons). Play directory cards stretch `.card-link::after` over the entire card area so the whole panel serves as an easy-to-hit tap target. Inline prose links utilize `padding-block: 10px` to expand touch targets without reflowing body text.

## Verification and delivery

Focused Node tests exercise the state model and tracker event wiring using a small DOM adapter. Python importer contract tests in `tests/sync_test.py` use temporary fixtures from checked-in data (exercising drift detection, link rewriting with anchor fragment preservation, build verification, and reference structure), so CI does not require the sibling repository. Browser checks remain necessary for dialogs, layout, focus, and downloads.

Hugo is pinned to 0.166.0 in GitHub Actions. CI builds the site, runs the focused tests, and checks links/assets. The sibling-aware `sync_content.py --check` is a local gate because CI checks out only this repository. See `../VERIFICATION.md` for evidence and limits.

A push to `main` triggers the existing deployment workflow. Local build success is not a deployment, a live-sheet update, a DM ruling, or proof of all-device accessibility.

## Beginner learning support

`scripts/sync_content.py` imports the nested beginner guide into `content/learn.md`, including its fingerprint in `data/sources.json`. Relative Markdown links are resolved from each source document’s directory, URL-decoded, mapped to site routes, and retain query strings and fragments. The learning page uses `layouts/learn/single.html`: one native disclosure per level-two heading, with the first four sections open initially and stable original heading anchors. Practice prompts and answers remain source-owned.

`layouts/partials/learning-at-table.html` and `data/learning_hints.json` provide curated excerpts near table decisions. `learning-tip.html` renders a labeled native disclosure with a 44px summary and a lesson link. The independent `assets/learning.js` never reads or writes tracker state. It adds delegated hover/focus behavior, pointer travel into the explanation, viewport positioning, outside-click/Escape dismissal, anchor expansion, and before/after-print handling. Escape dismisses an open hint before a surrounding dialog. The native disclosure remains usable when JavaScript is unavailable.

The base layout includes the fingerprinted learning script and `/learn/` in the service worker’s precache list. The guide content and curated hints also contribute to its cache version, invalidating offline learning content when either changes. The first online cache installation is required; this does not make unvisited linked reference pages available offline.

## Sugar & Shadow section artwork

Six coordinated illustrations expand the "Sugar & Shadow" dark fairytale atmosphere across primary destinations (`candyland-spellbook`, `candyland-crossroads`, `candyland-mr-big`, `candyland-lessons`, `candyland-ledger`, and `candyland-tea`), stored in `static/pages/` in both 1440×960 full resolution and 480×320 mobile crops. Exact prompts and export settings are tracked in `docs/theme-art-prompts.json`.

`data/theme_art.json` maps page sections and routes to their corresponding theme illustration key. The template partial `layouts/partials/theme-art.html` resolves the active art slug based on `.IsHome`, `.Section`, or `.File.BaseFileName`, defaulting to `candyland-night`. The base template (`layouts/_default/baseof.html`) sets `--page-art` on `.workspace`, applying an enhanced four-stop dark gradient overlay behind content.

`layouts/partials/theme-scene.html` renders decorative header scenes (`.theme-scene`) inside page headings for non-night pages. These use CSS Grid (`.page-heading:has(.theme-scene)`), responsive `srcset` (100px mobile, 220px tablet, 320px desktop), `aria-hidden="true"`, empty `alt=""`, and `decoding="async"`. The dashboard integrates the tea kettle still life (`candyland-tea-480.webp`) in the hero section and a lazy-loaded portrait of Mr. Big (`candyland-mr-big-480.webp`) in the management panel. Spellbook preview cards receive a plum-and-obsidian radial gradient overlay atop `--spell-bg`.

All twelve WebP exports are precached by `sw.js`. Hugo calculates MD5 content hashes for each image file (`readFile | md5`), incorporating them into the service worker's cache version string so any image update immediately invalidates the offline cache. Print styles suppress decorative scenes, the kettle art, and the familiar portrait, while `prefers-reduced-data: reduce` removes the background image.
