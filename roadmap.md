# Kief companion roadmap

## Current milestone: Candy Land tactical plays expansion & learning guide

Implemented locally on 2026-11-04; see `VERIFICATION.md` for targeted checks. Publication is separate.

- **Expanded Tactical Plays Directory (483 total):** Added 210 site-authored plays across three series:
  - *Combos and showpieces (K-174–K-183):* 10 plays highlighting spell synergies (*Elementalism*, *Shape Water*, *Prestidigitation*, *Alter Self*), timer tricks, and table spotlight coordination.
  - *Candy Land tactical scenarios (K-184–K-283):* 100 plays in ten themed groups (molasses/mire, peppermint/gumdrop heights, sweet-toothed monsters, poisoned confections, missing King and Princess, bargains with the sweet folk, hungry houses, camp/rest, Mr. Big in the twisted kingdom, dark fairytale finales).
  - *Mr. Big Candy Land plays (MB-101–MB-200):* 100 companion plays in ten themed groups (sugar-road scouting, sweet-folk parley, snacks/safety, houses/hidey-holes, crossings, signals, touch-spell deliveries, camp care, danger protocol, cow showpieces), upholding companion safety, provisional 2024 Cat mechanics, and familiar ruling disclaimers.
- **Candy Land Field Guide (`/candyland-guide/`):** "Learn 5.5e in Candy Land" six-session structured study guide mapping ten core 5.5e tabletop concepts directly to tactical plays, integrated into the sidebar navigation.
- **Directory & Navigation Updates:** Updated tactical plays index (`/plays/`) with group navigation for all new collections; sidebar navigation extended with the Candy Land guide.
- **Content Importer Robustness:** Upgraded `scripts/sync_content.py` link resolution to preserve link anchor text and cleanly strip dead markdown links pointing to external source-repo documents without dedicated site pages.

## Previous milestone: Every-page table controller

Implemented locally on 2026-10-14; see `VERIFICATION.md` for targeted checks. Publication is separate.

- Fixed bottom resource bar and expandable controller on every route, using one shared saved session.
- Nine directly clickable slot buttons with synchronized panel controls and Undo; Short rest/SP recovery and Long rest confirmation shortcuts on the bar.
- HP/damage/healing, slots, SP/daily uses, turn markers, focus, casting, abilities/saves, and recovery tools within reach.
- Optional gold and Mr. Big HP/location notes, compatible with older saves and preserved through Long Rest.
- Responsive 44px controls, sideways scrolling for compact mobile rows, safe-area/content padding, Escape focus restoration, and offline shell support.

## Previous milestone: Sugar & Shadow section artwork

Implemented locally on 2026-10-14; see `VERIFICATION.md` for targeted checks. Publication is separate.

- Six generated illustrations, twelve optimized WebP exports, with exact prompts in `docs/theme-art-prompts.json`.
- Distinct spellbook, crossroads, familiar, lessons, and reference scenes, plus dashboard kettle and Mr. Big artwork.
- Compact mobile heading images, dark text overlays, plum spell-card backgrounds, and decorative-image print suppression.
- All new artwork precached for offline use; image-content changes invalidate the service-worker cache.

## Preceding milestone: Beginner lessons & contextual learning at the table

Implemented locally on 2026-10-14; see `VERIFICATION.md` for the checks actually performed. Publication is separate.

- **Imported Beginner Guide (`/learn/`):** Imported canonical beginner guide (`docs/learning-dnd-5-5-ed-for-beginners-with-kief.md` from `../kief`) into `content/learn.md` using `layouts/learn/single.html`, structured as native collapsible disclosures for all level-two lesson sections with initial expansion of foundational lessons, source-linked practice prompts, and stable heading anchors.
- **Nested Source Link Resolution in Importer:** Enhanced `scripts/sync_content.py` to resolve relative Markdown link paths from nested subdirectories, URL-decode encoded filenames/spaces/ampersands, map targets to valid site routes, preserve query parameters and anchor fragments, and track SHA-256 source fingerprints in `data/sources.json`.
- **Table Turn-Resumption Sequence:** Embedded four-step turn-resumption card (*Situation → Concentration → Choice → Update*) on the dashboard (`layouts/partials/learning-at-table.html`) with a sticky combat-bar shortcut for immediate orientation during live play.
- **Contextual Learning Hints & Micro-Interactions:** Added accessible 44px question-mark disclosures across core stats, resources, turn economy, and spellcast dialog fields (`layouts/partials/learning-tip.html`), powered by curated guidance in `data/learning_hints.json`.
- **Decoupled Learning Controller (`assets/learning.js`):** Lightweight client-side helper supporting hover/focus expansion, pointer-safe explanation travel, viewport bounding, outside-click and Escape dismissal (prioritizing hint dismissal before parent dialogs), hash-based lesson disclosure opening, and print stylesheet preparation without mutating game/tracker state.
- **Service Worker Precaching & Offline Reliability:** Precached `/learn/` and `assets/learning.js` in `sw.js` alongside app shell assets, with cache invalidation triggered on guide or hint content modifications.

