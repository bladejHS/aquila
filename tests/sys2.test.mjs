import test from 'node:test';
import assert from 'node:assert/strict';
import { blank } from '../js/engine/store.js';
import { DAYS, DAY_KEYS, PLAN, usePlan } from '../js/data/program.js';
import { liftTarget, repTarget, runTarget, thresholdTarget, isTestWeekIdx, macroPhase, tmInfo, dayPlan, weekIndex, cardioMode, rhrCheck, effectiveDay } from '../js/engine/engine.js';
import { iso, addDays, mondayOf } from '../js/engine/util.js';

const thisMon = () => mondayOf(new Date());
/** A state whose 16-week macrocycle is at week `week` today. */
const mk = (week = 1) => {
  const s = blank();
  s.profile = { name: 'T', age: 23, weight: 134, hrMax: 192, start: iso(addDays(thisMon(), -7 * 30)) };
  s.settings.sys2Start = iso(addDays(thisMon(), -7 * (week - 1)));
  return s;
};
const ago = (n) => iso(addDays(new Date(), -n));
const slot = (day, id) => DAYS[day].lifts.list.find((x) => x.id === id);
const allLifts = () => DAY_KEYS.flatMap((k) => DAYS[k].lifts?.list || []);

test('Sistemul 2 is the default plan with a 16-week macrocycle', () => {
  assert.equal(usePlan('sys2').id, 'sys2');
  assert.equal(PLAN.macro, 16);
  const s = mk(1); assert.equal(macroPhase(s).block, 1);
  assert.equal(macroPhase(mk(5)).block, 2); assert.equal(macroPhase(mk(9)).block, 3); assert.equal(macroPhase(mk(13)).block, 4);
  for (const w of [4, 8, 12]) { const p = macroPhase(mk(w)); assert.ok(p.deload && p.taper); assert.equal(p.volF, 0.6); }
  assert.equal(macroPhase(mk(14)).volF, 0.55);
  assert.ok(macroPhase(mk(16)).test); assert.equal(macroPhase(mk(17)).week, 1);
  const t = mk(16); assert.ok(isTestWeekIdx(t, weekIndex(t))); assert.ok(dayPlan(t, 'mon').tests.includes('tmTrap'));
});

test('weekly structure: keystones Monday and Thursday, rest Sunday', () => {
  usePlan('sys2', false, { block: 1 });
  assert.ok(DAYS.mon.keystone && DAYS.thu.keystone && !DAYS.tue.keystone);
  assert.equal(DAYS.mon.drills.kind, 'agil'); assert.equal(DAYS.mon.post.kind, 'pap'); assert.ok(DAYS.mon.run.bike);
  assert.ok(DAYS.tue.sportFirst && DAYS.tue.lifts); assert.ok(DAYS.wed.threshold); assert.equal(DAYS.thu.sport.kind, 'spar');
  assert.ok(DAYS.fri.liftsFirst && DAYS.fri.run.bike); assert.ok(DAYS.sat.finisher && DAYS.sat.finisher.opt);
  assert.ok(DAYS.sun.recovery && !DAYS.sun.lifts && !DAYS.sun.run);
});

test('push-up and sit-up methods are kept from the previous plan', () => {
  usePlan('sys2', false, { block: 1 });
  assert.deepEqual(DAYS.tue.core.list.map((x) => [x.id, x.sets, !!x.dens]), [['pushup', 4, true]]);
  assert.ok(DAYS.sat.core.list.find((x) => x.id === 'pushup').emom);
  const situpDays = DAY_KEYS.filter((k) => DAYS[k].core?.list.some((x) => x.id === 'situp' && x.sets === 4));
  assert.deepEqual(situpDays, ['mon', 'wed', 'fri']);
  const s = mk(2); s.tests.push({ date: ago(3), ex: 'pushup', value: 40 });
  assert.equal(repTarget(s, 'pushup', 3, { slot: { emom: true } }).per, 18);
  assert.equal(repTarget(s, 'pushup', 4, { slot: { dens: true } }).per, 26);
});

test('athlete restrictions hold in every block', () => {
  for (const b of [1, 2, 3, 4]) {
    usePlan('sys2', false, { block: b });
    const ids = allLifts().map((x) => x.id);
    for (const bad of ['bench', 'cgBench', 'squatBw', 'triOh']) assert.ok(!ids.includes(bad), `${bad} in block ${b}`);
    assert.ok(ids.includes('chestPress') && ids.includes('trapDl'));
  }
});

