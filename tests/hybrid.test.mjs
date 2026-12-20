import test from 'node:test';
import assert from 'node:assert/strict';
import { blank, migrate } from '../js/engine/store.js';
import { buildWeek, EX, CARDIO, DAY_KEYS, RULES, ADDED, SOURCE, swapOptions, PROBE_DEF } from '../js/data/program.js';
import { phase, dayFor, blocksOf, liftTarget, rmInfo, estFromSet, bwLevel, bwTarget, probeInfo, cardioTarget, plyoLevel, rhrCheck, regulation, weekPlan, nordicDose, fracSets, srpeWeeks, intensitySplit, drillItems, drillPhases, orderSession, liftTitle } from '../js/engine/engine.js';
import { iso, addDays, mondayOf, parseIso } from '../js/engine/util.js';

const MON = iso(mondayOf(new Date(2027, 0, 4)));
const day = (w, d = 0) => iso(addDays(parseIso(MON), (w - 1) * 7 + d));
const mk = (kg = 134) => { const s = blank(); s.profile = { name: 'T', age: 23, weight: kg, height: 200, start: MON }; s.body = [{ date: MON, kg }]; return s; };
const withEvent = (s, weeksOut) => { s.event = { date: day(1 + weeksOut), name: 'Probe', targets: { ...PROBE_DEF } }; return s; };
const ph = (w, s = mk()) => phase(s, day(w));
const allLifts = (W) => DAY_KEYS.flatMap((k) => blocksOf(W[k]).filter((b) => b.type === 'lifts').flatMap((b) => b.list));
const liftOf = (D, id) => blocksOf(D).filter((b) => b.type === 'lifts').flatMap((b) => b.list).find((x) => x.id === id);

test('phases come from the date of the tests: off-camp, pre-camp 12–9 weeks out, camp the last 8, taper the last 14 days', () => {
  assert.equal(ph(3).mode, 'off', 'no date: off-camp');
  const s = withEvent(mk(), 20);
  const modes = [1, 9, 10, 13, 14, 19, 20].map((w) => phase(s, day(w)).mode);
  assert.deepEqual(modes, ['off', 'pre', 'pre', 'camp', 'camp', 'taper', 'taper']);
  assert.ok(phase(s, day(19, 2)).taper && phase(s, day(19, 2)).days <= 14);
  assert.equal(phase(s, day(21, 1)).mode, 'off', 'after the date the plan goes back to off-camp');
});

test('the week: strength and explosiveness in the morning, fighting in the evening, spacing between the hard days', () => {
  const W = buildWeek(ph(2));
  for (const k of DAY_KEYS) {
    assert.ok(!W[k].pm.some((b) => b.type === 'lifts' || b.type === 'drills'), `${k}: no lifting or plyometrics in the evening`);
    assert.ok(!W[k].am.some((b) => b.type === 'fight'), `${k}: no fighting in the morning`);
  }
  assert.ok(liftOf(W.mon, 'hackSquat').main && W.tue.pm.some((b) => b.kind === 'spar'), 'heavy legs Monday morning, sparring Tuesday evening (~34 h)');
  assert.ok(W.thu.am.some((b) => b.kind === 'n4x4'), 'the 4×4 on Thursday, 72 h after Monday');
  const buff = DAY_KEYS.filter((k) => blocksOf(W[k]).some((b) => b.kind === 'buff'));
  assert.deepEqual(buff, ['sat'], 'BUFF at most once a week');
  for (const k of DAY_KEYS) assert.ok(!(blocksOf(W[k]).some((b) => b.kind === 'buff') && blocksOf(W[k]).some((b) => b.kind === 'alactic')), `${k}: sprints never with BUFF`);
  assert.ok(W.sun.rest);
  const z2 = DAY_KEYS.filter((k) => blocksOf(W[k]).some((b) => b.kind === 'z2'));
  assert.ok(z2.length >= 1 && z2.length <= 3);
});

test('prevention: neck twice a week, Nordic twice, Copenhagen; speed and explosiveness every week', () => {
  const ids = allLifts(buildWeek(ph(5))).map((x) => x.id);
  assert.equal(ids.filter((x) => x === 'neck4').length, 2);
  assert.equal(ids.filter((x) => x === 'nordic').length, 2);
  assert.ok(ids.filter((x) => x === 'cae').length >= 2);
  assert.ok(ids.includes('mbRot') && ids.includes('imtp') && ids.includes('kbSwing'));
  const W = buildWeek(ph(5));
  assert.ok(DAY_KEYS.some((k) => blocksOf(W[k]).some((b) => b.type === 'drills' && b.kind === 'speed')));
});

