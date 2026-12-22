// The contest program ("Programul de 2 metri"): a calendar built back from the contest date, six sessions a week placed on
// the athlete's shifts, targets taken from the last tests. Days come out in HYBRID's own blocks, so logging, history,
// readiness and the NUTRIX feed work as they do for Viada's programs.
import { EX, DAY_KEYS, DAY_NAMES } from '../data/program.js';
import { S, V, CIRC, ROPE, HOPS, PH, NAME, WHY, WARM, PLACE, TH, EVENTS, LAST, REC, TEST } from '../data/m2.js';
import { iso, parseIso, addDays, daysBetween, mondayOf, clamp, roundTo, hrMaxFromAge } from './util.js';

export const M2_FROM = '2026-12-28'; // Monday of the test week
const W1 = '2027-01-04'; const WEEKS = 52; const DEF_DATE = '2027-04-15';
const byDate = (a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0);

/* ───────── calendar ───────── */
export const weekOf = (date) => Math.floor(daysBetween(W1, date) / 7) + 1;
export const mondayOfWeek = (w) => iso(addDays(parseIso(W1), (w - 1) * 7));
const contestOf = (d) => { const n = daysBetween(W1, d); return { w: Math.floor(n / 7) + 1, dow: ((n % 7) + 7) % 7 }; };
export const contestOk = (d) => typeof d === 'string' && /^20\d\d-\d\d-\d\d$/.test(d) && contestOf(d).w >= 10 && contestOf(d).w <= 26;
export const contestDate = (st) => (contestOk(st.m2?.date) ? st.m2.date : DEF_DATE);
/** The knee gate open on a date: opening one never rewrites the days already trained. A morning with the knee above 4
 *  closes them for seven days, then the gate stays one lower until the athlete opens it again. */
export function gateOn(st, date) {
  let g = 1; let since = '';
  for (const x of st.m2?.gates || []) if (x.from <= date) { g = x.g; since = x.from; }
  const bad = Object.keys(st.m2?.am || {}).filter((d) => d >= since && d <= date && +st.m2.am[d].knee > 4);
  return bad.length ? (bad.some((d) => daysBetween(d, date) < 7) ? 0 : Math.max(0, g - 1)) : g;
}
export const kneeSore = (st, date) => Object.keys(st.m2?.am || {}).some((d) => d <= date && daysBetween(d, date) < 7 && +st.m2.am[d].knee > 4);
/** Three numbers in the morning: go, cut the session, or stop. Thresholds are a coach's rule, not a measurement. */
export function morning(st, date) {
  const x = st.m2?.am?.[date] || {}; const pulse = st.rhr.find((q) => q.date === date)?.bpm || null;
  const past = st.rhr.filter((q) => q.date < date && daysBetween(q.date, date) <= 7).map((q) => +q.bpm).filter(Boolean);
  const base = past.length >= 3 ? Math.round(past.reduce((a, b) => a + b, 0) / past.length) : null;
  const up = base && pulse ? pulse - base : 0; const why = [];
  if (+x.sleep > 0 && +x.sleep < 6) why.push(`${String(x.sleep).replace('.', ',')} ore de somn`);
  if (up >= 5) why.push(`pulsul cu ${up} peste media ta`);
  if (+x.knee === 4) why.push('genunchiul la 4 din 10');
  if (+x.knee > 4) why.push(`genunchiul la ${x.knee} din 10`);
  const v = up >= 8 ? 'stop' : why.length ? 'cut' : pulse || x.sleep || x.knee != null ? 'go' : null;
  return { v, why, pulse, base, sleep: x.sleep ?? null, knee: x.knee ?? null };
}
export const shiftsOf = (st, mon) => { const v = st.m2?.shifts?.[mon]; return typeof v === 'string' && /^[123L]{7}$/.test(v) ? v : null; };

/* three loading weeks and an easy one; odd lengths borrow a shorter or a longer wave so that a phase always ends easy */
const WAVE = { 1: [3], 2: [0, 3], 3: [0, 1, 3], 4: [0, 1, 2, 3], 5: [0, 0, 1, 2, 3] };
function waves(n) {
  const out = []; let u = 0;
  while (n > 0) { const r = n % 4; const k = n <= 5 ? n : r === 0 ? 4 : r === 1 ? 5 : 3; for (const v of WAVE[k]) out.push([v, u]); n -= k; u++; }
  return out;
}
/** Where a week sits: phase p, week inside the phase i of n, position in the wave v, wave number u. */
export function at(w, date) {
  if (w <= 0) return { p: 'T', v: 3, u: 0, i: 0, n: 1, test: true };
  const c = contestOf(date); const k = c.w - w;
  if (k > 10) { const i = w - 1; const L = waves(c.w - 11); return { p: 'A', v: L[i][0], u: L[i][1], i, n: L.length }; }
  if (k > 6) return { p: 'B', v: 10 - k, u: 0, i: 10 - k, n: 4 };
  if (k > 1) return { p: 'C', v: 6 - k, u: 0, i: 6 - k, n: 5, sim: k === 3 };
  if (k >= 0) return { p: 'D', v: 1 - k, u: 0, i: 1 - k, n: 2 };
  if (k === -1) return { p: 'R', v: 0, u: 0, i: 0, n: 1 };
  // past the year the last block repeats, so the program never runs out of days
  const i = w - c.w - 2; const m = WEEKS - c.w - 1; const e = Math.max(0, m - 24);
  const [p, j, n] = i < e ? ['E', i, e] : i < e + 12 ? ['F', i - e, 12] : ['G', (i - e - 12) % 12, 12]; const L = waves(n);
  return { p, v: L[j][0], u: L[j][1], i: j, n, test: j === n - 1 };
}
export const phaseAt = (st, date) => at(weekOf(date), contestDate(st));
/** The first week with a given phase and week inside it. */
export function weekWhere(st, p, i = 0) { const d = contestDate(st); for (let w = 0; w <= WEEKS; w++) { const a = at(w, d); if (a.p === p && a.i === i) return w; } return 0; }
const pick = (x, v, u = 0) => { if (!Array.isArray(x)) return x; const y = Array.isArray(x[0]) ? x[Math.min(u, x.length - 1)] : x; return y[Math.min(v, y.length - 1)]; };
const easyWeek = (a) => 'ABEFG'.includes(a.p) && a.v === 3;

/** The shape the rest of HYBRID expects from a macrocycle position. */
export function m2Phase(st, date) {
  const w = weekOf(date); const d = contestDate(st); const a = at(w, d); const c = contestOf(d); const before = w <= c.w;
  const left = daysBetween(date, d);
  const weeks = before ? c.w : WEEKS - c.w; const week = before ? Math.max(0, w) : Math.min(weeks, w - c.w);
  return { m2: true, a, idx: Math.max(0, w), week, weeks, cycle: 1, block: 'TABCDREFG'.indexOf(a.p), wib: Math.min(a.v + 1, 4), deload: easyWeek(a) || a.p === 'D' || a.p === 'R', taper: a.p === 'D', early: false, left,
    line: left > 1 ? `Concurs peste ${left} ${left % 100 === 0 || left % 100 >= 20 ? 'de zile' : 'zile'}` : left === 1 ? 'Concursul e mâine' : left === 0 ? 'Azi e concursul' : left === -1 ? 'Azi e a doua zi de concurs' : 'După concurs',
    info: { name: PH[a.p].n, focus: a.p === 'T' ? `${PH.T.first} ${PH.T.line}` : PH[a.p].line } };
}

