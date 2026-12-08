// Motorul de progresie AQUILA — aplică regulile Hybrid365 sesiune cu sesiune.
import { EX, DAYS, DAY_KEYS, TEST_DAYS, TESTS, THRESHOLD_LADDER, ENGINE_LADDER, AMRAP_STATIONS, CORE_WEEKLY, PLAN, PLANS, dayKeyOf } from '../data/program.js';
import { roundTo, e1rm, brzycki, fmtPace, clamp, daysBetween, iso, parseIso, addDays, mondayOf, zones, hrMaxFromAge } from './util.js';
import { startMonday } from './store.js';

/* ───────── utilitare istoric ───────── */
const doneSessions = (st) => st.sessions.filter((s) => s.done).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

export function weekIndex(st, date = iso()) {
  return Math.max(0, Math.floor(daysBetween(startMonday(st), iso(mondayOf(parseIso(date)))) / 7));
}
export const isDeload = (st, date = iso()) => st.deload.includes(weekIndex(st, date));

/* ───────── săptămâna de test: automat la fiecare a 8-a săptămână, sau pornită manual ───────── */
export const TEST_EVERY = 8;
// Viada: fără teste maximale dese; maximul de antrenament vine din seriile obișnuite, testele rămân doar la cerere.
const weekDate = (st, w) => iso(addDays(parseIso(startMonday(st)), w * 7));
// Macrociclul ghidului: testul cade în săptămâna 24; celelalte planuri testează la fiecare a 8-a săptămână.
const autoTest = (st, w) => (PLAN.macro ? macroPhase(st, weekDate(st, w)).test : !PLAN.noTestWeeks && (w + 1) % TEST_EVERY === 0);
export const isTestWeekIdx = (st, w) => st.testWeeks.includes(w) || (autoTest(st, w) && !st.testSkip.includes(w));
export const isTestWeek = (st, date = iso()) => isTestWeekIdx(st, weekIndex(st, date));
export const testDays = () => PLAN.testDays || TEST_DAYS;
export const dayPlan = (st, day, date = iso()) => (isTestWeek(st, date) && testDays()[day]) || DAYS[day];
export function weeksToTest(st, date = iso()) {
  const w = weekIndex(st, date);
  for (let i = 0; i < 30; i++) if (isTestWeekIdx(st, w + i)) return i;
  return null;
}

/* ───────── regula pulsului de dimineață (sistemul 2) ───────── */
/** Morning heart rate ≥ 5 bpm over the 7-day mean on this day and the day before (mean from the 7 days before those two, ≥ 3 values). */
export function rhrCheck(st, date = iso()) {
  const v = (d) => (st.rhr || []).find((x) => x.date === d)?.bpm || null;
  const prev = iso(addDays(parseIso(date), -1));
  const base = (st.rhr || []).filter((x) => x.date < prev && daysBetween(x.date, prev) <= 7).map((x) => +x.bpm).filter(Boolean);
  if (base.length < 3) return { base: null, today: v(date), need: 3 - base.length, alert: false };
  const mean = Math.round(base.reduce((a, b) => a + b, 0) / base.length);
  const t = v(date); const y = v(prev);
  return { base: mean, today: t, yesterday: y, alert: !!(t && y && t >= mean + 5 && y >= mean + 5) };
}
/** Plan day for a date: the calendar day, unless the morning-HR rule moved the week by 24 h ('z2' on the day it fired). */
export function effectiveDay(st, date = iso()) {
  const base = dayKeyOf(parseIso(date));
  if (!PLAN.rhrRule) return base;
  const mon = iso(mondayOf(parseIso(date)));
  const sh = (st.shifts || []).filter((d) => d >= mon && d <= date);
  if (sh.includes(date)) return 'z2';
  return DAY_KEYS[Math.max(0, DAY_KEYS.indexOf(base) - sh.length)];
}
export const isRestDay = (D) => !!D.recovery && !D.lifts && !D.run && !D.threshold && !D.sport;

/* ───────── macrociclul planului activ (blocuri, descărcări, reducere, test) ───────── */
const macroDef = () => PLAN.macroDef || PLANS.uha.macroDef;
export const macroStartKey = () => PLAN.startKey || 'uhaStart';
export function macroPhase(st, date = iso()) {
  const M = macroDef();
  const start = st.settings?.[macroStartKey()] || startMonday(st);
  const idx = Math.floor(daysBetween(start, iso(mondayOf(parseIso(date)))) / 7);
  const i = ((idx % M.weeks) + M.weeks) % M.weeks; const week = i + 1;
  const info = M.blocks.find((b) => week >= b.from && week <= b.to);
  const deload = !!M.deload?.includes(week); const taper = deload || !!M.taper?.includes(week);
  const volF = deload ? M.volF.deload : taper ? M.volF.taper : 1;
  return { week, weeks: M.weeks, block: info.n, cycle: Math.floor(idx / M.weeks) + 1, combo: !!M.combo?.includes(week), deload, taper, volF, test: week === M.test, info };
}
/** "descărcare, volum −40%" or "reducere, volum −35%" for the current week. */
export const taperText = (ph) => `${ph.deload ? 'descărcare' : 'reducere'}, volum −${Math.round((1 - ph.volF) * 100)}%`;
const phaseNow = (st, date) => (PLAN.macro ? macroPhase(st, date) : null);

/* ───────── Training Max: calibrare (Brzycki), apoi regula de promovare ───────── */
export const TM_KEY = { hackSquat: 'tmHack', rdl: 'tmRdl', declinePress: 'tmDecline', ohp: 'tmOhp', trapDl: 'tmTrap', chestPress: 'tmChest', tbarRow: 'tmRow' };
const TM_STEP = { hackSquat: 5, rdl: 5, declinePress: 2.5, ohp: 2.5, trapDl: 5, chestPress: 2.5, tbarRow: 2.5 };
/** The lifts the active plan runs on percentages of a Training Max. */
export const tmLifts = () => PLAN.tm || [];
const slotFor = (exId) => { for (const k of DAY_KEYS) { const sl = DAYS[k].lifts?.list.find((x) => x.id === exId && x.pct); if (sl) return sl; } return null; };
export function tmInfo(st, exId, slot = slotFor(exId)) {
  const step = TM_STEP[exId] || 2.5;
  const cal = st.bench.filter((b) => b.key === TM_KEY[exId] && b.value).sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  let tm = cal?.value || 0; let from = cal?.date || null; let src = cal ? 'calib' : null;
  if (!tm) {
    // fără calibrare salvată: cea mai bună serie curată (≤ 10 repetări, sub RPE 10) din istoric
    for (const s of st.sessions) {
      const e = s.lifts?.[exId]; if (!s.done || !e || e.swap) continue;
      for (const x of e.sets) if (x.done && !(+x.rpe >= 10)) { const v = brzycki(+x.w, +x.r); if (v > tm) { tm = v; from = s.date; src = 'sets'; } }
    }
  }
  if (!tm) return { tm: null, streak: 0, bumps: 0, step, cap: (slot?.rpe || 8) - 1 };
  tm = roundTo(tm, 0.5);
  const cap = (slot?.rpe || 8) - 1;
  if (PLAN.tmRule === 'block') return blockTm(st, exId, tm, from, src, step, cap);
  let streak = 0, first = null, bumps = 0;
  const later = st.sessions.filter((s) => s.done && s.date >= from && s.lifts?.[exId]?.plan?.tm != null && !s.lifts[exId].swap).sort((a, b) => (a.date < b.date ? -1 : 1));
  for (const s of later) {
    const e = s.lifts[exId]; if (Math.abs(e.plan.tm - tm) > 0.01 || ['ease', 'deload', 'brake'].includes(e.plan.action)) continue;
    const sets = e.sets.filter((x) => x.done); const rpes = sets.map((x) => +x.rpe).filter(Boolean);
    const ok = sets.length >= (e.plan.sets || 1) && sets.every((x) => +x.r >= (slot?.min || 1)) && rpes.length === sets.length && Math.max(...rpes) <= cap;
    if (!ok) { streak = 0; first = null; continue; }
    streak++; first ||= s.date;
    if (streak >= 3 && daysBetween(first, s.date) >= 14) { tm += step; bumps++; streak = 0; first = null; }
  }
  return { tm, src, from, streak, bumps, step, cap };
}