test('Nordic progression: 2 sets in weeks 2–4, 3 from week 5, +2 reps a week until week 6, the lowering slows to 5 s', () => {
  assert.deepEqual([2, 3, 4, 5, 8].map((w) => nordicDose(w).sets), [2, 2, 2, 3, 3]);
  assert.deepEqual([1, 2, 6, 9].map((w) => nordicDose(w).reps), [2, 4, 12, 12]);
  assert.equal(nordicDose(1).ecc, 2); assert.equal(nordicDose(6).ecc, 5);
  const s = mk(); const t = liftTarget(s, liftOf(dayFor(s, day(5)), 'nordic'), day(5));
  assert.equal(t.sets, 3); assert.match(t.note, /2 min/);
});

test('athlete restrictions: no barbell squat, no bench, no skull crushers, no overhead triceps extension', () => {
  for (const w of [1, 9, 14, 20]) {
    const ids = allLifts(buildWeek(phase(withEvent(mk(), 20), day(w)), { pullLevel: 10 })).map((x) => x.id);
    for (const bad of ['bench', 'backSquat', 'squat', 'ohExt', 'skull', 'tate']) assert.ok(!ids.includes(bad));
    assert.ok(ids.includes('hackSquat') && ids.includes('chestPress'));
  }
  for (const [id, e] of Object.entries(EX)) {
    assert.ok(['bb', 'db', 'mc', 'cb', 'bw'].includes(e.kind), id);
    assert.ok(!/bench|skull|front squat|back squat|box squat|overhead.*triceps/i.test(e.name), id);
  }
});

test('strength: calibration first, then shares of the estimated 1RM stopped at ~20% velocity loss', () => {
  const s = mk(); const D = dayFor(s, day(1));
  assert.ok(liftTarget(s, liftOf(D, 'hackSquat'), day(1)).calib);
  assert.equal(Math.round(estFromSet(100, 5, 8)), 123, '5 reps with 2 in reserve ≈ 7 to failure');
  s.sessions.push({ id: 'a', date: day(1), done: true, lifts: { hackSquat: { plan: { type: 'str' }, sets: [{ w: 150, r: 5, rpe: 8, done: true }] } } });
  const info = rmInfo(s, 'hackSquat', day(2));
  assert.equal(info.rm, 185);
  const t = liftTarget(s, liftOf(dayFor(s, day(2)), 'hackSquat'), day(2));
  assert.equal(t.type, 'str'); assert.equal(t.w, 150); assert.deepEqual([t.sets, t.reps[0]], [4, 5]);
  assert.match(t.note, /20%/);
});

test('in camp the main lifts drop to the minimum effective dose: one heavy single and 2 × 3 at 80%', () => {
  const s = withEvent(mk(), 10);
  s.rm.push({ date: day(1), ex: 'trapDl', value: 200 });
  const d = day(4, 4); assert.equal(phase(s, d).mode, 'camp');
  const t = liftTarget(s, liftOf(dayFor(s, d), 'trapDl'), d);
  assert.equal(t.type, 'top'); assert.deepEqual(t.reps, [1, 3, 3]); assert.deepEqual(t.ws, [180, 160, 160]);
  const pre = withEvent(mk(), 12); pre.rm.push({ date: day(1), ex: 'hackSquat', value: 200 });
  const tp = liftTarget(pre, liftOf(dayFor(pre, day(2)), 'hackSquat'), day(2));
  assert.equal(phase(pre, day(2)).mode, 'pre'); assert.equal(tp.w, 170); assert.equal(tp.reps.length, 5, '4 × 4 at 85% and one back-off set');
});

