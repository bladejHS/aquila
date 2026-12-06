import test from 'node:test';
import assert from 'node:assert/strict';
import { blank } from '../js/engine/store.js';
import { DAYS } from '../js/data/program.js';
import { liftTarget, repTarget, runTarget, thresholdTarget, readiness, amrapTarget, conditioningPick, sessionPrs } from '../js/engine/engine.js';
import { coachInsights, weeklyReport } from '../js/engine/coach.js';
import { isTestWeekIdx, hrStatus, dayPlan } from '../js/engine/engine.js';
import { iso, addDays } from '../js/engine/util.js';

const mk = () => { const s = blank(); s.profile = { name: 'T', age: 23, weight: 134, hrMax: 192, start: iso(addDays(new Date(), -30)) }; return s; };
const ago = (n) => iso(addDays(new Date(), -n));
const benchSlot = DAYS.mon.lifts.list[0];

test('lift: no history → start', () => {
  const t = liftTarget(mk(), 'mon', benchSlot);
  assert.equal(t.action, 'start'); assert.equal(t.sets, 4); assert.deepEqual(t.reps, [6, 6, 6, 6]);
});

test('lift: all top of range → add load, reset reps', () => {
  const s = mk();
  s.sessions.push({ id: 'a', date: ago(7), day: 'mon', done: true, lifts: { bench: { sets: Array(4).fill(0).map(() => ({ w: 80, r: 8, done: true })) } } });
  const t = liftTarget(s, 'mon', benchSlot);
  assert.equal(t.action, 'load'); assert.equal(t.w, 82.5); assert.deepEqual(t.reps, [6, 6, 6, 6]);
});

test('lift: within range → +1 rep per set, same load', () => {
  const s = mk();
  s.sessions.push({ id: 'a', date: ago(7), day: 'mon', done: true, lifts: { bench: { sets: [8, 7, 6, 6].map((r) => ({ w: 80, r, done: true })) } } });
  const t = liftTarget(s, 'mon', benchSlot);
  assert.equal(t.action, 'reps'); assert.equal(t.w, 80); assert.deepEqual(t.reps, [8, 8, 7, 7]);
});

test('lift: two failing sessions → reset −10%', () => {
  const s = mk();
  for (const d of [7, 14]) s.sessions.push({ id: 'x' + d, date: ago(d), day: 'mon', done: true, lifts: { bench: { sets: [6, 5, 4, 4].map((r) => ({ w: 100, r, done: true })) } } });
  const t = liftTarget(s, 'mon', benchSlot);
  assert.equal(t.action, 'reset'); assert.equal(t.w, 90);
});

test('lift: friday slot estimated from monday e1RM', () => {
  const s = mk();
  s.sessions.push({ id: 'a', date: ago(4), day: 'mon', done: true, lifts: { csRow: { sets: [10, 10, 10].map((r) => ({ w: 30, r, done: true })) } } });
  const t = liftTarget(s, 'fri', DAYS.fri.lifts.list.find((x) => x.id === 'csRow'));
  assert.equal(t.action, 'start'); assert.ok(t.w >= 28 && t.w <= 34, String(t.w));
});

test('chest swaps: Wed Pec Deck, Fri Decline + Hammer, sets unchanged', () => {
  assert.deepEqual(DAYS.wed.lifts.list.map((x) => x.id).slice(0, 2), ['wPull', 'pecDeck']);
  assert.equal(DAYS.wed.lifts.list[1].sets, 4);
  const fri = DAYS.fri.lifts.list;
  assert.equal(fri[0].id, 'declinePress'); assert.equal(fri[0].sets, 5); assert.equal(fri[0].max, 5);
  assert.equal(fri[2].id, 'hammerPress'); assert.equal(fri[2].sets, 4);
});

test('lift: red readiness drops a set and 10%', () => {
  const s = mk();
  s.sessions.push({ id: 'a', date: ago(7), day: 'mon', done: true, lifts: { bench: { sets: [8, 7, 6, 6].map((r) => ({ w: 80, r, done: true })) } } });
  const t = liftTarget(s, 'mon', benchSlot, { ready: { zone: 'red' } });
  assert.equal(t.sets, 3); assert.equal(t.w, 72.5);
});

