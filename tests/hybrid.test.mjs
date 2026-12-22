import test from 'node:test';
import assert from 'node:assert/strict';
import { blank, migrate } from '../js/engine/store.js';
import { buildWeek, buildSelection, EX, CARDIO, DAY_KEYS } from '../js/data/program.js';
import { phase, dayFor, blocksOf, liftTarget, tmInfo, tmFromSet, bwLevel, bwTarget, cardioTarget, ftpInfo, plyoLevel, rhrCheck, runInfo, budget, deloadSuggest, weekPlan } from '../js/engine/engine.js';
import { swapOptions } from '../js/data/program.js';
import { coachReview } from '../js/engine/coach.js';
import * as M2 from '../js/engine/m2.js';
import { programOf, chosenProgram } from '../js/engine/engine.js';
import { iso, addDays, mondayOf, parseIso } from '../js/engine/util.js';

const MON = iso(mondayOf(new Date(2027, 0, 4)));
const day = (w, d = 0) => iso(addDays(parseIso(MON), (w - 1) * 7 + d));
const mk = (kg = 134) => { const s = blank(); s.profile = { name: 'T', age: 23, weight: kg, height: 200, start: MON }; s.body = [{ date: MON, kg }]; return s; };
const ph = (w) => phase(mk(), day(w));
const allLifts = (W) => DAY_KEYS.flatMap((k) => blocksOf(W[k]).filter((b) => b.type === 'lifts').flatMap((b) => b.list));

test('16-week macrocycle: 4 blocks of 4, the 4th week of each block is a deload', () => {
  assert.deepEqual([ph(1).block, ph(5).block, ph(9).block, ph(13).block], [1, 2, 3, 4]);
  assert.ok(ph(4).deload && ph(8).deload && ph(16).deload && !ph(3).deload);
  assert.equal(ph(17).week, 1); assert.equal(ph(17).cycle, 2);
  assert.equal(phase(mk(), iso(addDays(parseIso(MON), -10))).week, 1);
});

test('strength in the morning, fighting and cardio in the evening', () => {
  const W = buildWeek(ph(2));
  for (const k of DAY_KEYS) {
    assert.ok(!W[k].am.some((b) => b.type === 'fight'), `${k}: fight in the morning`);
    assert.ok(!W[k].am.some((b) => b.type === 'cardio' && b.kind !== 'sprint'), `${k}: cardio in the morning`);
    assert.ok(!W[k].pm.some((b) => b.type === 'lifts'), `${k}: lifts in the evening`);
  }
  assert.ok(W.tue.pm.some((b) => b.type === 'fight') && W.thu.pm.some((b) => b.type === 'fight' && b.kind === 'spar'));
  assert.ok(W.sun.rest);
  const doubles = DAY_KEYS.filter((k) => W[k].am.length && W[k].pm.length);
  assert.ok(doubles.length >= 2);
});

test('athlete restrictions: no barbell squat, no bench, no skull crushers', () => {
  for (const w of [1, 4, 6, 14]) {
    const ids = allLifts(buildWeek(ph(w))).map((x) => x.id);
    for (const bad of ['bench', 'cgBench', 'backSquat', 'squat', 'triOh', 'skull']) assert.ok(!ids.includes(bad));
    assert.ok(ids.includes('hackSquat') && ids.includes('machRow') && !ids.includes('tbarRow'));
  }
  for (const [id, e] of Object.entries(EX)) assert.ok(['bb', 'db', 'mc', 'cb', 'bw'].includes(e.kind), id);
});

test('deload week swaps ME for SKILL and drops the anaerobic intervals', () => {
  const hack = (w) => allLifts(buildSelection(ph(w))).find((x) => x.id === 'hackSquat');
  assert.equal(hack(4).type, 'skill'); assert.equal(hack(4).pct, 0.75);
  assert.ok(!buildWeek(ph(4)).mon.pm.some((b) => b.kind === 'ana'));
  assert.equal(hack(2).pct, 0.88);
});

test('TM: calibration first, then percentages; it rises after a clean block', () => {
  const s = mk(); const slot = allLifts(buildSelection(ph(1))).find((x) => x.id === 'hackSquat');
  assert.ok(liftTarget(s, slot, day(1)).calib);
  assert.equal(tmFromSet(150, 5), 165);
  s.tm.push({ date: day(1, -3), ex: 'hackSquat', value: 160 });
  assert.equal(liftTarget(s, slot, day(1)).w, 135);
  for (const w of [1, 2, 3]) {
    const p = allLifts(buildSelection(ph(w))).find((x) => x.id === 'hackSquat');
    s.sessions.push({ id: String(w), date: day(w), day: 'mon', done: true, lifts: { hackSquat: { plan: { type: 'me', sets: p.sets, reps: p.reps, rpe: p.rpe }, sets: Array.from({ length: p.sets }, () => ({ w: 140, r: p.reps, rpe: 8, done: true })) } } });
  }
  assert.equal(tmInfo(s, 'hackSquat', day(5)).tm, 165);
  assert.equal(tmInfo(s, 'hackSquat', day(3)).tm, 160);
});