test('hypertrophy: 1–2 in reserve, reps first, then load', () => {
  const s = mk(); const slot = liftOf(dayFor(s, day(2, 2)), 'seatedDb');
  assert.deepEqual([slot.min, slot.max, slot.sets], [8, 12, 3]);
  s.sessions.push({ id: 'a', date: day(1, 2), done: true, lifts: { seatedDb: { sets: [12, 12, 12].map((r) => ({ w: 20, r, rpe: 8, done: true })) } } });
  const t = liftTarget(s, slot, day(2, 2));
  assert.equal(t.w, 22); assert.equal(t.reps[0], 8);
  assert.match(liftTarget(s, liftOf(dayFor(s, day(2, 2)), 'cableLat'), day(2, 2)).note, /0–1/);
});

test('the tests: push-ups, sit-ups and pull-ups three times a week each, never in the same session twice', () => {
  const W = buildWeek(ph(2));
  for (const id of ['pushup', 'situp', 'pullup']) {
    const days = DAY_KEYS.filter((k) => blocksOf(W[k]).some((b) => b.type === 'bw' && b.ids.includes(id)));
    assert.equal(days.length, 3, id);
  }
  assert.ok(!DAY_KEYS.some((k) => blocksOf(W[k]).some((b) => b.type === 'bw' && b.ids.includes('squatBw'))));
});

test('test levels: weekly projection, a max check every 4th week, training sets far from failure', () => {
  const s = mk(); s.tests.push({ date: day(1), ex: 'pushup', value: 40 });
  const L = bwLevel(s, 'pushup', day(3));
  assert.equal(L.level, 44);
  const t = bwTarget(s, 'pushup', day(3, 1));
  assert.equal(t.mode, 'train'); assert.ok(t.per < L.level * 0.75);
  assert.equal(bwTarget(s, 'pushup', day(4, 1)).mode, 'check');
  s.tests.push({ date: day(4, 1), ex: 'pushup', value: 52, check: true });
  assert.ok(bwLevel(s, 'pushup', day(5)).rate > 0.05, 'beating the projection speeds the rate up');
});

test('test targets: the pace needed against the projected pace; camp work is specific; the taper halves the sets', () => {
  const s = withEvent(mk(), 16); s.tests.push({ date: day(1), ex: 'pullup', value: 4 }, { date: day(1), ex: 'situp', value: 62 });
  const P = probeInfo(s, 'pullup', day(2));
  assert.equal(P.target, 10); assert.ok(['ok', 'hard', 'far'].includes(P.state)); assert.ok(P.text.length > 10);
  assert.equal(probeInfo(s, 'situp', day(2)).state, 'done');
  const s2 = withEvent(mk(), 10); s2.tests.push({ date: day(1), ex: 'pushup', value: 40 });
  const camp = ['tue', 'thu', 'sat'].map((k) => bwTarget(s2, 'pushup', iso(addDays(parseIso(day(3)), DAY_KEYS.indexOf(k)))));
  assert.deepEqual(camp.map((x) => x.sets), [5, 3, 3]);
  assert.ok(camp[2].first > camp[1].per, 'the simulation starts with a near-max set');
  const s3 = withEvent(mk(), 6); s3.tests.push({ date: day(1), ex: 'pushup', value: 40 });
  const tp = bwTarget(s3, 'pushup', day(6, 1));
  assert.equal(phase(s3, day(6, 1)).mode, 'taper'); assert.equal(tp.sets, 3);
});

test('morning heart rate or a low recovery score reduces the day: hard sparring becomes technique, intervals Zone 2', () => {
  const s = mk(); const d = day(3, 1);
  assert.equal(regulation(s, d).level, 0);
  s.prs.push({ date: day(3, 0), v: 5 }, { date: d, v: 5 });
  const D = dayFor(s, d);
  assert.equal(D.reduced.level, 1);
  assert.ok(!blocksOf(D).some((b) => b.type === 'fight' && b.kind === 'spar') && blocksOf(D).some((b) => b.type === 'fight' && b.kind === 'tech'));
  const t = mk(); const thu = day(3, 3);
  for (let n = 2; n <= 7; n++) t.rhr.push({ date: iso(addDays(parseIso(thu), -n)), bpm: 55 });
  t.rhr.push({ date: iso(addDays(parseIso(thu), -1)), bpm: 61 }, { date: thu, bpm: 62 });
  assert.ok(rhrCheck(t, thu).alert);
  const T = dayFor(t, thu);
  assert.ok(!blocksOf(T).some((b) => b.kind === 'n4x4' || b.kind === 'alactic'));
  t.sessions.push({ id: 'k', date: thu, day: 'thu', keepPlan: true, lifts: {}, bw: {}, cardio: {}, fight: {}, drills: {} });
  assert.ok(blocksOf(dayFor(t, thu)).some((b) => b.kind === 'n4x4'), 'the athlete can keep the plan');
});