/* Sistemul 2: TM-ul crește doar la începutul unui bloc nou (după descărcare), cu +5 kg lower / +2,5 kg upper,
   dacă RPE-ul mediu a scăzut în blocul trecut. „A scăzut” = media RPE din a doua jumătate a sesiunilor blocului
   (fără săptămâna de descărcare) e cu cel puțin 0,5 sub media din prima jumătate. */
function blockTm(st, exId, tm, from, src, step, cap) {
  const len = 7 * (macroDef().blocks[0].to - macroDef().blocks[0].from + 1);
  const start = st.settings?.[macroStartKey()] || startMonday(st);
  const now = iso(); let bumps = 0; let trend = null;
  const rpeOf = (s) => { const r = s.lifts[exId].sets.filter((x) => x.done && +x.rpe).map((x) => +x.rpe); return r.length ? r.reduce((a, b) => a + b, 0) / r.length : null; };
  const halves = (a, b) => {
    const xs = st.sessions.filter((s) => s.done && s.date >= a && s.date < b && s.date >= from && s.lifts?.[exId]?.plan?.tm != null && !s.lifts[exId].swap && !['deload', 'ease'].includes(s.lifts[exId].plan.action))
      .sort((p, q) => (p.date < q.date ? -1 : 1)).map(rpeOf).filter((v) => v != null);
    if (xs.length < 2) return null;
    const h = Math.floor(xs.length / 2); const mean = (v) => v.reduce((x, y) => x + y, 0) / v.length;
    return { early: mean(xs.slice(0, h)), late: mean(xs.slice(xs.length - h)), n: xs.length };
  };
  for (let k = 0; k < 200; k++) {
    const a = iso(addDays(parseIso(start), k * len)); const end = iso(addDays(parseIso(start), (k + 1) * len));
    if (a > now) break;
    const work = iso(addDays(parseIso(end), -7)); // fără săptămâna de descărcare de la finalul blocului
    const h = halves(a, work);
    if (end > now) { trend = h; break; }
    if (end > from && h && h.late <= h.early - 0.5) { tm += step; bumps++; }
  }
  return { tm, src, from, streak: 0, bumps, step, cap, rule: 'block', trend };
}

/* ───────── ritmul de 5K (VT2) și zonele personale (VT1, prag) ───────── */
const lastBench = (st, key) => st.bench.filter((b) => b.key === key && b.value).sort((a, b) => (a.date < b.date ? 1 : -1))[0] || null;
export function paceInfo(st) {
  const cal = lastBench(st, 'vt2'); if (!cal) return null;
  let pace = cal.value, streak = 0, bumps = 0;
  const thr = st.sessions.filter((s) => s.done && s.date > cal.date && s.thr?.done && !s.thr.easySwap && !s.thr.reduced).sort((a, b) => (a.date < b.date ? -1 : 1));
  for (const s of thr) {
    // promovare: 3 sesiuni la rând cu RPE ≤ 7 (ținta e 8) și toate repetările → ritmul de 5K scade cu 4 s/km
    if (s.thr.rpe && s.thr.rpe <= 7 && s.thr.allReps !== false) { streak++; if (streak >= 3) { pace -= 4; bumps++; streak = 0; } } else streak = 0;
  }
  return { pace, from: cal.date, streak, bumps, sub: [Math.round(pace / 0.94), Math.round(pace / 0.92)], vo2: lastBench(st, 'vvo2')?.value || null };
}
export function myZones(st) {
  const z = zones(st.profile?.hrMax || hrMaxFromAge(st.profile?.age || 30), st.profile?.hrRest);
  const vt1 = lastBench(st, 'vt1')?.value; const lthr = lastBench(st, 'lthr')?.value;
  if (vt1) z.z2 = [vt1 - 12, vt1];
  if (lthr) z.thr = [Math.round(lthr * 0.95), lthr];
  return { ...z, vt1: vt1 || null, lthr: lthr || null };
}

/* ───────── rezultate de test ───────── */
export function benchHistory(st, key) {
  if (TESTS[key]?.kind === 'rep') return st.tests.filter((t) => t.ex === key).sort((a, b) => (a.date < b.date ? -1 : 1)).map((t) => ({ date: t.date, value: t.value }));
  return st.bench.filter((b) => b.key === key).sort((a, b) => (a.date < b.date ? -1 : 1));
}
export const vo2Cooper = (m) => Math.round(((m - 504.9) / 44.73) * 10) / 10;
// Rockport (Kline 1987): 132,853 − 0,0769·kg·2,2046 − 0,3877·vârstă + 6,315·(bărbat) − 3,2649·minute − 0,1565·puls
export const vo2Rockport = (st, sec, hr) => {
  const p = st.profile || {}; const kg = latestBodyweight(st) || p.weight || 80;
  return Math.round((132.853 - 0.0769 * kg * 2.2046 - 0.3877 * (p.age || 30) + 6.315 * (p.sex === 'f' ? 0 : 1) - 3.2649 * (sec / 60) - 0.1565 * hr) * 10) / 10;
};
export function benchFmt(key, v) {
  const T = TESTS[key];
  if (v == null) return '—';
  if (T.kind === 'rep') return `${v}${EX[T.ex].kind === 'hold' ? ' s' : ' rep'}`;
  if (T.kind === 'rm') return `${Math.round(v)} kg e1RM`;
  if (T.kind === 'dist') return `${v} m · VO₂max ~${vo2Cooper(v)}`;
  if (T.kind === 'rockport') return `VO₂max ~${v}`;
  if (T.kind === 'amrap') return `${v} rep`;
  if (T.kind === 'time') return `${Math.floor(v / 60)}:${String(Math.round(v % 60)).padStart(2, '0')}`;
  if (T.kind === 'z2') return `${v} km`;
  if (T.kind === 'tm') return `TM ${Math.round(v)} kg`;
  if (T.kind === 'hr') return `${v} bpm`;
  if (T.kind === 'pace') return `${fmtPace(v)} /km`;
  return String(v);
}
// mai mare = mai bine, cu excepția timpului și a ritmului
export const benchBetter = (key, a, b) => (['time', 'pace'].includes(TESTS[key].kind) ? a < b : a > b);

/* ───────── încadrarea în zona de puls ───────── */
export function hrStatus(hr, range) {
  if (!hr || !range) return null;
  if (hr > range[1]) return { k: 'hi', d: hr - range[1] };
  if (hr < range[0]) return { k: 'lo', d: range[0] - hr };
  return { k: 'in', d: 0 };
}
export function hrRanges(st) {
  return myZones(st);
}

const stepFor = (kind, w) => {
  if (kind === 'db') return w >= 10 ? 2 : 1;
  if (kind === 'bb') return 2.5;
  if (kind === 'mc') return 5;
  return 2.5;
};
export const roundLoad = (kind, w, inc) => +roundTo(w, kind === 'mc' ? 2.5 : kind === 'db' ? (inc || stepFor(kind, Math.abs(w))) : stepFor(kind, Math.abs(w))).toFixed(2);
// sesiunile reduse (descărcare / readiness roșu) nu devin bază pentru progresie
const REDUCED = new Set(['deload', 'ease']);

