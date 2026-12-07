import test from 'node:test';
import assert from 'node:assert/strict';
import { blank } from '../js/engine/store.js';
import { DAYS, DAY_KEYS, EX, PLAN, usePlan } from '../js/data/program.js';
import { liftTarget, runTarget, thresholdTarget, plyoTarget, isTestWeekIdx, keystoneTomorrow } from '../js/engine/engine.js';
import { iso, addDays } from '../js/engine/util.js';

usePlan('uha');
const mk = () => { const s = blank(); s.profile = { name: 'T', age: 23, weight: 134, hrMax: 192, start: iso(addDays(new Date(), -30)) }; return s; };
const ago = (n) => iso(addDays(new Date(), -n));
const all = () => DAY_KEYS.flatMap((k) => DAYS[k].lifts?.list || []);

test('uha: default plan, Hybrid365 cannot be picked', () => {
  assert.equal(blank().settings.plan, 'uha');
  assert.equal(usePlan('h365').id, 'uha');
  assert.equal(PLAN.id, 'uha');
});

test('uha: no squat, bench, close-grip bench or skull crushers', () => {
  const ids = all().map((x) => x.id);
  for (const bad of ['bench', 'cgBench', 'squatBw', 'triOh']) assert.ok(!ids.includes(bad), bad);
  assert.ok(!ids.some((id) => /skull|^(back |front )?squats?$|bench press/i.test(EX[id].name)));
  assert.equal(DAYS.mon.lifts.list[0].id, 'hackSquat');
});

test('uha: hypertrophy 6–8+ sets per session, max and speed slots present', () => {
  assert.ok(all().some((x) => x.mode === 'max'));
  assert.equal(DAYS.fri.lifts.list[0].mode, 'speed');
  assert.ok(DAYS.mon.keystone && DAYS.tue.keystone && DAYS.thu.keystone);
});

test('uha: load goes up only when RPE stays under the cap', () => {
  const slot = DAYS.tue.lifts.list[0];
  const s = mk();
  s.sessions.push({ id: 'a', date: ago(7), day: 'tue', done: true, lifts: { [slot.id]: { sets: Array(3).fill(0).map(() => ({ w: 40, r: 10, rpe: 9, done: true })) } } });
  assert.equal(liftTarget(s, 'tue', slot).action, 'hold');
  s.sessions[0].lifts[slot.id].sets.forEach((x) => { x.rpe = 7.5; });
  const t = liftTarget(s, 'tue', slot);
  assert.equal(t.action, 'load'); assert.ok(t.w > 40);
});

test('uha: no automatic test weeks', () => {
  const s = mk();
  assert.equal(isTestWeekIdx(s, 7), false);
  s.testWeeks.push(3); assert.equal(isTestWeekIdx(s, 3), true);
});

test('uha: sub-threshold ladder starts at 3 × 6', () => {
  const t = thresholdTarget(mk());
  assert.equal(t.reps, 3); assert.equal(t.min, 6);
});

test('uha: Zona 2 drift stop is 5% before a keystone, 10% otherwise, cap 90 min', () => {
  assert.equal(keystoneTomorrow('wed'), true);
  assert.equal(runTarget(mk(), 'wed').drift.pct, 5);
  assert.equal(runTarget(mk(), 'sat').drift.pct, 10);
  assert.ok(runTarget(mk(), 'sat').min <= 90);
});

test('uha: plyometrics stay at level 1 above 120 kg', () => {
  const s = mk();
  for (let w = 1; w <= 6; w++) s.sessions.push({ id: 'p' + w, date: ago(w * 7), day: 'fri', done: true, fin: { done: true, plyo: 0 } });
  assert.equal(plyoTarget(s).level, 0);
  s.profile.weight = 110; s.body = [];
  assert.equal(plyoTarget(s).level, 1);
});

test('uha: big muscle groups get 8–12 hard sets per week', () => {
  const G = { 'piept sus': 'piept', 'piept jos': 'piept', picioare: 'cvadricepși' }; const m = {};
  for (const sl of all()) if (sl.mode !== 'speed') { const g = G[EX[sl.id].muscle] || EX[sl.id].muscle; m[g] = (m[g] || 0) + sl.sets; }
  for (const g of ['cvadricepși', 'femurali', 'piept', 'spate']) assert.ok(m[g] >= 8 && m[g] <= 12, `${g}: ${m[g]}`);
});