test('conditioning: 4×4 at 90–95% HRmax, BUFF 6 × 2 min, alactic 10 × 6 s on the AirBike above 120 kg, Zone 2 below LT1', () => {
  const s = mk(); const W = weekPlan(s, day(2));
  const b = (k, kind) => blocksOf(W[k]).find((x) => x.kind === kind);
  const n4 = cardioTarget(s, b('thu', 'n4x4'), day(2, 3));
  assert.equal(n4.phases.filter((p) => p.cls === 'work').length, 4);
  assert.ok(n4.phases.filter((p) => p.cls === 'work').every((p) => p.sec === 240));
  const hrMax = Math.round(208 - 0.7 * 23); assert.deepEqual(n4.hr, [Math.round(hrMax * 0.9), Math.round(hrMax * 0.95)]);
  const bf = cardioTarget(s, b('sat', 'buff'), day(2, 5));
  assert.equal(bf.phases.filter((p) => p.cls === 'work').length, 6); assert.ok(bf.phases.filter((p) => p.cls === 'rest').every((p) => p.sec === 180));
  const al = cardioTarget(s, b('thu', 'alactic'), day(2, 3));
  assert.equal(al.machine, 'air'); assert.equal(al.phases.filter((p) => p.cls === 'work').length, 10);
  const light = mk(100); const al2 = cardioTarget(light, blocksOf(weekPlan(light, day(2)).thu).find((x) => x.kind === 'alactic'), day(2, 3));
  assert.equal(al2.machine, 'run');
  const z = cardioTarget(s, b('tue', 'z2'), day(2, 1)); assert.ok(z.min >= 40 && z.min <= 60);
  for (const k of Object.keys(CARDIO)) assert.ok(CARDIO[k].how.length > 20, k);
});

test('fractional sets per muscle group and the session load', () => {
  const s = mk(); const d = day(2, 2);
  s.sessions.push({ id: 'a', date: d, done: true, lifts: { chestPress: { plan: { type: 'str' }, sets: [1, 2, 3, 4].map(() => ({ w: 100, r: 5, done: true })) }, neck4: { plan: { type: 'neck' }, sets: [{ done: true }] } }, srpe: { am: { rpe: 7, min: 60 } }, cardio: { z2: { done: true, min: 45 } }, fight: { spar: { done: true, min: 30 } } });
  const F = Object.fromEntries(fracSets(s, d).map((x) => [x.g, x.sets]));
  assert.equal(F.chest, 4); assert.equal(F.arms, 2); assert.equal(F.shoulders, 2);
  assert.equal(srpeWeeks(s, d).at(-1).load, 420);
  assert.equal(intensitySplit(s, d).pct, 60);
});

test('session order: explosive and isometric work first, heavy strength, hypertrophy, prevention last', () => {
  const W = weekPlan(mk(), day(2));
  const types = blocksOf(W.mon).find((b) => b.type === 'lifts').list.map((x) => x.type);
  assert.deepEqual(types, ['iso', 'str', 'hyp', 'hyp', 'nordic']);
  const thu = W.thu.am.map((b) => b.type + (b.kind ? `:${b.kind}` : ''));
  assert.ok(thu.indexOf('drills:agility') < thu.indexOf('cardio:alactic') && thu.indexOf('cardio:alactic') < thu.indexOf('cardio:n4x4'));
  assert.equal(liftTitle(blocksOf(W.tue).find((b) => b.type === 'lifts')), 'Prevention');
  assert.equal(orderSession([{ type: 'cardio', kind: 'z2' }, { type: 'drills', kind: 'speed' }])[0].type, 'drills');
});

test('weighted pull-ups only once 8 clean pull-ups are there', () => {
  const s = mk(); s.tests.push({ date: day(1), ex: 'pullup', value: 5 });
  assert.ok(liftOf(dayFor(s, day(1, 2)), 'nLatPull'));
  s.tests.push({ date: day(2), ex: 'pullup', value: 9 });
  assert.ok(liftOf(dayFor(s, day(2, 2)), 'wPull'));
});