/* ───────── readiness ───────── */
export function readiness(r, st = null, date = null) {
  if (!r) return null;
  // chestionar de wellness tip Hooper/McLean: somn, energie, febră, stres, dispoziție
  let v = ((r.sleep - 1) + (r.energy - 1) + (5 - r.sore) + (5 - r.stress) + ((r.mood ?? 3) - 1)) / 20 * 100 - (r.pain ? 15 : 0);
  const notes = [];
  let rest = false;
  if (st) {
    const day = date || iso();
    const hist = st.sessions.filter((s) => s.readiness && s.date < day).sort((a, b) => (a.date < b.date ? -1 : 1));
    // puls de dimineață vs media ta (≥ 7 măsurători)
    const rh = hist.map((s) => +s.readiness.rhr).filter(Boolean).slice(-30);
    if (r.rhr && rh.length >= 7) {
      const base = rh.reduce((a, b) => a + b, 0) / rh.length; const d = r.rhr - base;
      if (d >= 8) { v -= 15; notes.push(`Puls de dimineață +${Math.round(d)} bpm față de media ta (${Math.round(base)}): oboseală, stres sau început de răceală.`); }
      else if (d >= 4) { v -= 7; notes.push(`Puls de dimineață ușor crescut (+${Math.round(d)} bpm).`); }
    }
    // HRV: ln rMSSD, media pe 7 zile vs intervalul tău normal (± ½ SD) — Plews 2013, Buchheit 2014
    const hv = hist.filter((s) => +s.readiness.hrv).slice(-30);
    if (r.hrv) {
      const ln = hv.map((s) => Math.log(+s.readiness.hrv));
      const week = [...hv.filter((s) => daysBetween(s.date, day) <= 6).map((s) => Math.log(+s.readiness.hrv)), Math.log(r.hrv)];
      if (ln.length >= 10 && week.length >= 3) {
        const m = ln.reduce((a, b) => a + b, 0) / ln.length;
        const sd = Math.sqrt(ln.reduce((a, b) => a + (b - m) ** 2, 0) / (ln.length - 1));
        const roll = week.reduce((a, b) => a + b, 0) / week.length;
        if (roll < m - 0.5 * sd) { v -= 12; notes.push('HRV (media pe 7 zile) sub intervalul tău normal: corpul răspunde greu la încărcare. Fără maxime azi, somn mai mult.'); }
        else if (Math.log(r.hrv) < m - sd) notes.push('HRV-ul de azi e scăzut, dar media pe 7 zile e normală — o singură valoare nu decide.');
      } else notes.push(`HRV: încă ${Math.max(0, 10 - ln.length)} măsurători până la intervalul tău normal. Măsoară minim 3 dimineți pe săptămână.`);
    }
  }
  // regula „neck check” pentru boală
  if (r.ill === 'above') { v = Math.min(v, 60); notes.push('Simptome deasupra gâtului (nas, gât): doar efort ușor, fără prag sau maxime. Dacă după 10 min te simți mai rău, oprește.'); }
  if (r.ill === 'below') { v = Math.min(v, 25); rest = true; notes.push('Febră sau simptome sub gât (piept, dureri musculare generalizate): azi odihnă completă. Marchează ziua ca ratată (boală).'); }
  const score = Math.round(clamp(v, 0, 100));
  const zone = score >= 70 ? 'green' : score >= 45 ? 'amber' : 'red';
  const verdict = rest ? 'Odihnă. Antrenamentul de azi te-ar costa mai mult decât îți aduce.' : {
    green: 'Verde. Corpul e pregătit — atacă planul și caută PR-uri.',
    amber: 'Galben. Faci planul, dar fără salturi de greutate și cu 2 repetări în rezervă.',
    red: 'Roșu. Azi construim, nu demonstrăm: volum redus, intensitate scăzută.',
  }[zone];
  return { score, zone, verdict, pain: !!r.pain, notes, rest };
}

/* ───────── corp & modul de cardio (impact) ───────── */
export function bodyStats(st) {
  const kg = latestBodyweight(st) || st.profile?.weight || 0;
  const h = (st.profile?.height || 0) / 100;
  return { kg, bmi: h ? kg / (h * h) : null, h };
}
export const RUN_MAX_KG = 120;
export const MODES = {
  run: { label: 'Alergare', how: null },
  runwalk: { label: 'Alergare-mers', how: 'Alternează 4 min alergare ușoară / 1 min mers alert, mereu în zonă.' },
  incline: { label: 'Mers pe bandă înclinată', how: 'Bandă la 8–12% înclinare, 4,5–6 km/h. Reglezi viteza sau înclinarea ca să rămâi în zonă și nu te ții de mânere.' },
  bike: { label: 'Bicicletă', how: 'Cadență 80–95 rpm, rezistența reglată după puls. Pe bicicletă pulsul e cu ~5–10 bpm mai mic la același efort — intervalele afișate sunt deja ajustate.' },
};
// Impactul la alergare e ~2–3× greutatea corpului la fiecare pas, la mers ~1,2× (ACSM, obezitate: modalități cu impact redus la început).
export function cardioMode(st, opts = {}) {
  const p = st.profile || {}; const set = st.settings.cardio || 'auto';
  const eq = p.equipment || [];
  const hasT = !eq.length || eq.includes('tread'); const hasB = !eq.length || eq.includes('bike');
  const { kg, bmi, h } = bodyStats(st);
  const joints = (p.injuries || []).some((j) => ['knee', 'ankle', 'hip'].includes(j));
  // pragul de alergare stabilit de sportiv: sub 120 kg aleargă, de la 120 kg cardio fără impact
  let level = 0; const why = [];
  if (kg >= RUN_MAX_KG) { level = 2; why.push(`${Math.round(kg)} kg, peste pragul tău de ${RUN_MAX_KG} kg`); if (joints) why.push('istoric de dureri la genunchi, gleznă sau șold'); }
  if (st.settings.lowImpact && level < 1) level = 1;
  const auto = set === 'auto';
  if (!auto) level = { run: 0, runwalk: 1, incline: 2, bike: 2, alt: 2 }[set] ?? level;
  if (opts.ready?.pain) { level = 2; why.push('durere articulară azi'); }
  let mode = level === 0 ? 'run' : level === 1 ? 'runwalk' : null;
  if (level === 2) {
    const pref = !auto && set !== 'alt' ? set : (p.lowPref || 'alt');
    if (pref === 'incline' && hasT) mode = 'incline';
    else if (pref === 'bike' && hasB) mode = 'bike';
    else mode = opts.hard ? (hasB ? 'bike' : 'incline') : (hasT ? 'incline' : 'bike');
    if (opts.ready?.pain && hasB) mode = 'bike';
  }
  if (opts.force === 'bike' && hasB) { mode = 'bike'; level = 2; why.push('programul cere bicicletă sau row'); }
  let back = null;
  if (auto && level === 2 && kg >= RUN_MAX_KG && !opts.ready?.pain && !opts.force) back = `Treci la alergare când ajungi sub ${RUN_MAX_KG} kg — mai ai ~${Math.max(1, Math.ceil(kg - RUN_MAX_KG))} kg.`;
  const note = level === 0 && joints && mode === 'run' ? 'Ai istoric de dureri articulare: dacă apare durere în timpul alergării, trece pe bicicletă din Setări → Cardio.' : null;
  return { mode, level, auto, why, back, note, label: MODES[mode].label, how: MODES[mode].how, hrAdj: mode === 'bike' ? -7 : 0 };
}
const adj = (range, d) => range.map((x) => x + d);

/* ───────── încărcare: sRPE (Foster 2001), monotonie și strain (Foster 1998) ───────── */
export const sessionLoad = (s) => (s.done && s.srpe && s.dur ? s.srpe * s.dur : 0);
export function loadStats(st, w) {
  const start = parseIso(startMonday(st)); start.setDate(start.getDate() + w * 7);
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(d.getDate() + i); return iso(d); });
  const daily = days.map((d) => st.sessions.filter((s) => s.date === d).reduce((a, s) => a + sessionLoad(s), 0));
  const total = daily.reduce((a, b) => a + b, 0);
  const mean = total / 7;
  const sd = Math.sqrt(daily.reduce((a, b) => a + (b - mean) ** 2, 0) / 6);
  const monotony = total && sd > 0 ? mean / sd : null;
  const prev = []; for (let i = 1; i <= 4 && w - i >= 0; i++) { const t = loadStatsLite(st, w - i); if (t) prev.push(t); }
  const base = prev.length ? prev.reduce((a, b) => a + b, 0) / prev.length : null;
  return { total, monotony, strain: monotony ? total * monotony : null, base, logged: daily.filter(Boolean).length };
}
function loadStatsLite(st, w) {
  const start = parseIso(startMonday(st)); start.setDate(start.getDate() + w * 7);
  const a = iso(start); const e = new Date(start); e.setDate(e.getDate() + 6); const b = iso(e);
  return st.sessions.filter((s) => s.date >= a && s.date <= b).reduce((x, s) => x + sessionLoad(s), 0);
}