## Preceding milestone: Table enjoyment pass & session selections

Implemented locally on 2026-10-13; see `VERIFICATION.md` for the checks actually performed. Publication is separate.

- **Dashboard Session Selections:** Embedded three persistent session selectors (Combat, Exploration, Whimsy) directly below the hero section on the front page (`layouts/partials/session-picks.html`), fed by `data/session_picks.json`.
- **Decoupled Preference Storage:** Stored selections independently under `kief-firelight.level5.session-picks.v1` in `assets/app.js`. Choices survive page reload, rests, and resets without mutating or touching combat counters, Undo history, or backup archives.
- **Fail-Safe Fallbacks & Storage Synchronization:** Defaults render statically for JavaScript-free browsing. Corrupt, invalid, or empty stored data falls back gracefully to default play selections. Cross-tab `storage` events synchronize updates live.
- **Signature Companion Plays Alignment:** Reorganized six core plays (`K-2`, `K-20`, `K-24`, `K-25`, `K-51`, `K-73`) into a 4-phase table enjoyment flow: *Opening*, *Follow-through*, *Fallback*, and *Who gets the next moment?* (teammate handoff).
- **Table Card & Familiar Field Guide Alignment:** Reorganized `content/rules.md` around six familiar choices, emergency reactions, and turn resumption sequence. Aligned `content/familiar.md` to structure Mr. Big's jobs starting beside Kief before bounded scouting.
- **Template Hygiene in Spellbook:** Scoped template variables (`$slug`, `$bg`, `$href`) in `layouts/spellbook/list.html` to eliminate nested quote syntax collisions in HTML/CSS attributes.
- **Canonical Content Synchronization:** Synchronized current canonical records from `../kief` (`content/checks.md`, `content/growth.md`, `content/familiar.md`, `content/greatest-hits.md`, `content/rules.md`, `data/sources.json`) via `scripts/sync_content.py` with zero drift under `--check`.

## Preceding milestone: DM familiar override, cantrip swaps & 273 tactical plays

Implemented locally on 2026-10-07; see `VERIFICATION.md` for the checks actually performed. Publication is separate.

- **Confirmed Campaign Familiar Override:** Recorded DM (Binyled) ruling establishing Mr. Big as an actual physical, intelligent companion rather than a disposable summoned spirit. Once summoned, that individual is the familiar; death is permanent loss and inflicts an unspecified negative effect on Kief; he will not willingly sacrifice himself on command. Recasting *Find Familiar* is not a recovery mechanism. Retained 2024 Cat stat block, creature type, and remaining spell mechanics are explicitly provisional.
- **Cantrip Swaps (Wit & Whimsy Campaign Direction):** Replaced *Mind Sliver* with *Elementalism* and *Light* with *Shape Water* (with confirmed DM approval for manipulating liquids). Preserved 8 cantrips and 25 total spells. Added dedicated WebP artwork for both new cantrips (`static/spells/elementalism.webp`, `static/spells/shape-water.webp`).
- **101 Additional Tactical Plays (K-73–K-173):** Expanded Kief's tactics by 101 new plays across 8 categories (liquid candy and water, elemental stagecraft, illusions, useful objects, investigation, movement, combat support, and party schemes), bringing the repository total to 273 tactical plays (173 Kief, 100 Mr. Big).
- **Tactical Plays Audit & Banners:** Audited existing plays to remove disposable-familiar advice and reflect companion agency. Injected dynamic disclaimer callout banners on all Mr. Big tactical plays (`layouts/plays/single.html`) linking directly to confirmed rulings and open questions.
- **Dashboard Ability Scores & 18-Skill Quick Reference:** Added a persistent 6-tile ability scores and saving throws strip (STR 8, DEX 14, CON 18, INT 9, WIS 10, CHA 16) directly below the core stat strip on the front page, paired with an expandable quick-reference card detailing passive senses (Perception 10, Insight 13, Investigation 9), tools, weapons, languages, Gnomish Cunning, and an alphabetical 18-skill directory with proficient skills highlighted. Wired a new sticky combat-bar shortcut (`Stats & Skills ◈`) with smooth scrolling and auto-expansion.
- **Content Importer Fragment Preservation:** Enhanced `scripts/sync_content.py` to preserve anchor fragments (`#...`) during markdown source link rewriting, backed by contract tests in `tests/sync_test.py`.
- **Content & Fingerprint Synchronization:** Imported all updated canonical records from `../kief` via `sync_content.py`, updating `data/sources.json`, `data/spells.json`, and `data/spell_meta.json` with zero drift under `--check`.