test('movement key: swaps stay in the pattern, main slots only to primary or braced lifts, and apply to the week', () => {
  assert.ok(swapOptions('trapDl', true).includes('dl'));
  assert.ok(!swapOptions('trapDl', true).includes('rdl'));
  assert.ok(swapOptions('trapDl', false).includes('rdl'));
  const s = mk(); s.swaps.trapDl = 'sumoDl';
  const sumo = liftOf(weekPlan(s, day(2)).fri, 'sumoDl'); assert.ok(sumo && sumo.orig === 'trapDl' && sumo.main);
  assert.ok(liftTarget(s, sumo, day(2, 4)).calib, 'a new main lift starts with calibration');
});

test('kickboxing: tall-fighter combinations rotate weekly and change theme every 4 weeks; sparring has restrictions', () => {
  const tue = (w) => blocksOf(buildWeek(ph(w)).tue).find((b) => b.type === 'fight');
  const a = tue(1).combos.map((x) => x.c); const b = tue(2).combos.map((x) => x.c);
  assert.equal(a.length, 4); assert.deepEqual(a.slice(2), b.slice(0, 2));
  assert.notEqual(tue(1).theme, tue(5).theme);
  assert.equal(tue(2).restrict.length, 2);
});

test('the source is the 2026 review; the former system and nutrition are gone from the training text', () => {
  const text = JSON.stringify([RULES, ADDED, SOURCE]);
  assert.ok(!/Viada|All Rounder|ME\b|TM\b/.test(text));
  assert.match(SOURCE, /2026/);
  const W = buildWeek(ph(2)); const all = JSON.stringify(W);
  assert.ok(!/carbohidra|proteine|cofein|creatin/i.test(all + text), 'no nutrition advice: that is NUTRIX');
});

test('storage: the former training maxes become the first estimated maxes', () => {
  const m = migrate({ tm: [{ date: '2026-12-01', ex: 'trapDl', value: 192 }], prs: [{ date: '2026-12-01', v: 7 }, { v: 'x' }] });
  assert.deepEqual(m.rm, [{ date: '2026-12-01', ex: 'trapDl', value: 200 }]);
  assert.equal(m.prs.length, 1);
});

test('storage migrates unknown input to a clean state', () => {
  const m = migrate({ sessions: [{ date: 1 }], tests: 'x', disc: { nofap: { best: 3 } } });
  assert.deepEqual(m.sessions, []); assert.deepEqual(m.tests, []); assert.equal(m.disc.nofap.best, 3); assert.equal(m.v, 2);
});

import { readiness, loadBalance, progression } from '../js/engine/readiness.js';

test('readiness: a heavy leg day leaves the quads low, and they recover over two to three days', () => {
  const s = mk(); const d = day(2, 4);
  s.sessions.push({ id: 'l', date: d, done: true, lifts: {
    hackSquat: { plan: { type: 'top' }, sets: [1, 2, 3].map(() => ({ w: 140, r: 3, done: true })) },
    legPress: { plan: { type: 'hyp' }, sets: [1, 2, 3].map(() => ({ w: 200, r: 10, done: true })) },
    legExt: { plan: { type: 'hyp' }, sets: [1, 2, 3].map(() => ({ w: 60, r: 12, done: true })) },
  } });
  const t = parseIso(d).getTime() + 10 * 3600e3;
  const r0 = readiness(s, t); const r2 = readiness(s, t + 48 * 3600e3); const r4 = readiness(s, t + 80 * 3600e3);
  assert.ok(r0.groups.quads.r < 50, `quads right after: ${r0.groups.quads.r}`);
  assert.ok(r2.groups.quads.r > r0.groups.quads.r && r4.groups.quads.r === 100);
  assert.equal(r0.groups.chest.r, 100);
  assert.ok(r0.groups.quads.hours > 24 && r0.cns < 100);
});

test('readiness: a morning heart rate above the 7-day mean lowers the nervous-system score', () => {
  const s = mk(); const d = day(3, 2);
  for (let n = 1; n <= 7; n++) s.rhr.push({ date: iso(addDays(parseIso(d), -n)), bpm: 55 });
  s.rhr.push({ date: d, bpm: 60 });
  assert.equal(readiness(s, parseIso(d).getTime() + 7 * 3600e3).cns, 80);
});