/* ───────── screening energie (inspirat din IOC REDs CAT2, 2023) — doar semnalare, nu diagnostic ───────── */
export const REDS_Q = [
  { id: 'restrict', t: 'Mănânci intenționat mult mai puțin decât ai nevoie sau sari peste mese ca să slăbești mai repede?' },
  { id: 'loss', t: 'Ai slăbit mai mult de ~1% din greutate pe săptămână în ultima lună?' },
  { id: 'fatigue', t: 'Oboseală persistentă care nu trece după 1–2 zile de odihnă?' },
  { id: 'perf', t: 'Performanța a scăzut în ultimele săptămâni, deși te antrenezi constant?' },
  { id: 'ill', t: 'Te-ai îmbolnăvit des (răceli, infecții) în ultimele 2–3 luni?' },
  { id: 'bone', t: 'Dureri osoase localizate sau o fractură de stres în ultimul an?', w: 2 },
  { id: 'hormone', m: 'Libido scăzut sau erecții matinale mult mai rare decât de obicei?', f: 'Menstruație neregulată sau absentă (fără contracepție hormonală)?', w: 2 },
  { id: 'mood', t: 'Iritabilitate, somn prost sau stare de spirit scăzută fără un motiv clar?' },
];
export function redsResult(ans) {
  const score = REDS_Q.reduce((a, q) => a + (ans[q.id] ? (q.w || 1) : 0), 0);
  const level = score <= 1 ? 'verde' : score <= 3 ? 'galben' : score <= 5 ? 'portocaliu' : 'roșu';
  const text = {
    verde: 'Niciun semnal de deficit energetic. Repetă screening-ul peste 4 săptămâni.',
    galben: 'Câteva semnale. Mănâncă suficient în jurul antrenamentelor (carbohidrați înainte și după), redu deficitul caloric și prioritizează somnul. Repetă screening-ul în 2 săptămâni.',
    portocaliu: 'Mai multe semnale compatibile cu un deficit energetic. AQUILA nu pune diagnostice: programează o consultație la un medic de medicină sportivă. Până atunci, fără deficit caloric agresiv și fără teste maximale.',
    roșu: 'Semnale multiple, inclusiv unele importante. Mergi la un medic de medicină sportivă înainte să continui cu volumul actual. Până atunci: antrenamente ușoare, mese regulate, fără deficit caloric.',
  }[level];
  return { score, level, text };
}

/* ───────── ridicări: progresie dublă (repetări → greutate) ───────── */
function liftHistory(st, day, exId) {
  const out = [];
  for (const s of doneSessions(st)) {
    if (s.day !== day) continue;
    const e = s.lifts?.[exId];
    if (!e || REDUCED.has(e.plan?.action) || (e.swap || null) !== (st.swaps?.[exId] || null)) continue;
    const sets = e.sets.filter((x) => x.done && x.r > 0 && x.w != null && x.w !== '');
    if (sets.length) out.push({ date: s.date, sets, plan: e.plan });
  }
  return out;
}

export function bestE1rm(st, exId) {
  const bw = latestBodyweight(st) || st.profile?.weight || 0;
  let best = 0;
  for (const s of st.sessions) {
    const e = s.lifts?.[exId];
    if (!e || e.swap) continue;
    for (const x of e.sets) if (x.done) best = Math.max(best, e1rm(EX[exId].kind === 'wbw' ? bw + (+x.w) : +x.w, +x.r));
  }
  return best;
}

/** Ghidul: seriile de forță se fac pe procente din TM; greutatea urcă doar prin regula de promovare. */
function pctTarget(st, slot, opts) {
  const ex = EX[slot.id]; const info = tmInfo(st, slot.id, slot); const ph = phaseNow(st);
  let sets = ph?.taper ? Math.max(2, Math.round(slot.sets * ph.volF)) : slot.sets;
  const reps = slot.mode === 'speed' ? slot.min : slot.max;
  const pctTxt = `${Math.round(slot.pct * 1000) / 10}% din TM`;
  if (!info.tm) {
    return { w: null, reps: Array(sets).fill(reps), sets, action: 'start', tm: null,
      note: `Calibrare: urcă în trepte până la un ${slot.mode === 'speed' ? '5RM' : '3RM sau 5RM'} curat (fără grind) și notează greutatea, repetările și RPE-ul. Din seria ta HYBRID calculează TM-ul (Brzycki), apoi lucrezi la ${pctTxt}.` };
  }
  const w = roundLoad(ex.kind, info.tm * slot.pct, ex.inc);
  const last = doneSessions(st).find((s) => s.lifts?.[slot.id]?.sets?.some((x) => x.done));
  const promoted = last?.lifts[slot.id].plan?.tm != null && last.lifts[slot.id].plan.tm < info.tm;
  let action = promoted ? 'load' : 'hold';
  let note = `${pctTxt}: TM ${info.tm} kg${promoted ? ` — promovat de la ${last.lifts[slot.id].plan.tm} kg` : ''}. ${info.rule === 'block' ? `TM-ul crește cu ${info.step} kg la începutul blocului următor, dacă RPE-ul mediu scade față de începutul blocului.` : `Greutatea rămâne până la 3 sesiuni în 2+ săptămâni cu RPE ≤ ${info.cap} (acum ${info.streak}/3).`}`;
  // regula de frânare: data trecută RPE-ul a sărit cu 2 peste țintă → o serie mai puțin azi
  const lastRpe = last ? Math.max(0, ...last.lifts[slot.id].sets.filter((x) => x.done).map((x) => +x.rpe || 0)) : 0;
  if (slot.rpe && lastRpe >= slot.rpe + 2 && daysBetween(last.date, iso()) <= 10) { sets = Math.max(2, sets - 1); action = 'brake'; note = `Frânare: data trecută RPE ${lastRpe}, cu 2 peste țintă. Azi o serie mai puțin, aceeași greutate. ${note}`; }
  if (ph?.taper) note = `Săptămâna ${ph.week}: ${taperText(ph)}, aceeași intensitate. ${note}`;
  let t = { w, reps: Array(sets).fill(reps), sets, action, tm: info.tm, note };
  if (opts.ready?.zone === 'red') t = { ...t, reps: t.reps.slice(0, Math.max(2, sets - 1)), w: roundLoad(ex.kind, w * 0.9, ex.inc), action: 'ease', note: 'Readiness roșu: o serie mai puțin, −10% greutate.' };
  t.sets = t.reps.length;
  return t;
}