/* ───────── results, marks and levels ───────── */
export const EVENT_KEYS = EVENTS.map((e) => e[0]);
const EV = Object.fromEntries(EVENTS.map(([k, name, unit, test, ten, five, step, up]) => [k, { k, name, unit, test, ten, five, step, up }]));
export const eventOf = (k) => EV[k];
// where a movement was never tested, the program starts from these
const BASE = { p: 35, a: 45, g: 50, h: 75, t: 3, d: 3 };
/** The last stored result of an event, up to a date (or strictly before it). */
export function resultOf(st, k, date, strict = false) {
  const t = st.tests.filter((x) => x.ex === EV[k].test && +x.value > 0 && (strict ? x.date < date : x.date <= date)).sort(byDate).at(-1);
  return t ? { v: +t.value, date: t.date } : BASE[k] ? { v: BASE[k], date: null } : null;
}
export function mark(k, x) {
  const e = EV[k]; if (!e.ten || x == null || !(x > 0)) return null;
  if (k === 'c' && x > e.five) return 1;
  const miss = e.up ? e.ten - x : x - e.ten;
  return miss <= 0 ? 10 : Math.max(1, 10 - Math.ceil(miss / e.step - 1e-6) * 0.5);
}
/* what a result can become by the contest: low and high change for a full 15 weeks, an estimate */
const GAIN = { m: [0.13, 0.18], s: [0.06, 0.09], j: [0.08, 0.13], p: [28, 38], a: [15, 21], g: [12, 20], h: [14, 22], t: [6, 8], d: [6, 8] };
export function hope(k, x, weeksLeft) {
  if (!GAIN[k] || x == null || !(x > 0) || weeksLeft <= 0) return null;
  const f = clamp(weeksLeft / 15, 0, 1); const [lo, hi] = GAIN[k];
  if (k === 'm' || k === 's') return [x * (1 - hi * f), x * (1 - lo * f)];
  if (k === 'j') return [x * (1 + lo * f), x * (1 + hi * f)];
  return [x + lo * f, x + hi * f];
}
const GOAL = { p: 74, a: 64, g: 64, h: 95, t: 11, d: 11 }; const RUNGOAL = 245;
const CHAIN_OF = { p: 'pushup', a: 'situp', g: 'squatBw', h: 'hang' };
/** Two tenths under the asked reps in the last chain: next week's sets start a step lower. */
function slip(st, k, date) {
  const ex = CHAIN_OF[k]; if (!ex) return 1;
  const s = st.sessions.filter((x) => x.date < date && x.steps?.chain?.done && x.steps.chain.tg?.[ex]).sort(byDate).at(-1); if (!s) return 1;
  const did = +s.steps.chain.v?.[ex]; return did > 0 && did < s.steps.chain.tg[ex] * 0.9 ? 0.93 : 1;
}
/** The level a week is built on: a straight line from the last test to the contest goal, reached a week early. */
export function level(st, k, date) {
  const R = resultOf(st, k, date, true); if (!R) return null;
  const w = weekOf(date); const end = contestOf(contestDate(st)).w - 1; const nb = R.date ? clamp(weekOf(R.date), 0, WEEKS) : 0;
  const f = clamp((w - nb) / Math.max(1, end - nb), 0, 1);
  if (k === 'm') { const goal = R.v > RUNGOAL ? RUNGOAL : R.v * 0.94; return R.v - (R.v - goal) * f; }
  return (R.v + (Math.max(GOAL[k], R.v) - R.v) * f) * slip(st, k, date);
}
/* the race pace is fixed, a little under the limit; only the distance grows. Faster runners train 5% under their own time */
export function racePace(st, date) { const b = resultOf(st, 'm', date, true)?.v; return b && b < 255 ? b * 0.95 : RUNGOAL - ({ F: 10, G: 20 }[phaseAt(st, date).p] ?? 0); }
const halfS = (s) => `${String(Math.round(s * 2) / 2).replace('.', ',')} s`;
export const mmss = (s) => { const r = Math.round(s); return r < 60 ? halfS(s) : `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`; };
/** Fills {p50}, {r200} and the like. */
function fill(text, st, date) {
  return String(text ?? '').replace(/\{([a-z])(\d+)\}/g, (_, k, n) => {
    if (k === 'r') return mmss(racePace(st, date) * n / 1000);
    if (k === 'q') return mmss((level(st, 'm', date) ?? 285) * n / 1000);
    const x = level(st, k, date) * n / 100;
    return k === 'h' ? `${Math.max(10, Math.round(x / 5) * 5)} s` : String(Math.max(1, Math.round(x)));
  });
}
/** A time typed as 4:45, 4.45 or 445, in seconds. */
export function toSec(v) {
  const t = String(v ?? '').trim().replace(',', '.'); const m = /^(\d{1,2})[:.](\d{2})$/.exec(t) || /^(\d{1,2})(\d{2})$/.exec(t);
  return m && +m[2] < 60 ? +m[1] * 60 + +m[2] : null;
}
/** The time of one repetition or a split: seconds alone (24,5) or minutes and seconds (1:14). */
export function splitSec(v) {
  const m = toSec(v); if (m != null && m < 1200) return m;
  const n = Number(String(v ?? '').trim().replace(',', '.')); return n >= 5 && n < 100 ? n : null;
}
/** What was typed for an event, in the unit it is stored in; null when it makes no sense. */
export function readResult(k, v) {
  const e = EV[k]; if (e.unit === 'time') { const s = toSec(v); return s && s > 100 && s < 1500 ? s : null; }
  const n = Number(String(v ?? '').trim().replace(',', '.')); if (!(n > 0)) return null;
  if (k === 'j') { const cm = n < 10 ? Math.round(n * 100) : Math.round(n); return cm >= 80 && cm <= 350 ? cm : null; }
  if (k === 's') return n >= 5 && n <= 20 ? n : null;
  return n <= 600 ? Math.round(n) : null;
}
export const showResult = (k, x) => (x == null ? '' : EV[k].unit === 'time' ? mmss(x) : k === 's' ? String(Math.round(x * 100) / 100).replace('.', ',') : String(Math.round(x)));

/* ───────── the week on the shifts: every order of six sessions and a rest day is priced, the cheapest one wins ───────── */
const WANT = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 0: 6 }; const AFTERSIM = { 3: 0, 2: 1, 1: 2, 4: 3, 5: 4, 6: 5, 0: 6 }; const TAPER = { 2: 0, 1: 1, 5: 2, 6: 3, 4: 4, 3: 5, 0: 6 };
const KEY = [1, 5, 6]; const DROP = { 0: 0, 3: 4, 4: 6, 6: 8, 5: 12, 2: 18, 1: 26 };
const timeOf = (sh, night) => (night ? (sh === 'L' ? '17:00' : '16:00') : { 1: '15:30', 2: '9:00', 3: '10:00', L: '10:00' }[sh]);
const memo = new Map();
export function planWeek(st, w) {
  const d = contestDate(st); const mon = mondayOfWeek(w); const prev = shiftsOf(st, mondayOfWeek(w - 1));
  const sh = shiftsOf(st, mon) || 'LLLLLLL'; const night0 = prev?.[6] === '3';
  const id = `${w}|${sh}|${night0}|${d}`; const hit = memo.get(id); if (hit) return hit;
  const out = solve(w, d, sh, night0); if (memo.size > 400) memo.clear(); memo.set(id, out); return out;
}
function solve(w, d, sh, night0) {
  const a = at(w, d); const cd = daysBetween(mondayOfWeek(w), d);
  const S7 = [...sh]; const pn = S7.map((_, i) => (i ? S7[i - 1] === '3' : night0)); const no = S7.map((t, i) => pn[i] && (t === '1' || t === '2')); const two = S7.map((t, i) => !pn[i] && (t === 'L' || t === '1'));
  const fix = S7.map((_, i) => { const dd = cd - i; return dd > 6 ? null : dd >= -1 ? dd : a.p === 'D' ? 'rec' : null; });
  const day = (i, x) => ({ d: i, sh: S7[i], pn: pn[i], at: timeOf(S7[i], pn[i]), at2: S7[i] === 'L' ? '17:30' : '19:30', ...x });
  if (a.p === 'R') return { a, days: REC.map((r, i) => day(i, { s: 0, rec: r })) };
  const meet = 'ABCD'.includes(a.p); const want = a.p === 'C' && a.v === 4 ? AFTERSIM : a.p === 'D' ? TAPER : WANT;
  const price = (o) => {
    let x = 0; const pos = []; o.forEach((s, i) => { pos[s] = i; });
    for (let i = 0; i < 7; i++) {
      const s = o[i]; const y = o[(i + 6) % 7]; const z = o[(i + 5) % 7];
      if (fix[i] != null) { x += DROP[s]; continue; }
      if (no[i]) x += s ? 200 : -10;
      if (pn[i]) x += { 0: -15, 1: 60, 2: 20, 3: -10, 4: 25, 5: 70, 6: 70 }[s];
      if (S7[i] === '3' && !pn[i] && KEY.includes(s)) x += 8;
      if (s === 2 && !two[i]) x += 7;
      if (s === 6 && S7[i] === 'L') x -= 6;
      if (KEY.includes(s) && KEY.includes(y) && KEY.includes(z)) x += 40;
      if (s === 6 && y === 5) x += meet ? -8 : a.test ? 60 : 6;
      if (s === 1 && y === 6) x += 25;
      if (s === 5 && y === 6) x += 15;
      if (s === 6 && y === 1) x += 12;
      if (s === 0 && y === 6) x -= 3;
      if ((s === 3 && (y === 1 || y === 5)) || ((s === 1 || s === 5) && y === 3)) x += 6;
      if (s === 2 && y === 6) x += 6;
      if (s === 5 && y === 4) x += 2;
      if ((s === 1 || s === 5) && y === 2 && two[(i + 6) % 7]) x += 6;
      if (want === TAPER && s === 1 && i === 0) x += 25;
      if (a.test && s === 5 && i > 4) x += 30;
      x += Math.abs(i - want[s]) * 1.2 + (want === AFTERSIM && ((s === 1 && (i < 2 || i > 4)) || (s > 4 && i < 3)) ? 40 : 0);
    }
    const g = Math.abs(pos[1] - pos[5]); const gap = Math.min(g, 7 - g);
    return x + (a.p === 'D' ? 0 : gap < 2 ? 90 : gap === 2 ? 5 : 0);
  };
  let best = [1, 2, 3, 4, 5, 6, 0]; let low = Infinity; const cur = []; const used = {};
  const go = () => { if (cur.length === 7) { const x = price(cur); if (x < low) { low = x; best = [...cur]; } return; } for (let s = 0; s < 7; s++) if (!used[s]) { used[s] = 1; cur.push(s); go(); cur.pop(); used[s] = 0; } };
  go();
  /* evening intervals stay three hours from the weights and away from the evening before a running day */
  const d2 = best.indexOf(2); const hasIv = !a.test && !!pick(V[a.p]?.[0], a.v); const eve = (i) => ([1, 5].includes(best[(i + 1) % 7]) ? 1 : 0);
  const iv = !hasIv || fix[d2] != null ? -1 : two[d2] ? d2 : [best.indexOf(3), best.indexOf(4)].filter((i) => !pn[i] && !no[i] && fix[i] == null).sort((p, q) => eve(p) - eve(q))[0] ?? -1;
  return { a, days: best.map((s, i) => day(i, fix[i] != null ? { s: 0, dd: fix[i] } : no[i] ? { s: 0, skipped: s } : { s, iv: iv === i })) };
}