test('core weekly: HLR 5 +2, plank 45 +10 s', () => {
  const s = mk(); s.profile.start = ago(15);
  assert.equal(repTarget(s, 'hlr', 2).per, 5); assert.equal(repTarget(s, 'plank', 2).per, 45);
  s.sessions.push({ id: 'c1', date: ago(14), day: 'fri', done: true, core: { hlr: { sets: [{ r: 5, done: true }] } } });
  s.sessions.push({ id: 'c2', date: ago(7), day: 'fri', done: true, core: { hlr: { sets: [{ r: 7, done: true }] } } });
  assert.equal(repTarget(s, 'hlr', 2).per, 9); assert.equal(repTarget(s, 'plank', 2).per, 45);
});

test('sit-ups: test max, 60%, +2/week when all sets hit, cap 70%, retest after 3 weeks', () => {
  const s = mk(); s.profile.start = ago(20);
  assert.equal(repTarget(s, 'situp', 4).mode, 'test');
  s.sessions.push({ id: 't', date: ago(20), day: 'mon', done: true, core: { situp: { test: true, t: 18, sets: [{ r: 30, done: true }, { r: 18, done: true }, { r: 18, done: true }, { r: 18, done: true }] } } });
  const four = (r) => [r, r, r, r].map((x) => ({ r: x, done: true }));
  assert.equal(repTarget(s, 'situp', 4).per, 18);
  s.sessions.push({ id: 'a', date: ago(14), day: 'thu', done: true, core: { situp: { t: 18, sets: four(18) } } });
  s.sessions.push({ id: 'b', date: ago(7), day: 'mon', done: true, core: { situp: { t: 20, sets: four(20) } } });
  assert.equal(repTarget(s, 'situp', 4).per, 21); // cap 70% of 30
  s.sessions.find((x) => x.id === 't').date = ago(22);
  assert.equal(repTarget(s, 'situp', 4).mode, 'test');
});

test('ab days: sit-ups Mon/Thu x4, HLR Mon/Fri, plank Thu/Fri', () => {
  assert.deepEqual(DAYS.mon.core.list.map((x) => x.id), ['hlr', 'situp']);
  assert.deepEqual(DAYS.thu.core.list.map((x) => x.id), ['situp', 'plank']);
  assert.deepEqual(DAYS.fri.core.list.map((x) => x.id), ['hlr', 'plank']);
  for (const d of ['mon', 'thu', 'fri']) for (const x of DAYS[d].core.list) assert.equal(x.sets, x.id === 'situp' ? 4 : 2);
});

test('run: +5 min after easy week, capped', () => {
  const s = mk();
  s.sessions.push({ id: 'r', date: ago(7), day: 'mon', done: true, run: { done: true, min: 30, rpe: 4 } });
  assert.equal(runTarget(s, 'mon').min, 35);
  s.sessions.push({ id: 'r2', date: ago(6), day: 'sat', done: true, run: { done: true, min: 85, rpe: 3 } });
  assert.equal(runTarget(s, 'sat').min, 70); // săptămână de forță (S5): plafonul alergării lungi 90 → 70 (Bompa)
  s.profile.start = ago(7); assert.equal(runTarget(s, 'sat').min, 90); // hipertrofie: duratele din program
});

test('run: out of zone holds duration', () => {
  const s = mk();
  s.sessions.push({ id: 'r', date: ago(7), day: 'mon', done: true, run: { done: true, min: 30, hr: 175, rpe: 5 } });
  assert.equal(runTarget(s, 'mon').min, 30);
});

test('threshold ladder advances and regresses', () => {
  const s = mk();
  s.sessions.push({ id: 't', date: ago(7), day: 'tue', done: true, thr: { done: true, level: 0, rpe: 7, even: true } });
  assert.equal(thresholdTarget(s).reps, 5);
  s.sessions.push({ id: 't2', date: ago(1), day: 'tue', done: true, thr: { done: true, level: 1, rpe: 9 } });
  assert.equal(thresholdTarget(s).level, 0);
});