export function liftTarget(st, day, slot, opts = {}) {
  if (slot.pct) return pctTarget(st, slot, opts);
  const ex = EX[slot.id];
  const hist = liftHistory(st, day, slot.id);
  const deload = opts.deload;
  const ph = phaseNow(st); const taper = ph?.taper;
  const sets = deload ? Math.max(2, Math.ceil(slot.sets * 0.6)) : taper ? Math.max(1, Math.round(slot.sets * ph.volF)) : slot.sets;
  const flat = (r) => Array.from({ length: sets }, () => r);
  let t;

  if (!hist.length) {
    // Fără istoric pe acest slot: estimăm din e1RM-ul aceluiași exercițiu din altă zi.
    const best = bestE1rm(st, slot.id);
    if (slot.mode === 'speed' && best > 0) {
      const w = roundLoad(ex.kind, best * 0.75, ex.inc);
      t = { w, reps: flat(slot.min), action: 'start', note: `Viteză: ~75% din maximul tău de antrenament. Fiecare repetare cât mai rapidă.` };
    } else if (slot.mode === 'speed') {
      t = { w: null, reps: flat(slot.min), action: 'start', note: `Prima sesiune: alege ~75% din maxim — o greutate pe care ai ridica-o de ~10 ori. Fiecare repetare explozivă; aplicația preia de aici.` };
    } else if (slot.mode === 'max' && !best) {
      t = { w: null, reps: flat(slot.min), action: 'start', note: `Prima sesiune: urcă în trepte până la o greutate grea, dar curată, pentru ${slot.min} repetări (RPE ~8). Din ea aplicația îți calculează maximul de antrenament.` };
    } else if (best > 0) {
      const bw = latestBodyweight(st) || st.profile?.weight || 0;
      const raw = best / (1 + slot.max / 30) * 0.95;
      const w = roundLoad(ex.kind, ex.kind === 'wbw' ? raw - bw : raw, ex.inc);
      t = { w, reps: flat(slot.min), action: 'start', note: `Estimat din forța ta de la ${ex.name}. Țintește ${slot.min}–${slot.max} repetări cu 2 în rezervă.` };
    } else {
      t = { w: null, reps: flat(slot.min), action: 'start', note: `Prima sesiune: alege o greutate pe care o poți face de ~${slot.max + 2} ori. Aplicația preia de aici.` };
    }
  } else {
    const last = hist[0];
    const top = Math.max(...last.sets.map((x) => +x.w));
    const complete = last.sets.length >= slot.sets;
    const reps = last.sets.map((x) => +x.r);
    const rpes = last.sets.map((x) => +x.rpe).filter(Boolean);
    const grind = rpes.length && Math.max(...rpes) >= 10;
    // Viada: greutatea crește doar când același stimul se simte mai ușor (RPE sub plafonul slotului).
    const rpeOk = !slot.rpe || !rpes.length || Math.max(...rpes) <= slot.rpe;
    const allTop = complete && reps.every((r) => r >= slot.max) && !grind && rpeOk;
    const topButHard = complete && reps.every((r) => r >= slot.max) && !rpeOk;
    const allMin = reps.every((r) => r >= slot.min);
    const inc = ex.inc ?? stepFor(ex.kind, top);

    if (topButHard) {
      t = { w: top, reps: flat(slot.max), action: 'hold', note: `Ai făcut toate repetările, dar la RPE ${Math.max(...rpes)}. Rămâi la ${fmt(top, ex)} până se simte mai ușor (RPE ≤ ${slot.rpe}) — atunci crește greutatea.` };
    } else if (allTop) {
      t = { w: roundLoad(ex.kind, top + inc, ex.inc), reps: flat(slot.min), action: 'load', note: `Ai închis intervalul (${slot.max} × ${last.sets.length}). Urcă la ${fmt(top + inc, ex)} și pornește de la ${slot.min}.` };
    } else if (allMin) {
      const next = flat(slot.min).map((_, i) => clamp((reps[i] ?? reps[reps.length - 1]) + 1, slot.min, slot.max));
      t = { w: top, reps: next, action: 'reps', note: `Aceeași greutate, +1 repetare pe serie. Întâi repetări, apoi greutate.` };
    } else {
      const fails = hist.slice(0, 2).filter((h) => h.sets.some((x) => +x.r < slot.min)).length;
      if (fails >= 2) {
        const w = roundLoad(ex.kind, top - Math.max(inc, Math.abs(top) * 0.1), ex.inc);
        t = { w, reps: flat(slot.min), action: 'reset', note: `Două sesiuni sub ${slot.min} repetări. Scădem la ${fmt(w, ex)} și reconstruim mai puternic.` };
      } else {
        t = { w: top, reps: flat(slot.min), action: 'hold', note: `Repetă greutatea și atinge minim ${slot.min} pe fiecare serie.` };
      }
    }
  }

  // Ajustări de context: descărcare și readiness
  if (deload && t.w != null) {
    t.w = roundLoad(ex.kind, t.w > 0 ? t.w * 0.9 : t.w - 2.5, ex.inc);
    t.note = 'Săptămână de descărcare: ~60% din serii, 90% din greutate. Bară rapidă, zero grind.';
    t.action = 'deload';
  }
  if (opts.ready?.zone === 'red' && t.w != null) {
    t.reps = t.reps.slice(0, Math.max(2, t.reps.length - 1));
    t.w = roundLoad(ex.kind, t.w > 0 ? t.w * 0.9 : t.w - 2.5, ex.inc);
    t.note = 'Readiness roșu: o serie mai puțin, −10% greutate, 3 repetări în rezervă.';
    t.action = 'ease';
  } else if (opts.ready?.zone === 'amber' && t.action === 'load') {
    t.w = hist[0] ? Math.max(...hist[0].sets.map((x) => +x.w)) : t.w;
    t.reps = t.reps.map(() => slot.max);
    t.note = 'Readiness galben: amânăm saltul de greutate. Confirmă intervalul de sus încă o dată.';
    t.action = 'hold';
  }
  if (slot.mode === 'max') t.note = `Forță maximă (>90%): ${t.reps.length} × ${slot.min === slot.max ? slot.min : `${slot.min}–${slot.max}`}, pauze lungi, fără grind. ${t.note}`;
  if (slot.mode === 'speed') t.note = `Viteză (70–85%): ${t.reps.length} × ${slot.min}, fiecare repetare explozivă; dacă bara încetinește, oprește. ${t.note}`;
  if (slot.mode === 'heavy') t.note = `Greu: ${t.reps.length} × ${slot.min}, 2 repetări în rezervă, pauză 2–3 min. ${t.note}`;
  if (!slot.mode && slot.rpe) t.note += ' Hipertrofie: 1–2 repetări în rezervă, niciodată până la cedare.';
  if (slot.myo) t.note += typeof slot.myo === 'string' ? ` ${slot.myo}.` : ' Ultima serie Myo-reps: după serie, 15 s pauză, +3 repetări, 15 s pauză, +3 repetări.';
  if (slot.drop) t.note += ' Ultima serie: dropset — scazi ~30% din greutate și continui până la 1 repetare în rezervă.';
  if (slot.ss) t.note += ' Superset cu celelalte exerciții marcate: fără pauză între ele, 60–90 s după runda completă.';
  if (taper && !deload) t.note = `Săptămâna ${ph.week}: ${taperText(ph)}, aceeași greutate. ${t.note}`;
  t.sets = t.reps.length;
  return t;
}

/** Variația structurii (Viada, Cap. 2 și 4): ordinea accesoriilor se inversează la fiecare 4 săptămâni, ca durerea
    și oboseala să nu se lege mereu de același exercițiu. Exercițiile de forță și viteză rămân primele. */
export function liftOrder(st, list, date = iso()) {
  if (!PLAN.rotate) return list;
  const lead = list.filter((x) => x.mode); const rest = list.filter((x) => !x.mode);
  return Math.floor(weekIndex(st, date) / 4) % 2 ? [...lead, ...rest.reverse()] : list;
}

/* Volumul pe greutatea corpului (ex. 200 Push-ups): totalul se împarte în multe serii scurte, la ~50% din maxim,
   ca fiecare serie să rămână curată și departe de cedare. Fără maxim testat pornim de la o serie prudentă. */
const VOL_START = { pushup: 10, pullup: 3, situp: 15 };
export function volumeTarget(st, id, total) {
  const max = maxFor(st, id).value || 0;
  const size = Math.max(id === 'pullup' ? 2 : 5, max ? Math.round(max * 0.5) : VOL_START[id] || 10);
  const sets = Math.ceil(total / size);
  let note = max ? `Serii de ~${size} (jumătate din maximul tău de ${max}). Te oprești cu 2–3 repetări înainte de cedare.` : `Nu ai încă un maxim testat: pornim cu serii de ${size}. Fă testul de repetări maxime ca seriile să se potrivească ție.`;
  if (id === 'pullup' && max < 4) note += ' Dacă nu ieși cu repetări curate: bandă elastică, aparat asistat sau negative de 3–5 s.';
  if (id === 'pushup' && max && max < 10) note += ' Când nu mai ies curat: mâinile pe bancă.';
  return { size, sets, total, max, note };
}

/** Sesiune-cheie mâine? Atunci Zona 2 de azi se oprește la 5% derivă, nu la 10%. */
export function keystoneTomorrow(day) {
  const next = DAY_KEYS[(DAY_KEYS.indexOf(day) + 1) % 7];
  return !!DAYS[next]?.keystone;
}

/* Pliometria (Viada, Cap. 4): întâi viteza picioarelor și echilibrul dinamic pe loc, apoi sărituri, apoi bounding.
   Sportivul are dureri de genunchi la sărituri și peste 120 kg: rămâne la nivelul 1 până coboară sub prag, iar
   fiecare nivel cere 4 săptămâni bifate fără dureri articulare. */