/* ───────── blocks ───────── */
const secs = (r) => { const m = /([\d,]+)(?:–([\d,]+))?\s*(s|min)/.exec(r || ''); if (!m) return 60; const a = Number(m[1].replace(',', '.')); const b = m[2] ? Number(m[2].replace(',', '.')) : a; return Math.round(((a + b) / 2) * (m[3] === 'min' ? 60 : 1)); };
const rpeOf = (e) => { if (e === 'ușor') return 6; const m = /RIR (\d)(?:–(\d))?/.exec(e || ''); return m ? 10 - (m[2] ? (+m[1] + +m[2]) / 2 : +m[1]) : null; };
/* sets written as a plain number shrink in easy weeks, in the simulation week and in the taper */
function setsOf(n, a) {
  if (n === '') return 0;
  if (a.p === 'E' && a.i === 0) return Math.ceil((Array.isArray(n) ? pick(n, a.v, a.u) : n) / 2);
  if (Array.isArray(n)) return pick(n, a.v, a.u);
  return easyWeek(a) || a.p === 'D' || (a.p === 'C' && a.v === 3) ? Math.ceil(n / 2) : a.p === 'C' && a.v === 4 ? Math.ceil(n * 0.7) : n;
}
/* a closed knee gate swaps the exercise: replacement and its reps */
const ALT = { slj80: ['snap', '3'], slj: ['slj80', '3', 2], boxJump: ['backToss', '4'], cmj: ['backToss', '4'], latBound: ['shuffle', '3 pe parte'], proAg: ['shuffle', '3 pe parte'], brake: ['shuffle', '2 pe parte'], reactCut: ['mirrorG', '15 s'] };
const POW = new Set(['snap', 'slj80', 'slj', 'boxJump', 'backToss', 'cmj', 'latBound', 'mbRot', 'mbChest', 'landPunch', 'brake', 'shuffle', 'proAg', 'reactCut', 'mirrorG', 'pivotOut']);
const TRY = new Set(['pushSet', 'bench50', 'hang', 'towel90']);
const RUNS = new Set(['hill', 'acc', 'sig']);
function slotFrom(row, a, gate, st, date) {
  let [ss, id, , reps, eff, rest] = row; let need = row[6] || 0; let was = null;
  while (need > gate) { was ||= id; const x = ALT[id]; if (!x) break; [id, reps] = x; need = x[2] || 0; }
  const n = setsOf(row[2], a); const e = was && id !== 'slj80' ? '' : pick(eff, a.v, a.u) || '';
  const txt = fill(pick(reps, a.v, a.u), st, date); const m = /^(\d+)(?:–(\d+))?/.exec(txt) || [0, 1];
  let min = +m[1]; let max = m[2] ? +m[2] : min;
  if (id === 'suitcase') { min = 3; max = 3; } // 30 m a side = three lengths of 20 m
  const ex = EX[id]; const type = POW.has(id) ? 'pow' : TRY.has(id) ? 'try' : ex.m === 'help' || (min === max && !ex.m) ? 'str' : 'hyp';
  const note = [/^RIR/.test(e) || e === 'ușor' ? '' : e, was ? `Ține locul la ${EX[was].name} până se deschide poarta ${row[6]} a genunchiului.` : ''].filter(Boolean).join('. ');
  return { m2: true, id, type, sets: n, min, max, rpe: rpeOf(e) ?? (type === 'hyp' ? 8.5 : 7), easy: e === 'ușor', ss, restS: secs(rest), per: /pe (parte|picior|direcție)/.exec(txt)?.[0] || '', note };
}
const liftsBlock = (label, list, key = 'lifts') => {
  const n = {}; for (const x of list) if (x.ss) n[x.ss] = (n[x.ss] || 0) + 1;
  return { type: 'lifts', key, label, m2: true, rest: 90, list: list.map((x) => ({ ...x, ss: n[x.ss] > 1 ? x.ss : undefined })) };
};
const sprintBlock = (text, eff, hill) => ({ type: 'cardio', key: 'c-sprint', kind: 'sprint', machine: 'run', m2: { text, eff, hill } });
const bikeBlock = (min, how) => ({ type: 'cardio', key: 'c-z2', kind: 'z2', machine: 'bike', m2: { min, how } });
const runBlock = (min, how) => ({ type: 'cardio', key: 'c-z2', kind: 'z2', machine: 'run', m2: { min, how } });
const vo2Block = (p, v, u) => { const d = pick(V[p][0], v, u); return d ? { type: 'cardio', key: 'c-vo2', kind: 'vo2', machine: 'bike', m2: { d, txt: V[p][1] } } : null; };
const mobBlock = { type: 'mobility', key: 'mob', min: 10 };
/** Minutes of a lifting block: the time of each set and the rest written next to it. */
export const m2LiftMin = (b) => Math.max(3, Math.round(b.list.reduce((t, x) => { const m = EX[x.id].m; const work = m === 'sec' ? x.max + 8 : x.type === 'pow' ? 15 : x.id === 'pushSet' ? x.max * 1.6 + 8 : x.max * 3 + 12; return t + x.sets * (work + x.restS); }, 0) / 60));
const REST = { type: 'recovery', key: 'rec', items: ['walk', 'flow', 'stretch', 'roll', 'breath'] };

export const themeOf = (a) => TH.find((t) => t.p === ('TR'.includes(a.p) ? 'A' : a.p) && (t.u < 0 || t.u === Math.min(a.u, 2)));
/* n repetitions with a rest between them, as timer phases */
const repeat = (n, one, rest, label = 'Pauză') => { const out = []; for (let i = 1; i <= n; i++) { out.push(...one(i)); if (i < n && rest) out.push({ label, sec: rest, cls: 'rest' }); } return out; };
const mins = (d) => +(/(\d+)(?:–(\d+))? min/.exec(d)?.[1] || 0);
function techBlock(a, d, light = false) {
  const t = themeOf(a); const min = mins(d) || 30; const short = light || min < 30; const alone = a.p === 'D' || a.p === 'T';
  const partner = min >= 40 ? 2 : 1; const mixed = min >= 45 ? 3 : 2;
  const plan = short ? [[3, 'Lent, pe temă'], [1, 'Filmată']] : [[2, 'Lent, pe temă'], [mixed, 'Temele amestecate'], [partner, alone ? 'La sac' : 'Cu partener, la atingere'], [1, 'Filmată']];
  const how = short ? ['5 min umbră și pași', '3 runde lente pe temă, la sac sau în umbră', '1 rundă filmată'] : ['8 min umbră și pași', '5 min căzături și apărare la proiectare, pe saltea: bărbia în piept, brațul lovește primul', '2 runde lente pe temă', `${mixed} runde cu temele amestecate`, `${alone ? `${partner === 2 ? '2 runde' : '1 rundă'} la sac, fără partener` : partner === 2 ? '2 runde cu partener, la atingere' : '1 rundă cu partener, la atingere'}. ${t.r}`, '1 rundă filmată'];
  const kinds = plan.flatMap(([n, sub]) => Array(n).fill(sub)); const rounds = kinds.length;
  const phases = [{ label: 'Umbră și pași', sec: short ? 300 : 480, cls: 'easy' }, ...(short ? [] : [{ label: 'Căzături, pe saltea', sec: 300, cls: 'easy', sub: 'Bărbia în piept, brațul lovește primul' }]),
    ...repeat(rounds, (i) => [{ label: `Runda ${i}/${rounds}`, sec: 180, cls: 'work', sub: kinds[i - 1] === 'Lent, pe temă' ? `Lent: ${t.c[(i - 1) % t.c.length]}` : kinds[i - 1] }], 60)];
  return { type: 'fight', key: 'f-tech', kind: 'tech', label: 'Tehnică de luptă', rounds, work: 180, rest: 60, rpe: '6', min: short ? Math.min(min, 30) : min, theme: t.n, goal: `Semnul că merge: ${t.m}.`, combos: t.c.map((c, i) => ({ c, why: t.k[i] || '' })), how, phases };
}
function sparBlock(a, label, d, c) {
  const n = +(/^(\d+)/.exec(d)?.[1] || 1); const t = themeOf(a);
  return { type: 'fight', key: 'f-spar', kind: 'spar', label, rounds: n, work: 180, rest: 60, rpe: '7', min: n * 4, theme: t.n, goal: `Semnul că merge: ${t.m}.`, combos: t.c.map((x, i) => ({ c: x, why: t.k[i] || '' })), restrict: [t.r], how: [c === '#' ? 'Partener sau sac. Contact controlat, cu cască, proteză dentară și mănuși de 16 uncii.' : c] };
}
/* the bag: bursts of three seconds, or steady work and a round */
function bagBlock(label, d, c, rs) {
  const b = /^(\d+) rund\S+ × (\d+)/.exec(d); const phases = [{ label: 'Pregătește-te', sec: 10, cls: 'rest' }];
  if (b) for (let i = 1; i <= +b[1]; i++) { for (let j = 1; j <= +b[2]; j++) { phases.push({ label: `Runda ${i} · rafala ${j}/${b[2]}`, sec: 3, cls: 'work', sub: 'Tot ce ai' }); if (j < +b[2]) phases.push({ label: 'Pas și respiră', sec: rs || 12, cls: 'rest' }); } if (i < +b[1]) phases.push({ label: 'Pauză', sec: 60, cls: 'rest' }); }
  else if (/^\d+ × 3 min/.test(d)) phases.push(...repeat(parseInt(d, 10), (i) => [{ label: `Runda ${i}`, sec: 180, cls: 'work', sub: 'Filmată' }], 60));
  else { if (/2 min/.test(d)) phases.push({ label: 'Sac, fără oprire', sec: 120, cls: 'work' }); if (/3 min/.test(d)) { if (phases.length > 1) phases.push({ label: 'Pauză', sec: 60, cls: 'rest' }); phases.push({ label: 'Runda', sec: 180, cls: 'work', sub: 'La sac, ca la concurs' }); } }
  const min = Math.max(2, Math.round(phases.reduce((x, y) => x + y.sec, 0) / 60));
  return { type: 'fight', key: 'f-bag', kind: 'bag', label, rounds: b ? +b[1] : 1, work: 180, rest: 60, rpe: '9', min, dose: d, theme: d, goal: '', combos: [], how: [c], phases };
}
const paceBlock = (m, gate, a) => (gate < 1
  ? { type: 'cardio', key: 'c-vo2', kind: 'vo2', machine: 'bike', m2: { d: '4 × 4 min', txt: '88–92% din pulsul maxim, 3 min ușor între ele', why: 'Poarta 1 a genunchiului e închisă, deci fără alergare rapidă.' } }
  : { type: 'cardio', key: 'c-pace', kind: 'pace', machine: 'run', m2: { ...m, ice: 'AB'.includes(a.p) } });