test('readiness zones', () => {
  assert.equal(readiness({ sleep: 5, energy: 5, sore: 1, stress: 1 }).zone, 'green');
  assert.equal(readiness({ sleep: 1, energy: 2, sore: 5, stress: 4 }).zone, 'red');
});

test('amrap: 3 stations without pull-ups, target grows ≥3 reps', () => {
  const s = mk();
  s.sessions.push({ id: 'b', date: ago(7), day: 'wed', done: true, cond: { opt: 'B', done: true, rounds: 4, reps: 12, per: 10, n: 3 } });
  const a = amrapTarget(s);
  assert.deepEqual(a.stations, ['squatBw', 'pushup', 'situp']);
  assert.equal(a.target, 132 + 7); assert.equal(a.scaling, null);
});

test('conditioning rotates weekly', () => {
  const s = mk(); s.profile.start = iso(new Date());
  assert.equal(conditioningPick(s), 'A2');
  s.settings.condMode = 'B'; assert.equal(conditioningPick(s), 'B');
});

test('PR detection + coach runs', () => {
  const s = mk();
  s.sessions.push({ id: 'a', date: ago(7), day: 'mon', done: true, lifts: { bench: { sets: [{ w: 80, r: 8, done: true }] } } });
  const n = { id: 'b', date: ago(0), day: 'mon', done: true, lifts: { bench: { sets: [{ w: 85, r: 8, done: true }] } } };
  s.sessions.push(n);
  assert.equal(sessionPrs(s, n).length, 1);
  assert.ok(coachInsights(s).length > 0);
});

test('reduced (deload) sessions are not a progression baseline', () => {
  const s = mk();
  s.sessions.push({ id: 'n', date: ago(14), day: 'mon', done: true, lifts: { bench: { sets: [8, 7, 6, 6].map((r) => ({ w: 80, r, done: true })) } } });
  s.sessions.push({ id: 'd', date: ago(7), day: 'mon', done: true, lifts: { bench: { plan: { action: 'deload' }, sets: [6, 6].map((r) => ({ w: 72.5, r, done: true })) } } });
  assert.equal(liftTarget(s, 'mon', benchSlot).w, 80);
});

test('dumbbell isolation rounds to its own increment', () => {
  const s = mk();
  const slot = DAYS.mon.lifts.list.find((x) => x.id === 'latRaise');
  s.sessions.push({ id: 'l', date: ago(7), day: 'mon', done: true, lifts: { latRaise: { sets: [15, 15, 15].map((r) => ({ w: 12, r, done: true })) } } });
  assert.equal(liftTarget(s, 'mon', slot).w, 13);
});

test('threshold holds when RPE missing', () => {
  const s = mk();
  s.sessions.push({ id: 't', date: ago(7), day: 'tue', done: true, thr: { done: true, level: 2 } });
  assert.equal(thresholdTarget(s).level, 2);
});

test('test week every 8th week, manual on/off', () => {
  const s = mk();
  assert.equal(isTestWeekIdx(s, 7), true); assert.equal(isTestWeekIdx(s, 6), false);
  s.testSkip.push(7); assert.equal(isTestWeekIdx(s, 7), false);
  s.testWeeks.push(2); assert.equal(isTestWeekIdx(s, 2), true);
});

test('hr status in/above/below range', () => {
  assert.equal(hrStatus(150, [115, 134]).k, 'hi'); assert.equal(hrStatus(120, [115, 134]).k, 'in'); assert.equal(hrStatus(100, [115, 134]).d, 15);
});

test('weekly report counts done and marked-missed days', () => {
  const s = mk(); s.profile.start = ago(14);
  const r0 = weeklyReport(s, 0);
  s.sessions.push({ id: 'a', date: r0.from, day: 'mon', done: true, lifts: {}, core: {}, run: { done: true, min: 30, hr: 150 } });
  s.sessions.push({ id: 'b', date: r0.from.replace(/..$/, (d) => String(+d + 1).padStart(2, '0')), day: 'tue', done: false, lifts: {}, core: {}, missed: { reason: 'Boală' } });
  const r = weeklyReport(s, 0);
  assert.equal(r.done, 1); assert.ok(r.fix.some((x) => /Boală|boală/.test(x))); assert.ok(r.fix.some((x) => /Zona 2/.test(x)));
});

