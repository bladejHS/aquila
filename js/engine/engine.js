// HYBRID engine: turns the week, the date of the tests and the athlete's log into today's targets.
import { EX, BW, BW_WAVE, CARDIO, MACHINES, PHASES, MAIN_LIFTS, PREVENTION, DAY_KEYS, DAY_NAMES, PROBE_DEF, HARD_CARDIO, buildWeek, dayKeyOf, nordicDose, caeDose } from '../data/program.js';
import { iso, parseIso, addDays, mondayOf, daysBetween, roundTo, clamp, zones, hrMaxFromAge } from './util.js';

const byDate = (a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
const monIso = (date) => iso(mondayOf(parseIso(date)));
const weeksBetween = (a, b) => Math.floor(daysBetween(monIso(a), monIso(b)) / 7);

export const latestKg = (st) => [...st.body].sort(byDate).at(-1)?.kg ?? st.profile?.weight ?? 0;
export const sessionOf = (st, date) => st.sessions.find((s) => s.date === date) || null;
const doneBefore = (st, date) => st.sessions.filter((s) => s.done && s.date < date).sort(byDate);

/* ───────── phase: off-camp without a date; toward a date pre-camp, camp and taper ───────── */
export function phase(st, date = iso()) {
  const start = st.profile?.start || monIso(iso());
  const idx = Math.max(0, weeksBetween(start, date));
  const ev = st.event?.date && st.event.date >= date ? st.event : null;
  const days = ev ? daysBetween(date, ev.date) : null;
  const wt = ev ? Math.ceil(days / 7) : null;
  const mode = !ev ? 'off' : days <= 14 ? 'taper' : wt <= 8 ? 'camp' : wt <= 12 ? 'pre' : 'off';
  // the bodyweight max is checked every 4th week, and once more three weeks out as a simulation, never in the taper
  const sim = !!ev && days > 14 && days <= 21;
  const check = mode !== 'taper' && (idx % 4 === 3 || sim);
  return { idx, week: idx + 1, mode, taper: mode === 'taper', deload: mode === 'taper', days, wt, sim, check, info: PHASES[mode] };
}

/** The lifts the athlete swapped, applied to a built week. */
function withSwaps(W, swaps) {
  if (!swaps || !Object.keys(swaps).length) return W;
  const sw = (b) => (b.type === 'lifts' ? { ...b, list: b.list.map((x) => (swaps[x.id] && EX[swaps[x.id]] ? { ...x, id: swaps[x.id], orig: x.id } : x)) } : b);
  return Object.fromEntries(Object.entries(W).map(([k, D]) => [k, { ...D, am: D.am.map(sw), pm: D.pm.map(sw) }]));
}
const regOf = (b) => { const r = new Set(b.list.map((x) => EX[x.id]?.reg)); return r.size === 1 ? [...r][0] : 'full'; };
/** Session order: skill, speed and explosive work first, then heavy strength, hypertrophy, prevention; easy cardio last. */
const ORDER = { drills: 0, fight: 1, sprint: 2, lifts: 3, bw: 4, mobility: 5, cardio: 6, recovery: 7, event: 0 };
const rankOf = (b) => (b.type === 'cardio' ? (b.kind === 'alactic' ? ORDER.sprint : b.kind === 'z2' ? 6.5 : ORDER.cardio) : ORDER[b.type] ?? 6);
const LIFT_ORDER = { ball: 0, iso: 0, top: 1, str: 1, hyp: 3, neck: 4, nordic: 4, cae: 4 };
export function orderSession(list) {
  return list.map((b, i) => ({ b, i })).sort((x, y) => rankOf(x.b) - rankOf(y.b) || x.i - y.i).map(({ b }) => (b.type === 'lifts'
    ? { ...b, list: b.list.map((x, i) => ({ x, i })).sort((p, q) => (LIFT_ORDER[p.x.type] ?? 3) - (LIFT_ORDER[q.x.type] ?? 3) || p.i - q.i).map(({ x }) => x) } : b));
}
const withOrder = (W) => Object.fromEntries(Object.entries(W).map(([k, D]) => [k, { ...D, am: orderSession(D.am), pm: orderSession(D.pm) }]));
/** A lifting block's name from what is in it. */
export function liftTitle(b) {
  if (b.list.every((x) => PREVENTION.has(x.type))) return 'Prevention';
  if (b.list.every((x) => x.type === 'ball' || x.type === 'iso')) return 'Ballistic & Isometric';
  const r = regOf(b); const region = r === 'lo' ? 'Lower' : r === 'up' ? 'Upper' : 'Full Body';
  const str = b.list.some((x) => x.type === 'str' || x.type === 'top'); const hyp = b.list.some((x) => x.type === 'hyp');
  return `${region} ${str && hyp ? 'Strength & Hypertrophy' : hyp ? 'Hypertrophy' : 'Strength'}`;
}
const ctxOf = (st, date) => ({ pullLevel: bwLevel(st, 'pullup', date).level || 0, kg: latestKg(st) });
export const weekPlan = (st, date = iso()) => withSwaps(withOrder(buildWeek(phase(st, date), ctxOf(st, date))), st.swaps);
export const dateOfDay = (date, key) => iso(addDays(mondayOf(parseIso(date)), DAY_KEYS.indexOf(key)));

/* ───────── monitoring: morning heart rate, recovery status (PRS 0–10), session RPE ───────── */
export function rhrCheck(st, date = iso()) {
  const v = (d) => st.rhr.find((x) => x.date === d)?.bpm || null;
  const prev = iso(addDays(parseIso(date), -1));
  const base = st.rhr.filter((x) => x.date < prev && daysBetween(x.date, prev) <= 7).map((x) => +x.bpm).filter(Boolean);
  if (base.length < 3) return { base: null, today: v(date), need: 3 - base.length, alert: false };
  const mean = Math.round(base.reduce((a, b) => a + b, 0) / base.length);
  const t = v(date); const y = v(prev);
  return { base: mean, today: t, yesterday: y, alert: !!(t && y && t >= mean + 5 && y >= mean + 5) };
}
export const prsOf = (st, date) => { const x = (st.prs || []).find((p) => p.date === date); return x ? +x.v : null; };
/** How much the day is reduced: 0 none, 1 hard work becomes technique or Zone 2, 2 also less volume and no heavy single. */
export function regulation(st, date = iso()) {
  const t = prsOf(st, date); const y = prsOf(st, iso(addDays(parseIso(date), -1)));
  const why = [];
  const lowRun = t != null && y != null && t <= 5 && y <= 5;
  if (lowRun) why.push(`refacerea a fost ${y} și ${t} din 10 două zile la rând`);
  else if (t != null && t <= 4) why.push(`refacerea e ${t} din 10 azi`);
  const r = rhrCheck(st, date);
  if (r.alert) why.push(`pulsul de dimineață e cu ${r.today - r.base} bpm peste media ta, a doua zi la rând`);
  const level = !why.length ? 0 : (why.length >= 2 || (t != null && t <= 3)) ? 2 : 1;
  return { level, why, prs: t };
}
function reduceDay(D, level) {
  const soft = (b) => {
    if (b.type === 'fight' && (b.kind === 'spar' || b.kind === 'hard')) return { ...b, kind: 'tech', key: 'f-tech', label: 'Kickboxing · Technique (redus)', rpe: '6', restrict: null, how: ['Doar tehnică și flow ușor: fără sparring dur azi', ...b.how.slice(0, 1)] };
    if (b.type === 'cardio' && HARD_CARDIO.has(b.kind)) return { type: 'cardio', key: 'c-z2', kind: 'z2', machine: 'bike', min: 30, reduced: true };
    if (b.type === 'lifts' && level >= 2) return { ...b, list: b.list.map((x) => (x.type === 'top' ? { ...x, type: 'str', sets: 3, reps: 3, pct: 0.75, rpe: 6, back: null } : x.type === 'hyp' ? { ...x, sets: Math.max(1, x.sets - 1) } : x)) };
    return b;
  };
  const am = D.am.map(soft); const pm = D.pm.map(soft);
  // two Zone 2 blocks the same day become one
  const dedupe = (list) => list.filter((b, i) => !(b.type === 'cardio' && b.kind === 'z2' && list.findIndex((q) => q.type === 'cardio' && q.kind === 'z2') !== i));
  return { ...D, am: dedupe(am), pm: dedupe(pm) };
}

export const EVENT_MIN = { selection: 240, endurance: 120, other: 60 };
/** The plan for a date: the week's day, reduced when the athlete has not recovered. */
export function dayFor(st, date = iso()) {
  const key = dayKeyOf(parseIso(date));
  const ev = st.event;
  if (ev?.date === date) return { title: 'Test Day', keystone: true, key, name: DAY_NAMES[key], date, focus: `${ev.name}: ziua pentru care te-ai pregătit. Fără alt antrenament azi.`,
    am: [{ type: 'event', key: 'evt', name: ev.name, min: +ev.min || EVENT_MIN[ev.type] || 90, evType: ev.type }], pm: [] };
  const D = { ...weekPlan(st, date)[key], key, name: DAY_NAMES[key], date };
  if (D.rest) return D;
  const s = sessionOf(st, date);
  const R = regulation(st, date);
  if (R.level && !s?.keepPlan) return { ...reduceDay(D, R.level), reduced: R };
  return D;
}
export const blocksOf = (D) => [...D.am, ...D.pm];

/* ───────── strength: the estimated 1RM, from a calibration set and then from every logged set ───────── */
/** Epley with the reps left in reserve: w × (1 + (reps + RIR) / 30), RIR = 10 − RPE, 2 when no RPE was written. */
export const estFromSet = (w, r, rpe) => {
  if (!(w > 0) || !(r >= 1) || r > 10) return 0;
  const rir = +rpe > 0 ? clamp(10 - +rpe, 0, 5) : 2;
  return w * (1 + (r + rir) / 30);
};
export const roundLoad = (ex, w) => {
  const step = ex.kind === 'db' ? (w >= 10 ? 2 : 1) : ex.kind === 'bb' ? 2.5 : ex.kind === 'mc' ? 5 : 2.5;
  return Math.max(0, roundTo(w, step));
};
export function rmInfo(st, ex, date = iso()) {
  const cal = (st.rm || []).filter((x) => x.ex === ex && x.date <= date).sort(byDate).at(-1);
  const best = st.sessions.filter((s) => s.done && s.date < date && (!cal || s.date > cal.date) && s.lifts?.[ex]?.sets?.some((x) => x.done))
    .sort(byDate).map((s) => ({ date: s.date, v: Math.max(0, ...s.lifts[ex].sets.filter((x) => x.done).map((x) => estFromSet(+x.w, +x.r, x.rpe))) })).filter((x) => x.v > 0);
  if (best.length) {
    const last = best.slice(-2);
    return { rm: roundTo(last.reduce((a, x) => a + x.v, 0) / last.length, 0.5), from: last.at(-1).date, base: cal?.value ?? best[0].v, sessions: best.length };
  }
  return cal ? { rm: cal.value, from: cal.date, base: cal.value, sessions: 0 } : { rm: null };
}

const TYPE_TXT = { str: 'Forță', top: 'Doza minimă', hyp: 'Hipertrofie', ball: 'Balistic', iso: 'Izometric', neck: 'Gât', nordic: 'Nordic', cae: 'Adductori' };
const VL = 'Oprești seria când viteza scade vizibil (~20% pierdere de viteză, cam jumătate din repetările posibile), 2–4 repetări în rezervă, fără grind.';

/** Today's target for one lift slot. ws holds a weight per set when the sets differ (top single and back-off). */
export function liftTarget(st, slot, date = iso()) {
  const ex = EX[slot.id]; const ph = phase(st, date);
  if (slot.type === 'nordic') {
    const N = nordicDose(ph.week, ph.taper);
    return { type: 'nordic', sets: N.sets, reps: Array(N.sets).fill(N.reps), w: null, rpe: 8, note: `Săptămâna ${ph.week}: ${N.sets} × ${N.reps}, coborâre în ${N.ecc} s, 2 min între serii. Cu bandă de asistență cât timp nu poți controla coborârea până jos.` };
  }
  if (slot.type === 'cae') {
    const C = caeDose(ph.week, ph.taper);
    return { type: 'cae', sets: C.sets, reps: Array(C.sets).fill(C.reps), w: null, rpe: 7, note: `${C.sets} × ${C.reps} pe fiecare parte, ${C.lever}. Mișcare controlată; adductorii nu trebuie să doară a doua zi.` };
  }
  if (slot.fixed) {
    const notes = {
      iso: `${slot.sets} × ${slot.reps} s cu intenție maximă: cât de tare și cât de repede din prima clipă, 60 s pauză. Pentru forța rapidă din primele 50 ms.`,
      ball: `${slot.sets} × ${slot.reps}${slot.id === 'mbRot' ? ' pe fiecare parte' : ''}, fiecare repetare la viteză maximă, la 30–40% din maxim. Când viteza scade, te oprești.`,
      neck: `${slot.sets} × ${slot.reps} pe fiecare direcție: flexie, extensie, lateral stânga, lateral dreapta. Controlat, fără durere.`,
    };
    return { type: slot.type, sets: slot.sets, reps: Array(slot.sets).fill(slot.reps), w: null, rpe: slot.rpe, note: notes[slot.type] || '' };
  }
  if (slot.type === 'str' || slot.type === 'top') {
    const info = rmInfo(st, slot.id, date);
    if (!info.rm) return { calib: true, type: slot.type, sets: 1, reps: [5], w: null, rpe: 8,
      note: 'Calibrare: urcă în trepte până la o greutate pe care o faci curat de 3–5 ori (RPE ~8, fără grind). Notează greutatea, repetările și RPE-ul: HYBRID estimează maximul de aici și apoi din fiecare sesiune.' };
    const back = slot.back ? { sets: slot.back.sets, reps: slot.back.reps, w: roundLoad(ex, info.rm * slot.back.pct) } : null;
    if (slot.type === 'top') {
      const top = roundLoad(ex, info.rm * 0.9);
      const reps = [1, ...Array(back?.sets || 0).fill(back?.reps || 3)]; const ws = [top, ...Array(back?.sets || 0).fill(back?.w)];
      return { type: 'top', sets: reps.length, reps, w: top, ws, rm: info.rm, rpe: slot.rpe,
        note: `Doza minimă: urci în trepte la un single la RPE 8,5–9,5 (pornește de la ${top} kg; dacă e prea ușor, +2,5–5 kg), apoi ${back?.sets || 0} × ${back?.reps || 3} la ${back?.w} kg (80%). Maxim estimat: ${info.rm} kg.` };
    }
    const w = roundLoad(ex, info.rm * slot.pct);
    const reps = [...Array(slot.sets).fill(slot.reps), ...(back ? Array(back.sets).fill(back.reps) : [])];
    const ws = [...Array(slot.sets).fill(w), ...(back ? Array(back.sets).fill(back.w) : [])];
    return { type: 'str', sets: reps.length, reps, w, ws, rm: info.rm, pct: slot.pct, rpe: slot.rpe,
      note: `${TYPE_TXT.str}: ${slot.sets} × ${slot.reps} la ${Math.round(slot.pct * 100)}% (${w} kg)${back ? `, apoi back-off ${back.sets} × ${back.reps} la ${back.w} kg` : ''}. ${VL} Maxim estimat: ${info.rm} kg.` };
  }
  const hist = doneBefore(st, date).filter((s) => s.lifts?.[slot.id]?.sets?.some((x) => x.done && x.w !== '' && x.w != null)).reverse();
  const flat = (r) => Array(slot.sets).fill(r);
  const base = { type: slot.type, sets: slot.sets, rpe: slot.rpe };
  const rir = slot.rpe >= 9.5 ? '0–1 repetări în rezervă (izolare)' : '1–2 repetări în rezervă';
  if (!hist.length) return { ...base, reps: flat(slot.min), w: null, note: `Prima dată: alege o greutate pe care ai face-o de ~${slot.max + 2} ori. ${rir}. De aici HYBRID crește singur.` };
  const last = hist[0].lifts[slot.id]; const sets = last.sets.filter((x) => x.done);
  const top = Math.max(...sets.map((x) => +x.w || 0)); const reps = sets.map((x) => +x.r || 0);
  const rpes = sets.map((x) => +x.rpe).filter(Boolean); const hard = rpes.length && Math.max(...rpes) > slot.rpe + 0.5;
  const inc = ex.inc || 2.5;
  let t;
  if (sets.length >= slot.sets && reps.every((r) => r >= slot.max) && !hard) {
    const next = Math.max(roundLoad(ex, top + inc), top + inc);
    t = { reps: flat(slot.min), w: next, note: `Ai închis intervalul (${slot.max} pe toate seriile): +${next - top} kg, pornești de la ${slot.min}. ${rir}.` };
  } else if (reps.every((r) => r >= slot.min)) {
    t = { reps: flat(slot.min).map((_, i) => clamp((reps[i] ?? reps.at(-1)) + (hard ? 0 : 1), slot.min, slot.max)), w: top, note: hard ? 'Aceeași greutate și repetări: data trecută a fost prea greu.' : `Aceeași greutate, +1 repetare pe serie. ${rir}.` };
  } else {
    const miss2 = hist.slice(0, 2).length === 2 && hist.slice(0, 2).every((h) => h.lifts[slot.id].sets.some((x) => x.done && +x.r < slot.min));
    t = miss2 ? { reps: flat(slot.min), w: roundLoad(ex, top * 0.9), note: `Două sesiuni sub ${slot.min} repetări: −10% și reconstruim.` } : { reps: flat(slot.min), w: top, note: `Aceeași greutate, atinge ${slot.min} pe fiecare serie.` };
  }
  return { ...base, ...t };
}

/* ───────── the tests: weekly level, the target of the test and the specific work before it ───────── */
const project = (id, v, rate, w) => {
  const C = BW[id];
  return Math.min(C.cap, Math.round(Math.max(v * (1 + rate) ** w, v + C.minStep * w)));
};
export function bwLevel(st, id, date = iso()) {
  const C = BW[id];
  const tests = st.tests.filter((t) => t.ex === id && t.date <= date && +t.value > 0).sort(byDate);
  if (!tests.length) return { level: null, need: true, tests };
  let rate = C.rate;
  for (let i = 1; i < tests.length; i++) {
    const w = weeksBetween(tests[i - 1].date, tests[i].date); if (w < 2) continue;
    const ratio = tests[i].value / project(id, tests[i - 1].value, rate, w);
    if (ratio >= 1.05) rate *= 1.2; else if (ratio < 0.95) rate *= 0.7;
    rate = clamp(rate, 0.02, 0.1);
  }
  const last = tests.at(-1); const w = weeksBetween(last.date, date);
  return { level: project(id, last.value, rate, w), base: last.value, from: last.date, weeks: w, rate, tests, next: project(id, last.value, rate, w + 1) };
}
/** The test day's target for a movement, the level expected on that day and whether the pace is enough. */
export function probeInfo(st, id, date = iso()) {
  const ev = st.event; const target = +(ev?.targets?.[id] ?? PROBE_DEF[id]) || null;
  const L = bwLevel(st, id, date);
  if (!ev?.date || ev.date < date || !target) return { target, level: L.level, ev: null };
  if (!L.level) return { target, level: null, ev, state: 'test', text: 'Fă testul de maxim ca să văd dacă ajungi.' };
  const weeks = Math.max(1, Math.floor(daysBetween(date, ev.date) / 7));
  const atDay = Math.min(BW[id].cap, project(id, L.level, L.rate, weeks));
  const need = L.level >= target ? 0 : (target / L.level) ** (1 / weeks) - 1;
  const state = L.level >= target ? 'done' : atDay >= target ? 'ok' : need <= 0.1 ? 'hard' : 'far';
  const text = { done: 'Ținta e atinsă: o păstrezi și urci peste ea.', ok: `În ritmul tău ajungi la ~${atDay} în ziua probei.`, hard: `Ai nevoie de +${Math.round(need * 100)}% pe săptămână, peste ritmul tău de ${Math.round(L.rate * 100)}%: ambițios.`, far: `Ar trebui +${Math.round(need * 100)}% pe săptămână: foarte greu până la dată.` }[state];
  return { target, level: L.level, atDay, weeks, need, ev, state, text };
}
const BW_NOTE = {
  pushup: 'Când nu mai ies curat: mâinile pe bancă pentru restul seriei.',
  pullup: 'Sub 6 tracțiuni: după serii, 3 negative de 5 s (urci cu săritură, cobori lent).',
  situp: 'Ritm constant, fără să tragi de gât.',
  squatBw: 'Coborâre controlată, călcâiele pe sol.',
};
/** Which time this week the movement comes up, 0-based, from the week's plan. */
function nthThisWeek(st, id, date) {
  const W = weekPlan(st, date); const k = dayKeyOf(parseIso(date));
  return DAY_KEYS.slice(0, DAY_KEYS.indexOf(k)).filter((d) => [...W[d].am, ...W[d].pm].some((b) => b.type === 'bw' && b.ids.includes(id))).length;
}
/** Today's sets for a test movement. */
export function bwTarget(st, id, date = iso()) {
  const C = BW[id]; const L = bwLevel(st, id, date); const ph = phase(st, date);
  const tip = id === 'pullup' && L.level >= 6 ? '' : BW_NOTE[id];
  const P = probeInfo(st, id, date);
  const probe = P.ev && P.level ? ` Ținta probei: ${P.target}.` : '';
  if (L.need) return { mode: 'test', sets: C.sets, per: null, level: null, rest: C.rest, note: `Seria 1: maximul tău curat, fără pauză${st.event?.fmt && st.event.fmt !== 'max' ? ` (în ${st.event.fmt === '2m' ? '2 minute' : '1 minut'}, ca la probă)` : ''}. Din el HYBRID calculează nivelul fiecărei săptămâni și seriile. ${tip}` };
  const mon = monIso(date);
  const checked = st.tests.some((t) => t.ex === id && t.date >= mon && t.date < date) || st.tests.some((t) => t.ex === id && t.date === date && t.check);
  if (ph.check && !checked) {
    return { mode: 'check', sets: 3, per: Math.max(1, Math.round(L.level * 0.5)), level: L.level, rest: C.rest,
      note: `${ph.sim ? 'Simularea probei, cu 3 săptămâni înainte' : 'Verificare la 4 săptămâni'}: seria 1 e maximul curat${st.event?.fmt && st.event.fmt !== 'max' ? `, în ${st.event.fmt === '2m' ? '2 minute' : '1 minut'}` : ''}. Ținta săptămânii: ${L.level}.${probe} Apoi 2 serii ușoare la ${Math.max(1, Math.round(L.level * 0.5))}. ${tip}` };
  }
  const prev = doneBefore(st, date).filter((s) => s.bw?.[id]?.per).reverse().slice(0, 2);
  const missed = prev.length === 2 && prev.every((s) => s.bw[id].sets.filter((x) => x.done).some((x) => +x.r < s.bw[id].per));
  const down = missed ? 0.07 : 0;
  const mk = (sets, pct, rest, label) => {
    const per = Math.max(1, Math.round(L.level * Math.max(0.4, pct - down)));
    return { mode: 'train', sets, per, level: L.level, pct, rest, note: `${label} Nivelul săptămânii: ${L.level}. Azi ${sets} × ${per} (${Math.round(Math.max(0.4, pct - down) * 100)}%), departe de eșec.${probe}${missed ? ' Ultimele două sesiuni n-au ieșit: un pas mai jos azi.' : ''} ${tip}` };
  };
  if (ph.taper) return ph.days <= 2 ? mk(2, 0.4, C.rest, 'Ultimele zile: doar activare.') : mk(Math.ceil(C.sets / 2), 0.62, C.rest, 'Taper: jumătate din serii, aceeași intensitate.');
  if (ph.mode === 'camp') {
    const n = nthThisWeek(st, id, date) % 3;
    if (n === 0) return mk(C.sets, 0.6, C.rest, 'Camp, volum.');
    if (n === 1) return mk(3, 0.75, C.rest * 2, 'Camp, serii lungi: pauză dublă, fiecare serie curată.');
    const sim = mk(3, 0.5, C.rest * 2, 'Camp, simulare: seria 1 la 90% din nivel, ritmul probei, apoi 2 serii ușoare.');
    return { ...sim, first: Math.max(1, Math.round(L.level * 0.9)) };
  }
  return mk(C.sets, BW_WAVE[ph.idx % 3], C.rest, '');
}
/** Grease the groove: short sets through the day, never to failure. */
export const gtgOf = (level) => (level ? Math.max(1, Math.round(level * 0.4)) : null);

/* ───────── conditioning ───────── */
export function hrInfo(st) {
  const p = st.profile || {};
  const hrMax = p.hrMax || hrMaxFromAge(p.age || 25);
  const z = zones(hrMax, p.hrRest);
  const vt1 = [...st.vt1].sort(byDate).at(-1)?.bpm || null;
  return { hrMax, vt1, z2: vt1 ? [vt1 - 12, vt1] : z.z2, n4: [Math.round(hrMax * 0.9), Math.round(hrMax * 0.95)], n4rec: [Math.round(hrMax * 0.5), Math.round(hrMax * 0.7)] };
}
/** Running pain in the last 7 days moves running to the bike: another modality, not rest from all conditioning. */
const runPainRecent = (st, date) => st.sessions.some((s) => s.date < date && daysBetween(s.date, date) <= 7 && Object.values(s.cardio || {}).some((e) => e?.machine === 'run' && e.pain));
const machineFor = (st, block, date) => (block.machine === 'run' && runPainRecent(st, date) ? 'air' : block.machine);
const sumMin = (phases) => Math.round(phases.reduce((a, x) => a + x.sec, 0) / 60);

/** Today's conditioning target for a block of the day. */
export function cardioTarget(st, block, date = iso()) {
  const C = CARDIO[block.kind]; const ph = phase(st, date); const machine = machineFor(st, block, date); const M = MACHINES[machine];
  const hr = hrInfo(st); const half = ph.taper;
  const base = { kind: block.kind, machine, machineName: M.name, name: C.name, how: C.how, rpe: C.rpe, level: 0 };
  const last = doneBefore(st, date).reverse().find((s) => s.cardio?.[block.kind]?.done)?.cardio[block.kind];
  const faded = !!last && (last.all === false || +last.rpe >= 10);
  if (block.kind === 'z2') {
    const min = block.min || (half ? 30 : ph.mode === 'camp' ? 40 : 45);
    const hrz = machine === 'bike' || machine === 'air' ? [hr.z2[0] - 7, hr.z2[1] - 7] : hr.z2;
    return { ...base, min, structure: `${min} min`, hr: hrz, phases: [{ label: C.name, sec: min * 60, cls: 'easy', sub: `Puls ${hrz[0]}–${hrz[1]} bpm` }],
      note: `${block.reduced ? 'Azi zi redusă: în locul intervalelor, Zona 2. ' : ''}${min} min pe ${M.name.toLowerCase()}, puls ${hrz[0]}–${hrz[1]} bpm${machine === 'bike' ? ' (pe bicicletă pulsul e cu ~7 bpm mai mic la același efort)' : ''}. Trebuie să poți vorbi în propoziții. Pe bicicletă interferența cu forța picioarelor e mai mică decât la alergare.${!hr.vt1 ? ' Dacă îți știi pulsul de la LT1, scrie-l în Datele mele.' : ''}` };
  }
  if (block.kind === 'n4x4') {
    const n = half ? 2 : 4;
    const phases = [{ label: 'Încălzire', sec: 600, cls: 'easy', sub: 'Progresiv' }];
    for (let i = 1; i <= n; i++) { phases.push({ label: `Interval ${i}/${n}`, sec: 240, cls: 'work', sub: `Puls ${hr.n4[0]}–${hr.n4[1]} bpm` }); if (i < n) phases.push({ label: 'Revenire activă', sec: 180, cls: 'rest', sub: `Puls ${hr.n4rec[0]}–${hr.n4rec[1]} bpm` }); }
    phases.push({ label: 'Revenire', sec: 300, cls: 'easy' });
    return { ...base, min: sumMin(phases), structure: `${n} × 4 min`, hr: hr.n4, phases,
      note: `${faded ? 'Data trecută intervalele au căzut: pornește primul interval mai calm, pulsul urcă singur spre țintă. ' : ''}${n} × 4 min la ${hr.n4[0]}–${hr.n4[1]} bpm (90–95% din maxim), 3 min revenire activă la ${hr.n4rec[0]}–${hr.n4rec[1]} bpm. Pulsul ajunge în zonă abia în minutul 2–3 al intervalului. Notează wattajul mediu: așa vezi progresul.` };
  }
  if (block.kind === 'buff') {
    const n = half ? 4 : ph.mode === 'camp' ? 8 : 6;
    const phases = [{ label: 'Încălzire', sec: 600, cls: 'easy', sub: 'Cu 2 accelerări scurte' }];
    for (let i = 1; i <= n; i++) { phases.push({ label: `Interval ${i}/${n}`, sec: 120, cls: 'work', sub: 'RPE 8 din 10' }); if (i < n) phases.push({ label: 'Pauză', sec: 180, cls: 'rest' }); }
    phases.push({ label: 'Revenire', sec: 300, cls: 'easy' });
    return { ...base, min: sumMin(phases), structure: `${n} × 2 min`, phases,
      note: `${n} × 2 min la RPE 8, 3 min pauză. Tare, dar fiecare interval la fel: dacă ultimul nu mai iese, data viitoare pornești mai calm. Sâmbăta e opțională: o faci doar dacă refacerea e cel puțin 6 din 10.` };
  }
  const n = half ? 5 : 10;
  const phases = [{ label: 'Încălzire', sec: 480, cls: 'easy', sub: 'Progresiv, 2 accelerări scurte' }];
  for (let i = 1; i <= n; i++) { phases.push({ label: `Sprint ${i}/${n}`, sec: 6, cls: 'work', sub: '100% din prima secundă' }); if (i < n) phases.push({ label: 'Pauză', sec: 30, cls: 'rest' }); }
  phases.push({ label: 'Revenire', sec: 240, cls: 'easy' });
  const where = machine === 'run' ? 'la deal, din oprire (panta reduce impactul)' : `pe ${M.name}, pornire din oprire, rezistență mare`;
  return { ...base, min: sumMin(phases), structure: `${n} × 6 s`, phases,
    note: `${n} sprinturi de 6 s ${where}, 30 s pauză.${machine === 'air' && block.machine === 'run' ? ' Ai notat dureri la alergare: azi pe AirBike.' : machine === 'air' ? ' Peste 120 kg, sprinturile se fac pe AirBike: aceeași putere, fără impact.' : ''} Dacă viteza scade mult, te oprești.` };
}

/* ───────── plyometrics and agility: foot speed → small hops → dynamic jumps ───────── */
export const PLYO_NAMES = ['Viteza picioarelor', 'Sărituri mici', 'Sărituri dinamice'];
export function plyoLevel(st, date = iso()) {
  const weeks = [new Set(), new Set(), new Set()];
  for (const s of st.sessions) for (const d of Object.values(s.drills || {})) { if (s.done && d.done && !d.pain && d.level != null) weeks[d.level].add(monIso(s.date)); }
  const painRecent = st.sessions.some((s) => Object.values(s.drills || {}).some((d) => d.pain) && daysBetween(s.date, date) <= 14 && s.date <= date);
  let level = 0;
  if (weeks[0].size >= 4) level = 1;
  if (level === 1 && weeks[1].size >= 4) level = 2;
  const why = [];
  if (painRecent) { level = 0; why.push('dureri notate în ultimele 2 săptămâni'); }
  if (latestKg(st) >= 120 && level > 1) { level = 1; why.push('peste 120 kg rămâi la sărituri mici'); }
  const left = level < 2 ? Math.max(0, 4 - weeks[level].size) : 0;
  return { level, name: PLYO_NAMES[level], why, left };
}
/* Three families (bounding and skipping, ground contact, foot speed) plus agility, at most 3–4 drills a day. Agility mixes
   the chassis (braking), the engine (reactive contacts) and the pilot (pre-planned against reactive). */
export const PLYO_CAT = { bound: 'Sărituri și skipping', contact: 'Contact cu solul', feet: 'Viteza picioarelor', agil: 'Agilitate', power: 'Putere fără aterizare' };
const FEET = [
  { k: 'ladder', sets: 3, work: 15, rest: 45, cat: 'feet', t: 'Ladder Run', d: '3 × 15 s, contact scurt, brațele lucrează.' },
  { k: 'ickey', sets: 3, work: 15, rest: 45, cat: 'feet', t: 'Ickey Shuffle', d: '3 × 15 s: doi pași în pătrat, unul în afară, pe toată talpa.' },
  { k: 'hopscotch', sets: 3, work: 15, rest: 45, cat: 'feet', t: 'Ladder Hopscotch (no jump)', d: '3 × 15 s: pași rapizi deschis-închis pe scăriță, fără faza de zbor.' },
  { k: 'lines', sets: 3, work: 15, rest: 45, cat: 'feet', t: 'Line Quick Steps', d: '3 × 15 s înainte-înapoi și lateral peste o linie.' },
];
const CONTACT = [
  { k: 'pogo', sets: 3, work: 10, rest: 60, what: '10 sărituri mici', cat: 'contact', t: 'Pogo Hops', d: '3 × 10 sărituri mici pe ambele picioare, glezne rigide, aterizare liniștită.' },
  { k: 'skater', sets: 3, work: 20, rest: 60, what: '4 pe fiecare parte', cat: 'contact', t: 'Skater Hops', d: '3 × 4 pe fiecare parte, aterizare ținută 1 s.' },
  { k: 'slhop', sets: 3, work: 20, rest: 60, what: '5 pe fiecare picior', cat: 'contact', t: 'Single-Leg Hops', d: '3 × 5 pe fiecare picior, pe loc, contact scurt.' },
];
const BOUND = [
  { k: 'askip', sets: 3, work: 15, rest: 60, what: '20 m', cat: 'bound', t: 'A-Skip', d: '3 × 20 m, genunchiul sus, talpa sub șold.' },
  { k: 'bskip', sets: 3, work: 15, rest: 60, what: '20 m', cat: 'bound', t: 'Bounding Skip', d: '3 × 20 m, împingi în spate și sus, aterizare pe toată talpa.' },
  { k: 'broad', sets: 4, work: 10, rest: 60, what: '2 sărituri, aterizare ținută 2 s', cat: 'bound', t: 'Standing Broad Jump', d: '4 × 2, pauză 60 s, aterizare stabilă ținută 2 s.' },
];
const AGIL = [
  { k: 'shuffle', sets: 4, work: 10, rest: 40, what: 'schimbi direcția la semnal', cat: 'agil', t: 'Reactive Lateral Shuffle', d: '4 × 10 s în gardă, schimbi direcția la semnal: agilitate reactivă, ca în fața adversarului.' },
  { k: 'decel', sets: 3, work: 20, rest: 60, what: '3 pe fiecare parte', cat: 'agil', t: 'Deceleration & Cut', d: '3 × 3 pe fiecare parte: frânezi controlat, la 45° și 90°. Frâna e „șasiul” schimbării de direcție.' },
  { k: 'agil', sets: 4, work: 8, rest: 90, what: 'o navetă, maximal', cat: 'agil', t: '5-10-5 Pro Agility Shuttle', d: '4 × 1, maximal, pauză 90 s: schimbare de direcție preplanificată.' },
  { k: 'mirror', sets: 4, work: 10, rest: 40, cat: 'agil', t: 'Mirror Drill', d: '4 × 10 s: copiezi deplasarea partenerului în gardă.' },
];
const pick = (list, n) => list[((n % list.length) + list.length) % list.length];
/** A drill as inline-timer phases: its work bouts with the rest between them. */
export function drillPhases(x) {
  const out = [];
  for (let i = 1; i <= x.sets; i++) {
    out.push({ label: `Seria ${i}/${x.sets}`, sec: x.work, cls: 'work', sub: x.what || 'Contact scurt, calitate maximă.' });
    if (i < x.sets) out.push({ label: 'Pauză', sec: x.rest, cls: 'rest', sub: 'Respiri, pregătești seria următoare.' });
  }
  return out;
}
export function drillItems(st, kind, date = iso()) {
  const p = plyoLevel(st, date); const wk = phase(st, date).idx;
  const bal = { k: 'bal', sets: 2, work: 40, rest: 20, what: '20 s pe fiecare picior', cat: 'contact', t: 'Single-Leg Balance Reach', d: '2 × 20 s pe fiecare picior: atingi solul în față, lateral și în spate cu piciorul liber.' };
  const mb = { k: 'mb', sets: 3, work: 15, rest: 60, what: '3 aruncări', cat: 'power', t: 'Medicine Ball Scoop Toss', d: '3 × 3 aruncări înainte-sus din genuflexiune, maximal: puterea șoldului fără aterizare.' };
  const land = p.level > 0;
  if (kind === 'speed') return { p, items: [pick(FEET, wk), land ? (p.level === 1 ? CONTACT[0] : pick(BOUND, wk)) : bal, mb] };
  const ag = pick(AGIL, wk);
  return { p, items: [ag, pick(FEET, wk + 1), land ? pick(p.level === 1 ? CONTACT : [...CONTACT, ...BOUND], wk) : { ...bal, k: 'bal2' }] };
}

/* ───────── the week in numbers ───────── */
export function weekSummary(st, date = iso()) {
  const mon = monIso(date); const end = iso(addDays(parseIso(mon), 6));
  const ss = st.sessions.filter((s) => s.done && s.date >= mon && s.date <= end);
  let easy = 0, hard = 0, sets = 0, fight = 0;
  for (const s of ss) {
    for (const [k, e] of Object.entries(s.cardio || {})) if (e.done) { if (k === 'z2') easy += +e.min || 0; else hard += +e.min || 0; }
    for (const e of Object.values(s.fight || {})) if (e.done) fight += +e.min || 0;
    for (const e of Object.values(s.lifts || {})) sets += e.sets.filter((x) => x.done).length;
  }
  return { days: ss.length, easy, hard, sets, fight };
}
export const dayDone = (s) => !!s?.done;

/** Session load: RPE × minutes for every part with a session RPE; weekly sums and the share of easy minutes. */
export function srpeWeeks(st, date = iso(), weeks = 8) {
  const mon = mondayOf(parseIso(date));
  return Array.from({ length: weeks }, (_, i) => {
    const from = iso(addDays(mon, (i - weeks + 1) * 7)); const to = iso(addDays(parseIso(from), 6));
    let load = 0;
    for (const s of st.sessions) {
      if (s.date < from || s.date > to) continue;
      for (const v of Object.values(s.srpe || {})) if (+v.rpe && +v.min) load += +v.rpe * +v.min;
    }
    return { from, load: Math.round(load) };
  });
}
/** Easy against hard conditioning minutes over 28 days; sparring and hard intervals count as hard. */
export function intensitySplit(st, date = iso()) {
  const from = iso(addDays(parseIso(date), -27));
  let easy = 0, hard = 0;
  for (const s of st.sessions) {
    if (s.date < from || s.date > date) continue;
    for (const [k, e] of Object.entries(s.cardio || {})) if (e.done) { if (k === 'z2') easy += +e.min || 0; else hard += +e.min || 0; }
    for (const [k, e] of Object.entries(s.fight || {})) if (e.done) { if (k === 'spar' || k === 'hard') hard += +e.min || 0; else easy += Math.round((+e.min || 0) * 0.5); }
  }
  const total = easy + hard;
  return { easy, hard, pct: total ? Math.round((easy / total) * 100) : null };
}

/* ───────── weekly hard sets per muscle group, counted fractionally: 1 for the main muscle, 0.5 for a helper ───────── */
const MUSCLE_OF = {
  hackSquat: { quads: 1, glutes: 0.5 }, trapDl: { hams: 1, glutes: 1, back: 0.5 }, rdl: { hams: 1, glutes: 0.5 }, hamCurl: { hams: 1 }, nordic: { hams: 1 },
  chestPress: { chest: 1, arms: 0.5, shoulders: 0.5 }, wPull: { back: 1, arms: 0.5 }, nLatPull: { back: 1, arms: 0.5 }, seatedDb: { shoulders: 1, arms: 0.5 },
  csRow: { back: 1, arms: 0.5 }, machRow: { back: 1, arms: 0.5 }, cableLat: { shoulders: 1 }, rearDelt: { shoulders: 1 }, triRope: { arms: 1 }, inclineCurl: { arms: 1 },
  pushup: { chest: 1, arms: 0.5 }, pullup: { back: 1, arms: 0.5 }, situp: { core: 1 },
};
const GRP_MUSCLE = { hinge: { hams: 1, glutes: 1 }, knee: { quads: 1, glutes: 0.5 }, pushU: { chest: 1, shoulders: 0.5, arms: 0.5 }, pullU: { back: 1, arms: 0.5 }, tri: { arms: 1 }, bi: { arms: 1 }, delt: { shoulders: 1 }, quad: { quads: 1 }, ham: { hams: 1, glutes: 0.5 }, calf: { calves: 1 }, core: { core: 1 } };
export const FRAC_GROUPS = { quads: 'Cvadricepși', hams: 'Femurali', glutes: 'Fesieri', back: 'Spate', chest: 'Piept', shoulders: 'Umeri', arms: 'Brațe' };
export const FRAC_TARGET = { off: [12, 20], pre: [6, 12], camp: [3, 8], taper: [2, 5] };
export function fracSets(st, date = iso()) {
  const mon = monIso(date); const out = Object.fromEntries(Object.keys(FRAC_GROUPS).map((g) => [g, 0]));
  for (const s of st.sessions) {
    if (s.date < mon || s.date > date) continue;
    for (const [id, e] of Object.entries(s.lifts || {})) {
      if (['iso', 'ball', 'neck', 'cae'].includes(e.plan?.type)) continue;
      const n = (e.sets || []).filter((x) => x.done && !x.skip).length; if (!n) continue;
      for (const [g, w] of Object.entries(MUSCLE_OF[id] || GRP_MUSCLE[EX[id]?.grp] || {})) if (g in out) out[g] += n * w;
    }
  }
  const [lo, hi] = FRAC_TARGET[phase(st, date).mode];
  return Object.entries(out).map(([g, v]) => ({ g, name: FRAC_GROUPS[g], sets: Math.round(v * 2) / 2, lo, hi, state: v > hi ? 'over' : v >= lo ? 'ok' : 'low' }));
}

/** The best 4×4 average watts per machine, for the endurance trend. */
export function n4Watts(st, date = iso()) {
  const out = {};
  for (const s of [...st.sessions].sort(byDate)) {
    if (s.date > date) continue;
    const e = s.cardio?.n4x4; if (!e?.done || !(+e.watts > 0)) continue;
    (out[e.machine] ||= []).push({ date: s.date, w: +e.watts });
  }
  return out;
}

export { MAIN_LIFTS, nordicDose, caeDose };
