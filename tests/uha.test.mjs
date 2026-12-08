import test from 'node:test';
import assert from 'node:assert/strict';
import { blank } from '../js/engine/store.js';
import { DAYS, DAY_KEYS, EX, PLAN, PLANS, usePlan } from '../js/data/program.js';
import {
  liftTarget, repTarget, runTarget, thresholdTarget, plyoTarget, isTestWeekIdx, keystoneTomorrow, volumeTarget,
  macroPhase, tmInfo, myZones, dayPlan, weekIndex,
} from '../js/engine/engine.js';
import { iso, addDays, mondayOf, brzycki } from '../js/engine/util.js';

const thisMon = () => mondayOf(new Date());
/** A state whose macrocycle is at week `week` (1–24) today. */
const mk = (week = 1) => {
  const s = blank();
  s.profile = { name: 'T', age: 23, weight: 134, hrMax: 192, start: iso(addDays(thisMon(), -7 * 30)) };
  s.settings.uhaStart = iso(addDays(thisMon(), -7 * (week - 1)));
  return s;
};
const ago = (n) => iso(addDays(new Date(), -n));
const week = (ph) => { usePlan('uha', true, ph); return DAY_KEYS.flatMap((k) => DAYS[k].lifts?.list || []); };
const slot = (day, id) => DAYS[day].lifts.list.find((x) => x.id === id);

test('the guide plan is kept hidden behind Sistemul 2; Hybrid365 too', () => {
  assert.equal(blank().settings.plan, 'sys2');
  assert.equal(usePlan('h365').id, 'sys2');
  assert.equal(usePlan('uha').id, 'sys2');
  assert.equal(usePlan('uha', true).id, 'uha');
  assert.equal(PLAN.id, 'uha'); assert.equal(PLAN.macro, 24);
  assert.ok(PLANS.uha.hidden && PLANS.h365.hidden && !PLANS.sys2.hidden);
});

test('weekly microcycle follows the guide: 3 keystones, rest on Sunday', () => {
  usePlan('uha', true, { block: 1 });
  assert.ok(DAYS.mon.keystone && DAYS.tue.keystone && DAYS.thu.keystone);
  assert.equal(DAYS.mon.drills.kind, 'agility');
  assert.equal(DAYS.tue.sport.kind, 'kb'); assert.equal(DAYS.sat.sport.kind, 'spar'); assert.ok(DAYS.sat.sportFirst);
  assert.ok(DAYS.thu.threshold && DAYS.thu.sprintWarm);
  assert.ok(DAYS.wed.swim && DAYS.wed.run.min === 45 && DAYS.wed.run.max === 60);
  assert.ok(DAYS.sun.recovery && !DAYS.sun.lifts && !DAYS.sun.run);
  assert.deepEqual(DAYS.tue.core.list.map((x) => [x.id, x.sets, !!x.emom]), [['pushup', 5, true]]);
  assert.deepEqual(DAYS.mon.core.list.map((x) => x.id), ['hlr', 'situp']);
});

test('athlete restrictions hold in every block: no squats, no bench, no skull crushers', () => {
  for (const b of [1, 2, 3, 4]) {
    const ids = week({ block: b }).map((x) => x.id);
    for (const bad of ['bench', 'cgBench', 'squatBw', 'triOh']) assert.ok(!ids.includes(bad), `${bad} in block ${b}`);
    assert.ok(ids.includes('hackSquat') && ids.includes('declinePress'));
  }
});

test('strength slots use the guide percentages of TM', () => {
  usePlan('uha', true, { block: 1 });
  assert.deepEqual([slot('mon', 'hackSquat').pct, slot('mon', 'rdl').pct, slot('tue', 'declinePress').pct, slot('tue', 'ohp').pct], [0.85, 0.735, 0.85, 0.75]);
  assert.equal(slot('mon', 'hackSquat').sets, 4);
  assert.ok(EX.ohp && EX.ohp.kind === 'bb');
});

test('macrocycle: 4 blocks of 6 weeks, taper 22–23, test week 24', () => {
  assert.equal(macroPhase(mk(1)).block, 1);
  assert.equal(macroPhase(mk(7)).block, 2);
  assert.equal(macroPhase(mk(13)).block, 3);
  assert.ok(macroPhase(mk(20)).combo);
  assert.ok(macroPhase(mk(22)).taper && macroPhase(mk(23)).taper);
  assert.ok(macroPhase(mk(24)).test);
  assert.equal(macroPhase(mk(25)).week, 1);
  usePlan('uha', true);
  const s = mk(24);
  assert.equal(isTestWeekIdx(s, weekIndex(s)), true);
  assert.equal(isTestWeekIdx(mk(10), weekIndex(mk(10))), false);
  assert.ok(dayPlan(s, 'thu').tests.includes('vt2'));
});

test('block 2 moves sub-threshold to Monday and cuts Friday hypertrophy to 2 sets', () => {
  usePlan('uha', true, { block: 2 });
  assert.ok(DAYS.mon.threshold && !DAYS.mon.lifts);
  assert.equal(slot('thu', 'hackSquat').sets, 2);
  assert.ok(DAYS.fri.lifts.list.every((x) => x.sets === 2));
  usePlan('uha', true, { block: 3 });
  const h = slot('mon', 'hackSquat'); assert.equal(h.pct, 0.9); assert.equal(h.sets * h.min, 6);
  assert.equal(DAYS.wed.run.max, 30);
});