test('cardio mode: run under 120 kg, low impact from 120 kg', async () => {
  const { cardioMode } = await import('../js/engine/engine.js');
  const s = mk(); s.profile.height = 200;
  assert.equal(cardioMode(s).level, 2); // 134 kg
  assert.equal(cardioMode(s, { hard: true }).mode, 'bike');
  assert.equal(cardioMode(s).mode, 'incline');
  assert.match(cardioMode(s).back, /120 kg/);
  s.profile.weight = 119; assert.equal(cardioMode(s).mode, 'run');
  s.profile.injuries = ['knee']; assert.equal(cardioMode(s).mode, 'run'); assert.ok(cardioMode(s).note);
  assert.equal(cardioMode(s, { ready: { pain: true } }).mode, 'bike');
  s.profile.weight = 120; assert.equal(cardioMode(s).level, 2);
  s.profile.weight = 85; s.settings.cardio = 'bike'; assert.equal(cardioMode(s).mode, 'bike');
});

test('readiness: illness below neck forces rest', async () => {
  const { readiness } = await import('../js/engine/engine.js');
  const r = readiness({ sleep: 5, energy: 5, sore: 1, stress: 1, mood: 5, ill: 'below' }, mk());
  assert.equal(r.rest, true); assert.equal(r.zone, 'red');
});

test('load stats: sRPE and monotony', async () => {
  const { loadStats } = await import('../js/engine/engine.js');
  const s = mk(); s.profile.start = iso(new Date());
  const l = loadStats(s, 0); assert.equal(l.total, 0);
});

test('xp: levels, session xp, badges', async () => {
  const { levelOf, sessionXp, earnedBadges } = await import('../js/engine/xp.js');
  assert.equal(levelOf(0).level, 1); assert.equal(levelOf(500).level, 2); assert.equal(levelOf(1499).level, 2); assert.equal(levelOf(1500).level, 3);
  const s = { done: true, lifts: { bench: { sets: [{ done: true }, { done: true }, { done: false }] } }, core: {}, run: { done: true }, prs: [{ text: 'x' }], readiness: {} };
  assert.equal(sessionXp(s).total, 100 + 10 + 20 + 50 + 25);
  const st = mk(); st.xp = 0; st.badges = {}; st.races = []; st.bench = []; st.chal = {}; st.chalManual = {}; st.disc = { nofap: { start: null, best: 0, resets: [] }, dopa: { started: null, days: {} } };
  st.sessions.push({ id: 'a', date: ago(1), day: 'mon', done: true, lifts: {}, core: {}, prs: [{ text: 'pr' }] });
  const b = earnedBadges(st); assert.ok(b.includes('first') && b.includes('pr1'));
});

import { phaseOf, rirTarget, restFor, adjustSets, setAdj, reentry, otAlarm, intensityDist, relStrength, blockReport, isDeload } from '../js/engine/engine.js';
import { zones } from '../js/engine/util.js';
const at = (weeksIn) => { const s = blank(); s.profile = { name: 'T', age: 23, weight: 134, hrMax: 192, liftExp: '<1', start: iso(addDays(new Date(), -7 * weeksIn)) }; return s; };