export const PLYO_LEVELS = [
  { name: 'Viteza picioarelor', odd: '20 s pași rapizi pe loc sau pe scărița de agilitate (contact scurt, fără sărituri)', even: '10 treceri laterale rapide peste o linie, pas cu pas', note: 'Contact scurt cu solul, fără sărituri. Construiești rigiditate fără impact pe genunchi.' },
  { name: 'Sărituri mici pe loc', odd: '15 sărituri mici pe ambele picioare (pogo, câțiva cm)', even: '8 sărituri laterale peste o linie pe fiecare picior, aterizare stabilă', note: 'Glezne rigide, genunchii aproape drepți, aterizare liniștită. Orice durere = înapoi la nivelul 1.' },
  { name: 'Sărituri dinamice', odd: '3 sărituri în lungime de pe loc, pauză între ele', even: '20 m bounding ușor (pași săriți lungi)', note: 'Calitate maximă, oboseală minimă. Oprește seria la prima aterizare grea.' },
];
export function plyoTarget(st, opts = {}) {
  const kg = latestBodyweight(st) || st.profile?.weight || 0;
  const knee = (st.profile?.injuries || []).includes('knee');
  const weeks = [0, 0, 0];
  const seen = new Set();
  for (const s of st.sessions) {
    const f = s.fin; if (!s.done || !f?.done || f.plyo == null || f.pain) continue;
    const key = `${f.plyo}:${weekIndex(st, s.date)}`; if (seen.has(key)) continue; seen.add(key); weeks[f.plyo]++;
  }
  const painRecent = st.sessions.some((s) => s.fin?.pain && daysBetween(s.date, iso()) <= 14);
  let level = 0;
  if (weeks[0] >= 4) level = 1;
  if (level === 1 && weeks[1] >= 4) level = 2;
  const why = [];
  if (kg >= RUN_MAX_KG && level > 0) { level = 0; why.push(`peste ${RUN_MAX_KG} kg`); }
  if (knee && level > 1) { level = 1; why.push('istoric de dureri la genunchi'); }
  if (painRecent) { level = 0; why.push('ai notat dureri în ultimele 2 săptămâni'); }
  if (opts.ready?.pain) { level = 0; why.push('dureri articulare azi'); }
  const L = PLYO_LEVELS[level];
  const left = level < 2 ? Math.max(0, 4 - weeks[level]) : 0;
  const note = why.length ? `Rămâi la nivelul ${level + 1} (${why.join(', ')}).` : level < 2 ? `Încă ${left} ${left === 1 ? 'săptămână' : 'săptămâni'} fără dureri la acest nivel, apoi urci.` : 'Ultimul nivel. Calitatea rămâne regula.';
  return { level, ...L, note };
}

const fmt = (w, ex) => {
  if (ex.kind === 'wbw') return w > 0 ? `+${w} kg lest` : w < 0 ? `${Math.abs(w)} kg asistență` : 'greutatea corpului';
  return `${w} kg${ex.kind === 'db' ? '/mână' : ''}`;
};
export const fmtLoad = (w, exId) => (w == null || w === '' ? '—' : fmt(+w, EX[exId]));

/* ───────── greutate corporală & teste ───────── */
export function latestBodyweight(st) {
  const b = [...st.body].sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  return b?.kg ?? null;
}

export function maxFor(st, exId) {
  // Maxim: ultimul test sau cea mai bună serie înregistrată după el
  const tests = st.tests.filter((t) => t.ex === exId).sort((a, b) => (a.date < b.date ? 1 : -1));
  const test = tests[0];
  let best = test?.value ?? 0;
  for (const s of st.sessions) {
    if (test && s.date < test.date) continue;
    const e = s.core?.[exId];
    if (e) for (const x of e.sets) if (x.done) best = Math.max(best, +x.r || 0);
  }
  return { value: best || null, testDate: test?.date ?? null };
}

/* ───────── repetări maxime (abdomen + greutatea corpului) ───────── */
// Sit-ups (metoda aleasă de utilizator): test de maxim fără pauză → 4 serii la ~60% din maxim (plaja 50–70%),
// +2 repetări pe serie după fiecare săptămână în care ai bifat toate seriile, plafon 70%; retest la 3 săptămâni.
export function situpTest(st) {
  const c = st.tests.filter((t) => t.ex === 'situp').map((t) => ({ date: t.date, value: +t.value }));
  for (const s of st.sessions) { const e = s.core?.situp; if (s.done && e?.test && e.sets[0]?.done && +e.sets[0].r > 0) c.push({ date: s.date, value: +e.sets[0].r, sid: s.id }); }
  return c.sort((a, b) => (a.date < b.date ? 1 : -1))[0] || null;
}
function situpTarget(st, sets, opts) {
  const test = situpTest(st);
  const age = test ? daysBetween(test.date, iso()) : 999;
  if (!test || age >= 21) {
    return { mode: 'test', per: null, sets, note: test ? `Au trecut ${Math.floor(age / 7)} săptămâni de la ultimul test (${test.value}). Seria 1: retestează maximul — cât mai multe sit-ups corecte, fără pauză. Restul seriilor se calculează la ~60%.` : 'Seria 1: test de maxim — cât mai multe sit-ups corecte, fără pauză. Notează cifra; restul seriilor se calculează la ~60%.' };
  }
  const max = test.value; const base = Math.max(3, Math.round(max * 0.6)); const cap = Math.max(base, Math.round(max * 0.7));
  const now = weekIndex(st); const weeks = new Set();
  for (const s of st.sessions) {
    const e = s.core?.situp;
    if (!s.done || !e || e.test || s.date <= test.date || s.id === test.sid) continue;
    const w = weekIndex(st, s.date); if (w >= now) continue;
    const done = e.sets.filter((x) => x.done).map((x) => +x.r || 0);
    if (done.length >= sets && e.t != null && done.every((r) => r >= e.t)) weeks.add(w);
  }
  let per = Math.min(cap, base + 2 * weeks.size);
  let note = per >= cap && weeks.size ? `Ai ajuns la ~70% din maxim (${max}): ${per} pe serie până la retest.` : weeks.size ? `${per} pe serie (~${Math.round(per / max * 100)}% din maximul ${max}) — +2 față de săptămâna trecută. Doar cu formă bună.` : `Maxim ${max} → ${per} pe serie (~60%). Săptămâna viitoare +2 dacă bifezi toate seriile curat.`;
  if (opts.ready?.zone === 'red') { per = Math.max(Math.round(max * 0.5), per - 2); note = 'Readiness roșu: aproape de 50% din maxim azi, formă perfectă.'; }
  return { mode: 'train', per, sets, max, note, weekly: true, retestIn: 21 - age };
}