test('TM: Brzycki calibration sets the load; promotion after 3 easier sessions', () => {
  usePlan('uha', true, { block: 1 });
  const s = mk(5); const sl = slot('mon', 'hackSquat');
  assert.equal(liftTarget(s, 'mon', sl).w, null);
  s.bench.push({ date: ago(30), key: 'tmHack', value: Math.round(brzycki(150, 5) * 2) / 2, w: 150, r: 5 });
  const tm = tmInfo(s, 'hackSquat', sl).tm; assert.equal(tm, 169);
  let t = liftTarget(s, 'mon', sl); assert.equal(t.w, 142.5); assert.equal(t.reps.join(), '4,4,4,4');
  for (const d of [21, 14, 7]) s.sessions.push({ id: 'h' + d, date: ago(d), day: 'mon', done: true, lifts: { hackSquat: { plan: { tm, sets: 4, action: 'hold' }, sets: Array(4).fill(0).map(() => ({ w: 142.5, r: 4, rpe: 7, done: true })) } } });
  assert.equal(tmInfo(s, 'hackSquat', sl).tm, tm + 5);
  t = liftTarget(s, 'mon', sl); assert.equal(t.action, 'load'); assert.ok(t.w > 142.5);
});

test('braking rule: RPE 2 over target last time → one set less', () => {
  usePlan('uha', true, { block: 1 });
  const s = mk(3); const sl = slot('tue', 'declinePress');
  s.bench.push({ date: ago(20), key: 'tmDecline', value: 100 });
  s.sessions.push({ id: 'b', date: ago(7), day: 'tue', done: true, lifts: { declinePress: { plan: { tm: 100, sets: 4 }, sets: Array(4).fill(0).map(() => ({ w: 85, r: 3, rpe: 10, done: true })) } } });
  const t = liftTarget(s, 'tue', sl);
  assert.equal(t.action, 'brake'); assert.equal(t.sets, 3);
});

test('taper weeks cut volume, keep intensity', () => {
  usePlan('uha', true, { block: 4 });
  const s = mk(22); s.bench.push({ date: ago(30), key: 'tmHack', value: 160 });
  const t = liftTarget(s, 'mon', slot('mon', 'hackSquat'));
  assert.equal(t.sets, 3); assert.equal(t.w, 135);
  assert.ok(runTarget(s, 'wed').min < 45);
});

test('push-ups: EMOM at ~45% of max, density with 3–4 in reserve; HLR fixed at 10', () => {
  const s = mk(2); s.tests.push({ date: ago(3), ex: 'pushup', value: 40 });
  assert.equal(repTarget(s, 'pushup', 5, { slot: { emom: true } }).per, 18);
  assert.equal(repTarget(s, 'pushup', 4, { slot: { dens: true } }).per, 26);
  assert.equal(repTarget(mk(), 'pushup', 5, { slot: { emom: true } }).mode, 'test');
  assert.equal(repTarget(s, 'hlr', 3, { slot: { fixed: 10 } }).per, 10);
});

test('sub-threshold: 4 × 7 to start, halved in block 3, pace from VT2', () => {
  usePlan('uha', true, { block: 1 });
  let t = thresholdTarget(mk(2)); assert.equal(t.reps, 4); assert.equal(t.min, 7);
  t = thresholdTarget(mk(14)); assert.equal(t.reps, 2);
  const s = mk(2); s.profile.weight = 95; s.bench.push({ date: ago(5), key: 'vt2', value: 300 });
  t = thresholdTarget(s); assert.equal(t.pace5k, 300); assert.deepEqual(t.pace, [319, 326]);
});

test('VT1 and LTHR from calibration replace the formula zones', () => {
  const s = mk(); s.bench.push({ date: ago(2), key: 'vt1', value: 140 }, { date: ago(2), key: 'lthr', value: 165 });
  const z = myZones(s); assert.deepEqual(z.z2, [128, 140]); assert.equal(z.lthr, 165);
});

test('Zona 2 stops at 5% drift before a keystone', () => {
  usePlan('uha', true, { block: 1 });
  assert.equal(keystoneTomorrow('wed'), true);
  assert.equal(runTarget(mk(2), 'wed').drift.pct, 5);
  assert.equal(runTarget(mk(2), 'sat').drift.pct, 10);
});

test('plyometrics stay at level 1 above 120 kg', () => {
  const s = mk();
  for (let w = 1; w <= 6; w++) s.sessions.push({ id: 'p' + w, date: ago(w * 7), day: 'mon', done: true, fin: { done: true, plyo: 0 } });
  assert.equal(plyoTarget(s).level, 0);
  s.profile.weight = 110; s.body = [];
  assert.equal(plyoTarget(s).level, 1);
});

test('volume helper (Hybrid365 Monday) still splits totals', () => {
  const s = mk();
  const t = volumeTarget(s, 'pushup', 200); assert.equal(t.size, 10); assert.equal(t.sets, 20);
});