test('block of 8: S1–S4 hypertrophy, S5–S6 strength, S7 auto deload, S8 test', () => {
  assert.equal(phaseOf(at(0)).key, 'hyp'); assert.equal(phaseOf(at(4)).key, 'str'); assert.equal(phaseOf(at(6)).key, 'deload'); assert.equal(phaseOf(at(7)).key, 'test');
  assert.ok(isDeload(at(6))); const s = at(6); s.deloadSkip = [6]; assert.ok(!isDeload(s));
});
test('RIR: compounds never below 2 for beginners, accessories 3 → 1, deload 4', () => {
  assert.equal(rirTarget(at(0), 'bench'), 3); assert.equal(rirTarget(at(5), 'bench'), 2);
  const adv = at(5); adv.profile.liftExp = '3+'; assert.equal(rirTarget(adv, 'bench'), 1);
  assert.equal(rirTarget(at(5), 'latRaise'), 1); assert.equal(rirTarget(at(6), 'bench'), 4);
});
test('rest by role: main 150 s (hyp) / 180 s (strength), accessory 90 s, isolation 60 s', () => {
  assert.equal(restFor(at(0), 'bench'), 150); assert.equal(restFor(at(4), 'bench'), 180); assert.equal(restFor(at(0), 'csRow'), 90); assert.equal(restFor(at(0), 'latRaise'), 60);
});
test('sets: +1 when e1RM rises without grinding, capped per day, reset next block', () => {
  const s = at(1); const d = (n) => iso(addDays(new Date(), -n));
  s.sessions.push({ id: 'a', date: d(7), day: 'mon', done: true, lifts: { bench: { sets: [8, 7, 6, 6].map((r) => ({ w: 80, r, done: true })) } } });
  const sess = { id: 'b', date: d(0), day: 'mon', done: false, lifts: { bench: { sets: [8, 8, 7, 7].map((r) => ({ w: 80, r, rpe: 8, done: true })) } } };
  s.sessions.push(sess); const out = adjustSets(s, sess);
  assert.deepEqual(out, [{ id: 'bench', d: 1 }]); assert.equal(setAdj(s, 'mon', 'bench'), 1);
  assert.equal(liftTarget(s, 'mon', benchSlot).sets, 5);
  // Wednesday already has 27 sets > cap 25 → no added sets there
  const w = DAYS.wed.lifts.list; assert.ok(w.reduce((a, x) => a + x.sets, 0) > 25);
});
test('re-entry after ≥10 days off: one set less, −10%', () => {
  const s = mk(); s.sessions.push({ id: 'a', date: ago(20), day: 'mon', done: true, lifts: { bench: { sets: [8, 7, 6, 6].map((r) => ({ w: 80, r, done: true })) } } });
  assert.ok(reentry(s)); const t = liftTarget(s, 'mon', benchSlot, { reentry: true });
  assert.equal(t.sets, 3); assert.equal(t.w, 72.5);
});
test('LTHR zones (Friel) replace Karvonen after the test', () => {
  const z = zones(192, 60, 160); assert.equal(z.src, 'lthr'); assert.deepEqual(z.z2, [130, 142]); assert.deepEqual(z.thr, [152, 160]);
});
test('overtraining alarm, intensity distribution, relative strength, block report', () => {
  const s = mk(); const d = (n) => iso(addDays(new Date(), -n));
  const sess = (id, n, w, srpe) => ({ id, date: d(n), day: 'mon', done: true, srpe, lifts: { bench: { sets: [6, 6, 6, 6].map((r) => ({ w, r, done: true })) } } });
  s.sessions.push(sess('a', 21, 100, 7), sess('b', 13, 90, 9), sess('c', 6, 80, 9), sess('e', 1, 70, 9));
  assert.ok(otAlarm(s).on);
  s.sessions.push({ id: 'r', date: d(2), day: 'sat', done: true, run: { done: true, min: 80 } }, { id: 't', date: d(3), day: 'tue', done: true, thr: { done: true, totalMin: 20 } });
  assert.equal(intensityDist(s).pct, 80);
  assert.equal(relStrength(150, 134), Math.round(150 * Math.pow(134, -0.67) * 100) / 100);
  assert.ok(blockReport(s, 0));
});