export function repTarget(st, exId, sets = 3, opts = {}) {
  const ex = EX[exId]; const sl = opts.slot || {};
  if (sl.fixed) {
    const max = maxFor(st, exId).value;
    const u = ex.kind === 'hold' ? ' s' : ' repetări curate';
    return { mode: 'train', per: sl.fixed, sets, fixed: true, note: `${sl.fixed}${u} pe serie${ex.side ? ', pe fiecare parte' : ''}.${max && max < sl.fixed ? ` Maximul tău e ${max}: ${ex.scale || 'fă cât ies curat'}.` : ''}` };
  }
  if (sl.emom || sl.dens) {
    // ghidul: blocuri submaximale de densitate — EMOM la 40–50% din maxim, densitate la 3–4 repetări în rezervă
    const { value: max, testDate } = maxFor(st, exId);
    if (!max) return { mode: 'test', per: null, sets, note: 'Seria 1: maxim de repetări curate. Din el se calculează restul seriilor.' };
    let per = sl.emom ? Math.max(3, Math.round(max * 0.45)) : Math.max(3, Math.min(max - 4, Math.round(max * 0.65)));
    let note = sl.emom ? `${per} pe minut (~45% din maximul tău de ${max}), 3–4 în rezervă.` : `${per} pe serie: maximul tău de ${max} minus 3–4 repetări în rezervă, cu oboseala de după sală.`;
    if (opts.ready?.zone === 'red') { per = Math.max(3, Math.round(per * 0.8)); note = 'Readiness roșu: −20% pe serie azi.'; }
    const since = testDate ? daysBetween(testDate, iso()) : 999;
    return { mode: 'train', per, sets, max, note, retest: since >= 42 };
  }
  // McGill Big 3: piramidă fixă de ținute de 10 s
  if (ex.pyr) return { mode: 'train', per: null, pyr: ex.pyr.slice(0, sets), sets, note: `Ținute de 8–10 s: ${ex.pyr.join(' · ')}${ex.side ? ' pe fiecare parte' : ''}, 20–30 s pauză între serii. Calitate, nu oboseală.` };
  if (exId === 'situp') return situpTarget(st, sets, opts);
  // hanging leg raises, plank: +pas în fiecare săptămână în care ai lucrat exercițiul
  const W = CORE_WEEKLY[exId];
  if (W) {
    const now = weekIndex(st);
    const weeks = new Set(st.sessions.filter((s) => s.done && s.core?.[exId]?.sets?.some((x) => x.done)).map((s) => weekIndex(st, s.date)).filter((w) => w < now));
    let per = W.base + W.step * weeks.size;
    let note = weeks.size ? `Săptămâna ${weeks.size + 1}: ${per}${W.unit === 's' ? ' s' : ' rep'} pe serie (+${W.step}${W.unit === 's' ? ' s' : ''} față de săptămâna trecută).` : `Start: ${per}${W.unit === 's' ? ' s' : ' rep'} pe serie. Săptămâna viitoare +${W.step}${W.unit === 's' ? ' s' : ''}.`;
    if (opts.ready?.zone === 'red') { per = Math.max(W.base, per - W.step); note = 'Readiness roșu: un pas mai jos azi, formă perfectă.'; }
    return { mode: 'train', per, sets, note, weekly: true };
  }
  const hold = ex.kind === 'hold';
  const step = hold ? 5 : 1;
  const floor = hold ? 15 : 3;
  const { value: max, testDate } = maxFor(st, exId);
  const hist = [];
  for (const s of doneSessions(st)) {
    const e = s.core?.[exId];
    if (e && !e.reduced && e.sets.some((x) => x.done)) hist.push(e);
  }
  if (!max && !hist.length) {
    return { mode: 'test', per: null, sets, note: hold ? 'Seria 1: ține cât de mult poți, curat. Restul le calculează aplicația.' : 'Seria 1: maxim de repetări curate. Restul le calculează aplicația.' };
  }
  let per;
  let note;
  const base = Math.max(floor, roundTo((max || 0) * 0.6, step));
  const last = hist[0];
  if (!last || last.t == null) { per = base; note = `Pornim de la ~60% din maximul tău (${max}${hold ? ' s' : ''}).`; }
  else {
    const done = last.sets.filter((x) => x.done).map((x) => +x.r || 0);
    const hit = done.length >= sets && done.every((r) => r >= last.t);
    const prev = hist[1];
    const prevMiss = prev && prev.t != null && prev.sets.filter((x) => x.done).some((x) => (+x.r || 0) < prev.t);
    if (hit) { per = last.t + step; note = `Ai bifat ${last.t}${hold ? ' s' : ''} pe toate seriile → +${step}${hold ? ' s' : ''}.`; }
    else if (prevMiss) { per = Math.max(floor, last.t - step); note = 'Două sesiuni ratate: un pas înapoi, apoi atacăm din nou.'; }
    else { per = last.t; note = `Repetă ${last.t}${hold ? ' s' : ''} pe serie până le bifezi pe toate.`; }
  }
  if (opts.ready?.zone === 'red') { per = Math.max(floor, per - step * 2); note = 'Readiness roșu: țintă redusă, calitate maximă.'; }
  const retest = max && per >= Math.round(max * 0.85);
  const since = testDate ? daysBetween(testDate, iso()) : 999;
  return { mode: 'train', per, sets, max, note, retest: retest || since >= 28 };
}

/* ───────── alergare ───────── */
function lastRun(st, day) {
  for (const s of doneSessions(st)) if (s.day === day && s.run?.done && s.run.min && !s.run.reduced) return s;
  return null;
}

export function runTarget(st, day, opts = {}) {
  const r = DAYS[day].run;
  const prev = lastRun(st, day);
  const z = myZones(st);
  let min;
  let note;
  if (!prev) { min = r.min; note = `Începem cu ${r.min} min. Ritm conversațional, puls ${z.z2[0]}–${z.z2[1]}.`; }
  else {
    const p = prev.run;
    const hot = (p.hr && p.hr > z.z2[1] + 3) || (p.rpe && p.rpe >= 7);
    const easy = !p.rpe || p.rpe <= 4;
    const fresh = daysBetween(prev.date, iso()) >= 5;
    const step = r.type === 'long' ? (easy ? 10 : 5) : 5;
    if (hot) { min = p.min; note = `Data trecută ai ieșit din Zona 2${p.hr ? ` (puls ${p.hr})` : ''}. Aceeași durată, mai încet.`; }
    else if (p.min >= r.max) { min = r.max; note = `Ai ajuns la ${r.max} min. Menține durata și urmărește ritmul la același puls — asta e progresul acum.`; }
    else if (fresh) { min = Math.min(r.max, p.min + step); note = `+${min - p.min} min față de data trecută. Intensitatea rămâne aceeași.`; }
    else { min = p.min; note = 'Mai puțin de o săptămână de la ultima: păstrăm durata.'; }
  }
  if (opts.deload) { min = Math.round(min * 0.7 / 5) * 5; note = 'Descărcare: −30% durată, aceeași Zonă 2.'; }
  else if (phaseNow(st)?.taper) { const ph = phaseNow(st); min = Math.max(20, Math.round(min * ph.volF / 5) * 5); note = `Săptămâna ${ph.week}: ${ph.deload ? 'descărcare' : 'reducere'}, −${Math.round((1 - ph.volF) * 100)}% durată, aceeași Zonă 2.`; }
  if (opts.ready?.zone === 'red') { min = Math.max(20, Math.round(min * 0.75 / 5) * 5); note = 'Readiness roșu: −25% durată, ritm foarte relaxat.'; }
  const cm = cardioMode(st, r.bike ? { ...opts, force: 'bike' } : opts);
  const z2 = adj(z.z2, cm.hrAdj);
  if (cm.hrAdj) note = note.replace(`${z.z2[0]}–${z.z2[1]}`, `${z2[0]}–${z2[1]}`);
  // Viada: deriva cardiacă oprește sesiunea — 10%, sau 5% dacă mâine e o sesiune-cheie; plafon 90 min.
  let drift = null;
  if (PLAN.noDeload) {
    const pct = PLAN.drift || (keystoneTomorrow(day) ? 5 : 10); const from = Math.round((z2[0] + z2[1]) / 2); const after = PLAN.driftAfter || 10;
    drift = { pct, from, to: Math.round(from * (1 + pct / 100)), text: `Notează pulsul după primele ${after} min stabilizate (ex. ${from}). Când, la același ${cm.mode === 'bike' ? 'wattaj' : 'ritm'}, ajunge cu ${pct}% mai sus (${Math.round(from * (1 + pct / 100))}), te oprești — chiar dacă mai ai minute.${pct === 5 && !PLAN.drift ? ' Doar 5%: mâine e o sesiune-cheie.' : ''}` };
    min = Math.min(min, 90);
  }
  return { min, note, mode: cm.mode, modeNote: cm.how, cm, z2, structure: r.structure, drift };
}