/* checklist blocks: things done and ticked, some with a number to write down */
const steps = (kind, label, sub, items, min, x = {}) => ({ type: 'steps', key: `x-${kind}`, kind, label, sub, items, min, ...x });
const pills = (s) => s.split(', ').map((y) => { const m = /^(\D*?)\s*(\d.*)$/.exec(y); return m ? [m[1], m[2]] : [y, '']; });
const sum = (items) => Math.max(3, Math.round(items.reduce((a, x) => a + (x.min || 3), 0)));
const wallTimer = (n) => { const out = []; for (let i = 1; i <= n; i++) { out.push({ label: `Wall Sit ${i}/${n}`, sec: 45, cls: 'work', sub: 'La unghiul care nu doare' }); if (i < n) out.push({ label: 'Mobilitate în pauză', sec: 120, cls: 'rest' }); } return out; };
const hopWhere = (where, gate) => (where === 'peste bancă' && gate === 2 ? 'peste 15–20 cm' : where);
/** The day-2 circuit at a share of its full size; the rope and the jumps climb their own ladders. */
export const circuit = (pct, a = {}, gate = 3) => CIRC.map(([n, q, t]) => {
  if (t === 'h') { const [k, where] = HOPS[a.p]?.[a.v] ?? [Math.round(q * pct / 100), 'peste bancă']; return gate < 2 ? ['Pași peste bancă', String(k)] : [`Sărituri ${hopWhere(where, gate)}`, String(k)]; }
  if (n === 'Funie') return [n, ROPE[a.p]?.[a.v] ?? 'la marcaj'];
  if (t === 'k' || pct === 100) return [n, `${q}${t === 'm' ? ' m' : ''}`];
  const x = q * pct / 100; return [n, t === 'm' ? `${Math.round(x / 50) * 50} m` : String(Math.max(2, Math.round(x)))];
});
const CLOCK = ['5:45–5:55', '0:20', '1:12', '0:45', '0:22', '0:30', '0:33', '1:12', '0:43', '0:45', '1:45–2:15']; // race pace of each station at full size
function circBlock(label, pct, c, a, gate) {
  const full = pct === 100; const min = Math.max(4, Math.round(pct / 100 * 15.5 + 1)); const list = circuit(pct, a, gate);
  return steps('circ', label, pct === 30 ? 'curat și rapid' : 'contra timp', [{ t: full ? 'Tot circuitul' : `${pct}% din circuit`, d: '', c, pills: list, f: [{ k: 'circ9', label: 'Cele nouă posturi', time: true, ev: full ? 'c' : null }, { k: 'all', label: 'Timpul întreg', time: true }], min }], min, { cat: 'cond', feed: 'power', run: { name: full ? 'întreg' : `${pct}%`, segs: list.map(([n, q], i) => ({ name: n, detail: q, alt: full ? `Ritmul tău: ${CLOCK[i]}` : '' })), nine: [1, 9] } });
}
const CHAIN = { 'Dead Hang': ['hang', 's', 'h'], Squats: ['squatBw', 'rep', 'g'], 'Sit-ups': ['situp', 'rep', 'a'], 'Push-ups': ['pushup', 'rep', 'p'] };
const trial = (k, how = '') => { const e = EV[k]; return { t: e.name, d: 'maximum', c: how, f: [{ k: e.test, label: 'Rezultat', unit: e.unit === 'time' ? '' : e.unit, time: e.unit === 'time', ev: k }], min: k === 'j' || k === 's' ? 4 : 3 }; };
const openFor = (gate) => (k) => (k !== 'j' || gate > 2) && (k !== 's' || gate > 0);
function chainBlock(d, c, st, date, short = false, gate = 3) {
  const txt = fill(d, st, date);
  if (/^Test/.test(txt)) return steps('chain', 'Probele din lanț, la maximum', 'trei minute între ele', [...['h', 'g', 'a', 'p', ...(short ? [] : ['t', 'd'])].map((k) => trial(k))], short ? 14 : 20, { cat: 'str', feed: 'power', test: true });
  if (/^toate/.test(txt)) return steps('chain', 'Probele din ziua 1', 'toate, o singură încercare', [{ t: 'Ordinea', d: '', c: `${c}${gate < 3 ? ' Probele cu poarta încă închisă le sari.' : ''}`, min: 1 }, ...['s', 'j', 'h', 'g', 'a', 'p'].filter(openFor(gate)).map((k) => trial(k))], 14, { cat: 'str', feed: 'power', test: true });
  const items = pills(txt).map(([n, q]) => { const [k, unit] = CHAIN[n]; return { t: n, d: q, c: '', f: [{ k, label: 'Făcut', unit, tg: parseInt(q, 10) }], min: 1.4 }; });
  const gap = /^Un minut/.test(c) ? 60 : +(/^(\d+) s/.exec(c)?.[1] || 60);
  const segs = items.flatMap((x, i) => [{ name: x.t, detail: / s$/.test(x.d) ? '' : `${x.d} repetări`, ...(/ s$/.test(x.d) ? { sec: x.f[0].tg } : {}) }, ...(i < items.length - 1 ? [{ name: 'Pauză', sec: gap, rest: true }] : [])]);
  return steps('chain', 'Lanțul probelor', 'fiecare probă dintr-o bucată', items, sum(items) + 1, { cat: 'str', feed: 'power', lead: c, run: { name: 'una după alta', segs } });
}
/* one checklist line of the tables, with its timer, pills and number */
function itemOf(it, a, gate, st, date) {
  let t = it.t; let d = pick(it.d, a.v, a.u); let c = pick(it.c, a.v, a.u) || ''; if (!d) return null;
  if (it.hop && gate < 2) return { t: 'Pași peste bancă', d: '2 × 20', c: 'Poarta 2 a genunchiului e închisă, deci fără sărituri.', min: 4 };
  if (it.hop) d = d.replace('peste bancă', hopWhere('peste bancă', gate));
  if (d.includes('{lj}')) { d = d.replace('{lj}', gate > 2 ? '2 × Long Jump' : gate === 2 ? '2 × Long Jump la 80%' : '2 × Snap-down'); if (gate < 1) d = d.replace('1 × 50 m, ', ''); }
  d = fill(d, st, date); c = fill(c, st, date);
  const n = +(/^(\d+)/.exec(d)?.[1] || 1);
  if (t === 'Wall Sit') return { t, d, c, ph: wallTimer(n), min: 11 };
  if (t === 'Trunchi') return { t, d, c, min: 5 };
  if (t === 'Doze mici') return { t, d: '', c, pills: pills(d), min: 8 };
  if (t.startsWith('Funie')) return { t, d, c, f: a.p === 'A' ? null : [{ k: 'rope', label: 'Înălțimea atinsă', unit: 'm' }], min: n * 2.5 };
  if (t.startsWith('Flotări')) return { t, d, c, f: [{ k: 'couple', label: 'Tracțiuni fără să lași bara', unit: 'rep' }], min: /apoi/.test(d) ? 7 : 3 };
  if (t === 'Restul posturilor') return { t, d, c, min: n * 2.8 + (n - 1) * 2 };
  if (t === 'Gât în 4 direcții') return { t, d, c, min: 2 };
  if (t === 'AirBike') return { t, d, c, min: 5 };
  if (t.startsWith('A doua jumătate')) return { t, d: '', c, pills: pills(d), min: 4 };
  if (t === 'Sprint și săritură') return { t, d, c, f: [{ k: 's50', label: '50 m', unit: 's' }, { k: 'lj', label: 'Săritura', unit: 'cm' }], min: 8 };
  return { t, d, c, min: 4 };
}
const STEP_LABEL = { care: 'Genunchi, trunchi, doze mici', first: 'Sprint și săritură', posts: 'Posturile circuitului', posts2: 'Tracțiuni și sărituri', air: 'AirBike' };