test('TM percentages and block hypertrophy volume', () => {
  usePlan('sys2', false, { block: 1 });
  assert.deepEqual([slot('mon', 'trapDl').pct, slot('mon', 'hackSquat').pct, slot('thu', 'chestPress').pct, slot('thu', 'tbarRow').pct], [0.8, 0.7, 0.65, 0.65]);
  assert.equal(slot('tue', 'inclineHammer').sets, 4); assert.equal(slot('tue', 'inclineHammer').max, 12);
  usePlan('sys2', false, { block: 2 });
  assert.equal(slot('mon', 'trapDl').pct, 0.865);
  assert.equal(slot('tue', 'inclineHammer').sets, 3); assert.equal(slot('tue', 'inclineHammer').max, 10);
});

test('TM rises at a new block only when the mean RPE fell', () => {
  usePlan('sys2', false, { block: 2 });
  const s = mk(5); const sl = slot('mon', 'trapDl');
  s.bench.push({ date: iso(addDays(thisMon(), -40)), key: 'tmTrap', value: 200 });
  const start = s.settings.sys2Start; const d = (n) => iso(addDays(new Date(start + 'T00:00'), n));
  const add = (date, rpe) => s.sessions.push({ id: date, date, day: 'mon', done: true, lifts: { trapDl: { plan: { tm: 200, sets: 3 }, sets: [{ w: 160, r: 3, rpe, done: true }] } } });
  // block 1 = the 4 weeks before week 5
  add(d(0), 8.5); add(d(7), 8); add(d(14), 7.5); add(d(15), 7.5);
  assert.equal(tmInfo(s, 'trapDl', sl).tm, 205);
  assert.equal(liftTarget(s, 'mon', sl).w, 177.5);
});

test('deload week: 60% of sets, same load; Zona 2 stops at 5% drift on the bike', () => {
  usePlan('sys2', false, { block: 1 });
  const s = mk(4); s.bench.push({ date: ago(30), key: 'tmHack', value: 200 });
  const t = liftTarget(s, 'mon', slot('mon', 'hackSquat'));
  assert.equal(t.sets, 4); assert.equal(t.w, 140);
  const r = runTarget(mk(2), 'mon');
  assert.equal(r.mode, 'bike'); assert.equal(r.drift.pct, 5);
  assert.equal(thresholdTarget(mk(2)).reps, 5); assert.equal(thresholdTarget(mk(2)).min, 5);
  assert.equal(cardioMode(mk(2)).mode === 'bike' || cardioMode(mk(2)).mode === 'incline', true);
});

test('morning heart rate: 2 days ≥ +5 over the 7-day mean → Zona 2 today, the week moves by 24 h', () => {
  usePlan('sys2', false, { block: 1 });
  const s = mk(2); const d = (n) => iso(addDays(new Date(), -n));
  for (const n of [8, 7, 6, 5, 4, 3, 2]) s.rhr.push({ date: d(n), bpm: 55 });
  s.rhr.push({ date: d(1), bpm: 61 }, { date: d(0), bpm: 60 });
  const r = rhrCheck(s, d(0)); assert.equal(r.base, 55); assert.ok(r.alert);
  s.rhr = s.rhr.filter((x) => x.date !== d(1)); s.rhr.push({ date: d(1), bpm: 58 });
  assert.ok(!rhrCheck(s, d(0)).alert);
  // a Tuesday shift: Tuesday = Zona 2, Wednesday = Tuesday's plan, Sunday = Saturday's plan
  const mon = thisMon(); const day = (i) => iso(addDays(mon, i));
  s.shifts = [day(1)];
  assert.equal(effectiveDay(s, day(0)), 'mon'); assert.equal(effectiveDay(s, day(1)), 'z2');
  assert.equal(effectiveDay(s, day(2)), 'tue'); assert.equal(effectiveDay(s, day(6)), 'sat');
  assert.equal(effectiveDay(s, iso(addDays(mon, 7))), 'mon');
  assert.equal(DAYS.z2.run.min, 35); assert.ok(runTarget(s, 'z2').mode === 'bike');
});

test('compressed 5-day variant: Hack Squat and Hamstring Curl move to Monday, Friday is free', () => {
  usePlan('sys2', false, { block: 1, compressed: true });
  const ids = DAYS.mon.lifts.list.map((x) => x.id);
  assert.ok(ids.includes('hackVol') && ids.includes('hamCurl'));
  assert.equal(DAYS.mon.lifts.list.find((x) => x.id === 'hackVol').sets, 3);
  assert.ok(DAYS.fri.recovery && !DAYS.fri.lifts && !DAYS.fri.run);
  usePlan('sys2', false, { block: 1 });
  assert.ok(DAYS.fri.lifts);
});
