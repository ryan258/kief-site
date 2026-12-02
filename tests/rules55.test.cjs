// 2024 (5.5e) rules the tracker enforces beyond slots and concentration: Font of Magic, temp HP, death saves, Exhaustion, Hit Dice, Innate Sorcery, dice.
const test = require('node:test');
const assert = require('node:assert/strict');
const m = require('../assets/state.js');
const seq = (...values) => () => values.shift();

test('legacy saves without the new fields still load with safe defaults', () => {
  const legacy = m.fresh();
  for (const f of ['tempHp', 'deathSaves', 'exhaustion', 'created', 'round']) delete legacy[f];
  const n = m.normalize(legacy);
  assert.equal(n.tempHp, 0);
  assert.deepEqual(n.deathSaves, { s: 0, f: 0 });
  assert.deepEqual(n.created, { 1: 0, 2: 0, 3: 0 });
  assert.throws(() => m.normalize({ ...m.fresh(), exhaustion: 7 }));
  assert.throws(() => m.normalize({ ...m.fresh(), deathSaves: { s: 4, f: 0 } }));
});

test('temporary HP absorb damage first, do not stack, and concentration uses the full hit', () => {
  let s = m.gainTempHp(m.fresh(), 8);
  s = m.gainTempHp(s, 5);
  assert.equal(s.tempHp, 8, 'keeps the higher pool');
  const r = m.damage({ ...s, concentration: 'Web' }, 12);
  assert.equal(r.state.tempHp, 0);
  assert.equal(r.state.hp, 43);
  assert.equal(r.absorbed, 8);
  assert.equal(r.dc, 10);
  assert.equal(m.damage(s, 6).state.hp, 47, 'temp HP soaks a small hit entirely');
  assert.equal(m.adjust({ ...s, hp: 20 }, 'hp', 5).tempHp, 8, 'healing does not touch temp HP');
});

test('dropping to 0, damage at 0 HP, and massive damage follow the death rules', () => {
  const down = m.damage({ ...m.fresh(), hp: 5, concentration: 'Fly' }, 9);
  assert.equal(down.state.hp, 0);
  assert.equal(down.state.concentration, '');
  assert.deepEqual(down.state.deathSaves, { s: 0, f: 0 }, 'falling is not itself a failure');
  assert.equal(m.damage(down.state, 3).state.deathSaves.f, 1);
  assert.equal(m.damage(down.state, 3, { crit: true }).state.deathSaves.f, 2);
  assert.equal(m.damage({ ...m.fresh(), hp: 5 }, 52).dead, true, '47 left over beyond 0 is instant death');
  assert.equal(m.damage({ ...m.fresh(), hp: 5 }, 51).dead, false);
  assert.equal(m.damage({ ...down.state, deathSaves: { s: 3, f: 0 } }, 1).state.deathSaves.s, 0, 'damage ends stability');
});

test('death saves: 1 = two failures, 2–9 failure, 10–19 success, 20 = 1 HP', () => {
  const at0 = { ...m.fresh(), hp: 0 };
  assert.deepEqual(m.deathSave(at0, 1).deathSaves, { s: 0, f: 2 });
  assert.deepEqual(m.deathSave(at0, 9).deathSaves, { s: 0, f: 1 });
  assert.deepEqual(m.deathSave(at0, 10).deathSaves, { s: 1, f: 0 });
  const back = m.deathSave({ ...at0, deathSaves: { s: 2, f: 2 } }, 20);
  assert.equal(back.hp, 1);
  assert.deepEqual(back.deathSaves, { s: 0, f: 0 });
  assert.equal(m.deathStatus({ ...at0, deathSaves: { s: 3, f: 1 } }), 'stable');
  assert.equal(m.deathStatus(m.deathSave({ ...at0, deathSaves: { s: 0, f: 2 } }, 5)), 'dead');
  assert.throws(() => m.deathSave(m.fresh(), 10));
  assert.throws(() => m.deathSave({ ...at0, deathSaves: { s: 0, f: 3 } }, 15));
  assert.deepEqual(m.adjust({ ...at0, deathSaves: { s: 2, f: 1 } }, 'hp', 4).deathSaves, { s: 0, f: 0 }, 'healing clears the tally');
});