/** The blocks of a session for a week position; `night` is the lighter version after a night shift. */
const cutReps = (d) => d.replace(/^(\d+) ×/, (_, n) => `${Math.max(2, Math.round(n * 2 / 3))} ×`);
export function blocksOfSession(st, a, s, date, { night = false, soft = false, cut = false, sore = false, gate = gateOn(st, date) } = {}) {
  const out = []; const used = {}; let mobility = false;
  const tail = () => out.at(-1);
  const add = (b) => { if (b) out.push(b); };
  for (const sec of S[a.p]?.[s] || []) {
    for (const it of sec.x) {
      if (Array.isArray(it)) {
        if (RUNS.has(it[1])) {
          if (night || cut || sore) continue;
          const hill = it[1] === 'hill' || (it[6] || 0) > gate; const n = setsOf(it[2], a); const reps = pick(it[3], a.v, a.u); const eff = pick(it[4], a.v, a.u);
          add(sprintBlock(it[1] === 'hill' ? `${n} × ${reps}` : hill ? `${easyWeek(a) ? 4 : 6} × 20 m` : reps, eff, hill)); continue;
        }
        const x = slotFrom(it, a, gate, st, date); if (!x.sets || ((night || cut || sore) && EX[x.id].jump) || (night && s === 5 && x.type === 'pow')) continue;
        if (cut) x.sets = Math.max(1, Math.round(x.sets * 2 / 3));
        if (soft && (x.type === 'str' || x.type === 'hyp')) x.rpe = Math.max(6, x.rpe - 1);
        if (tail()?.type === 'lifts' && tail().sec === sec.h) tail().list.push(x);
        else { const n = out.filter((b) => b.type === 'lifts').length; add({ type: 'lifts', key: n ? `lifts${n + 1}` : 'lifts', label: sec.h, sec: sec.h, m2: true, rest: 90, list: [x] }); }
        continue;
      }
      const d = pick(it.d, a.v, a.u); const c = pick(it.c, a.v, a.u) || ''; if (!d) continue;
      if (it.k === 'z2') add(runBlock(mins(d), c));
      else if (it.k === 'bike') add(bikeBlock(mins(d), c));
      else if (it.k === 'pace') add(night ? runBlock(20, 'După noapte: doar alergare ușoară.') : paceBlock({ d: fill(cut ? cutReps(d) : d, st, date), rs: pick(it.rs, a.v), how: fill(c, st, date) }, gate, a));
      else if (it.k === 'erg') add({ type: 'cardio', key: 'c-erg', kind: 'erg', machine: 'row', m2: { d, how: c, sp: pick(it.sp, a.v), rs: pick(it.rs, a.v) } });
      else if (it.k === 'tech') add(techBlock(a, d, night || cut));
      else if (it.k === 'spar') { if (!night && !cut) add(sparBlock(a, it.t, d, c)); }
      else if (it.k === 'bag') add(bagBlock(it.t, d, c, it.rs));
      else if (it.k === 'mob') mobility = true;
      else if (it.k === 'chain') add(chainBlock(night ? 'Dead Hang {h50}, Squats {g50}, Sit-ups {a50}, Push-ups {p50}' : d, night ? 'După noapte, la jumătate. Un minut între probe.' : c, st, date, false, gate));
      else if (it.k === 'circ') add(circBlock(it.t, +d.slice(1), c, a, gate));
      else if (it.k === 'fin') add(finBlock(d, c, a, gate, st, date));
      else {
        const x = itemOf(it, a, gate, st, date); if (!x) continue;
        const kind0 = s === 3 ? 'care' : x.t === 'Sprint și săritură' ? 'first' : x.t === 'AirBike' ? 'air' : 'posts';
        if (tail()?.type === 'steps' && tail().base === kind0) { tail().items.push(x); tail().min = sum(tail().items); if (tail().label === 'Funia') tail().label = STEP_LABEL.posts; }
        else { used[kind0] = (used[kind0] || 0) + 1; const kind = used[kind0] > 1 ? `${kind0}2` : kind0; add(steps(kind, x.t.startsWith('Funie') ? 'Funia' : STEP_LABEL[kind] || STEP_LABEL[kind0], '', [x], sum([x]), { base: kind0, cat: kind0 === 'care' ? 'str' : kind0 === 'first' ? 'spd' : 'cond', feed: kind0 === 'care' ? null : 'combo' })); }
      }
    }
  }
  // mobility is guided and comes last on its day, after the checklist whose pauses it fills
  if (mobility) out.push(mobBlock);
  return out.map((b) => (b.type === 'lifts' ? { ...liftsBlock(b.label, b.list, b.key) } : b.type === 'steps' && !b.sub ? { ...b, sub: b.items.map((x) => x.t).join(' · ') } : b));
}
/* the conditioning that closes session 6 after the contest */
function finBlock(d, c, a, gate, st, date) {
  if (d[0] === '%') return circBlock('Circuitul zilei 2', +d.slice(1), c, a, gate);
  if (/^Bicicletă/.test(d)) return bikeBlock(mins(d), 'Ușor, cât să te refaci.');
  return paceBlock({ d: fill(d, st, date), rs: /^10-20-30/.test(d) ? 180 : /500 m/.test(d) ? 180 : /600 m/.test(d) ? 240 : 105, how: c }, gate, a);
}

/* ───────── test weeks, last days, recovery ───────── */
function testBlocks(st, s, date) {
  const first = weekOf(date) <= 0; const gate = gateOn(st, date); const a = { p: 'T', v: 3, u: 0 };
  if (s === 1) return [liftsBlock('Un set greu', [{ m2: true, id: 'trapDl', type: 'str', sets: 1, min: 5, max: 5, rpe: 9, restS: 240, per: '', note: 'Urci în trepte până la un set greu de 3–5, cu o repetare în rezervă.', test: true }, { m2: true, id: 'bench50', type: 'try', sets: 1, min: 20, max: 20, rpe: 8, restS: 240, per: '', note: 'Până la 20; te oprești cu două în rezervă.' }]),
    steps('max', 'Tracțiuni, dips, funie', 'maximum curat, 4 minute pauză', [trial('t', 'Din atârnat, bărbia peste bară, fără balans.'), trial('d', 'Brațul paralel cu podeaua jos.'), { t: 'Funia', d: '', c: 'Cât ții cu coatele îndoite. Ai deja 6 tracțiuni? Cât urci doar din brațe.', f: [{ k: 'rope', label: 'Cât ții sau cât urci', unit: 's / m' }], min: 4 }], 16, { cat: 'str', feed: 'power', test: true })];
  if (s === 2) return [bikeBlock(30, 'Ușor: ziua dintre teste.')];
  if (s === 3) return [runBlock(20, 'Foarte ușor: ziua dintre teste.')];
  if (s === 4) return [techBlock(a, '30 min', true)];
  if (s === 5) {
    const run = gate >= 1 ? [sprintBlock(first ? '4 × 20 m' : '3 × 50 m', first ? '85%' : 'tot mai repede, ultima la 100%', false), { type: 'cardio', key: 'c-pace', kind: 'pace', machine: 'run', m2: { d: 'Test: 1000 m', rs: 0, how: first ? 'Ritm egal, 9 din 10. Notezi timpul la fiecare 200 m.' : 'Contra timp. Notezi timpul la fiecare 200 m.', ice: true } }] : [];
    const jump = !first && gate >= 3 ? [steps('first', 'Săritura', 'trei încercări la maximum', [trial('j')], 6, { cat: 'spd', feed: 'legs', test: true })] : [];
    return [...run.slice(0, 1), ...jump, ...run.slice(1), chainBlock('Test: fiecare probă la maximum', '', st, date, true)];
  }
  return [{ type: 'cardio', key: 'c-erg', kind: 'erg', machine: 'row', m2: { d: 'Test: 1500 m, apoi 1000 m pe AirBike', how: 'Contra timp, cu 15 minute între ele. Notezi și pulsul maxim: din el se calculează intervalele de seara.', sp: 120, rs: 900 } }, bagBlock('Trei runde filmate', '3 × 3 min', first ? 'La sac: numeri jab-urile, teep-urile și ieșirile.' : 'La sac sau cu partener: numeri jab-urile, intrările oprite și ieșirile.')];
}
function lastBlocks(st, dd, date, a, gate) {
  const line = (t, d, c = '', x = {}) => ({ t, d: fill(d, st, date), c, min: 4, ...x });
  if (dd === 6) return [steps('posts', 'Ultimul tras și împins', '', [line('Pull-ups', '3 × {t50}', 'Departe de epuizare.'), line('Bench Press, 50 kg', '1 × 10', 'Ușor și rapid.'), line('Push-ups', '1 × {p50}'), line('Posturile din ziua 2', 'o trecere lentă', 'Fără sărituri.', { min: 8 })], 25, { cat: 'str', feed: 'combo' })];
  if (dd === 5) return [paceBlock({ d: fill('4 × 200 m, fiecare în {r200}', st, date), rs: 120, how: 'Primele două în ritmul probei, ultimele două cu 2–3 secunde mai repede.' }, gate, { p: 'D' }), chainBlock('Dead Hang {h50}, Squats {g50}, Sit-ups {a50}, Push-ups {p50}', 'Un minut între probe. Te oprești proaspăt.', st, date)];
  if (dd === 4) return [bikeBlock(20, 'Ușor.'), steps('care', 'Wall Sit', '', [{ t: 'Wall Sit', d: '3 × 45 s', c: 'Ultimele dinaintea concursului.', ph: wallTimer(3), min: 7 }], 7, { cat: 'str' }), mobBlock];
  if (dd === 3) return [steps('posts', 'Ascuțire', '', [line('Accelerări', '3 × 20 m', 'La 95%, 2 minute pauză.'), line('Săritura', gate > 2 ? '2 × Long Jump' : '2 × Snap-down', 'Cu pantofii de concurs.'), line('Alergare', '2 × 200 m, fiecare în {r200}', '3 minute pauză.', { min: 6 }), line('Push-ups și Pull-ups', '15 + 3')], 25, { cat: 'spd', feed: 'legs' })];
  if (dd === 1) return [steps('posts', 'Activare', '', [line('Bicicletă ușoară', '8 min', '', { min: 8 }), line('Accelerări', '2 × 20 m'), line('Push-ups', '1 × 5', '', { min: 1 })], 12, { cat: 'spd' })];
  if (dd === 0) return [steps('meet', 'Probele', 'o singură încercare la fiecare', ['s', 'j', 'm', 'h', 'g', 'a', 'p'].map((k) => ({ ...trial(k), d: '' })), 60, { cat: 'cond', feed: 'power', test: true, contest: true }), sparBlock({ p: 'C', u: 0 }, 'Runda', '1 × 3 min', 'Primul schimb e al tău. Două-trei lovituri curate, apoi ieși.')];
  return [circBlock('Circuitul zilei 2', 100, 'Regulile lor bat orice plan: bara nu se lasă, picioarele nu ating funia, banca nu se calcă.', { p: 'C', v: 3 }, 3)];
}