/* ───────── prag (marți) ───────── */
// Viada: sub-pragul (90–94% din ritmul de prag) cade chiar sub zona de prag a pulsului.
function subRange(z) {
  if (!PLAN.sub_threshold) return z.thr;
  if (z.lthr) return [Math.round(z.lthr * 0.93), Math.round(z.lthr * 0.97)];
  const mid = (z.thr[0] + z.thr[1]) / 2;
  return [Math.round(mid * 0.94), Math.round(mid * 0.97)];
}
export function thresholdTarget(st, opts = {}) {
  let level = 0;
  const L0 = THRESHOLD_LADDER[0];
  let note = PLAN.sub_threshold ? `Start: ${L0.reps} × ${L0.min} min la ${PLAN.thrPct || '90–94% din prag'}, ${L0.rest} s ușor între repetări. „Controlat”, nu „la limită”.` : `Start: ${L0.reps} × ${L0.min} min la prag, ${L0.rest} s ușor între repetări.`;
  for (const s of doneSessions(st)) {
    if (!s.thr?.done || s.thr.reduced) continue;
    const t = s.thr;
    const lv = t.level ?? 0;
    if (t.easySwap) { level = lv; note = 'Data trecută ai făcut varianta ușoară. Reluăm același nivel.'; break; }
    const zr = subRange(myZones(st));
    if (t.hr && t.hr > zr[1] + 3) { level = lv; note = `Puls mediu ${t.hr} — peste zona ${PLAN.sub_threshold ? 'de sub-prag' : 'de prag'} (${zr[0]}–${zr[1]}). Același nivel, ritm puțin mai lent.`; break; }
    if (t.allReps === false || (t.rpe && t.rpe >= 9)) { level = Math.max(0, lv - 1); note = 'Prea greu data trecută: un pas înapoi, split-uri egale.'; }
    else if (t.rpe && t.rpe <= 7 && t.even === true) { level = Math.min(THRESHOLD_LADDER.length - 1, lv + 1); note = lv + 1 >= THRESHOLD_LADDER.length ? 'Ai urcat toată scara. Acum crește ritmul cu 2–3 s/km la aceeași structură.' : 'Controlat și egal data trecută → următoarea treaptă.'; }
    else { level = lv; note = 'Aproape. Repetă structura și caută split-uri egale.'; }
    break;
  }
  if (opts.deload) level = Math.max(0, level - 2);
  level = Math.min(level, THRESHOLD_LADDER.length - 1);
  let L = THRESHOLD_LADDER[level];
  const z = myZones(st);
  const ph = phaseNow(st);
  // ghidul: în blocul de kickboxing alergarea e menținere (jumătate din volum), în reducere −1 interval; intensitatea rămâne
  if (ph && ph.block === PLAN.thrHalfBlock) { L = { ...L, reps: Math.max(2, Math.ceil(L.reps / 2)) }; note = `Blocul ${ph.block}: menținere, ${L.reps} intervale la aceeași intensitate. ${note}`; }
  if (ph?.taper) { L = { ...L, reps: Math.max(2, L.reps - 1) }; note = `${ph.deload ? 'Descărcare' : 'Reducere'}: ${L.reps} intervale, aceeași intensitate. ${note}`; }
  const pi = PLAN.macro ? paceInfo(st) : null;
  const cm = cardioMode(st, { ...opts, hard: true });
  // sub-prag (Viada): 90–94% din ritmul de prag ≈ pulsul chiar sub zona de prag
  const thr = adj(subRange(z), cm.hrAdj);
  if (opts.ready?.zone === 'red') return { level, ...L, easy: true, thr, z2: adj(z.z2, cm.hrAdj), cm, note: 'Readiness roșu: azi nu faci prag. 30–40 min ușor în Zona 2, reluăm marțea viitoare.' };
  return { level, ...L, thr, cm, note, pace: pi && cm.mode === 'run' ? pi.sub : null, pace5k: pi?.pace || null };
}

/* ───────── condiție (miercuri) ───────── */
export function conditioningPick(st, date = iso()) {
  const m = st.settings.condMode;
  if (m && m !== 'auto') return m;
  return ['A2', 'B', 'A1'][weekIndex(st, date) % 3];
}

export function engineTarget(st) {
  let level = 0;
  let note = '8 runde × 250 m, 45 s pauză. Notează timpul total.';
  for (const s of doneSessions(st)) {
    if (s.cond?.opt !== 'A1' || !s.cond.done) continue;
    const c = s.cond;
    const lv = c.level ?? 0;
    if (c.rpe && c.rpe <= 8 && c.even === true) { level = Math.min(ENGINE_LADDER.length - 1, lv + 1); note = 'Ai ținut split-urile: mai multă densitate.'; }
    else { level = lv; note = 'Repetă structura și bate timpul total.'; }
    if (c.timeSec) note += ` Ultimul timp: ${Math.floor(c.timeSec / 60)}:${String(c.timeSec % 60).padStart(2, '0')}.`;
    break;
  }
  return { level, ...ENGINE_LADDER[level], note };
}

export function norwegianTarget(st) {
  const hrMax = st.profile?.hrMax || hrMaxFromAge(st.profile?.age || 30);
  const z = zones(hrMax, st.profile?.hrRest);
  let note = `Încălzire 10 min, apoi 4 × 4 min la ${z.nor[0]}–${z.nor[1]} bpm, 3 min recuperare activă (${z.norRec[0]}–${z.norRec[1]}). Revenire 5 min.`;
  let target = null;
  for (const s of doneSessions(st)) {
    if (s.cond?.opt !== 'A2' || !s.cond.done) continue;
    const c = s.cond;
    const outs = (c.outputs || []).map(Number).filter(Boolean);
    const avg = outs.length ? outs.reduce((a, b) => a + b, 0) / outs.length : null;
    if (c.hrLast && c.hrLast < z.nor[0]) { note = `Ultimul interval a fost la ${c.hrLast} bpm — sub zonă. Crește ritmul/wattii cu ~3%.`; target = avg ? +(avg * 1.03).toFixed(1) : null; }
    else if (c.hrLast && c.hrLast > z.nor[1] || (c.rpe && c.rpe >= 10)) { note = 'Ai depășit zona sau n-ai terminat curat. Același output, ține-l constant pe toate 4.'; target = avg ? +avg.toFixed(1) : null; }
    else { note = 'Ai stat în zonă: +2% output pe fiecare interval (viteză, watti sau înclinare).'; target = avg ? +(avg * 1.02).toFixed(1) : null; }
    break;
  }
  return { note, target, nor: z.nor, rec: z.norRec };
}

export function amrapTarget(st) {
  let target = null;
  let note = 'AMRAP 10 min: câte 10 repetări pe stație. Notează rundele + repetările.';
  for (const s of doneSessions(st)) {
    if (s.cond?.opt !== 'B' || !s.cond.done) continue;
    const per = s.cond.per || 10;
    const score = (s.cond.rounds || 0) * per * (s.cond.n || 4) + (s.cond.reps || 0);
    target = score + Math.max(3, Math.ceil(score * 0.05));
    note = `Ultima dată: ${score} repetări. Țintă azi: ${target} (+${target - score}). Tranziții rapide, ritm constant.`;
    break;
  }
  return { target, note, scaling: null, stations: AMRAP_STATIONS };
}

/* ───────── PR-uri pe sesiune ───────── */
export function sessionPrs(st, sess) {
  const prs = [];
  const prior = { ...st, sessions: st.sessions.filter((s) => s.id !== sess.id && s.date <= sess.date) };
  for (const [id, e] of Object.entries(sess.lifts || {})) {
    if (e.swap) continue;
    const before = bestE1rm(prior, id);
    const bw = latestBodyweight(st) || st.profile?.weight || 0;
    const now = Math.max(0, ...e.sets.filter((x) => x.done).map((x) => e1rm(EX[id].kind === 'wbw' ? bw + (+x.w) : +x.w, +x.r)));
    if (now > before + 0.01 && before > 0) prs.push({ id, text: `${EX[id].name}: e1RM ${Math.round(now)} kg` });
  }
  for (const [id, e] of Object.entries(sess.core || {})) {
    const before = maxFor(prior, id).value || 0;
    const now = Math.max(0, ...e.sets.filter((x) => x.done).map((x) => +x.r || 0));
    if (now > before && before > 0) prs.push({ id, text: `${EX[id].name}: ${now}${EX[id].kind === 'hold' ? ' s' : ' rep'}` });
  }
  return prs;
}

/* ───────── statistici ───────── */
export function weekStats(st, wIdx) {
  const start = parseIso(startMonday(st));
  start.setDate(start.getDate() + wIdx * 7);
  const a = iso(start); const end = new Date(start); end.setDate(end.getDate() + 6); const b = iso(end);
  const ss = st.sessions.filter((s) => s.done && s.date >= a && s.date <= b);
  let runMin = 0, tonnage = 0, sets = 0;
  for (const s of ss) {
    if (s.run?.done) runMin += +s.run.min || 0;
    if (s.thr?.done) runMin += s.thr.totalMin || 0;
    for (const e of Object.values(s.lifts || {})) for (const x of e.sets) if (x.done) { sets++; tonnage += Math.max(0, +x.w || 0) * (+x.r || 0); }
  }
  return { from: a, to: b, sessions: ss.length, days: new Set(ss.map((s) => s.day)), runMin, tonnage, sets };
}