## Preceding milestone: Candy Land campaign theme & rules audit

Implemented locally on 2026-09-23; see `VERIFICATION.md` for the checks actually performed. Publication is separate.

- **Candy Land Dark Fairytale Theme:** Implemented the "Sugar & Shadow" visual design system (`assets/candyland.css`) featuring deep obsidian/plum (`#100d17`), burnt caramel, frosted mint, cotton candy rose (`#e493b6`), and taffy gold accents, coupled with frosted glassmorphism and atmospheric night background art (`static/pages/candyland-night.webp`).
- **Service Worker Precaching:** Extended service worker (`sw.js`) asset precaching to include the new Candy Land theme CSS and night art for offline and low-connectivity tabletop reliability.
- **Rules Arbitration & Condition Immunities Audit:** Synchronized 2026-09-23 rules audit from `../kief` canonical reference (`docs/rules-arbitration.md`), establishing stat-block-specific condition checking (no blanket creature-type immunity for Fey/Undead/Constructs against Charm/Fear), Fear's separate dropped-item resolution on failed saves, 2024 Command syntax, and component pouch vs. class spellcasting focus rules.
- **Tactical Plays Alignment:** Updated site-authored plays (`k-2`, `k-38`, `k-44`, `mb-43`, `mb-87`) to enforce condition-specific audit protocols, familiar cargo physics, and Candy Land travel dynamics.
- **Content Parity:** Imported latest canonical records via `sync_content.py` with zero drift and verified SHA-256 fingerprints.

## Preceding milestone: trusted level-5 companion & executable turn

Implemented locally on 2026-09-17; see `VERIFICATION.md` for the checks actually performed. Publication is separate.

- Hugo dashboard with bounded browser-local tracking, 273 tactical plays, and 25 detailed source-linked spell cards.
- Shared canonical character/rules records in `../kief`, nine imported Markdown pages, shared spell JSON, exact source fingerprints, and a read-only drift check.
- Reviewed corrections to Shield, Alter Self, Web timing, Careful/Subtle assumptions, familiar senses and cargo, detection, and signals. Pending DM interpretations remain explicit.
- Cloned, reusable cached reference cards with serialized opening and unique dialog titles.
- Damage/healing entry, concentration-save prompts, one-change Undo, recoverable rest reset, unreadable-save preservation, and downloadable tracking backup.
- Sticky combat shortcuts, resource-first mobile layout, full-body play search, multiline spell autolinks, and resource/concentration warnings.
- **Interactive Cast Workflow:** choose spell, slot level, Metamagic, and free-cast/ritual sources; live preview of slot/SP/resource costs, concentration replacement, and Reaction consumption; atomic execution with single-click Undo and table override bypass.
- **Turn State Economy:** live tracking of Action, Bonus Action, Reaction, and slot spent. Context switching between Kief's turn and off-turn with cross-reload persistence (`kiefSlotSpent`); 2024 one-slot-per-turn limit enforcement; manual correction pills.
- **Full-Viewport Modal Windows (20px Margins):** Native `<dialog class="card-modal">` windows expanding to fill viewport bounds with 20px desktop margins (12px mobile), transparent headers with floating top-right controls, and layered depth stacking.
- **Designer D&D 5.5e Spellbook Cards:** Multi-column dashboard cards (`.spell-modal-layout`) featuring atmospheric artwork headers, school/action/role badges, italic quotes with diamond dividers, description and note callouts, Quick Use actions (Add/Cast, Copy, Share, Favorite), glance spec tables, and cross-linked tactical plays.
- **Unique 25-Spell WebP Artwork & Faint Directory Covers:** Bespoke 1376×768 compressed WebP illustrations for all 25 spells (`static/spells/`), injected into modal dialogs via `--spell-bg` and displayed as subtle atmospheric background covers on directory preview cards.
- **Main Page Atmospheric Background Covers:** High-resolution WebP landscapes across primary destinations (Dashboard, Spellbook, Plays, Familiar, Rules, Character) with frosted glassmorphism on the topbar and semantic `page-<name>` body classes.
- **Scannable Reading Dashboards:** container-queried play dashboards (`.play-dash`) parsing lead pitch, mechanics, table dialogue, spell mini-cards, and collapsible rules; glance-first spell cards with folded mechanics; and reference dashboards (`.ref-dash`) with on-page TOC chips (`.toc`).
- **Motor Accessibility & 44px Touch Targets:** strict 44px minimum tap targets across all interactive controls (buttons, inputs, toggles, chips, summaries, quick tiles), stretched full-card tap targets on directory cards, and non-reflowing link padding, specifically designed for tabletop stability and players with MS.
- SCSS asset pipeline via Hugo Pipes (`toCSS` + `minify` + `fingerprint`).
- Targeted pure state, DOM controller, and importer contract tests, Hugo version pinning, and static link checks.