/** The plan for a date, in HYBRID's day shape. */
export function m2Day(st, date, { easy = false } = {}) {
  const w = weekOf(date); const key = DAY_KEYS[(parseIso(date).getDay() + 6) % 7]; const P = planWeek(st, w); const a = P.a; const x = P.days[DAY_KEYS.indexOf(key)];
  const gate = gateOn(st, date); const known = !!shiftsOf(st, mondayOfWeek(w));
  const base = { m2: true, key, name: DAY_NAMES[key], date, am: [], pm: [], sn: x.s, week: w, shift: known ? x.sh : null, when: { am: known && parseInt(x.at, 10) >= 12 ? 'pm' : 'am', pm: 'pm' },
    parts: known ? { am: `De la ${x.at}`, pm: `De la ${x.at2}` } : { am: 'Ședința zilei', pm: 'Seara' }, short: known ? { am: x.at, pm: x.at2 } : { am: '', pm: 'Seara' } };
  const rest = (title, focus) => ({ ...base, title, focus, rest: true, am: [REST] });
  if (x.rec) { const [title, what, kind, min] = x.rec; return kind ? { ...base, title, focus: what, easy: true, am: [kind === 'bike' ? bikeBlock(min, 'Fără cronometru.') : techBlock({ p: 'A', u: 0 }, `${min} min`, true)] } : rest(title, what); }
  if (x.dd != null) {
    if (x.dd === 'rec') return rest('Refacere', 'Somn, mâncare, plimbare.');
    const [title, focus] = LAST[x.dd];
    if (x.dd === 2) return rest(title, focus);
    return { ...base, title, focus, keystone: x.dd <= 0, contest: x.dd <= 0, am: lastBlocks(st, x.dd, date, a, gate) };
  }
  if (!x.s) return rest('Odihnă', x.skipped ? `Între ture nu e loc de antrenament. Ședința ${x.skipped} se mută în prima zi bună.` : x.pn ? 'Dormi după tură. O plimbare, atât.' : 'Fără antrenament: somn, mâncare, mobilitate ușoară dacă vrei.');
  const s = x.s; const notes = []; const nap = x.sh === '3' && !x.pn ? 'Pui de somn de 30–60 de minute înainte de tură.' : '';
  if (a.test) {
    const hard = KEY.includes(s); const M = morning(st, date);
    if (hard && x.pn) notes.push('După o noapte lucrată cifrele ies mai mici. Mută testul, dacă poți.');
    else if (hard && (M.v === 'cut' || M.v === 'stop')) notes.push(`Dimineața ai avut ${M.why.join(', ')}. Mută testul, dacă poți.`);
    if (s === 5 && gate < 1) notes.push('Poarta 1 a genunchiului e închisă: fără alergare rapidă, rămâne testul la rower.');
    const lead = !hard ? `Zi ușoară între teste.${s === 2 ? ' Azi notezi greutatea, talia și trei poze.' : ''}` : a.p === 'T' ? PH.T.first : 'Săptămână de teste: vii odihnit.';
    return { ...base, title: TEST[s], focus: [lead, ...notes, nap].filter(Boolean).join(' '), keystone: hard, easy: !hard, am: testBlocks(st, s, date) };
  }
  const night = x.pn && KEY.concat(4).includes(s) && s !== 6; const M = easy ? { v: null } : morning(st, date); const cut = M.v === 'cut'; const sore = kneeSore(st, date);
  if (M.v === 'stop') return { ...base, title: 'Zi ușoară', focus: `Dimineața ai avut ${M.why.join(', ')}: azi bicicletă ușoară sau nimic. Febră sau amețeală? Nimic.`, easy: true, replaced: NAME[a.p]?.[s] ?? NAME['ABCD'.includes(a.p) ? 'A' : 'E'][s], am: [bikeBlock(30, 'Ușor, cât să te refaci.')] };
  if (cut) notes.push(`Ședința e scurtată (${M.why.join(', ')}): o treime mai puține serii, fără sprint, sărituri și partener.`);
  if (sore && !cut) notes.push('Genunchiul a trecut de 4: șapte zile fără sărituri, sprint și alergare rapidă.');
  if (x.pn) notes.push({ 1: 'După noapte: fără sprinturi și sărituri, doar forța, cu o repetare în plus în rezervă.', 2: 'După noapte: o repetare în plus în rezervă la fiecare set.', 3: '', 4: 'După noapte: umbră și sac ușor, fără partener.', 5: 'ABCD'.includes(a.p) ? 'După noapte: alergare ușoară și lanțul la jumătate.' : 'După noapte: fără agilitate, începi cu greutățile.', 6: 'După noapte: ritm 6 din 10, fără cronometru.' }[s]);
  const n = 'ABCD'.includes(a.p) ? 'A' : 'E';
  let am = blocksOfSession(st, a, s, date, { night, gate, cut, sore, soft: x.pn && s < 3 }); let pm = [];
  const iv = !x.iv ? null : cut && pick(V[a.p][0], a.v, a.u) ? bikeBlock(30, 'Intervalele devin 30 de minute ușor.') : vo2Block(a.p, a.v, a.u);
  if (iv && s === 3) { am = [iv, ...am.filter((b) => b.kind !== 'z2')]; if (!cut) notes.push('Intervalele au venit aici: în ziua cu ședința 2 nu ai trei ore între sală și bicicletă.'); } else if (iv) pm = [iv];
  const why = `${(a.sim ? WHY.SIM : WHY[a.p])?.[s] ?? WHY[n][s]}${a.p === 'A' && s === 1 ? ' În ianuarie doar aterizezi.' : ''}${pm.length ? ' Seara, bicicletă.' : ''}`;
  return { ...base, replaced: null, cut, title: a.sim && s > 4 ? `Simulare: ziua ${s - 4}` : NAME[a.p]?.[s] ?? NAME[n][s], focus: [why, ...notes, nap].filter(Boolean).join(' '), keystone: KEY.includes(s), am, pm,
    place: (PLACE[a.p]?.[s] ?? PLACE[n][s]).replace(', seara acasă', pm.length ? ', seara acasă' : ''), warm: am[0]?.type === 'cardio' ? null : WARM[n][s] || null };
}