test('load balance and progression come from the log', () => {
  const s = mk(); const d = day(2, 3);
  assert.equal(loadBalance(s, d), null);
  s.sessions.push({ id: 'a', date: d, lifts: { trapDl: { plan: { type: 'top' }, sets: [{ done: true }, { done: true }, { done: true }, { done: true }] } }, cardio: { z2: { done: true, min: 10 } } });
  assert.deepEqual([loadBalance(s, d).str, loadBalance(s, d).end], [50, 50]);
  s.rm.push({ date: day(1), ex: 'trapDl', value: 200 });
  s.sessions.push({ id: 'b', date: day(1, 3), done: true, cardio: { n4x4: { done: true, machine: 'air', watts: 250 } } });
  const p = progression(s, day(3));
  assert.ok(p.length >= 3 && p[0].s === 0 && p.some((x) => x.e === 0));
});

import { buildFeed } from '../js/engine/feed.js';

test('feed for NUTRIX: planned days in its kinds, hard intervals and hard sparring marked, partly done lifting in proportion', () => {
  const s = mk(); const mon = day(3); const now = parseIso(day(3, 1)).getTime() + 20 * 3600e3;
  s.sessions.push({ id: 'm', day: 'mon', date: mon, lifts: { hackSquat: { sets: [{ done: true, rpe: 8 }, { done: true, rpe: 9 }, { done: false }] } }, cardio: {}, bw: {}, fight: { tech: { done: true, min: 70, rpe: 6 } }, drills: {} });
  const f = buildFeed(s, now);
  assert.equal(Object.keys(f.days).length, 28);
  const monPlan = f.days[mon].sessions;
  assert.ok(monPlan.some((x) => x.id === 'mon-am-lower-lifts' && x.kind === 'workout' && x.min > 30));
  assert.ok(monPlan.some((x) => x.id === 'mon-pm-f-tech' && x.kind === 'rounds' && x.focus === 'combo'));
  const thu = f.days[day(3, 3)].sessions;
  assert.ok(thu.some((x) => x.id === 'thu-am-c-n4x4-thr' && x.kind === 'run'));
  assert.ok(f.days[day(3, 1)].sessions.some((x) => x.id === 'tue-am-c-z2' && x.kind === 'run'), 'Zone 2 has no suffix');
  assert.ok(f.days[day(3, 4)].sessions.some((x) => x.kind === 'rounds' && x.focus === 'power'), 'Friday hard sparring is a hard fight day');
  assert.ok(f.days[day(3, 6)].rest);
  const lifts = f.log[mon].find((x) => x.block === 'mon-am-lower-lifts');
  const full = monPlan.find((x) => x.id === 'mon-am-lower-lifts').min;
  assert.ok(lifts.min > 0 && lifts.min < full, 'two of many sets is a fraction of the session');
  assert.equal(lifts.rpe, 9);
  assert.equal(f.log[mon].find((x) => x.block === 'mon-pm-f-tech').rpe, 6);
  assert.equal(f.readiness.date, day(3, 1));
  assert.equal(f.phase.mode, 'off');
});

import { normalizeCode } from '../js/engine/cloud.js';

test('link code: typed loosely, read the same; anything else refused', () => {
  assert.equal(normalizeCode('gg8y nhch-zajp qt5n'), 'GG8Y-NHCH-ZAJP-QT5N');
  assert.equal(normalizeCode('GG8YNHCHZAJPQT5N'), 'GG8Y-NHCH-ZAJP-QT5N');
  assert.equal(normalizeCode('GG8Y-NHCH-ZAJP'), null);
  assert.equal(normalizeCode('OO8Y-NHCH-ZAJP-QT5N'), null, 'O and 0 are not in the alphabet');
});

import { sessionTonnage, weeklyTonnage, exerciseHistory, partTiming, setIntervals, trackedExercises } from '../js/engine/track.js';