test('hypertrophy: reps first, then load, with no dumbbell cap', () => {
  const s = mk(); const slot = { id: 'biCurl', type: 'hyp', sets: 3, min: 10, max: 12, rpe: 9 };
  s.sessions.push({ id: 'a', date: day(1, 1), done: true, lifts: { biCurl: { plan: {}, sets: [10, 10, 10].map((r) => ({ w: 14, r, rpe: 8, done: true })) } } });
  assert.deepEqual(liftTarget(s, slot, day(2, 1)).reps, [11, 11, 11]);
  s.sessions.push({ id: 'b', date: day(2, 1), done: true, lifts: { biCurl: { plan: {}, sets: [12, 12, 12].map((r) => ({ w: 30, r, rpe: 8, done: true })) } } });
  const t = liftTarget(s, slot, day(3, 1)); assert.equal(t.w, 32); assert.deepEqual(t.reps, [10, 10, 10]);
});

test('bodyweight levels: weekly projection, adaptive rate, a check in deload weeks', () => {
  const s = mk();
  assert.equal(bwTarget(s, 'pushup', day(1)).mode, 'test');
  s.tests.push({ date: day(1), ex: 'pushup', value: 40 });
  assert.equal(bwLevel(s, 'pushup', day(1)).level, 40);
  assert.equal(bwLevel(s, 'pushup', day(2)).level, 42);
  assert.equal(bwLevel(s, 'pushup', day(3)).level, 44);
  const t2 = bwTarget(s, 'pushup', day(2, 1)); assert.equal(t2.mode, 'train'); assert.equal(t2.per, Math.round(42 * 0.62));
  assert.equal(bwTarget(s, 'pushup', day(4, 1)).mode, 'check');
  s.tests.push({ date: day(4, 1), ex: 'pushup', value: 52, check: true });
  assert.ok(bwLevel(s, 'pushup', day(6)).rate > 0.05);
  s.tests.push({ date: day(1), ex: 'pullup', value: 3 });
  assert.equal(bwLevel(s, 'pullup', day(5)).level, 4);
});

test('cardio: threshold test first, then watts; the threshold rises after 3 easy sessions', () => {
  const s = mk(); const W = buildWeek(ph(7)); const nt = blocksOf(W.fri).find((b) => b.kind === 'nt');
  assert.ok(cardioTarget(s, nt, day(6, 2)).test);
  s.ftp.push({ date: day(5), machine: nt.machine, value: 200 });
  const t = cardioTarget(s, nt, day(6, 2)); assert.deepEqual(t.watts, [180, 188]); assert.equal(t.structure, '6 × 6 min');
  for (const n of [1, 2, 3]) s.sessions.push({ id: 'c' + n, date: day(5, n), done: true, cardio: { nt: { done: true, machine: nt.machine, rpe: 6, all: true } } });
  assert.equal(ftpInfo(s, nt.machine, day(6)).ftp, 204);
  const sprint = blocksOf(W.mon).find((b) => b.kind === 'sprint');
  assert.equal(cardioTarget(mk(134), sprint, day(6)).machine, 'run');
  const hurt = mk(134); hurt.sessions.push({ id: 'h', date: day(5, 6), done: true, cardio: { z2: { done: true, machine: 'run', pain: true } } });
  assert.equal(cardioTarget(hurt, sprint, day(6)).machine, 'air');
  assert.equal(CARDIO.nt.levels.length, 4);
});

test('plyometrics move up after 4 weeks at a level, at any body weight', () => {
  const s = mk(134);
  for (let w = 1; w <= 6; w++) s.sessions.push({ id: 'p' + w, date: day(w), done: true, drills: { speed: { done: true, level: 0 } } });
  assert.equal(plyoLevel(s, day(7)).level, 1);
});

test('morning heart rate up two days running turns the day into easy Zone 2', () => {
  const s = mk(); const d = day(2, 1);
  for (let n = 2; n <= 8; n++) s.rhr.push({ date: iso(addDays(parseIso(d), -n)), bpm: 55 });
  s.rhr.push({ date: iso(addDays(parseIso(d), -1)), bpm: 61 }, { date: d, bpm: 62 });
  assert.ok(rhrCheck(s, d).alert);
  const D = dayFor(s, d); assert.ok(D.easy); assert.equal(D.replaced, buildWeek(ph(2)).tue.title);
});

test('storage migrates unknown input to a clean state', () => {
  const m = migrate({ sessions: [{ date: 1 }], tests: 'x', disc: { nofap: { best: 3 } } });
  assert.deepEqual(m.sessions, []); assert.deepEqual(m.tests, []); assert.equal(m.disc.nofap.best, 3); assert.equal(m.v, 2);
});

test('kickboxing: tall-fighter combinations rotate weekly and change theme per block', () => {
  const tue = (w) => blocksOf(buildWeek(ph(w)).tue).find((b) => b.type === 'fight');
  const a = tue(1).combos.map((x) => x.c); const b = tue(2).combos.map((x) => x.c);
  assert.equal(a.length, 4); assert.deepEqual(a.slice(2), b.slice(0, 2));
  assert.notEqual(tue(1).theme, tue(5).theme);
  assert.equal(tue(4).combos.length, 3);
  const spar = blocksOf(buildWeek(ph(2)).thu).find((x) => x.type === 'fight');
  assert.equal(spar.restrict.length, 2);
});