/* ───────── targets ───────── */
const kgOn = (st, date) => st.body.filter((b) => b.date <= date).sort(byDate).at(-1)?.kg ?? st.profile?.weight ?? 100;
const e1 = (load, r, rir) => load * (1 + Math.min(12, r + rir) / 30);
const kgTxt = (w) => String(w).replace('.', ',');
const sentence = (t) => (t ? `${t.charAt(0).toUpperCase()}${t.slice(1)}${/[.!?]$/.test(t) ? '' : '.'}` : '');
const rirTxt = (rpe) => (rpe <= 6 ? 'Ușor' : `${kgTxt(10 - rpe)} în rezervă`);
const loadStep = (ex) => (ex.kind === 'mc' ? 5 : ex.kind === 'db' ? 2 : 2.5);
const DB_MAX = 30; // the athlete's heaviest dumbbells; past them only the repetitions grow
/** The load of a slot. The best of the last two sessions gives an estimated max, reps in reserve included, and the week's
 *  reps and reserve are read back from it; `tm` (a training max, 96% of the max) stands in where nothing was logged yet. */
export function m2LiftTarget(st, slot, date, tm = null) {
  const t = loadTarget(st, slot, date, tm); const last = t.w > DB_MAX && EX[slot.id].kind === 'db';
  return last ? { ...t, w: DB_MAX, reps: Array(slot.sets).fill(slot.max), note: 'Ganterele se opresc la 30 kg: de aici adaugi repetări și cobori mai lent.' } : t;
}
function loadTarget(st, slot, date, tm) {
  const ex = EX[slot.id]; const flat = Array(slot.sets).fill(slot.min); const base = { type: slot.type, sets: slot.sets, rpe: slot.rpe, reps: flat, w: null };
  const per = slot.per ? ` ${slot.per}` : ''; const note = sentence(slot.note); const text = (...x) => x.filter(Boolean).join(' ');
  if (ex.fix) return { ...base, w: ex.fix, note: note || 'Greutatea din probă, neschimbată.' };
  if (ex.m === 'rep' || ex.m === 'sec') return { ...base, reps: Array(slot.sets).fill(slot.max), note: text(slot.min !== slot.max ? `Între ${slot.min} și ${slot.max}${per}.` : per ? `Repetările sunt${per}.` : '', note) };
  // speed and technique sets of another program sit far from the max, so they say nothing about it
  const hist = st.sessions.filter((s) => s.done && s.date < date && daysBetween(s.date, date) <= 80 && !['de', 'skill'].includes(s.lifts?.[slot.id]?.plan?.type) && s.lifts?.[slot.id]?.sets?.some((x) => x.done && x.w !== '' && x.w != null)).sort(byDate);
  if (ex.m === 'cm' || ex.m === 's') {
    const all = hist.flatMap((s) => s.lifts[slot.id].sets.filter((x) => x.done && +x.w > 0).map((x) => +x.w)); const top = all.length ? (ex.m === 'cm' ? Math.max(...all) : Math.min(...all)) : null;
    return { ...base, note: text(note, top ? `Cel mai bun de până acum: ${kgTxt(top)} ${ex.m === 'cm' ? 'cm' : 's'}.` : 'Notezi fiecare încercare.') };
  }
  const help = ex.m === 'help';
  // four or more sets of pull-ups or dips tire each other: one more rep is kept in reserve, in the target and in the reading
  const spare = (n) => (help && n >= 4 ? 1 : 0); const rir = 10 - slot.rpe + spare(slot.sets);
  const mid = slot.min === slot.max ? slot.max : Math.round((slot.min + slot.max) / 2);
  const readOf = (s) => {
    const L = s.lifts[slot.id]; const plan = L.plan || {}; const sets = L.sets.filter((x) => x.done && x.w !== '' && x.w != null); const kg = kgOn(st, s.date); const goal = plan.max ?? plan.reps ?? 0;
    const effort = sets.map((x) => +x.rpe).filter(Boolean);
    return { sets, plan, top: help ? Math.min(...sets.map((x) => +x.w)) : Math.max(...sets.map((x) => +x.w)), reps: sets.map((x) => +x.r || 0), hard: effort.length > 0 && Math.max(...effort) > (plan.rpe ?? 10),
      max: Math.max(...sets.map((x) => e1(help ? kg - +x.w : +x.w, +x.r || 0, 10 - (+x.rpe || plan.rpe || slot.rpe) + spare(plan.sets)))),
      full: sets.length >= (plan.sets || 1) && sets.every((x) => +x.r >= goal && (!+x.rpe || +x.rpe <= (plan.rpe || 10))), goal };
  };
  const last = hist.length ? readOf(hist.at(-1)) : null; const before = hist.length > 1 ? readOf(hist.at(-2)) : null;
  let max = last ? Math.max(last.max, before ? before.max * 0.97 : 0) : null; let from = last ? 'log' : '';
  if (max == null && help) { const t = resultOf(st, slot.id === 'pullHelp' ? 't' : 'd', date); if (t) { max = e1(kgOn(st, date), t.v, 0); from = t.date ? 'test' : 'guess'; } }
  if (max == null && tm) { max = tm / 0.96; from = 'tm'; }
  const room = `${rirTxt(slot.rpe)}.`; const step = loadStep(ex); const at1 = (r) => max * (last?.full ? 1.015 : 1) / (1 + Math.min(12, r + rir) / 30);
  if (max == null) return { ...base, reps: Array(slot.sets).fill(mid), note: text(`Prima dată: alege o greutate pe care ai face-o de ~${mid + Math.round(rir)} ori și fă ${mid}.`, note, 'De aici HYBRID crește singur.') };
  if (help) {
    const w = Math.max(0, roundTo(kgOn(st, date) - at1(slot.max), 2.5));
    return { ...base, w, note: text(`${w ? `${kgTxt(w)} kg ajutor` : 'Fără ajutor'}, ${room.toLowerCase()}`, last ? (last.full ? 'Data trecută au ieșit toate: ajutorul scade.' : 'Ajutorul rămâne până ies toate repetările.') : from === 'test' ? 'Calculat din ultimul tău maxim.' : 'Fără test: am pornit de la 3 repetări curate. Corectezi din prima serie.') };
  }
  const same = last && last.plan.min === slot.min && last.plan.max === slot.max;
  if (slot.min !== slot.max && same && slot.rpe > 6) {
    if (last.sets.length >= Math.min(slot.sets, last.plan.sets || 1) && last.reps.every((r) => r >= slot.max) && !last.hard) return { ...base, w: last.top + step, note: text(`${room} Ai ajuns la ${slot.max} pe toate seriile: +${kgTxt(step)} kg și pornești de la ${slot.min}.`, note) };
    if (last.reps.every((r) => r >= slot.min)) return { ...base, reps: flat.map((_, i) => clamp((last.reps[i] ?? last.reps.at(-1)) + (last.hard ? 0 : 1), slot.min, slot.max)), w: last.top, note: text(`${room} ${last.hard ? 'Aceeași greutate și repetări: data trecută a fost prea greu.' : 'Aceeași greutate, o repetare în plus pe serie.'}`, note) };
    const miss2 = before && before.plan.min === slot.min && before.reps.some((r) => r < slot.min);
    return { ...base, w: miss2 ? Math.max(step, roundTo(last.top * 0.9, step)) : last.top, note: text(miss2 ? `Două ședințe sub ${slot.min} repetări: scad 10% și reconstruim.` : `${room} Aceeași greutate, până faci ${slot.min} pe fiecare serie.`, note) };
  }
  let w = Math.max(step, roundTo(at1(mid), step)); let why = last ? (last.full ? 'Data trecută au ieșit toate: greutatea crește.' : 'Calculată din data trecută.') : 'Calculată din maximul tău de lucru.';
  // a step of 5 kg swallows 1.5%: after two full sessions at the same load it goes up one step anyway
  if (last?.full && w <= last.top) { const equal = last.goal === slot.max && last.plan.rpe === slot.rpe; if (equal && before?.full && before.top === last.top) w = last.top + step; else if (equal) why = 'Încă o ședință cu toate repetările și greutatea crește.'; else why = 'Calculată din data trecută.'; }
  return { ...base, reps: Array(slot.sets).fill(mid), w, note: text(`${room} ${why}`, note) };
}