test('Exhaustion: −2 to d20 Tests and −5 ft per level, death at 6, one level off per Long Rest', () => {
  assert.deepEqual(m.exhaustionEffects(2), { d20: -4, speed: 20, dead: false });
  assert.equal(m.exhaustionEffects(6).dead, true);
  assert.equal(m.longRest({ ...m.fresh(), exhaustion: 3 }).exhaustion, 2);
  assert.equal(m.longRest(m.fresh()).exhaustion, 0);
  assert.equal(m.rollD20(6, { exhaustion: 2 }, seq(10)).total, 12);
});

test('Hit Dice: d6 + CON (+4), capped at max HP, a Short Rest cost', () => {
  const r = m.spendHitDie({ ...m.fresh(), hp: 20 }, 3);
  assert.equal(r.healed, 7);
  assert.equal(r.state.hp, 27);
  assert.equal(r.state.hitDice, 4);
  assert.equal(m.spendHitDie({ ...m.fresh(), hp: 45 }, 6).state.hp, 47);
  assert.throws(() => m.spendHitDie({ ...m.fresh(), hp: 10, hitDice: 0 }, 3));
  assert.throws(() => m.spendHitDie(m.fresh(), 3), /full/);
});

test('Font of Magic: slot → SP equals slot level; SP → slot costs 2/3/5; created slots vanish on Long Rest', () => {
  let s = { ...m.fresh(), sp: 1 };
  s = m.convertSlot(s, 3);
  assert.equal(s.sp, 4);
  assert.equal(s.slots[3].filter(Boolean).length, 1);
  assert.throws(() => m.convertSlot(s, 2), /exceed/);
  s = m.createSlot({ ...m.fresh(), sp: 5 }, 3);
  assert.equal(s.sp, 0);
  assert.equal(s.created[3], 1);
  assert.equal(s.bonusActionReady, false, 'creating a slot is a Bonus Action');
  assert.equal(m.createSlot({ ...m.fresh(), sp: 5 }, 1).sp, 3);
  assert.equal(m.createSlot({ ...m.fresh(), sp: 5 }, 2).sp, 2);
  assert.throws(() => m.createSlot({ ...m.fresh(), sp: 4 }, 3), /5 SP/);
  assert.throws(() => m.createSlot(m.fresh(), 4));
  assert.equal(m.longRest(s).created[3], 0);
});

test('created slots are spendable, spent first, and counted when no regular slot remains', () => {
  const allSpent = { ...m.fresh(), slots: { 1: [false, false, false, false], 2: [false, false, false], 3: [false, false] }, created: { 1: 0, 2: 0, 3: 1 } };
  assert.equal(m.previewCast(allSpent, 'Fireball').valid, true);
  const cast = m.cast(allSpent, 'Fireball');
  assert.equal(cast.state.created[3], 0);
  assert.match(cast.summary, /created slot/);
  const both = { ...m.fresh(), created: { 1: 0, 2: 0, 3: 1 } };
  const used = m.cast(both, 'Fireball').state;
  assert.equal(used.created[3], 0);
  assert.equal(used.slots[3].filter(Boolean).length, 2, 'regular slots untouched');
  assert.match(m.guidance({ ...allSpent, created: { 1: 0, 2: 0, 3: 0 } }, 'crowd'), /No 3rd-level slot/);
  assert.doesNotMatch(m.guidance(allSpent, 'crowd'), /No 3rd-level slot/);
});

test('Innate Sorcery: Bonus Action, spends a use, two per Long Rest', () => {
  const on = m.activateInnate(m.fresh());
  assert.equal(on.innate, 1);
  assert.equal(on.innateActive, true);
  assert.equal(on.bonusActionReady, false);
  assert.throws(() => m.activateInnate(on), /already/);
  assert.throws(() => m.activateInnate({ ...m.fresh(), innate: 0 }), /No Innate/);
});

test('dice: expressions, advantage, and natural results', () => {
  assert.deepEqual(m.rollDice('2d10+3', seq(4, 9)), { dice: [4, 9], mod: 3, total: 16 });
  assert.equal(m.rollDice('d20 - 1', seq(7)).total, 6);
  assert.throws(() => m.rollDice('fireball'));
  assert.throws(() => m.rollDice('99d6'));
  const adv = m.rollD20(6, { mode: 'adv' }, seq(3, 17));
  assert.equal(adv.kept, 17);
  assert.equal(adv.total, 23);
  assert.equal(m.rollD20(2, { mode: 'dis' }, seq(3, 17)).kept, 3);
  assert.equal(m.rollD20(0, {}, seq(20)).natural, 20);
  assert.equal(m.rollD20(0, {}, seq(1)).natural, 1);
  const live = m.rollDice('3d6');
  assert.ok(live.total >= 3 && live.total <= 18);
});
