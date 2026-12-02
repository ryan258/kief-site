/* Shared pure state model; also exercised directly by Node's built-in test runner. */
(function () {
  'use strict';
  const key = 'kief-firelight.level5.session.v1';
  const limits = { hp: 47, sp: 5, innate: 2, animals: 3, familiar: 1, hitDice: 5 };
  const concentrations = ['', 'Web', 'Hypnotic Pattern', 'Fly', 'Invisibility', 'Fear', 'Alter Self', 'Dragon’s Breath', 'Detect Magic'];
  function fresh() {
    return { version: 1, ...limits, slots: { 1: [true, true, true, true], 2: [true, true, true], 3: [true, true] }, concentration: '', innateActive: false, reactionReady: true, restored: false, turnActive: true, actionReady: true, bonusActionReady: true, slotSpentThisTurn: false, kiefSlotSpent: false, gold: null, cowHp: null, cowStatus: 'unknown', savedAt: null, tempHp: 0, deathSaves: { s: 0, f: 0 }, exhaustion: 0, created: { 1: 0, 2: 0, 3: 0 }, round: 0 };
  }
  const con = 4; // Constitution modifier: Hit Die healing
  const ord = n => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : 'rd'}`;
  const slotCost = { 1: 2, 2: 3, 3: 5 }; // Font of Magic; every level reachable at Sorcerer 5
  const hasSlot = (state, level) => state.slots[level].some(Boolean) || state.created[level] > 0;
  function intField(raw, name, max) {
    if (raw === undefined) return undefined;
    if (!Number.isInteger(raw) || raw < 0 || raw > max) throw new Error(`Invalid ${name}`);
    return raw;
  }
  function normalize(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.version !== 1) throw new Error('Unrecognized session data');
    const state = fresh();
    for (const [field, max] of Object.entries(limits)) {
      if (!Number.isInteger(raw[field]) || raw[field] < 0 || raw[field] > max) throw new Error(`Invalid ${field}`);
      state[field] = raw[field];
    }
    for (const [level, slots] of Object.entries(state.slots)) {
      const values = raw.slots?.[level];
      if (!Array.isArray(values) || values.length !== slots.length || values.some(value => typeof value !== 'boolean')) throw new Error('Invalid spell slots');
      state.slots[level] = [...values];
    }
    for (const field of ['innateActive', 'reactionReady', 'restored']) {
      if (typeof raw[field] !== 'boolean') throw new Error(`Invalid ${field}`);
      state[field] = raw[field];
    }
    const turnDefaults = { turnActive: true, actionReady: true, bonusActionReady: true, slotSpentThisTurn: false, kiefSlotSpent: false };
    for (const [field, def] of Object.entries(turnDefaults)) {
      if (raw[field] !== undefined && typeof raw[field] !== 'boolean') throw new Error(`Invalid ${field}`);
      state[field] = raw[field] !== undefined ? raw[field] : def;
    }
    if (!concentrations.includes(raw.concentration)) throw new Error('Invalid concentration');
    state.concentration = raw.concentration;
    if (raw.savedAt !== null && (typeof raw.savedAt !== 'string' || !Number.isFinite(Date.parse(raw.savedAt)))) throw new Error('Invalid timestamp');
    state.savedAt = raw.savedAt;
    if (raw.gold !== undefined) {
      if (raw.gold !== null && (typeof raw.gold !== 'number' || !Number.isFinite(raw.gold) || raw.gold < 0 || raw.gold > 1000000000 || Number(raw.gold.toFixed(2)) !== raw.gold)) throw new Error('Invalid gold');
      state.gold = raw.gold;
    }
    if (raw.cowHp !== undefined) {
      if (raw.cowHp !== null && (!Number.isInteger(raw.cowHp) || raw.cowHp < 0 || raw.cowHp > 1000)) throw new Error('Invalid Mr. Big HP');
      state.cowHp = raw.cowHp;
    }
    if (raw.cowStatus !== undefined) {
      if (!['unknown', 'beside', 'away', 'scouting'].includes(raw.cowStatus)) throw new Error('Invalid Mr. Big status');
      state.cowStatus = raw.cowStatus;
    }
    state.tempHp = intField(raw.tempHp, 'temporary HP', 99) ?? 0;
    state.exhaustion = intField(raw.exhaustion, 'exhaustion', 6) ?? 0;
    state.round = intField(raw.round, 'round', 999) ?? 0;
    if (raw.deathSaves !== undefined) {
      state.deathSaves = { s: intField(raw.deathSaves?.s, 'death saves', 3), f: intField(raw.deathSaves?.f, 'death saves', 3) };
      if (state.deathSaves.s === undefined || state.deathSaves.f === undefined) throw new Error('Invalid death saves');
    }
    if (raw.created !== undefined) {
      for (const level of [1, 2, 3]) {
        const count = intField(raw.created?.[level], 'created slots', 9);
        if (count === undefined) throw new Error('Invalid created slots');
        state.created[level] = count;
      }
    }
    return state;
  }
  // A Long Rest ends created slots, temp HP, death saves and one Exhaustion level; gold and Mr. Big notes persist.
  function longRest(state) {
    return { ...fresh(), gold: state.gold ?? null, cowHp: state.cowHp ?? null, cowStatus: state.cowStatus ?? 'unknown', exhaustion: Math.max(0, (state.exhaustion || 0) - 1) };
  }
  function startTurn(state) {
    return { ...state, turnActive: true, actionReady: true, bonusActionReady: true, slotSpentThisTurn: false, kiefSlotSpent: false, reactionReady: true };
  }
  function endTurn(state) {
    return { ...state, turnActive: false, kiefSlotSpent: state.kiefSlotSpent || state.slotSpentThisTurn, slotSpentThisTurn: false };
  }
  function adjust(state, field, delta) {
    if (!(field in limits) || !Number.isInteger(delta)) return state;
    const next = { ...state, [field]: Math.max(0, Math.min(limits[field], state[field] + delta)) };
    return field === 'hp' && next.hp > 0 ? { ...next, deathSaves: { s: 0, f: 0 } } : next;
  }
  function setHp(state, hp) {
    return { ...state, hp, concentration: hp === 0 ? '' : state.concentration, deathSaves: hp > 0 ? { s: 0, f: 0 } : state.deathSaves };
  }
  // 2024 temporary HP: they do not stack; keep the higher pool. Healing never restores them.
  function gainTempHp(state, amount) {
    if (!Number.isInteger(amount) || amount < 0 || amount > 99) throw new Error('Enter temporary HP from 0 to 99.');
    return { ...state, tempHp: Math.max(state.tempHp, amount) };
  }
  function setExhaustion(state, level) {
    if (!Number.isInteger(level) || level < 0 || level > 6) throw new Error('Exhaustion is 0 to 6.');
    return { ...state, exhaustion: level };
  }
  // 2024 Exhaustion: each level is −2 to every d20 Test and −5 ft Speed; level 6 is death.
  function exhaustionEffects(level) {
    return { d20: -2 * level, speed: Math.max(0, 30 - 5 * level), dead: level >= 6 };
  }
  function deathStatus(state) {
    if (state.hp > 0) return null;
    return state.deathSaves.f >= 3 ? 'dead' : state.deathSaves.s >= 3 ? 'stable' : 'dying';
  }
  // d20 death save: 1 = two failures, 2–9 = one failure, 10–19 = one success, 20 = regain 1 HP.
  function deathSave(state, roll) {
    if (state.hp > 0) throw new Error('Death saves are only made at 0 HP.');
    if (!Number.isInteger(roll) || roll < 1 || roll > 20) throw new Error('A d20 roll is 1 to 20.');
    const status = deathStatus(state);
    if (status === 'dead') throw new Error('Kief has died. Resolve this with the DM.');
    if (status === 'stable') throw new Error('Kief is stable; no more death saves are needed.');
    if (roll === 20) return { ...state, hp: 1, deathSaves: { s: 0, f: 0 } };
    let { s, f } = state.deathSaves;
    if (roll === 1) f += 2; else if (roll < 10) f += 1; else s += 1;
    return { ...state, deathSaves: { s: Math.min(3, s), f: Math.min(3, f) } };
  }
  // Short Rest: spend one Hit Die (d6) and add the CON modifier; the roll is made at the table or by the dice helper.
  function spendHitDie(state, roll) {
    if (state.hitDice < 1) throw new Error('No Hit Dice remain.');
    if (!Number.isInteger(roll) || roll < 1 || roll > 6) throw new Error('A d6 roll is 1 to 6.');
    if (state.hp === limits.hp) throw new Error('HP is already full.');
    const healed = Math.min(limits.hp - state.hp, Math.max(1, roll + con));
    return { state: adjust({ ...state, hitDice: state.hitDice - 1, hp: state.hp + healed }, 'hp', 0), healed };
  }
  // Font of Magic: expend a slot for SP equal to its level (no action). Created slots are spent first; they vanish at a Long Rest.
  function convertSlot(state, level) {
    if (!slotCost[level]) throw new Error('Choose a 1st, 2nd, or 3rd-level slot.');
    if (!hasSlot(state, level)) throw new Error(`No ${ord(level)}-level slot to convert.`);
    if (state.sp + level > limits.sp) throw new Error(`That would exceed the ${limits.sp}-SP maximum.`);
    const next = { ...state, sp: state.sp + level, slots: { ...state.slots, [level]: [...state.slots[level]] }, created: { ...state.created } };
    if (next.created[level] > 0) next.created[level]--; else next.slots[level][next.slots[level].lastIndexOf(true)] = false;
    return next;
  }
  // Font of Magic: Bonus Action, spend SP for a slot (2/3/5 SP for 1st/2nd/3rd).
  function createSlot(state, level) {
    const cost = slotCost[level];
    if (!cost) throw new Error('Choose a 1st, 2nd, or 3rd-level slot.');
    if (state.sp < cost) throw new Error(`A ${ord(level)}-level slot costs ${cost} SP; ${state.sp} remain.`);
    return { ...state, sp: state.sp - cost, created: { ...state.created, [level]: state.created[level] + 1 }, bonusActionReady: state.turnActive ? false : state.bonusActionReady };
  }
  // Innate Sorcery: Bonus Action, spends one of two daily uses, lasts 1 minute (10 rounds).
  function activateInnate(state) {
    if (state.innateActive) throw new Error('Innate Sorcery is already active.');
    if (state.innate < 1) throw new Error('No Innate Sorcery uses remain.');
    return { ...state, innate: state.innate - 1, innateActive: true, bonusActionReady: state.turnActive ? false : state.bonusActionReady };
  }
  // Dice: pure parser plus injectable RNG so rolls are testable. rng(n) returns an integer 1..n.
  function rng(n) { const a = new Uint32Array(1); crypto.getRandomValues(a); return 1 + (a[0] % n); }
  function rollDice(expr, random = rng) {
    const m = /^\s*(\d*)d(\d+)\s*(?:([+-])\s*(\d+))?\s*$/i.exec(expr || '');
    if (!m) throw new Error('Use a roll like 2d10+3.');
    const count = Number(m[1] || 1), sides = Number(m[2]), mod = m[3] ? (m[3] === '-' ? -1 : 1) * Number(m[4]) : 0;
    if (count < 1 || count > 50 || sides < 2 || sides > 1000) throw new Error('Choose 1–50 dice with 2–1000 sides.');
    const dice = Array.from({ length: count }, () => random(sides));
    return { dice, mod, total: dice.reduce((a, b) => a + b, 0) + mod };
  }
  // A d20 Test: advantage/disadvantage keeps one of two dice; Exhaustion applies its −2 per level.
  function rollD20(mod, { mode = 'normal', exhaustion = 0 } = {}, random = rng) {
    const dice = mode === 'normal' ? [random(20)] : [random(20), random(20)];
    const kept = mode === 'adv' ? Math.max(...dice) : mode === 'dis' ? Math.min(...dice) : dice[0];
    const penalty = exhaustionEffects(exhaustion).d20;
    return { dice, kept, mod, penalty, total: kept + mod + penalty, natural: kept === 20 ? 20 : kept === 1 ? 1 : null };
  }
  function restore(state) {
    if (state.restored || state.sp === limits.sp) return state;
    return { ...state, sp: Math.min(limits.sp, state.sp + 2), restored: true };
  }
  // Damage empties temporary HP first. Concentration DC uses the full amount rolled. At 0 HP, each hit is a death-save
  // failure (two on a critical); damage left over beyond 0 that equals max HP is instant death.
  function damage(state, amount, { crit = false } = {}) {
    if (!Number.isInteger(amount) || amount < 1) throw new Error('Enter positive whole-number damage.');
    const absorbed = Math.min(state.tempHp, amount);
    const through = amount - absorbed;
    const hp = Math.max(0, state.hp - through);
    const wasDown = state.hp === 0;
    const dead = hp === 0 && through - state.hp >= limits.hp;
    let { s, f } = state.deathSaves;
    if (hp === 0 && wasDown && through > 0) { if (s >= 3) s = 0; f += crit ? 2 : 1; }
    if (dead) f = 3;
    const dc = state.concentration && hp > 0 ? Math.min(30, Math.max(10, Math.floor(amount / 2))) : null;
    return { state: { ...state, hp, tempHp: state.tempHp - absorbed, deathSaves: { s, f: Math.min(3, f) }, concentration: hp === 0 ? '' : state.concentration }, dc,
      ended: Boolean(state.concentration && hp === 0), absorbed, dead: dead || f >= 3, deathFailure: hp === 0 && wasDown && through > 0 };
  }
  function guidance(state, situation) {
    const notes = [];
    const third = hasSlot(state, 3);
    if ((situation === 'crowd' || situation === 'caster') && !third) notes.push('No 3rd-level slot remains. Use a cantrip or another available option.');
    if (situation === 'crowd' && !state.sp) notes.push('No SP remains for Careful. Keep allies outside the pattern.');
    if (situation === 'caster' && !state.reactionReady) notes.push('Reaction already spent; Counterspell is unavailable until your next turn.');
    if (situation === 'ally' && !hasSlot(state, 2) && !third) notes.push('No slot remains for Fly or Invisibility.');
    if (state.concentration && (situation === 'crowd' || situation === 'ally')) notes.push(`Casting another concentration spell ends ${state.concentration}; agree on that trade first.`);
    if (state.hp === 0) notes.push('At 0 HP: resolve your condition and death saves at the table before acting.');
    return notes.join(' ') || 'Check targets, range, components, and timing at the table. References do not spend resources.';
  }
  const spells = {
    'Fire Bolt': { level: 0, time: 'Action', concentration: false },
    'Ray of Frost': { level: 0, time: 'Action', concentration: false },
    'Elementalism': { level: 0, time: 'Action', concentration: false },
    'Shape Water': { level: 0, time: 'Action', concentration: false },
    'Prestidigitation': { level: 0, time: 'Action', concentration: false },
    'Minor Illusion': { level: 0, time: 'Action', concentration: false },
    'Mage Hand': { level: 0, time: 'Action', concentration: false },
    'Mending': { level: 0, time: '1 minute', concentration: false },
    'Shield': { level: 1, time: 'Reaction', concentration: false },
    'Feather Fall': { level: 1, time: 'Reaction', concentration: false },
    'Detect Magic': { level: 1, time: 'Action', concentration: true, ritual: true },
    'Misty Step': { level: 2, time: 'Bonus Action', concentration: false },
    'Web': { level: 2, time: 'Action', concentration: true },
    'Invisibility': { level: 2, time: 'Action', concentration: true },
    'Counterspell': { level: 3, time: 'Reaction', concentration: false },
    'Hypnotic Pattern': { level: 3, time: 'Action', concentration: true },
    'Fireball': { level: 3, time: 'Action', concentration: false },
    'Chromatic Orb': { level: 1, time: 'Action', concentration: false },
    'Command': { level: 1, time: 'Action', concentration: false },
    'Alter Self': { level: 2, time: 'Action', concentration: true },
    'Dragon’s Breath': { level: 2, time: 'Bonus Action', concentration: true },
    'Fear': { level: 3, time: 'Action', concentration: true },
    'Fly': { level: 3, time: 'Action', concentration: true },
    'Speak with Animals': { level: 1, time: 'Action', concentration: false, freeResource: 'animals', ritual: true },
    'Find Familiar': { level: 1, time: '1 hour', concentration: false, freeResource: 'familiar', ritual: true }
  };
  function previewCast(state, spellName, options = {}) {
    const meta = spells[spellName];
    if (!meta) throw new Error(`Unknown spell: ${spellName}`);
    const errors = [];
    const structuralErrors = [];
    const warnings = [];
    const override = Boolean(options.override);
    if (state.hp === 0 && !override) errors.push('Cannot cast while at 0 HP.');

    let method = options.method || 'slot';
    let slotLevel = Number(options.slotLevel ?? (meta.level > 0 ? meta.level : 0));
    let freeResource = null;

    if (meta.level === 0) {
      method = 'cantrip';
      slotLevel = 0;
    } else if (method === 'free') {
      if (!meta.freeResource) {
        errors.push(`${spellName} does not have a free-use feature.`);
        structuralErrors.push(`${spellName} does not have a free-use feature.`);
      } else {
        freeResource = meta.freeResource;
        slotLevel = 0;
        if (state[freeResource] < 1 && !override) errors.push(`No ${freeResource === 'animals' ? 'Speak with Animals' : 'Find Familiar'} free uses remain.`);
      }
    } else if (method === 'ritual') {
      if (!meta.ritual) {
        errors.push(`${spellName} cannot be cast as a ritual.`);
        structuralErrors.push(`${spellName} cannot be cast as a ritual.`);
      }
      slotLevel = 0;
    } else if (method === 'slot') {
      if (![1, 2, 3].includes(slotLevel) || slotLevel < meta.level) {
        const msg = `Invalid slot level ${slotLevel} for ${meta.level === 0 ? 'cantrip' : `level ${meta.level} spell`}.`;
        errors.push(msg);
        structuralErrors.push(msg);
      } else {
        const available = (state.slots[slotLevel]?.filter(Boolean).length || 0) + (state.created[slotLevel] || 0);
        if (available < 1 && !override) errors.push(`No ${slotLevel}${slotLevel === 1 ? 'st' : slotLevel === 2 ? 'nd' : 'rd'}-level slot available.`);
      }
    } else {
      const msg = `Unknown casting method: ${method}`;
      errors.push(msg);
      structuralErrors.push(msg);
    }

    const metamagic = options.metamagic || '';
    let spCost = 0;
    if (metamagic) {
      if (!['Careful', 'Subtle'].includes(metamagic)) {
        const msg = `Unknown Metamagic: ${metamagic}`;
        errors.push(msg);
        structuralErrors.push(msg);
      } else {
        spCost = 1;
        if (state.sp < 1 && !override) errors.push('No Sorcery Points remain for Metamagic.');
      }
    }

    const usesReaction = meta.time.startsWith('Reaction');
    if (usesReaction && !state.reactionReady && !override) {
      errors.push('Reaction has already been spent this round.');
    }

    if (slotLevel > 0 && state.slotSpentThisTurn && !override) {
      errors.push('Already expended a spell slot this turn (2024 one-slot-per-turn rule). Cantrips or non-slot options allowed.');
    }

    if (state.turnActive && method !== 'ritual') {
      if (meta.time === 'Action' && !state.actionReady && !override) {
        warnings.push('Action has already been used this turn.');
      }
      if (meta.time === 'Bonus Action' && !state.bonusActionReady && !override) {
        warnings.push('Bonus Action has already been used this turn.');
      }
    }

    let concentration = null;
    let replacesConcentration = null;
    if (meta.concentration) {
      concentration = spellName;
      if (state.concentration && state.concentration !== spellName) {
        replacesConcentration = state.concentration;
        warnings.push(`Replaces active concentration on ${state.concentration}.`);
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      structuralErrors,
      warnings,
      method,
      slotLevel,
      spCost,
      freeResource,
      usesReaction,
      concentration,
      replacesConcentration,
      time: meta.time
    };
  }
  function cast(state, spellName, options = {}) {
    const preview = previewCast(state, spellName, options);
    if (preview.structuralErrors && preview.structuralErrors.length > 0) {
      throw new Error(preview.structuralErrors[0]);
    }
    if (!options.override && preview.errors.length > 0) {
      throw new Error(preview.errors[0]);
    }
    const next = { ...state, slots: { 1: [...state.slots[1]], 2: [...state.slots[2]], 3: [...state.slots[3]] }, created: { ...state.created } };
    const parts = [];

    if (options.metamagic) parts.push(options.metamagic);
    parts.push(spellName);

    const costParts = [];
    if (preview.slotLevel > 0) {
      const idx = next.slots[preview.slotLevel].lastIndexOf(true);
      if (next.created[preview.slotLevel] > 0) {
        next.created[preview.slotLevel]--;
        costParts.push(`1× ${ord(preview.slotLevel)}-level created slot`);
      } else if (idx >= 0) {
        next.slots[preview.slotLevel][idx] = false;
        costParts.push(`1× ${preview.slotLevel}${preview.slotLevel === 1 ? 'st' : preview.slotLevel === 2 ? 'nd' : 'rd'}-level slot`);
      } else {
        costParts.push(`override (no ${preview.slotLevel}${preview.slotLevel === 1 ? 'st' : preview.slotLevel === 2 ? 'nd' : 'rd'}-level slot spent)`);
      }
    } else if (preview.method === 'free' && preview.freeResource) {
      if (next[preview.freeResource] > 0) {
        next[preview.freeResource] = Math.max(0, next[preview.freeResource] - 1);
        costParts.push(`${preview.freeResource === 'animals' ? 'Forest Gnome' : 'Magic Initiate'} free use`);
      } else {
        costParts.push('override (no free use spent)');
      }
    } else if (preview.method === 'ritual') {
      costParts.push('ritual (+10m, no slot)');
    } else {
      costParts.push('cantrip (no slot)');
    }

    if (preview.spCost > 0) {
      if (next.sp >= preview.spCost) {
        next.sp -= preview.spCost;
        costParts.push(`${preview.spCost} SP`);
      } else {
        const spent = next.sp;
        next.sp = 0;
        costParts.push(`${spent} SP (override: insufficient SP)`);
      }
    }

    const meta = spells[spellName];
    if (preview.slotLevel > 0) {
      next.slotSpentThisTurn = true;
      if (next.turnActive) next.kiefSlotSpent = true;
    }
    if (next.turnActive && preview.method !== 'ritual') {
      if (meta && meta.time === 'Action') next.actionReady = false;
      if (meta && meta.time === 'Bonus Action') next.bonusActionReady = false;
    }

    if (preview.usesReaction) {
      next.reactionReady = false;
    }

    if (preview.concentration) {
      next.concentration = preview.concentration;
    }

    let summary = `Cast ${parts.join(' ')} (${costParts.join(', ')}).`;
    if (preview.replacesConcentration) {
      summary += ` Ended concentration on ${preview.replacesConcentration}.`;
    } else if (preview.concentration) {
      summary += ` Concentrating on ${preview.concentration}.`;
    }
    if (preview.usesReaction) {
      summary += ' Reaction marked spent.';
    }

    return {
      state: next,
      summary,
      preview
    };
  }
  function backupUnreadable(storage, stamp = new Date().toISOString()) {
    const raw = storage.getItem(key);
    if (raw === null) return null;
    try { normalize(JSON.parse(raw)); return null; } catch { /* preserve the exact unreadable bytes */ }
    let backupKey = `${key}.recovery.${stamp}`;
    while (storage.getItem(backupKey) !== null) backupKey += '-copy';
    storage.setItem(backupKey, raw); // Failure must prevent a replacement save.
    return backupKey;
  }
  function validateBackup(input) {
    let parsed = input;
    if (typeof input === 'string') {
      try {
        parsed = JSON.parse(input);
      } catch (err) {
        throw new Error('Invalid JSON: unable to parse backup text.');
      }
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Unrecognized backup format: expected an object.');
    }
    if (parsed.state && typeof parsed.state === 'object' && !Array.isArray(parsed.state)) {
      return normalize(parsed.state);
    }
    return normalize(parsed);
  }
  const api = { key, limits, con, slotCost, hasSlot, concentrations, spells, fresh, normalize, adjust, setHp, gainTempHp, setExhaustion, exhaustionEffects, deathStatus, deathSave, spendHitDie, convertSlot, createSlot, activateInnate, rollDice, rollD20, restore, longRest, damage, guidance, backupUnreadable, validateBackup, previewCast, cast, startTurn, endTurn };
  if (typeof window !== 'undefined') window.KiefState = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