const warm = (min, sub) => ({ label: 'Încălzire', sec: min * 60, cls: 'easy', sub });
const cool = { label: 'Revenire', sec: 300, cls: 'easy' };
const total = (ph) => Math.round(ph.reduce((a, x) => a + x.sec, 0) / 60);
const timeSec = (t) => (/:/.test(t) ? toSec(t) : Number(t.replace(',', '.').replace(/[^\d.]/g, '')));
/** The timer of a fast run, from its text: repetitions, a ladder of distances, 10-20-30, or a test. */
function runTimer(m) {
  const { d, rs } = m; const w = warm(d.startsWith('Test') || d.startsWith('Simulare') ? 12 : 10, 'Jog, mobilitate dinamică, trei accelerări');
  let x = /^(\d+) × (\d+) m, fiecare în ([\d:,]+)/.exec(d);
  if (x) return { goal: `${x[3]}${/:/.test(x[3]) ? '' : ' s'} la ${x[2]} m`, structure: `${x[1]} × ${x[2]} m`, phases: [w, ...repeat(+x[1], (i) => [{ label: `${x[2]} m · ${i}/${x[1]}`, sec: Math.round(timeSec(x[3])), cls: 'work', sub: `${x[3]}${/:/.test(x[3]) ? '' : ' s'}` }], rs, 'Mers'), cool] };
  if (/ m în /.test(d)) { const L = d.split(', ').map((q) => /(\d+) m în ([\d:,]+)/.exec(q)).filter(Boolean); return { goal: L.map((q) => q[2]).join(', '), structure: L.map((q) => `${q[1]} m`).join(' + '), phases: [w, ...repeat(L.length, (i) => [{ label: `${L[i - 1][1]} m`, sec: Math.round(timeSec(L[i - 1][2])), cls: 'work', sub: L[i - 1][2] }], rs, 'Mers'), cool] }; }
  x = /^10-20-30: (\d+) × 5 min/.exec(d);
  if (x) return { goal: '30 s jog, 20 s moderat, 10 s repede', structure: `${x[1]} × 5 min`, phases: [w, ...repeat(+x[1], (i) => repeat(5, (j) => [{ label: `Reprize ${i}/${x[1]} · minutul ${j}`, sec: 30, cls: 'easy', sub: 'Jog' }, { label: 'Moderat', sec: 20, cls: 'easy' }, { label: 'Repede', sec: 10, cls: 'work' }], 0), rs), cool] };
  x = /^(\d+) × \((\d+) × (\d+) m\), pauză (\d+) s/.exec(d);
  if (x) return { goal: 'la maximum', structure: `${x[1]} × ${x[2]} × ${x[3]} m`, phases: [w, ...repeat(+x[1], (i) => repeat(+x[2], (j) => [{ label: `Seria ${i} · ${j}/${x[2]}`, sec: Math.round(+x[3] / 6), cls: 'work' }], +x[4], 'Mers'), 240), cool] };
  return { goal: 'contra timp', structure: '1000 m', test: true, phases: [w, { label: '1000 m', sec: 300, cls: 'work', sub: 'Notezi timpul la fiecare 200 m' }, cool] };
}
/** Everything the cardio card shows for one of this program's sessions. */
export function m2Cardio(st, b, date, { hr, pain, longest }) {
  const m = b.m2; const kind = b.kind; const hrMax = st.profile?.hrMax || hrMaxFromAge(st.profile?.age || 25);
  const base = { m2: true, kind, machine: b.machine, machineName: { run: 'Alergare', bike: 'Bicicletă staționară', row: 'Rower' }[b.machine], level: 0, rpe: 8, how: '' };
  if (kind === 'z2') {
    const run = b.machine === 'run' && !pain; const want = b.machine === 'run' && pain ? 40 : m.min;
    const cap = run && longest ? Math.max(20, Math.round(longest * 1.1)) : want; const min = Math.min(want, cap); const z = run ? hr.z2 : [hr.z2[0] - 7, hr.z2[1] - 7];
    return { ...base, machine: run ? 'run' : 'bike', machineName: run ? 'Alergare' : 'Bicicletă staționară', name: run ? 'Alergare ușoară' : 'Bicicletă ușoară', min, structure: `${min} min`, hr: z, drift: 10, phases: [{ label: run ? 'Alergare ușoară' : 'Bicicletă ușoară', sec: min * 60, cls: 'easy', sub: `Puls ${z[0]}–${z[1]} bpm` }],
      note: `${b.machine === 'run' && pain ? 'Ai notat dureri la alergare în ultimele 7 zile: azi pe bicicletă. ' : ''}${min < want ? `Planul cerea ${want} min; crești cu cel mult 10% peste cea mai lungă alergare din ultimele două săptămâni (${longest} min). ` : ''}${m.how || ''}` };
  }
  if (kind === 'sprint') {
    const parts = m.text.split(' + ').map((q) => { const x = /(\d+) × (\d+) m( lansați)?/.exec(q); return [+x[1], +x[2], !!x[3]]; });
    const phases = [warm(10, 'Jog, mobilitate dinamică, trei accelerări')]; parts.forEach(([n, d, fly], k) => { phases.push(...repeat(n, (i) => [{ label: `${d} m · ${i}/${n}`, sec: Math.max(3, Math.round(d / 6)), cls: 'work', sub: fly ? 'Lansat, la maximum' : m.eff }], m.hill ? 120 : d * 6, 'Mers')); if (k < parts.length - 1) phases.push({ label: 'Mers', sec: parts[k + 1][1] * 6, cls: 'rest' }); });
    const has = (d) => parts.some((x) => x[1] === d); const hard = /9[5-9]|100/.test(m.eff || '');
    return { ...base, rpe: 9, name: m.hill ? 'Accelerări la deal' : 'Accelerări pe plat', structure: m.text, goal: m.eff, min: total(phases), phases, how: m.hill ? 'Pantă de 5–8%. Împingi dealul în spatele tău, cobori la pas. Fără deal sau pe gheață: AirBike, 8 secunde din oprire.' : 'Pornești din picioare, ca la probă. Primii pași joși și lungi, trunchiul se ridică abia după 10 m. Gheață? AirBike, 8 secunde din oprire.',
      note: `${m.text}, la ${m.eff || 'maximum'}. ${m.hill ? 'Două minute pauză.' : 'Un minut pauză la fiecare 10 m alergați.'} Te oprești când timpul crește cu 5%.`, fields: hard && !m.hill ? [has(30) ? { k: 'b30', label: 'Cel mai bun 30 m', unit: 's' } : null, has(50) ? { k: 'b50', label: 'Cel mai bun 50 m', unit: 's', ev: 's' } : null].filter(Boolean) : [] };
  }
  if (kind === 'pace') {
    const T = runTimer(m); const test = !!T.test;
    return { ...base, rpe: 9, name: test ? 'Test: 1000 m' : /^10-20-30/.test(m.d) ? '10-20-30' : 'Ritmul probei', structure: T.structure, goal: T.goal, min: total(T.phases), phases: T.phases, test, note: `${m.how || ''}${m.ice ? ' Gheață? Pe bandă, la 1%.' : ''}`.trim(), fields: test ? [{ k: 'time', label: 'Timpul pe 1000 m', time: true, ev: 'm', need: true }] : [{ k: 'rep', label: 'Timpul mediu pe repetare', time: true, short: true }] };
  }
  if (kind === 'erg') {
    const x = /^(\d+) × (\d+) m/.exec(m.d);
    if (!x) { const two = /AirBike/.test(m.d); const ph = [warm(8, 'Progresiv, două accelerări'), { label: '1500 m, contra timp', sec: 360, cls: 'work', sub: 'Primii 500 m în 2:01–2:02' }, ...(two ? [{ label: 'Pauză', sec: 900, cls: 'rest' }, { label: 'AirBike 1000 m', sec: 120, cls: 'work' }] : []), cool];
      return { ...base, rpe: 10, test: true, name: 'Test: rower', structure: two ? '1500 m + AirBike 1000 m' : '1500 m', goal: 'sub 6:00', min: total(ph), phases: ph, note: m.how, fields: [{ k: 'row', label: 'Rower 1500 m', time: true, save: 'row1500', need: true }, ...(two ? [{ k: 'air', label: 'AirBike 1000 m', time: true, save: 'air1000' }] : []), { k: 'hrm', label: 'Pulsul maxim', unit: 'bpm', hrMax: true }] }; }
    const sec = Math.round(m.sp * x[2] / 500); const phases = [warm(5, 'Ușor'), ...repeat(+x[1], (i) => [{ label: `${x[2]} m · ${i}/${x[1]}`, sec, cls: 'work', sub: `${mmss(m.sp)} pe 500 m` }], m.rs), { ...cool, sec: 120 }];
    return { ...base, name: 'Rower', structure: m.d, goal: `${mmss(m.sp)} pe 500 m`, min: total(phases), phases, note: m.how, fields: [{ k: 'split', label: 'Media pe 500 m', time: true }] };
  }
  // evening intervals: "4 × 4 min", or "2 × (10 × 30/15 s)"
  const pct = /(\d+)–(\d+)%/.exec(m.txt); const bpm = pct ? [Math.round(hrMax * pct[1] / 100), Math.round(hrMax * pct[2] / 100)] : null; const y = /^(\d+) × (\d+) min/.exec(m.d); const z = /^(\d+) × \((\d+) × (\d+)\/(\d+) s\)/.exec(m.d);
  const easy = /doar 1 min/.test(m.txt) ? 60 : /2 min ușor/.test(m.txt) ? 120 : 180; const sub = bpm ? `Puls ${bpm[0]}–${bpm[1]} spre final` : 'Tare, dar constant';
  const phases = [warm(10, 'Progresiv'), ...(y ? repeat(+y[1], (i) => [{ label: `Interval ${i}/${y[1]}`, sec: +y[2] * 60, cls: 'work', sub }], easy, 'Ușor') : z ? repeat(+z[1], (i) => repeat(+z[2], (j) => [{ label: `Seria ${i} · ${j}/${z[2]}`, sec: +z[3], cls: 'work', sub: 'Tare' }], +z[4], 'Ușor'), 240) : []), cool];
  return { ...base, rpe: 9, name: 'Intervale pe bicicletă', structure: m.d, goal: pct ? `${pct[1]}–${pct[2]}%` : 'tare', hr: bpm, min: total(phases), phases, note: `${m.why ? `${m.why} ` : ''}${m.d}: ${m.txt}.`, how: 'La cel puțin 3 ore după sală. Primul interval trebuie să pară prea ușor.', fields: [{ k: 'hr', label: 'Pulsul la final', unit: 'bpm' }] };
}