This is a useful manual companion. The following capabilities remain open; a checked-in feature is not evidence of production deployment or table acceptance.

## Next: make turn guidance tactical

1. **Recommendations:** use actual available resources, equipment, concentration value, distance, target immunities, ally positioning, and agreed rulings. Explain why an option is suggested and provide a cheaper fallback. Current warnings are advisory, not this decision engine.
2. **Spell provenance:** assign stable IDs and explicit spell dependencies to every play. Replace formatting-based matching and implicit backward references with validated data relationships.

Acceptance: cast, undo, reload, and correct a representative turn without duplicate spending, losing concentration state, or promising an unavailable tactic.

## Next: survive a real session

- Temporary HP, death saves, conditions, exhaustion, damage-source handling, and an inspectable event history.
- Extra slots created through Font of Magic, explicit conversion costs, and a rest workflow covering actual Hit Dice decisions.
- Familiar HP, initiative, Reaction, presence/summoning status, senses, delivery range, and role assignments.
- Backup import with schema validation, preview, rollback, and migrations; recovery-copy management; stronger multi-tab conflict handling.
- Screen-reader audits, keyboard focus acceptance, and broad real phone/tablet testing (44px touch targets delivered).
- Installable offline support with visible cache/version status and safe updates during an active session. A normal cached page is not reliable offline availability.
- Print stylesheet and a compact two-sided rules/character sheet; printable spell and play cards.

Acceptance: recover from a reload, interrupted connection, mistaken tap, invalid import, and device handoff without losing the session or hiding uncertainty.

## Campaign readiness and content quality

- Confirm starting gold, inventory, focus/pouch, incense, diamond, healing supplies, cow appearance, and initial summoning.
- Record DM rulings with date, exact wording, affected spells/plays, and review status.
- Verify and update the actual D&D Beyond sheet as a separately authorized task.
- Consolidate overlapping plays into quick favorites and scenario bundles while retaining discoverability and stable links.
- Separate roleplay flavor, published mechanics, player judgment, and house rules consistently.
- Add spell/ruling source dates, change history, and automated checks for contradictory rule claims.
- Benchmark at the table: time to find a spell, taps to record a turn, correction time, and missed resource/effect reminders. Use those observations to choose features.

## Later: growth and reuse

- Level-6 build migration, new slot/SP totals, spell-choice review, and chosen Elemental Affinity. Do not infer a finalized ancestry/element or silently upgrade a saved character.
- Generalize character definitions only after the single-character workflows are dependable; avoid duplicating rules in many templates.
- Optional party sharing and VTT/export integrations with explicit ownership and conflict rules.
- Dice helpers that show the formula, modifiers, source, and manual override; do not obscure adjudication.
- Broader content and distribution review before marketing the companion as a reusable commercial product.