import { PLANS, usePlan, DAY_KEYS } from '../js/data/program.js';
import { aerobicEff } from '../js/engine/engine.js';
test('run volume: weekly increases capped at ~10% of last week (min 10 min)', () => {
  const s = mk(); s.profile.start = ago(21); s.settings.plan = 'h365';
  const mon = (n) => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) - n * 7); return iso(d); };
  const plus = (base, k) => { const d = new Date(base + 'T00:00'); d.setDate(d.getDate() + k); return iso(d); };
  const lw = mon(1);
  s.sessions.push({ id: 'a', date: plus(mon(2), 0), day: 'mon', done: true, run: { done: true, min: 30, rpe: 3 } });
  s.sessions.push({ id: 'b', date: plus(lw, 0), day: 'mon', done: true, run: { done: true, min: 30, rpe: 3 } }, { id: 'c', date: plus(lw, 3), day: 'thu', done: true, run: { done: true, min: 30, rpe: 3 } });
  // last week = 60 min → allowance 10 min; this week Monday already +10 → Thursday gets no increase
  const cur = mon(0); s.sessions.push({ id: 'd', date: cur, day: 'mon', done: true, run: { done: true, min: 40, rpe: 3 } });
  const t = runTarget(s, 'thu', { date: plus(cur, 3) });
  assert.equal(t.min, 30);
});
test('aerobic efficiency: speed normalised to mid-Z2 heart rate, per modality', () => {
  const s = mk();
  s.sessions.push({ id: 'a', date: ago(14), day: 'mon', done: true, run: { done: true, min: 60, km: 6, hr: 150, mode: 'incline' } });
  s.sessions.push({ id: 'b', date: ago(7), day: 'mon', done: true, run: { done: true, min: 60, km: 6.3, hr: 148, mode: 'incline' } });
  const e = aerobicEff(s, 'incline'); assert.equal(e.length, 2); assert.ok(e[1].v > e[0].v);
  assert.equal(aerobicEff(s, 'run').length, 0);
});
import { cardioCycle } from '../js/engine/engine.js';
test('push-up finisher on every upper day of Hybrid365, progressed toward max', () => {
  const upper = (p) => DAY_KEYS.filter((k) => /upper/i.test(PLANS[p].days[k].lifts?.label || ''));
  for (const p of ['h365']) {
    const ks = upper(p); assert.ok(ks.length >= 2, p);
    for (const k of ks) assert.equal(PLANS[p].days[k].pushFin?.id, 'pushup', `${p} ${k}`);
    for (const k of DAY_KEYS.filter((x) => !ks.includes(x))) assert.equal(PLANS[p].days[k].pushFin, undefined, `${p} ${k}`);
  }
  const s = mk(); s.tests.push({ date: ago(10), ex: 'pushup', value: 30 });
  assert.equal(repTarget(s, 'pushup', 3).per, 18);
  s.sessions.push({ id: 'p', date: ago(3), day: 'mon', done: true, core: { pushup: { t: 18, sets: [18, 18, 18].map((r) => ({ r, done: true })) } } });
  assert.equal(repTarget(s, 'pushup', 3).per, 19);
});

test('cardio cycle: 8 weeks, runs grow ≤10%/week, strength weeks capped, deload lower, test week last', () => {
  const s = blank(); s.profile = { name: 'T', age: 23, weight: 134, hrMax: 192, start: iso(addDays(new Date(), 0)) };
  const rows = cardioCycle(s);
  assert.equal(rows.length, 8);
  assert.ok(rows[0].now); assert.ok(rows[7].test);
  assert.equal(rows[6].phase, 'deload');
  for (let i = 1; i < 4; i++) { assert.ok(rows[i].z2 >= rows[i - 1].z2); assert.ok(rows[i].z2 - rows[i - 1].z2 <= Math.max(10, rows[i - 1].z2 * 0.1)); }
  const capStr = DAY_KEYS.filter((k) => DAYS[k].run).reduce((a, k) => a + Math.max(DAYS[k].run.min, Math.round(DAYS[k].run.max * 0.8 / 5) * 5), 0);
  assert.ok(rows[4].z2 <= capStr && rows[5].z2 <= capStr);
  assert.ok(rows[6].z2 < rows[5].z2);
  assert.ok(rows[3].thr && rows[3].thr !== rows[0].thr);
});

test('strict book plan: 4-day upper/lower, one quality run, every muscle twice, nothing from Hybrid365, engine and coach run on it', () => {
  usePlan('strict');
  try {
    const days = DAY_KEYS.map((k) => DAYS[k]);
    assert.equal(days.filter((d) => d.lifts).length, 4);
    assert.equal(days.filter((d) => d.threshold || d.conditioning).length, 1);
    assert.equal(days.filter((d) => d.run).length, 3);
    for (const d of days) { if (d.lifts) assert.ok(d.lifts.list.reduce((a, x) => a + x.sets, 0) <= 25); assert.equal(d.finisher, undefined); assert.equal(d.pushFin, undefined); }
    for (const k of DAY_KEYS) assert.notEqual(DAYS[k], PLANS.h365.days[k], k);
    const perMuscle = {};
    for (const d of days) for (const x of d.lifts?.list || []) (perMuscle[x.id] ||= []).push(d.n);
    for (const id of ['hamCurl', 'calf', 'legPress', 'csRow', 'rdl']) assert.ok(perMuscle[id].length >= 2, id);
    const s = mk(); s.settings.plan = 'strict';
    assert.equal(liftTarget(s, 'mon', DAYS.mon.lifts.list[0]).sets, 4);
    assert.ok(runTarget(s, 'sat').min >= 50);
    assert.ok(coachInsights(s).length > 0); assert.ok(weeklyReport(s, 0));
    assert.equal(cardioCycle(s).length, 8);
  } finally { usePlan('h365'); }
});