test('tracking: tonnage, per-exercise history and real times come from the stored sets', () => {
  const t0 = new Date(2027, 0, 4, 18, 0).getTime();
  const s1 = { date: '2027-01-04', started: { am: t0 }, lifts: { dl: { sets: [{ w: 100, r: 5, done: true, at: t0 + 5 * 60000 }, { w: 100, r: 5, done: true, at: t0 + 8 * 60000 }, { w: 100, r: 5, done: false }] } }, bw: { pushup: { sets: [{ r: 20, done: true, at: t0 + 15 * 60000 }] } }, cardio: {}, fight: {}, drills: {} };
  const s2 = { date: '2027-01-11', lifts: { dl: { sets: [{ w: 110, r: 3, done: true }, { w: 105, r: 5, done: true }] } } };
  assert.deepEqual(sessionTonnage(s1), { kg: 1000, sets: 3, reps: 30 });
  const W = weeklyTonnage([s1, s2], '2027-01-12', 2);
  assert.deepEqual(W.map((w) => w.kg), [1000, 855]);
  const H = exerciseHistory([s2, s1], 'dl');
  assert.equal(H.length, 2); assert.equal(H[0].date, '2027-01-04'); assert.equal(H[1].topW, 110); assert.equal(H[1].topR, 3);
  assert.deepEqual(setIntervals(s1), [180]);
  const blocks = [{ key: 'a', type: 'lifts', list: [{ id: 'dl' }] }, { key: 'b', type: 'bw', ids: ['pushup'] }];
  const T = partTiming(blocks, s1, 'am', () => 10);
  assert.deepEqual(T.rows.map((r) => r.real), [8, 7]); assert.equal(T.plan, 20); assert.equal(T.real, 15);
  assert.deepEqual(trackedExercises([s1, s2]), ['dl', 'pushup']);
});

test('coach: RPE 10 brakes, easy main lifts are flagged, the next step is training only', async () => {
  const { coachReview } = await import('../js/engine/coach.js');
  const st = mk(); const date = day(2, 0); const D = dayFor(st, date);
  const lifts = {};
  for (const b of D.am.filter((q) => q.type === 'lifts')) for (const x of b.list) lifts[x.id] = { sets: Array.from({ length: x.sets || 2 }, (_, i) => ({ w: 100, r: 5, rpe: x.id === 'hamCurl' ? 10 : 7, done: true, at: 1e12 + i * 200000 })) };
  st.sessions.push({ id: 'a', date, lifts, bw: {}, cardio: {}, fight: {}, drills: {}, started: { am: 1e12 } });
  const r = coachReview(st, date, 'am', { names: { hamCurl: 'Hamstring Curl' } });
  assert.equal(r.verdict, 'Frânează');
  assert.ok(r.points.some((p) => p.k === 'warn' && p.t.startsWith('Hamstring Curl')));
  assert.ok(r.points.length <= 4 && r.next.length > 10);
  assert.ok(!/proteine|carbohidra|apă|somn de/i.test(r.next), 'no nutrition or sleep advice: that is NUTRIX');
  lifts.hamCurl.sets.forEach((x) => { x.rpe = 7; });
  const ok = coachReview(st, date, 'am');
  assert.notEqual(ok.verdict, 'Frânează');
  assert.equal(coachReview(st, day(2, 6), 'am'), null);
});

test('tools: Brzycki 1RM, plates per side, interval phases, timers on timestamps', async () => {
  const T = await import('../js/engine/tools.js');
  assert.equal(T.oneRm(100, 5).rm, 112.5);
  assert.equal(T.oneRm(100, 15), null);
  assert.equal(T.viadaMax, undefined);
  assert.deepEqual(T.platesFor(100).side, [25, 15]);
  assert.deepEqual(T.platesFor(62.5).side, [20, 1.25]);
  assert.equal(T.platesFor(101).rest, 1);
  assert.equal(T.intervalPhases(20, 10, 8).length, 1 + 8 + 7);
  const sw = T.swToggle(T.swFresh(), 1000);
  assert.equal(T.swElapsed(sw, 61000), 60000);
  assert.equal(T.swElapsed(T.swToggle(sw, 31000), 99999), 30000);
  const cd = T.cdStart(T.cdFresh(60), 0);
  assert.equal(T.cdLeft(cd, 45000), 15);
  assert.equal(T.cdLeft(T.cdPause(cd, 45000), 999999), 15);
});

test('home lines: one a day, the same all day', async () => {
  const { quoteFor, QUOTES } = await import('../js/data/quotes.js');
  assert.equal(quoteFor('2026-12-14'), quoteFor('2026-12-14'));
  assert.ok(QUOTES.every((q) => q.length <= 70));
});