import { readiness, loadBalance, progression } from '../js/engine/readiness.js';

test('readiness: a heavy leg day leaves the quads low, and they recover over two to three days', () => {
  const s = mk(); const d = day(2, 4);
  s.sessions.push({ id: 'l', date: d, done: true, lifts: {
    hackSquat: { plan: { type: 'me' }, sets: [1, 2, 3].map(() => ({ w: 140, r: 3, done: true })) },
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
  s.sessions.push({ id: 'a', date: d, lifts: { trapDl: { plan: { type: 'me' }, sets: [{ done: true }, { done: true }, { done: true }, { done: true }] } }, cardio: { z2: { done: true, min: 10 } } });
  assert.deepEqual([loadBalance(s, d).str, loadBalance(s, d).end], [50, 50]);
  s.tm.push({ date: day(1), ex: 'trapDl', value: 160 }); s.ftp.push({ date: day(1), machine: 'row', value: 200 });
  const p = progression(s, day(3));
  assert.ok(p.length >= 3 && p[0].s === 0 && p[0].e === 0);
});

import { buildFeed } from '../js/engine/feed.js';

test('feed for NUTRIX: planned days in its kinds, partly done lifting counts in proportion', () => {
  const s = mk(); const mon = day(3); const now = parseIso(day(3, 1)).getTime() + 20 * 3600e3;
  s.sessions.push({ id: 'm', day: 'mon', date: mon, lifts: { trapDl: { sets: [{ done: true, rpe: 8 }, { done: true, rpe: 9 }, { done: false }] } }, cardio: { ana: { done: true, min: 30 } }, bw: {}, fight: {}, drills: {} });
  const f = buildFeed(s, now);
  assert.equal(Object.keys(f.days).length, 28);
  const monPlan = f.days[mon].sessions;
  assert.ok(monPlan.some((x) => x.id === 'mon-am-lower-lifts' && x.kind === 'workout' && x.min > 30));
  assert.ok(monPlan.some((x) => x.id === 'mon-pm-c-ana-thr' && x.kind === 'run'));
  assert.ok(f.days[day(3, 3)].sessions.some((x) => x.kind === 'rounds' && x.focus === 'power'), 'Thursday sparring is a hard fight day');
  assert.ok(f.days[day(3, 6)].rest);
  const lifts = f.log[mon].find((x) => x.block === 'mon-am-lower-lifts');
  const full = monPlan.find((x) => x.id === 'mon-am-lower-lifts').min;
  assert.ok(lifts.min > 0 && lifts.min < full, 'two of many sets is a fraction of the session');
  assert.equal(lifts.rpe, 9);
  assert.equal(f.log[mon].find((x) => x.block === 'mon-pm-c-ana-thr').min, 30);
  assert.equal(f.readiness.date, day(3, 1));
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

test('coach: RPE 10 brakes, easy main lifts are flagged for promotion, the next step looks at tomorrow', async () => {
  const { coachReview } = await import('../js/engine/coach.js');
  const st = mk(); const date = day(2, 0); const D = dayFor(st, date);
  const lifts = {};
  for (const b of D.am.filter((q) => q.type === 'lifts')) for (const x of b.list) lifts[x.id] = { sets: Array.from({ length: x.sets }, (_, i) => ({ w: 100, r: 5, rpe: x.id === 'hamCurl' ? 10 : 7, done: true, at: 1e12 + i * 200000 })) };
  st.sessions.push({ id: 'a', date, lifts, bw: {}, cardio: {}, fight: {}, drills: {}, started: { am: 1e12 } });
  const r = coachReview(st, date, 'am', { names: { hamCurl: 'Hamstring Curl' } });
  assert.equal(r.verdict, 'Frânează');
  assert.ok(r.points.some((p) => p.k === 'warn' && p.t.startsWith('Hamstring Curl')));
  assert.ok(r.points.length <= 4 && r.next.length > 10);
  lifts.hamCurl.sets.forEach((x) => { x.rpe = 7; });
  const ok = coachReview(st, date, 'am');
  assert.notEqual(ok.verdict, 'Frânează');
  assert.equal(coachReview(st, day(2, 6), 'am'), null);
});

test('tools: Brzycki 1RM, plates per side, interval phases, timers on timestamps', async () => {
  const T = await import('../js/engine/tools.js');
  assert.equal(T.oneRm(100, 5).rm, 112.5);
  assert.equal(T.oneRm(100, 5).tm, 101.5);
  assert.equal(T.oneRm(100, 15), null);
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

test('running as in the book: Zone 2 and the long run continuous, the first block starts at 30 minutes', () => {
  const s = mk(134); const z2 = { type: 'cardio', kind: 'z2', machine: 'run', level: 0 }; const lsd = { type: 'cardio', kind: 'lsd', machine: 'run', level: 0 };
  const a = cardioTarget(s, z2, day(1, 2)); const b = cardioTarget(s, lsd, day(1, 5));
  assert.deepEqual([a.min, a.phases.length, b.min, b.phases.length], [30, 1, 30, 1]);
  assert.equal(cardioTarget(s, { ...lsd, level: 1 }, day(6, 5)).min, 60);
});

test('12-minute run test: vVO2 = km × 5, threshold 88%; done in the deload week, fresh', () => {
  const s = mk(); s.runTests.push({ date: day(1), km: 2 });
  const R = runInfo(s, day(2)); assert.equal(R.vvo2, 10); assert.equal(R.thr, 8.8); assert.equal(R.thrPace, '6:49');
  const lsd = { type: 'cardio', kind: 'lsd', machine: 'run', level: 0 };
  assert.equal(cardioTarget(mk(), lsd, day(4, 5)).test, 'run');
  assert.ok(!cardioTarget(mk(), lsd, day(3, 5)).test);
});

test('movement key: swaps stay in the pattern, heavy slots only to primary or braced lifts, and apply to the week', () => {
  assert.ok(swapOptions('trapDl', true).includes('dl'));
  assert.ok(!swapOptions('trapDl', true).includes('rdl'));
  assert.ok(swapOptions('trapDl', false).includes('rdl'));
  // the one exception is a contest event: the 50 kg bench, fixed and never offered as a swap
  assert.ok(EX.bench50.only && EX.bench50.fix === 50);
  for (const k of Object.keys(EX)) if (k !== 'bench50') assert.ok(!/bench|skull|front squat|back squat|box squat/i.test(EX[k].name), k);
  for (const k of Object.keys(EX)) for (const o of swapOptions(k, false)) assert.ok(!EX[o].only, `${k} -> ${o}`);
  const s = mk(); s.settings.program = 'selection'; s.swaps.trapDl = 'sumoDl';
  const W = weekPlan(s, day(2)); const ids = blocksOf(W.mon).filter((b) => b.type === 'lifts').flatMap((b) => b.list);
  const sumo = ids.find((x) => x.id === 'sumoDl'); assert.ok(sumo && sumo.orig === 'trapDl' && sumo.tm);
  assert.ok(liftTarget(s, sumo, day(2)).calib, 'a new heavy lift starts with calibration');
});

test('weekly budget: a bucket rising over 10% is flagged', () => {
  const s = mk();
  s.sessions.push({ id: 'a', date: day(2, 2), cardio: { z2: { done: true, min: 40 } } });
  s.sessions.push({ id: 'b', date: day(3, 2), cardio: { z2: { done: true, min: 60 } } });
  const B = budget(s, day(3, 3)); assert.equal(B.cur.sub, 60); assert.equal(B.prev.sub, 40); assert.ok(B.over.includes('sub'));
});

test('early light week: two fatigue signals suggest it, accepting it makes the week a deload; a test date tapers the week before', () => {
  const s = mk(); const d = day(2, 3);
  for (let n = 0; n < 7; n++) s.rhr.push({ date: iso(addDays(parseIso(d), -n - 1)), bpm: 55 });
  for (let n = 0; n < 4; n++) { const x = iso(addDays(parseIso(d), -n)); s.rhr = s.rhr.filter((q) => q.date !== x); s.rhr.push({ date: x, bpm: 62 }); }
  s.sessions.push({ id: 'c1', date: day(2, 0), coach: { am: { verdict: 'Frânează' } } }, { id: 'c2', date: day(2, 1), coach: { am: { verdict: 'Frânează' } } });
  const sg = deloadSuggest(s, d); assert.ok(sg && sg.why.length >= 2);
  s.deloads.push(sg.mon); assert.ok(phase(s, d).deload);
  const e = mk(); e.event = { date: day(6, 2), name: 'Selecție' };
  assert.ok(phase(e, day(5, 3)).taper && phase(e, day(5, 3)).deload && !phase(e, day(5, 1)).deload);
});

test('coach: strength before sprints gets the potentiation tip', () => {
  const s = mk(); s.settings.program = 'selection'; const d = day(2); const D = dayFor(s, d);
  const me = blocksOf(D).find((b) => b.type === 'lifts').list.find((x) => x.type === 'me');
  const t0 = parseIso(d).getTime() + 8 * 3600e3;
  s.sessions.push({ id: 'q', day: 'mon', date: d, lifts: { [me.id]: { plan: { type: 'me' }, sets: [{ done: true, w: 100, r: 4, rpe: 8, at: t0 }, { done: true, w: 100, r: 3, rpe: 8.5, at: t0 + 2e5 }, { done: true, w: 100, r: 2, rpe: 9, at: t0 + 4e5 }] } }, cardio: { sprint: { done: true, at: t0 + 9e5 } }, bw: {}, fight: {}, drills: {} });
  const c = coachReview(s, d, 'am');
  assert.ok(c.points.some((p) => /potențare/.test(p.t)) || c.points.length === 4, 'pap');
});

import { paceChart } from '../js/engine/engine.js';
import { viadaMax } from '../js/engine/tools.js';

test('pace chart: 75–125% of the threshold speed, converted back to min/km', () => {
  const s = mk(); s.runTests.push({ date: day(1), km: 2 });
  const P = paceChart(s, day(2)); assert.equal(P.length, 11);
  assert.equal(P.find((x) => x.pct === 100).pace, '6:49'); assert.equal(P[0].kmh, 6.6);
  assert.equal(paceChart(mk(), day(2)), null);
});

test('Viada training max: the book example (165 lb × 6 at E) gives ~224 true max, 96% training max', () => {
  const R = viadaMax(165, 6, 1);
  assert.equal(R.D, 182); assert.equal(R.E, 190); assert.ok(Math.abs(R.G - 224.3) < 0.6); assert.equal(R.tm, 215);
  assert.equal(viadaMax(100, null).G, null);
});

import { buildRunner, PROGRAMS } from '../js/data/program.js';
import { strengthDose, outputs, talkTestPhases, orderSession, liftTitle, HYP_MAX_SETS } from '../js/engine/engine.js';
import { hypReps } from '../js/engine/readiness.js';

test('the split: Tuesday has only technique, Wednesday is easy before Thursday sparring, Friday has NT or MLSS+', () => {
  for (const w of [5, 6]) {
    const W = buildWeek(ph(w));
    assert.ok(!W.tue.pm.some((b) => b.type === 'cardio'));
    assert.ok(W.wed.pm.every((b) => b.kind === 'z2') && !W.wed.keystone && W.thu.keystone);
    assert.ok(!W.thu.pm.some((b) => b.type === 'cardio'));
    assert.ok(W.fri.pm.some((b) => b.kind === (w % 2 ? 'nt' : 'mlss')));
  }
});

test('three programs, every lift exists, Selection has carries and sprints from different starts, no ruck', () => {
  for (const [k, P] of Object.entries(PROGRAMS)) for (const w of [2, 4]) {
    const W = P.build(ph(w));
    for (const d of DAY_KEYS) for (const b of blocksOf(W[d])) if (b.type === 'lifts') for (const x of b.list) assert.ok(EX[x.id], `${k} ${d} ${x.id}`);
  }
  const S = buildSelection(ph(2)); const all = DAY_KEYS.flatMap((d) => blocksOf(S[d]));
  assert.ok(!all.some((b) => b.kind === 'ruck')); assert.ok(all.some((b) => b.kind === 'sprint' && b.starts));
  assert.ok(blocksOf(S.mon).find((b) => b.type === 'lifts').list.some((x) => EX[x.id].grp === 'carry'));
  const s = mk(); s.settings.program = 'runner'; assert.ok(blocksOf(dayFor(s, day(2, 2))).filter((b) => b.kind === 'nt').length === 2);
});


test('Zona 2 after a leg day is a third shorter; running pain moves easy runs to the bike', () => {
  const s = mk(); const z2 = { type: 'cardio', kind: 'z2', machine: 'bike', level: 1 };
  const fri = cardioTarget(s, z2, day(2, 4)); const wed = cardioTarget(s, z2, day(2, 2));
  assert.ok(fri.min < wed.min);
  s.sessions.push({ id: 'p', date: day(2, 1), cardio: { z2: { done: true, machine: 'run', pain: true } } });
  assert.equal(cardioTarget(s, { type: 'cardio', kind: 'lsd', machine: 'auto', level: 0 }, day(2, 5)).machine, 'bike');
});

test('strength dose, effective hypertrophy reps (~4 a set) and absolute vs relative output', () => {
  const s = mk(); const d = day(2, 2);
  s.sessions.push({ id: 'a', date: day(2, 0), lifts: { trapDl: { plan: { type: 'me' }, sets: [{ done: true, r: 3 }, { done: true, r: 3 }] }, legPress: { plan: { type: 'hyp' }, sets: [{ done: true, r: 10 }, { done: true, r: 10 }, { done: true, r: 10 }] } } });
  s.sessions.push({ id: 'b', date: day(2, 2), lifts: { rdl: { plan: { type: 'de' }, sets: Array.from({ length: 5 }, () => ({ done: true, r: 3 })) } } });
  const h = strengthDose(s, d).find((x) => x.g === 'hinge'); assert.deepEqual([h.heavy, h.speed, h.days, h.ok], [6, 15, 2, true]);
  assert.equal(hypReps(s, d).find((x) => x.g === 'quads').reps, 12);
  s.ftp.push({ date: day(1), machine: 'row', value: 201 }); s.profile.goalKg = 110;
  const o = outputs(s, d).rows[0]; assert.equal(o.wkg, 1.5); assert.equal(o.wkgGoal, 1.83);
  assert.ok(talkTestPhases('bike').length > 20);
});

import { drillItems } from '../js/engine/engine.js';

test('hard hard, easy easy: cardio levels stay at the book\'s level after the first block', () => {
  const lv = (w) => Object.fromEntries(blocksOf(buildWeek(ph(w)).fri).concat(blocksOf(buildWeek(ph(w)).mon)).filter((b) => b.type === 'cardio').map((b) => [b.kind, b.level]));
  assert.deepEqual(lv(6).ana, lv(14).ana); assert.equal(lv(14).sprint, 0);
  assert.equal(blocksOf(buildWeek(ph(6)).sat).find((b) => b.kind === 'lsd').level, blocksOf(buildWeek(ph(14)).sat).find((b) => b.kind === 'lsd').level);
});

test('every session: at most 8 hypertrophy sets at 8–10 reps; speed and heavy work before hypertrophy; easy cardio last', () => {
  const s = mk();
  for (const w of [2, 6]) for (const k of DAY_KEYS) {
    const D = weekPlan(s, day(w))[k];
    for (const part of [D.am, D.pm]) {
      for (const b of part.filter((x) => x.type === 'lifts')) {
        const thigh = b.list.filter((x) => x.type === 'hyp' && !['calf', 'bi', 'tri'].includes(EX[x.id].grp));
        assert.ok(thigh.reduce((a, x) => a + x.sets, 0) <= HYP_MAX_SETS, `${k} hyp sets`);
        assert.ok(thigh.every((x) => x.min === 8 && x.max === 10));
        const firstHyp = b.list.findIndex((x) => x.type === 'hyp'); if (firstHyp >= 0) assert.ok(b.list.slice(firstHyp).every((x) => x.type === 'hyp'), `${k} order`);
      }
      const i = part.findIndex((b) => b.type === 'lifts'); const sp = part.findIndex((b) => b.kind === 'sprint' || b.type === 'drills');
      if (i >= 0 && sp >= 0) assert.ok(sp < i, `${k}: speed after lifts`);
    }
  }
  const o = orderSession([{ type: 'cardio', kind: 'z2' }, { type: 'lifts', list: [] }, { type: 'drills' }]);
  assert.deepEqual(o.map((b) => b.type), ['drills', 'lifts', 'cardio']);
});

test('lifting blocks are named in English from what is in them', () => {
  const W = weekPlan(mk(), day(6));
  assert.equal(liftTitle(blocksOf(W.mon).find((b) => b.type === 'lifts')), 'Lower Strength & Hypertrophy');
  assert.equal(liftTitle(blocksOf(W.thu).find((b) => b.type === 'lifts')), 'Upper Strength & Hypertrophy');
  assert.match(W.mon.title, /^[A-Za-z ·]+$/);
});

test('running intervals as the book prints them: sprints in metres, NT as 1200 m at 90%', () => {
  const r = mk(110); for (let w = 1; w <= 6; w++) r.sessions.push({ id: 'r' + w, date: day(w, 5), done: true, cardio: { lsd: { done: true, machine: 'run', min: 40 } } });
  r.runTests = [{ date: day(6), km: 2.4 }];
  const sp = cardioTarget(r, { type: 'cardio', kind: 'sprint', machine: 'air', level: 0 }, day(7));
  assert.equal(sp.machine, 'run'); assert.equal(sp.structure, '12 sprinturi'); assert.match(sp.note, /50 m/);
  const st = cardioTarget(r, { type: 'cardio', kind: 'sprint', machine: 'air', level: 1, starts: true }, day(7));
  assert.match(st.note, /flotare|patru sprijine/);
  const nt = cardioTarget(r, { type: 'cardio', kind: 'nt', machine: 'auto', level: 1 }, day(7));
  assert.equal(nt.structure, '6 × 1200 m');
});

test('test day: the day is the event only; the Selection medley comes in the last 6 weeks', () => {
  const s = mk(); s.event = { date: day(8, 5), name: 'Selecția', type: 'selection', min: 240 };
  const D = dayFor(s, day(8, 5)); assert.equal(D.title, 'Test Day'); assert.equal(D.am[0].type, 'event'); assert.equal(D.am[0].min, 240);
  s.settings.program = 'selection';
  assert.ok(blocksOf(weekPlan(s, day(4, 2)).wed).some((b) => b.key === 'medley'));
  assert.ok(!blocksOf(weekPlan(s, day(1, 2)).wed).some((b) => b.key === 'medley'));
  const f = buildFeed(s, parseIso(day(8, 1)).getTime());
  assert.ok(f.days[day(8, 5)].sessions.some((x) => x.id.includes('evt-thr') && x.kind === 'run'));
  assert.equal(f.event.min, 240);
});

test('plyometrics: 3 drills from different families, the agility set changes every week, no bounds in the first weeks', () => {
  const s = mk();
  const a = drillItems(s, 'agility', day(2, 2)); const b = drillItems(s, 'agility', day(3, 2));
  assert.equal(a.items.length, 3); assert.equal(new Set(a.items.map((x) => x.cat)).size, 3);
  assert.notDeepEqual(a.items.map((x) => x.k), b.items.map((x) => x.k));
  assert.ok(!a.items.some((x) => x.cat === 'bound'));
});

test('the running threshold reaches NUTRIX', () => {
  const s = mk(134); s.runTests = [{ date: day(1), km: 2 }];
  const O = outputs(s, day(2)); assert.equal(O.run.pace, '6:49');
  const f = buildFeed(s, parseIso(day(2, 3)).getTime());
  assert.equal(f.run.thrKmh, O.run.thr);
});

import { GLOSSARY } from '../js/data/glossary.js';
test('the glossary explains every abbreviation the plan shows', () => {
  const terms = GLOSSARY.flatMap((g) => g.items.map(([t]) => t)).join(' | ');
  for (const t of ['VT1', 'MLSS+', 'NT', 'AnA', 'LSD', 'ME', 'DE', 'HYP', 'TM', 'RIR', 'RPE', 'FTP', 'W/kg', 'KEY', 'AM / PM', 'Lower', 'Upper', 'Hypertrophy', 'Strength', 'Deload']) assert.ok(terms.includes(t), t);
});

test('calves, as in Viada (p336, p339): seated on Monday, standing on Friday, loaded, outside the session cap', () => {
  const s = mk();
  const W = weekPlan(s, day(6));
  const lift = (k, id) => blocksOf(W[k]).find((b) => b.type === 'lifts').list.find((x) => x.id === id);
  assert.deepEqual([lift('mon', 'calfSeat').min, lift('mon', 'calfSeat').max], [15, 20]);
  assert.deepEqual([lift('fri', 'calfBb').min, lift('fri', 'calfBb').max], [8, 12]);
  assert.deepEqual(swapOptions('calfBb', false).sort(), ['calfDb', 'calfSeat']);
});

test('arms get the same hypertrophy sets as the other groups, inside the session cap', () => {
  const W = weekPlan(mk(), day(6));
  for (const k of ['tue', 'thu']) {
    const hyp = blocksOf(W[k]).filter((b) => b.type === 'lifts').flatMap((b) => b.list).filter((x) => x.type === 'hyp' && EX[x.id]?.grp !== 'calf');
    assert.ok(hyp.reduce((a, x) => a + x.sets, 0) <= HYP_MAX_SETS, k);
    for (const x of hyp.filter((y) => ['bi', 'tri'].includes(EX[y.id]?.grp))) assert.ok(x.sets <= 3, x.id);
  }
});

import { drillPhases } from '../js/engine/engine.js';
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

test('easy runs grow at most 10% over the longest run of the last two weeks', () => {
  const s = mk(134); const lsd = { type: 'cardio', kind: 'lsd', machine: 'run', level: 1 };
  assert.equal(cardioTarget(s, lsd, day(6, 5)).min, 60);
  s.sessions.push({ id: 'r', date: day(6, 2), cardio: { z2: { done: true, machine: 'run', min: 40 } } });
  const t = cardioTarget(s, lsd, day(6, 5)); assert.equal(t.min, 44); assert.match(t.note, /cel mult 10%/);
  s.sessions.push({ id: 'b', date: day(6, 3), cardio: { z2: { done: true, machine: 'bike', min: 90 } } });
  assert.equal(cardioTarget(s, lsd, day(6, 5)).min, 44);
});

/* ───────── the contest program ───────── */
const m2st = (over = {}) => { const s = mk(130); s.progs = [{ from: '2026-12-22', id: 'm2', prev: 'allround' }]; s.m2 = { date: null, gates: [], shifts: {}, am: {}, ...over }; return s; };
const plus = (d, n) => iso(addDays(parseIso(d), n));
const dayWith = (s, from, sn) => { for (let i = 0; i < 7; i++) { const D = dayFor(s, plus(from, i)); if (D.sn === sn) return D; } return null; };

test('contest program: starts on its test week, earlier days keep the old program, going back keeps its days', () => {
  const s = m2st();
  assert.equal(programOf(s, '2026-12-27'), 'allround'); assert.equal(programOf(s, '2026-12-28'), 'm2'); assert.equal(chosenProgram(s), 'm2');
  assert.ok(!dayFor(s, '2026-12-27').m2 && dayFor(s, '2026-12-28').m2);
  s.progs.push({ from: '2027-02-01', id: 'runner', prev: 'm2' });
  assert.equal(programOf(s, '2027-01-20'), 'm2'); assert.equal(programOf(s, '2027-02-01'), 'runner');
  const back = migrate(JSON.parse(JSON.stringify(s))); assert.deepEqual(back.progs, s.progs); assert.deepEqual(back.m2, s.m2);
});

test('contest program: every day of two years builds, on any shifts and with any knee gate', () => {
  for (const sh of [null, '1231231', '33LL11L', '3L12L3L']) for (const g of [0, 1, 3]) {
    const s = m2st({ gates: [{ from: '2026-12-28', g }] }); if (sh) for (let w = 0; w < 104; w++) s.m2.shifts[M2.mondayOfWeek(w)] = sh;
    for (let i = 0; i < 728; i += 1) { const d = plus('2026-12-28', i); const D = dayFor(s, d); assert.ok(D.title && (D.am.length || D.pm.length), d); const keys = blocksOf(D).map((b) => b.key); assert.equal(new Set(keys).size, keys.length, d);
      for (const b of blocksOf(D)) { if (b.type === 'lifts') for (const x of b.list) { const t = liftTarget(s, x, d); assert.ok(t.sets > 0 && t.reps.every((r) => r > 0) && !/undefined|NaN|\{/.test(t.note), `${d} ${x.id}`); } if (b.type === 'cardio') assert.ok(cardioTarget(s, b, d).phases.every((p) => p.sec > 0), d); } }
  }
});

test('contest program: a closed knee gate leaves no jumps, a pain above 4 closes everything for a week', () => {
  const jumps = (D) => blocksOf(D).filter((b) => b.type === 'lifts').flatMap((b) => b.list).filter((x) => ['slj', 'slj80', 'boxJump', 'cmj', 'latBound', 'proAg'].includes(x.id));
  const closed = m2st({ gates: [{ from: '2026-12-28', g: 1 }] }); const open = m2st({ gates: [{ from: '2026-12-28', g: 3 }] }); let n = 0;
  for (let i = 0; i < 364; i++) { const d = plus('2027-01-04', i); assert.equal(jumps(dayFor(closed, d)).length, 0, d); n += jumps(dayFor(open, d)).length; }
  assert.ok(n > 30);
  open.m2.am['2027-03-01'] = { knee: 6 };
  assert.equal(M2.gateOn(open, '2027-03-07'), 0); assert.equal(M2.gateOn(open, '2027-03-08'), 2);
  for (let i = 0; i < 7; i++) assert.ok(!blocksOf(dayFor(open, plus('2027-03-01', i))).some((b) => b.kind === 'sprint' || b.kind === 'pace'));
  open.m2.gates.push({ from: '2027-03-10', g: 3 }); assert.equal(M2.gateOn(open, '2027-03-10'), 3);
});

test('contest program: the morning numbers cut or stop the day', () => {
  const s = m2st(); const d = '2027-01-12'; for (let i = 1; i <= 5; i++) s.rhr.push({ date: plus(d, -i), bpm: 56 });
  s.rhr.push({ date: d, bpm: 62 }); assert.equal(M2.morning(s, d).v, 'cut'); s.rhr.at(-1).bpm = 65; assert.equal(M2.morning(s, d).v, 'stop'); assert.ok(dayFor(s, d).easy && dayFor(s, d).replaced);
  s.sessions.push({ id: 'k', date: d, day: 'tue', keepPlan: true }); assert.ok(!dayFor(s, d).easy);
  s.sessions = []; s.rhr.at(-1).bpm = 56; const full = dayFor(s, d).am[0].list; s.m2.am[d] = { sleep: 5 }; const cut = dayFor(s, d).am[0].list;
  assert.ok(cut.reduce((a, x) => a + x.sets, 0) < full.reduce((a, x) => a + x.sets, 0) && cut.length === full.length);
});

test('contest program: official marks and typed times', () => {
  assert.equal(M2.mark('m', 200), 10); assert.equal(M2.mark('m', 250), 5); assert.equal(M2.mark('j', 210), 5); assert.equal(M2.mark('p', 60), 5); assert.equal(M2.mark('h', 88), 10); assert.equal(M2.mark('c', 480), 5);
  assert.equal(M2.toSec('4:45'), 285); assert.equal(M2.toSec('4,45'), 285); assert.equal(M2.toSec('445'), 285); assert.equal(M2.toSec('4:75'), null);
  assert.equal(M2.readResult('j', '2,15'), 215); assert.equal(M2.readResult('m', 'x'), null); assert.equal(M2.splitSec('24,5'), 24.5); assert.equal(M2.splitSec('1:14'), 74);
});

test('contest program: loads grow from the log and stay believable over the whole year', () => {
  const s = m2st(); const seen = {};
  s.tests.push({ date: '2026-12-31', ex: 'pullup', value: 3 }, { date: '2026-12-31', ex: 'dip', value: 4 });
  for (let i = 0; i < 364; i++) {
    const d = plus('2026-12-28', i); const D = dayFor(s, d); const L = {};
    for (const b of blocksOf(D).filter((q) => q.type === 'lifts')) for (const x of b.list) {
      const t = liftTarget(s, x, d); const w = t.w ?? (EX[x.id].m ? '' : EX[x.id].kind === 'db' ? 16 : 60);
      L[x.id] = { plan: { type: t.type, sets: t.sets, reps: t.reps[0], rpe: t.rpe, w: t.w, min: x.min, max: x.max, m: EX[x.id].m || null }, sets: t.reps.map((r) => ({ w, r, rpe: '', done: true })) };
      if (w !== '' && !EX[x.id].fix) (seen[x.id] ||= []).push(w);
    }
    s.sessions.push({ id: d, date: d, day: D.key, lifts: L, done: true });
  }
  assert.ok(seen.pullHelp.at(-1) <= seen.pullHelp[0]);
  for (const [id, w] of Object.entries(seen)) { if (EX[id].m) continue; assert.ok(Math.max(...w) <= 60 * 2.6 && (EX[id].kind !== 'db' || Math.max(...w) <= 30) && Math.min(...w) >= (EX[id].kind === 'db' ? 14 : 40), `${id} ${Math.min(...w)}-${Math.max(...w)}`); for (let i = 1; i < w.length; i++) assert.ok(w[i] <= w[i - 1] * 1.3, `${id} ${w[i - 1]} -> ${w[i]}`); }
  if (process.env.SHOW) console.log(Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, v.join(' ')])));
  const feed = buildFeed(s, new Date(2027, 1, 10, 12).getTime()); assert.equal(feed.event.date, '2027-04-15'); assert.ok(Object.values(feed.days).every((x) => x.sessions.every((q) => q.id && q.min > 0)));
  assert.equal(sessionTonnage({ lifts: { pullHelp: { plan: { m: 'help' }, sets: [{ w: 10, r: 3, done: true }] } } }).kg, 0);
});