import { compInfo, prepList, specSession, compProgress, isDeloadIdx, weekIndex, eventTarget, drill, runGate } from '../js/engine/engine.js';
test('competition: phases, events first 2–3×/week, specific work, simulation 3 weeks out, taper', () => {
  try {
    const s = mk(); const inDays = (n) => iso(addDays(new Date(), n));
    usePlan('strict');
    assert.equal(compInfo(s), null); assert.deepEqual(prepList(s, DAYS.tue), []);
    s.comp = { date: inDays(120), targets: { pushup: 70 } };
    const ci = compInfo(s); assert.equal(ci.phase, 'gen'); assert.equal(ci.week, 'gen'); assert.equal(ci.targets.situp, 60); assert.equal(ci.targets.row1500, 360);
    usePlan('strict', 'gen');
    const per = {}; for (const k of DAY_KEYS) for (const x of prepList(s, DAYS[k])) per[x.id] = (per[x.id] || 0) + 1;
    for (const id of ['pushup', 'situp', 'squatBw', 'hang', 'pullup', 'dip', 'bench50']) assert.ok(per[id] >= 2, id);
    assert.ok(per.pushup >= 3 && per.situp >= 3);
    // no max yet → first set is a test; with a max → a max set without rest + volume
    assert.equal(prepList(s, DAYS.mon)[0].t.mode, 'test');
    s.tests.push({ date: ago(2), ex: 'pushup', value: 50 }, { date: ago(2), ex: 'pullup', value: 3 });
    const mx = eventTarget(s, 'pushup', 'max'); assert.equal(mx.rows[0], 50);
    const vol = eventTarget(s, 'pushup', 'vol'); assert.ok(vol.rows.every((r) => r === 30) && vol.rows.length >= 3);
    assert.deepEqual(eventTarget(s, 'pullup', 'lad').rows, [2, 2, 2, 2, 2, 2]);
    assert.equal(specSession(s), null); assert.ok(drill(s, 'sprint')); assert.equal(drill(s, 'chipper'), null);
    assert.match(drill(s, 'jump').title, /fără impact/); // 134 kg: no impact
    s.comp.date = inDays(40); assert.equal(compInfo(s).phase, 'spec'); usePlan('strict', 'spec');
    assert.ok(specSession(s).steps.length >= 3);
    const lifts = (w) => DAY_KEYS.reduce((a, k) => a + (w[k].lifts?.list.reduce((b, x) => b + x.sets, 0) || 0), 0);
    assert.ok(lifts(DAYS) <= lifts(PLANS.strict.comp.gen) * 0.7);
    const wc = weekIndex(s, s.comp.date);
    assert.ok(isTestWeekIdx(s, wc - 3)); assert.ok(!isTestWeekIdx(s, wc - 1)); assert.ok(isDeloadIdx(s, wc - 1) && isDeloadIdx(s, wc));
    s.comp.date = inDays(6); assert.equal(compInfo(s).phase, 'taper'); assert.equal(eventTarget(s, 'pushup', 'vol', {}).rows.length, 2);
    const pu = compProgress(s).find((x) => x.key === 'pushup'); assert.equal(pu.pct, 71);
    s.bench.push({ date: ago(2), key: 'row1500', value: 380 });
    assert.equal(compProgress(s).find((x) => x.key === 'row1500').best, 380);
    assert.equal(runGate(s).now, false);
  } finally { usePlan('h365'); }
});