test('plyometrics: 3 drills from different families, the agility set changes every week, no bounds in the first weeks', () => {
  const s = mk();
  const a = drillItems(s, 'agility', day(2, 2)); const b = drillItems(s, 'agility', day(3, 2));
  assert.equal(a.items.length, 3); assert.equal(new Set(a.items.map((x) => x.cat)).size, 3);
  assert.notDeepEqual(a.items.map((x) => x.k), b.items.map((x) => x.k));
  assert.ok(!a.items.some((x) => x.cat === 'bound'));
});

test('plyometrics stay at small hops above 120 kg', () => {
  const s = mk(); assert.equal(plyoLevel(s, day(1)).level, 0);
});

import { GLOSSARY } from '../js/data/glossary.js';
test('the glossary explains every abbreviation the plan shows', () => {
  const terms = GLOSSARY.flatMap((g) => g.items.map(([t]) => t)).join(' | ');
  for (const t of ['LT1', 'Zone 2', '4×4', 'BUFF', 'Alactic', 'RIR', 'RPE', 'VL', 'METD', 'STR', 'TOP', 'HYP', 'BALL', 'ISO', 'NHE', 'CAE', 'PRS', 'sRPE', 'Taper', 'Camp', 'Pre-camp', 'Off-camp', 'Probe', 'KEY', 'AM / PM', 'Lower', 'Upper', 'Prevention']) assert.ok(terms.includes(t), t);
  assert.ok(!/Viada|FTP|MLSS|\bTM\b/.test(terms));
});

import { hasFigure, figureFor } from '../js/ui/figures.js';
import { SUNDAY } from '../js/data/sunday.js';

test('every drill has an animation and an inline timer plan', () => {
  const s = mk();
  for (const kind of ['agility', 'speed']) {
    for (let w = 1; w <= 12; w++) {
      for (const x of drillItems(s, kind, day(w, 2)).items) {
        assert.ok(hasFigure(`drill:${x.k}`), `figura pentru ${x.k}`);
        assert.ok(figureFor(`drill:${x.k}`, false).startsWith('<svg'), x.k);
        const ph = drillPhases(x);
        assert.equal(ph.filter((p) => p.cls === 'work').length, x.sets, x.k);
        assert.equal(ph.length, x.sets * 2 - 1, x.k);
        assert.ok(ph.every((p) => p.sec > 0), x.k);
      }
    }
  }
});

test('the mobility flow is animated move by move', () => {
  for (const m of SUNDAY.flow.moves) assert.ok(hasFigure(m.name), m.name);
});

import { DRILL_GUIDE } from '../js/data/drill-guide.js';
import { DRILL_POSES } from '../js/data/drill-poses.js';
import { guideHtml, guideMap, guideCaption } from '../js/ui/drill-guide.js';


test('every drill has a step-by-step guide; its stills match the animation and its map steps have captions', () => {
  const all = [...new Set(['speed', 'agility'].flatMap((k) => [2, 3, 4, 5, 6, 7, 8, 9].flatMap((w) => drillItems(mk(), k, day(w, 2)).items.map((x) => x.k))))];
  for (const k of [...all, 'ladder', 'ickey', 'hopscotch', 'lines', 'pogo', 'skater', 'slhop', 'askip', 'bskip', 'broad', 'shuffle', 'decel', 'agil', 'mirror']) {
    const G = DRILL_GUIDE[k]; assert.ok(G && G.steps.length >= 3 && G.mistakes.length >= 1 && G.need, k);
    assert.equal(G.frames.length, DRILL_POSES[`drill:${k}`].k.length, k);
    for (const it of G.map?.items ?? []) assert.ok(it.c, k);
    assert.match(guideHtml(k, 'X'), /Cum se face/);
  }
  const N = DRILL_GUIDE.ickey.map.items.length;
  assert.equal((guideMap('ickey', 3).match(/dg-now/g) || []).length, 1);
  assert.equal((guideMap('ickey', 3).match(/dg-was/g) || []).length, 2);
  assert.equal((guideMap('ickey').match(/<animate /g) || []).length, N);
  assert.match(guideCaption('ickey', 3), /Pasul 3 din 9: Dreptul iese afară/);
});
