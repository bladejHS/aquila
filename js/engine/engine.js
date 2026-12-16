// HYBRID engine: turns the program and the athlete's log into today's targets.
import { EX, BW, BW_WAVE, CARDIO, MACHINES, MACRO, BLOCKS, TM_STEP, LAND_MAX_KG, DB_MAX_KG, DAY_KEYS, DAY_NAMES, EASY_DAY, buildProgram, dayKeyOf } from '../data/program.js';
import { iso, parseIso, addDays, mondayOf, daysBetween, roundTo, clamp, brzycki, e1rm, zones, hrMaxFromAge } from './util.js';

const byDate = (a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
const monIso = (date) => iso(mondayOf(parseIso(date)));
const weeksBetween = (a, b) => Math.floor(daysBetween(monIso(a), monIso(b)) / 7);

export const latestKg = (st) => [...st.body].sort(byDate).at(-1)?.kg ?? st.profile?.weight ?? 0;
/** At 120 kg and above: no landings (plyometrics, bouncing in the fight). Running is allowed at any weight. */
export const heavy = (st) => latestKg(st) >= LAND_MAX_KG;
export const sessionOf = (st, date) => st.sessions.find((s) => s.date === date) || null;
const doneBefore = (st, date) => st.sessions.filter((s) => s.done && s.date < date).sort(byDate);

/* ───────── macrocycle: 16 weeks, 4 blocks of 4, the 4th week of each block is a deload ───────── */
export function phase(st, date = iso()) {
  const start = st.profile?.start || monIso(iso());
  const idx = Math.max(0, weeksBetween(start, date));
  const week = (idx % MACRO.weeks) + 1;
  const block = Math.ceil(week / MACRO.blockLen);
  const wib = ((week - 1) % MACRO.blockLen) + 1;
  // the book's taper/deload column: the week before a test or selection, or a light week the athlete accepted early
  const ev = st.event?.date;
  const taper = !!ev && date < ev && daysBetween(date, ev) <= 7;
  const early = (st.deloads || []).includes(monIso(date));
  return { idx, week, cycle: Math.floor(idx / MACRO.weeks) + 1, block, wib, deload: wib === MACRO.blockLen || taper || early, taper, early, info: BLOCKS[block - 1] };
}
/** The lifts the athlete swapped through the movement key, applied to a built week. */
function withSwaps(W, swaps) {
  if (!swaps || !Object.keys(swaps).length) return W;
  const sw = (b) => (b.type === 'lifts' ? { ...b, list: b.list.map((x) => (swaps[x.id] && EX[swaps[x.id]] ? { ...x, id: swaps[x.id], orig: x.id } : x)) } : b);
  return Object.fromEntries(Object.entries(W).map(([k, D]) => [k, { ...D, am: D.am.map(sw), pm: D.pm.map(sw) }]));
}
/** Maintenance (Viada, ch. 5): in the 12 weeks before a long race or march, hypertrophy sets fall toward a third. */
export function maintenanceFactor(st, date = iso()) {
  const ev = st.event; if (!ev?.date || ev.type !== 'endurance' || date >= ev.date) return 1;
  const weeks = daysBetween(date, ev.date) / 7; if (weeks > 12) return 1;
  return Math.max(1 / 3, 1 - ((12 - weeks) / 12) * (2 / 3));
}
const mapBlocks = (W, fn) => Object.fromEntries(Object.entries(W).map(([k, D]) => [k, { ...D, am: D.am.map(fn).filter(Boolean), pm: D.pm.map(fn).filter(Boolean) }]));
const regOf = (b) => { const r = new Set(b.list.map((x) => EX[x.id]?.reg)); return r.size === 1 ? [...r][0] : 'full'; };
function withMaintenance(W, f) {
  if (f >= 1) return W;
  const cut = (b) => (b.type === 'lifts' ? { ...b, list: b.list.map((x) => (x.type === 'hyp' ? { ...x, sets: Math.max(1, Math.round(x.sets * f)) } : x)) } : b);
  let out = mapBlocks(W, cut);
  // the last weeks: the book's "about a third, once a week" - hypertrophy stays only on the first upper and lower day
  if (f <= 0.5) {
    const seen = new Set();
    out = Object.fromEntries(DAY_KEYS.map((k) => { const D = out[k]; if (!D) return [k, D];
      const keep = (b) => { if (b.type !== 'lifts') return b; const r = regOf(b); const first = !seen.has(r); seen.add(r);
        const list = first ? b.list : b.list.filter((x) => x.type !== 'hyp'); return list.length ? { ...b, list } : null; };
      return [k, { ...D, am: D.am.map(keep).filter(Boolean), pm: D.pm.map(keep).filter(Boolean) }]; }));
  }
  return out;
}
/** Hypertrophy (Viada, ch. 2): 6–8 work sets a session, 8–10 reps at 1–2 in reserve; 14 or more is too taxing. */
export const HYP_MAX_SETS = 8;
function withHypCap(W) {
  return mapBlocks(W, (b) => {
    if (b.type !== 'lifts') return b;
    // calves, biceps and triceps are their own muscle groups (Viada counts volume per group, p130): they keep their
    // rep range and stay out of the session's count, so adding them never cuts the main groups' sets
    const capped = (x) => x.type === 'hyp' && !['calf', 'bi', 'tri'].includes(EX[x.id]?.grp);
    const list = b.list.map((x) => (capped(x) ? { ...x, min: 8, max: 10, rpe: Math.min(x.rpe || 9, 9) } : x));
    let total = list.filter(capped).reduce((a, x) => a + x.sets, 0);
    for (let i = list.length - 1; total > HYP_MAX_SETS && i >= 0; i--) {
      const x = list[i]; if (!capped(x) || x.sets <= 2) continue;
      const cut = Math.min(x.sets - 2, total - HYP_MAX_SETS); list[i] = { ...x, sets: x.sets - cut }; total -= cut;
    }
    return { ...b, list };
  });
}
/** Session order (Viada, ch. 5, rules 1–6): skill and speed first, then the main lifts with the speed and heavy work
 *  before hypertrophy, core after the main lift, easy cardio last. Within a session nothing else moves. */
const ORDER = { drills: 0, fight: 1, sprint: 2, lifts: 3, bw: 4, mobility: 5, cardio: 6, recovery: 7, event: 0 };
const rankOf = (b) => (b.type === 'cardio' ? (b.kind === 'sprint' ? ORDER.sprint : ORDER.cardio) : ORDER[b.type] ?? 6);
const LIFT_ORDER = { me: 0, de: 1, str: 1, skill: 2, hyp: 3 };
export function orderSession(list) {
  return list.map((b, i) => ({ b, i })).sort((x, y) => rankOf(x.b) - rankOf(y.b) || x.i - y.i).map(({ b }) => (b.type === 'lifts'
    ? { ...b, list: b.list.map((x, i) => ({ x, i })).sort((p, q) => (LIFT_ORDER[p.x.type] ?? 3) - (LIFT_ORDER[q.x.type] ?? 3) || p.i - q.i).map(({ x }) => x) } : b));
}
const withOrder = (W) => Object.fromEntries(Object.entries(W).map(([k, D]) => [k, { ...D, am: orderSession(D.am), pm: orderSession(D.pm) }]));
/** Near a selection (6 weeks): Wednesday gets a carry medley, as the book asks for odd objects close to selection. */
function withMedley(W, st, date) {
  const ev = st.event; if (programOf(st) !== 'selection' || ev?.type !== 'selection' || !ev.date || date >= ev.date || daysBetween(date, ev.date) > 42 || !W.wed) return W;
  const medley = { type: 'lifts', key: 'medley', label: 'Medley', rest: 120, list: [
    { id: 'sandbag', type: 'de', sets: 4, min: 2, max: 2, rpe: 8, ss: 'M' }, { id: 'farmer', type: 'de', sets: 4, min: 2, max: 2, rpe: 8, ss: 'M' }, { id: 'suitcase', type: 'de', sets: 4, min: 2, max: 2, rpe: 8, ss: 'M' }] };
  return { ...W, wed: { ...W.wed, am: [...W.wed.am, medley] } };
}
/** A lifting block's name from what is in it: Lower / Upper / Full Body, Strength and/or Hypertrophy. */
export function liftTitle(b) {
  if (b.key === 'medley') return 'Carry Medley';
  const r = regOf(b); const region = r === 'lo' ? 'Lower' : r === 'up' ? 'Upper' : 'Full Body';
  const str = b.list.some((x) => x.type !== 'hyp'); const hyp = b.list.some((x) => x.type === 'hyp');
  return `${region} ${str && hyp ? 'Strength & Hypertrophy' : hyp ? 'Hypertrophy' : 'Strength'}`;
}
export const programOf = (st) => st.settings?.program || 'allround';
export const weekPlan = (st, date = iso()) => withSwaps(withOrder(withHypCap(withMaintenance(withMedley(buildProgram(phase(st, date), programOf(st)), st, date), maintenanceFactor(st, date)))), st.swaps);
export const dateOfDay = (date, key) => iso(addDays(mondayOf(parseIso(date)), DAY_KEYS.indexOf(key)));

/* ───────── morning heart rate: ≥ +5 bpm over the 7-day mean on two mornings running ───────── */
export function rhrCheck(st, date = iso()) {
  const v = (d) => st.rhr.find((x) => x.date === d)?.bpm || null;
  const prev = iso(addDays(parseIso(date), -1));
  const base = st.rhr.filter((x) => x.date < prev && daysBetween(x.date, prev) <= 7).map((x) => +x.bpm).filter(Boolean);
  if (base.length < 3) return { base: null, today: v(date), need: 3 - base.length, alert: false };
  const mean = Math.round(base.reduce((a, b) => a + b, 0) / base.length);
  const t = v(date); const y = v(prev);
  return { base: mean, today: t, yesterday: y, alert: !!(t && y && t >= mean + 5 && y >= mean + 5) };
}

export const EVENT_MIN = { selection: 240, endurance: 120, other: 60 };
/** The plan for a date: the program's day, or the easy day when the morning heart rate says so. */
export function dayFor(st, date = iso()) {
  const key = dayKeyOf(parseIso(date));
  const ev = st.event;
  if (ev?.date === date) return { title: 'Test Day', keystone: true, key, name: DAY_NAMES[key], date, focus: `${ev.name}: ziua pentru care te-ai pregătit. Fără alt antrenament azi.`,
    am: [{ type: 'event', key: 'evt', name: ev.name, min: +ev.min || EVENT_MIN[ev.type] || 90, evType: ev.type }], pm: [] };
  const D = { ...weekPlan(st, date)[key], key, name: DAY_NAMES[key], date };
  const s = sessionOf(st, date);
  if (!D.rest && rhrCheck(st, date).alert && !s?.keepPlan) return { ...EASY_DAY, key, name: D.name, date, replaced: D.title };
  return D;
}
export const blocksOf = (D) => [...D.am, ...D.pm];
const tomorrowKeystone = (st, date) => !!dayFor(st, iso(addDays(parseIso(date), 1))).keystone;

/* ───────── training max: from a clean 5RM, 0.96 × mean(Epley, Brzycki) (p325–328) ───────── */
export const tmFromSet = (w, r) => {
  const ep = e1rm(w, r); const bz = brzycki(w, r) || ep;
  return roundTo(0.96 * (ep + bz) / 2, 0.5);
};
export const roundLoad = (ex, w) => {
  const step = ex.kind === 'db' ? (w >= 10 ? 2 : 1) : ex.kind === 'bb' ? 2.5 : ex.kind === 'mc' ? 5 : 2.5;
  const v = Math.max(0, roundTo(w, step));
  return ex.kind === 'db' ? Math.min(DB_MAX_KG, v) : v;
};

/** TM rises at a block start only if every ME session of the block before was complete at the target RPE (p165–166). */
export function tmInfo(st, ex, date = iso()) {
  const cal = st.tm.filter((x) => x.ex === ex && x.date <= date).sort(byDate).at(-1);
  if (!cal) return { tm: null };
  let tm = cal.value; let bumps = 0; let cuts = 0;
  const start = st.profile?.start || monIso(cal.date);
  const nowIdx = weeksBetween(start, date);
  for (let b = 1; b * MACRO.blockLen <= nowIdx; b++) {
    const blockStart = iso(addDays(parseIso(start), b * MACRO.blockLen * 7));
    const from = iso(addDays(parseIso(blockStart), -MACRO.blockLen * 7));
    if (blockStart <= cal.date) continue;
    const xs = st.sessions.filter((s) => s.done && s.date >= from && s.date < blockStart && s.date > cal.date && s.lifts?.[ex]?.plan?.type === 'me');
    if (xs.length < 2) continue;
    const verdict = xs.map((s) => {
      const e = s.lifts[ex]; const sets = e.sets.filter((x) => x.done);
      const full = sets.length >= e.plan.sets && sets.every((x) => +x.r >= e.plan.reps);
      const rpe = Math.max(0, ...sets.map((x) => +x.rpe || 0));
      return full && rpe && rpe <= e.plan.rpe + 0.5 ? 'ok' : !full || rpe >= 10 ? 'bad' : 'hold';
    });
    if (verdict.every((v) => v === 'ok')) { tm += TM_STEP[ex] || 2.5; bumps++; }
    else if (verdict.filter((v) => v === 'bad').length >= 2) { tm = roundTo(tm * 0.95, 2.5); cuts++; }
  }
  return { tm, base: cal.value, from: cal.date, bumps, cuts };
}

const TYPE_TXT = { me: 'Efort maxim', de: 'Efort dinamic', skill: 'Tehnică (SKILL)', hyp: 'Hipertrofie', str: 'Forță' };

/** Today's target for one lift slot. */
export function liftTarget(st, slot, date = iso()) {
  const ex = EX[slot.id];
  if (slot.tm) {
    const info = tmInfo(st, slot.id, date);
    if (!info.tm) return { calib: true, type: slot.type, sets: 1, reps: [5], w: null, rpe: 8,
      note: `Calibrare: urcă în trepte până la o greutate pe care o faci curat de 5 ori (RPE ~8, fără grind). Notează greutatea și repetările: HYBRID calculează de aici maximul tău de lucru (TM).` };
    const w = roundLoad(ex, info.tm * slot.pct);
    const head = `${TYPE_TXT[slot.type]}: ${slot.sets} × ${slot.reps} la ${Math.round(slot.pct * 100)}% din TM (${info.tm} kg).`;
    const how = slot.type === 'de' ? ' Fiecare repetare cât mai rapidă, 3–4 în rezervă. Dacă viteza scade, oprești seria.' : slot.type === 'skill' ? ' Săptămână de descărcare: tehnică perfectă, coborâre controlată, urcare rapidă.' : ' Pauză lungă, 2 repetări în rezervă, fără grind.';
    return { type: slot.type, sets: slot.sets, reps: Array(slot.sets).fill(slot.reps), w, tm: info.tm, pct: slot.pct, rpe: slot.rpe, note: head + how + (info.bumps ? ` TM-ul a crescut de ${info.bumps} ori de la calibrare.` : '') };
  }
  const hist = doneBefore(st, date).filter((s) => s.lifts?.[slot.id]?.sets?.some((x) => x.done && x.w !== '' && x.w != null)).reverse();
  const flat = (r) => Array(slot.sets).fill(r);
  const base = { type: slot.type, sets: slot.sets, rpe: slot.rpe };
  if (!hist.length) return { ...base, reps: flat(slot.min), w: null, note: `Prima dată: alege o greutate pe care ai face-o de ~${slot.max + 2} ori. ${slot.type === 'hyp' || slot.type === 'str' ? '1–2 repetări în rezervă.' : 'Exploziv, cu control.'} De aici HYBRID crește singur.` };
  const last = hist[0].lifts[slot.id]; const sets = last.sets.filter((x) => x.done);
  const top = Math.max(...sets.map((x) => +x.w || 0)); const reps = sets.map((x) => +x.r || 0);
  const rpes = sets.map((x) => +x.rpe).filter(Boolean); const hard = rpes.length && Math.max(...rpes) > slot.rpe;
  const inc = ex.inc || 2.5;
  let t;
  if (sets.length >= slot.sets && reps.every((r) => r >= slot.max) && !hard) {
    const next = roundLoad(ex, top + inc);
    t = next > top ? { reps: flat(slot.min), w: next, note: `Ai închis intervalul (${slot.max} pe toate seriile): +${next - top} kg, pornești de la ${slot.min}.` }
      : { reps: flat(slot.max), w: top, note: `Ai ajuns la ${DB_MAX_KG} kg/mână: progresezi prin tempo (coborâre în 3–4 s) și pauză mai scurtă.` };
  } else if (reps.every((r) => r >= slot.min)) {
    t = { reps: slot.sets ? flat(slot.min).map((_, i) => clamp((reps[i] ?? reps.at(-1)) + (hard ? 0 : 1), slot.min, slot.max)) : [], w: top, note: hard ? 'Aceeași greutate și repetări: data trecută a fost prea greu.' : 'Aceeași greutate, +1 repetare pe serie. Întâi repetări, apoi greutate.' };
  } else {
    const miss2 = hist.slice(0, 2).length === 2 && hist.slice(0, 2).every((h) => h.lifts[slot.id].sets.some((x) => x.done && +x.r < slot.min));
    t = miss2 ? { reps: flat(slot.min), w: roundLoad(ex, top * 0.9), note: `Două sesiuni sub ${slot.min} repetări: −10% și reconstruim.` } : { reps: flat(slot.min), w: top, note: `Aceeași greutate, atinge ${slot.min} pe fiecare serie.` };
  }
  return { ...base, ...t };
}

/* ───────── bodyweight levels: the clean max to reach this week ───────── */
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
const BW_NOTE = {
  pushup: 'Când nu mai ies curat: mâinile pe bancă pentru restul seriei.',
  pullup: 'Sub 6 tracțiuni: după serii, 3 negative de 5 s (urci cu săritură, cobori lent).',
  situp: 'Ritm constant, fără să tragi de gât.',
  squatBw: 'Coborâre controlată, călcâiele pe sol. Dacă genunchii dor, scurtează amplitudinea.',
};
/** Today's sets for a bodyweight movement: a wave of 55–70% of the week's level, a max check in deload weeks. */
export function bwTarget(st, id, date = iso()) {
  const C = BW[id]; const L = bwLevel(st, id, date); const ph = phase(st, date);
  const tip = id === 'pullup' && L.level >= 6 ? '' : BW_NOTE[id];
  if (L.need) return { mode: 'test', sets: C.sets, per: null, level: null, note: `Seria 1: maximul tău curat, fără pauză. Din el HYBRID calculează nivelul fiecărei săptămâni și seriile. ${tip}` };
  const mon = monIso(date);
  const checked = st.tests.some((t) => t.ex === id && t.date >= mon && t.date < date) || st.tests.some((t) => t.ex === id && t.date === date && t.check);
  if (ph.deload && !checked) {
    return { mode: 'check', sets: 3, per: Math.max(1, Math.round(L.level * 0.5)), level: L.level,
      note: `Verificare (săptămâna ${ph.week}): seria 1 e maximul curat. Ținta săptămânii: ${L.level}. Apoi 2 serii ușoare la ${Math.max(1, Math.round(L.level * 0.5))}. ${tip}` };
  }
  let pct = ph.deload ? 0.5 : BW_WAVE[ph.wib - 1];
  const prev = doneBefore(st, date).filter((s) => s.bw?.[id]?.per).reverse().slice(0, 2);
  const missed = prev.length === 2 && prev.every((s) => s.bw[id].sets.filter((x) => x.done).some((x) => +x.r < s.bw[id].per));
  if (missed) pct = Math.max(0.45, pct - 0.07);
  const per = Math.max(1, Math.round(L.level * pct));
  const sets = ph.deload ? 3 : C.sets;
  return { mode: 'train', sets, per, level: L.level, pct,
    note: `Nivelul săptămânii: ${L.level}. Azi ${sets} × ${per} (${Math.round(pct * 100)}%), 2–3 repetări în rezervă.${missed ? ' Ultimele două sesiuni n-au ieșit: un pas mai jos azi.' : ''} ${tip}` };
}
/** Grease the groove: short sets through the day, never to failure (p429). */
export const gtgOf = (level) => (level ? Math.max(1, Math.round(level * 0.4)) : null);

/* ───────── cardio: thresholds per machine, levels, heart rate ───────── */
export function ftpInfo(st, machine, date = iso()) {
  const cal = st.ftp.filter((x) => x.machine === machine && x.date <= date).sort(byDate).at(-1);
  if (!cal) return null;
  let w = cal.value; let streak = 0; let fails = 0; let bumps = 0; let cuts = 0;
  for (const s of st.sessions.filter((x) => x.done && x.date > cal.date && x.date < date).sort(byDate)) {
    for (const [kind, e] of Object.entries(s.cardio || {})) {
      if (e.machine !== machine || e.test || !e.done || !['nt', 'mlss', 'ana'].includes(kind)) continue;
      const ok = e.all !== false && e.rpe && e.rpe <= CARDIO[kind].rpe - 1;
      const bad = e.all === false || e.rpe >= 10;
      if (ok) { streak++; fails = 0; if (streak >= 3) { w *= 1.02; bumps++; streak = 0; } }
      else if (bad) { fails++; streak = 0; if (fails >= 2) { w *= 0.97; cuts++; fails = 0; } }
      else streak = 0;
    }
  }
  return { ftp: Math.round(w), base: cal.value, from: cal.date, bumps, cuts, streak };
}
export function hrInfo(st) {
  const p = st.profile || {};
  const hrMax = p.hrMax || hrMaxFromAge(p.age || 25);
  const z = zones(hrMax, p.hrRest);
  const vt1 = [...st.vt1].sort(byDate).at(-1)?.bpm || null;
  return { hrMax, vt1, z2: vt1 ? [vt1 - 12, vt1] : z.z2, thr: z.thr };
}
/** Running pain in the last 7 days: the book's answer to an injury is another modality, not rest from all cardio. */
const runPainRecent = (st, date) => st.sessions.some((s) => s.date < date && daysBetween(s.date, date) <= 7 && Object.values(s.cardio || {}).some((e) => e?.machine === 'run' && e.pain));
const machineFor = (st, block, date = iso()) => {
  if (block.machine === 'auto') return runPainRecent(st, date) ? 'bike' : 'run';
  // hill sprints only once the run/walk steps reached step 4 and nothing hurts; until then the AirBike
  if (block.kind === 'sprint') return runStage(st, date).step >= 3 && !runPainRecent(st, date) ? 'run' : 'air';
  return block.machine;
};
/** True when the morning of that date has lower-body lifting: Zona 2 after it can be a third shorter (Viada, rule 5). */
function afterLegs(st, date) {
  const D = weekPlan(st, date)[dayKeyOf(parseIso(date))];
  return !!D && (D.am || []).some((b) => b.type === 'lifts' && b.list.filter((x) => EX[x.id]?.reg === 'lo').length >= 3);
}

/* ───────── running: run/walk steps for a big athlete new to running, then the 12-minute test ───────── */
// Viada: start small in a new sport and grow the minutes by at most 10% a week. A step up every 2 weeks without pain.
export const RUN_STEPS = [
  { run: 60, walk: 120, cap: 30 }, { run: 120, walk: 120, cap: 35 }, { run: 180, walk: 90, cap: 40 },
  { run: 300, walk: 60, cap: 45 }, { run: 480, walk: 60, cap: 55 }, null,
];
const isRun = (e) => e?.done && e.machine === 'run' && !e.test;
export function runStage(st, date = iso()) {
  const from = iso(addDays(parseIso(date), -70));
  const weeks = new Set(); let pain = false;
  for (const s of st.sessions) {
    if (s.date >= date || s.date < from) continue;
    for (const [k, e] of Object.entries(s.cardio || {})) {
      if (!isRun(e) || !['z2', 'lsd'].includes(k)) continue;
      if (e.pain) { if (daysBetween(s.date, date) <= 14) pain = true; } else weeks.add(monIso(s.date));
    }
  }
  let step = Math.min(RUN_STEPS.length - 1, Math.floor(weeks.size / 2));
  if (pain) step = Math.max(0, step - 1);
  const left = step < RUN_STEPS.length - 1 ? Math.max(0, (step + 1) * 2 - weeks.size) : 0;
  return { step, weeks: weeks.size, pain, left, cur: RUN_STEPS[step] };
}
/** The last 12-minute run test (Viada's vVO2 protocol, beginner): speed = km × 5, threshold = 88% of it. */
export function runInfo(st, date = iso()) {
  const t = (st.runTests || []).filter((x) => x.date <= date && +x.km > 0).sort(byDate).at(-1);
  if (!t) return null;
  const v = +t.km * 5; const thr = v * 0.88;
  const pace = (kmh) => { const sec = Math.round(3600 / kmh); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; };
  return { date: t.date, km: +t.km, vvo2: Math.round(v * 10) / 10, thr: Math.round(thr * 10) / 10, vvo2Pace: pace(v), thrPace: pace(thr) };
}
function runTestDue(st, date) {
  if (runStage(st, date).step < 3) return false;
  const last = runInfo(st, date);
  return !last || (phase(st, date).deload && daysBetween(last.date, date) >= 56);
}
const W = (f, k) => Math.round(f * k);

/* ───────── running sprints as the book prints them (ch. 10, "pure speed" workouts), in metres ─────────
   sets: [rounds, reps, metres, walk between reps s, rest between rounds s]; a rep's time is a rough 1 s per 5 m. */
export const RUN_SPRINT = [
  { sets: [[3, 4, 50, 60, 60]], text: '3 runde × 4 × 50 m peste ritmul vVO2, din oprire, 1 min mers între repetări, 1 min între runde' },
  { sets: [[2, 4, 50, 60, 60], [2, 2, 75, 120, 60]], text: '2 runde × 4 × 50 m, din oprire, 1 min mers; apoi 2 runde × 2 × 75 m, 2 min mers' },
  { sets: [[1, 4, 25, 120, 60], [2, 5, 50, 60, 60], [1, 3, 100, 120, 60]], text: '4 × 25 m la maxim din oprire, cu 25 m alergare lejeră după; 2 runde × 5 × 50 m, 1 min mers; 3 × 100 m, 2 min mers' },
];
export const RUN_STARTS = [
  { sets: [[1, 8, 25, 120, 0]], text: '8 × 25/25: pornire din patru sprijine sau culcat, 25 m accelerare la maxim, 25 m alergare lejeră, pauză completă' },
  { sets: [[1, 6, 25, 120, 0], [1, 4, 25, 120, 0]], text: '6 × 25/25 din patru sprijine sau culcat; apoi 4 × 25/25 din ghemuit sau din picioare, cu oprire bruscă (te arunci la adăpost) sau alergare lejeră' },
  { sets: [[1, 6, 25, 120, 0], [2, 3, 25, 120, 120]], text: '6 × 25/25 din patru sprijine sau culcat; apoi 2 runde × 3 × 25/25 din trei sprijine sau din poziția de flotare' },
];
function runSprint(base, level, starts, note) {
  const L = (starts ? RUN_STARTS : RUN_SPRINT)[Math.min(level, 2)];
  const phases = [{ label: 'Încălzire', sec: 600, cls: 'easy', sub: 'Alergare ușoară, exerciții de tehnică, 2 accelerări' }];
  let reps = 0;
  L.sets.forEach(([rounds, n, m, walk, rest], si) => {
    for (let r = 1; r <= rounds; r++) {
      for (let i = 1; i <= n; i++) { reps++; phases.push({ label: `${m} m · ${i}/${n}${rounds > 1 ? ` · runda ${r}` : ''}`, sec: Math.round(m / 5), cls: 'work', sub: starts ? 'Pornire din poziția indicată' : 'Din oprire, peste ritmul vVO2' }); if (i < n) phases.push({ label: 'Mers', sec: walk, cls: 'rest' }); }
      if (r < rounds || si < L.sets.length - 1) phases.push({ label: 'Pauză', sec: Math.max(rest, walk), cls: 'rest' });
    }
  });
  phases.push({ label: 'Revenire', sec: 300, cls: 'easy' });
  const min = Math.round(phases.reduce((a, x) => a + x.sec, 0) / 60);
  return { ...base, structure: `${reps} sprinturi`, min, phases, note: `${note}Nivelul ${Math.min(level, 2) + 1} din carte: ${L.text}. Viteza e lucru de forță, nu de anduranță: pauza e completă.` };
}
/** Near-threshold and MLSS+ on foot, with the paces from the 12-minute test (NT: 1200 m at 90%, rest half the time). */
function runIntervals(st, base, block, L, note, date) {
  const R = runInfo(st, date); const hr = hrInfo(st);
  const pace = (kmh) => { const sec = Math.round(3600 / kmh); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; };
  if (block.kind === 'nt') {
    const sp = R ? R.thr * 0.9 : null; const work = sp ? Math.round((1.2 / sp) * 3600) : 360; const rest = Math.round(work / 2);
    const phases = [{ label: 'Încălzire', sec: 600, cls: 'easy' }];
    for (let i = 1; i <= L.n; i++) { phases.push({ label: `1200 m · ${i}/${L.n}`, sec: work, cls: 'work', sub: sp ? `${pace(sp)} min/km` : `Puls ${hr.thr[0]}–${hr.thr[1]} bpm` }); if (i < L.n) phases.push({ label: 'Pauză ușoară', sec: rest, cls: 'rest' }); }
    phases.push({ label: 'Revenire', sec: 300, cls: 'easy' });
    return { ...base, structure: `${L.n} × 1200 m`, min: Math.round(phases.reduce((a, x) => a + x.sec, 0) / 60), phases, hr: hr.thr,
      note: `${note}${L.n} × 1200 m la 90% din pragul de alergare${sp ? ` (${pace(sp)} min/km)` : ', după puls până faci testul de 12 minute'}, pauza cât jumătate din interval.` };
  }
  const v = R ? R.vvo2 : null; const t = R ? R.thr : null;
  const phases = [{ label: 'Încălzire', sec: 480, cls: 'easy' }];
  for (let i = 1; i <= L.n; i++) { if (i > 1 && L.sets > 1 && (i - 1) % 4 === 0) phases.push({ label: 'Pauză între seturi', sec: 120, cls: 'rest' });
    phases.push({ label: `Runda ${i}/${L.n} · vârf`, sec: 15, cls: 'work', sub: v ? `${pace(v)} min/km` : 'Rapid' }, { label: `Runda ${i}/${L.n} · susținut`, sec: 45, cls: 'work', sub: t ? `${pace(t * 1.05)} min/km` : 'Tare, controlat' }, { label: `Runda ${i}/${L.n} · revenire`, sec: 60, cls: 'rest', sub: 'Pas de conversație' }); }
  phases.push({ label: 'Revenire', sec: 240, cls: 'easy' });
  return { ...base, structure: L.sets > 1 ? `${L.sets} × 4 runde × 2 min` : `${L.n} runde × 2 min`, min: 12 + L.n * 2 + (L.sets - 1) * 2, phases,
    note: `${note}${L.n} runde: 15 s rapid, 45 s puțin peste prag, 1 min ușor${t ? ` (prag ${pace(t)} min/km)` : ''}.` };
}

/** Today's cardio target for a block of the day. */
export function cardioTarget(st, block, date = iso()) {
  return inHeat(st, cardioPlan(st, block, date), date);
}
function cardioPlan(st, block, date) {
  const C = CARDIO[block.kind]; const machine = machineFor(st, block, date); const M = MACHINES[machine];
  let level = block.level; let note = '';
  const last = doneBefore(st, date).reverse().find((s) => s.cardio?.[block.kind]?.done && !s.cardio[block.kind].test)?.cardio[block.kind];
  if (last && (last.all === false || last.rpe >= 10) && level > 0) { level--; note = 'Data trecută a fost prea greu: un nivel mai jos azi. '; }
  const L = C.levels[Math.min(level, C.levels.length - 1)];
  const hr = hrInfo(st);
  const base = { kind: block.kind, machine, machineName: M.name, level, name: C.name, how: C.how, rpe: C.rpe };
  if (['nt', 'mlss', 'ana'].includes(block.kind) && M.power) {
    const f = ftpInfo(st, machine, date);
    if (!f) {
      return { ...base, test: true, min: 35, note: `Nu ai încă pragul pe ${M.name}. Azi faci testul de 20 de minute în locul intervalelor: cel mai mare efort pe care îl poți ține constant 20 de minute. Pragul = 95% din wattajul mediu (p321).`,
        phases: [{ label: 'Încălzire', sec: 600, cls: 'easy', sub: 'Progresiv, ultimele 2 min ceva mai tare' }, { label: 'Test 20 min', sec: 1200, cls: 'work', sub: 'Efort maxim constant. Notează wattajul mediu.' }, { label: 'Revenire', sec: 300, cls: 'easy' }] };
    }
    if (block.kind === 'nt') {
      const w = [W(f.ftp, C.pct[0]), W(f.ftp, C.pct[1])];
      const phases = [{ label: 'Încălzire', sec: 600, cls: 'easy' }];
      for (let i = 1; i <= L.n; i++) { phases.push({ label: `Interval ${i}/${L.n}`, sec: L.work, cls: 'work', sub: `${w[0]}–${w[1]} W` }); if (i < L.n) phases.push({ label: 'Pauză ușoară', sec: L.rest, cls: 'rest' }); }
      phases.push({ label: 'Revenire', sec: 300, cls: 'easy' });
      return { ...base, watts: w, ftp: f, structure: `${L.n} × ${L.work / 60} min`, min: Math.round(15 + (L.n * L.work + (L.n - 1) * L.rest) / 60), phases, hr: hr.thr, note: `${note}${L.n} × ${L.work / 60} min la ${w[0]}–${w[1]} W (90–94% din pragul de ${f.ftp} W), ${L.rest} s ușor între ele.` };
    }
    if (block.kind === 'ana') {
      const w = [W(f.ftp, C.pct[0]), W(f.ftp, C.pct[1])];
      const phases = [{ label: 'Încălzire', sec: 600, cls: 'easy', sub: 'Cu 2 accelerări scurte' }];
      for (let i = 1; i <= L.n; i++) { phases.push({ label: `Interval ${i}/${L.n}`, sec: L.work, cls: 'work', sub: `${w[0]}–${w[1]} W` }); if (i < L.n) phases.push({ label: 'Foarte ușor', sec: L.rest, cls: 'rest' }); }
      phases.push({ label: 'Revenire', sec: 300, cls: 'easy' });
      const wl = L.work >= 60 ? `${L.work / 60} min` : `${L.work} s`;
      return { ...base, watts: w, ftp: f, structure: `${L.n} × ${wl}`, min: Math.round(15 + (L.n * L.work + (L.n - 1) * L.rest) / 60), phases, note: `${note}${L.n} × ${wl}: pornești la ${w[0]} W și urci spre 125–130% (${W(f.ftp, 1.28)} W) până la final, ${Math.round(L.rest / 60)} min foarte ușor între ele.` };
    }
    const hi = W(f.ftp, 1.3); const mid = W(f.ftp, 1.05); const lo = W(f.ftp, 0.7);
    const phases = [{ label: 'Încălzire', sec: 480, cls: 'easy' }];
    for (let i = 1; i <= L.n; i++) { if (i > 1 && L.sets > 1 && (i - 1) % 4 === 0) phases.push({ label: 'Pauză între seturi', sec: 120, cls: 'rest' }); phases.push({ label: `Runda ${i}/${L.n} · vârf`, sec: 15, cls: 'work', sub: `${hi} W` }, { label: `Runda ${i}/${L.n} · susținut`, sec: 45, cls: 'work', sub: `${mid} W` }, { label: `Runda ${i}/${L.n} · revenire`, sec: 60, cls: 'rest', sub: `${lo} W` }); }
    phases.push({ label: 'Revenire', sec: 240, cls: 'easy' });
    return { ...base, watts: [lo, mid, hi], ftp: f, structure: L.sets > 1 ? `${L.sets} × 4 runde × 2 min` : `${L.n} runde × 2 min`, min: 12 + L.n * 2 + (L.sets - 1) * 2, phases, note: `${note}${L.n} runde: 15 s la ${hi} W, 45 s la ${mid} W, 60 s la ${lo} W.` };
  }
  if (machine === 'run' && ['nt', 'mlss'].includes(block.kind)) return runIntervals(st, base, block, L, note, date);
  if (machine === 'run' && block.kind === 'lsd' && runTestDue(st, date)) {
    return { ...base, test: 'run', min: 35, structure: '12 min', note: 'Testul de 12 minute (Viada, capitolul pretestelor): cea mai mare distanță pe care o parcurgi în 12 minute, la 9,5 din 10 la început și 10 din 10 la final. Notează distanța în km: din ea ies ritmul de prag și ritmul VO2 max.',
      phases: [{ label: 'Încălzire: alergare ușoară', sec: 420, cls: 'easy' }, { label: 'Accelerare 1/2', sec: 25, cls: 'work', sub: 'începi încet, termini aproape de maxim' }, { label: 'Mers', sec: 60, cls: 'rest' }, { label: 'Accelerare 2/2', sec: 25, cls: 'work' }, { label: 'Mers', sec: 60, cls: 'rest' },
        ...[1, 2, 3].flatMap((i) => [{ label: `Rapid ${i}/3`, sec: 30, cls: 'work', sub: 'ritmul tău cel mai bun pe 1,6 km' }, { label: 'Mers ușor', sec: 60, cls: 'rest' }]), { label: 'Pauză', sec: 60, cls: 'rest' },
        { label: 'Test 12 minute', sec: 720, cls: 'work', sub: 'Notează distanța.' }, { label: 'Revenire la pas', sec: 300, cls: 'easy' }] };
  }
  const legCut = block.kind === 'z2' && afterLegs(st, date);
  const legNote = legCut ? ' Azi dimineață ai lucrat picioarele: cartea spune că după ele Zona 2 poate fi cu ~⅓ mai scurtă, cu aceeași adaptare.' : '';
  if (machine === 'run' && ['z2', 'lsd'].includes(block.kind)) {
    const R = runStage(st, date); const full = Math.round(C.levels[Math.min(level, C.levels.length - 1)].min * (legCut ? 2 / 3 : 1)); const hrz = hr.z2;
    const pace = runInfo(st, date);
    if (R.cur) {
      const min = Math.min(full, R.cur.cap); const cycle = R.cur.run + R.cur.walk; const n = Math.max(1, Math.floor((min * 60 - 600) / cycle));
      const phases = [{ label: 'Încălzire: mers vioi', sec: 300, cls: 'easy' }];
      for (let i = 1; i <= n; i++) { phases.push({ label: `Alergare ${i}/${n}`, sec: R.cur.run, cls: 'work', sub: `Ușor, poți vorbi · puls ${hrz[0]}–${hrz[1]}` }); phases.push({ label: 'Mers', sec: R.cur.walk, cls: 'rest' }); }
      phases.push({ label: 'Revenire: mers', sec: 300, cls: 'easy' });
      const m = (x) => (x % 60 ? `${Math.floor(x / 60) ? `${Math.floor(x / 60)} min ` : ''}${x % 60} s` : `${x / 60} min`);
      return { ...base, min, structure: `${n} × (${m(R.cur.run)} / ${m(R.cur.walk)})`, hr: hrz, runStep: R.step, phases,
        note: `${note}Treapta ${R.step + 1} din ${RUN_STEPS.length}: ${n} × ${m(R.cur.run)} alergare ușoară și ${m(R.cur.walk)} mers, cu 5 min de mers la început și la final. Alergi la pas de conversație, puls ${hrz[0]}–${hrz[1]} bpm.${R.pain ? ' Ai notat dureri în ultimele 2 săptămâni: o treaptă mai jos.' : R.left ? ` Încă ${R.left} ${R.left === 1 ? 'săptămână' : 'săptămâni'} fără dureri și urci o treaptă.` : ''}` };
    }
    return { ...base, min: full, structure: `${full} min`, hr: hrz, runStep: R.step, phases: [{ label: C.name, sec: full * 60, cls: 'easy', sub: `Puls ${hrz[0]}–${hrz[1]} bpm` }],
      note: `${note}${legNote ? `${legNote.trim()} ` : ''}${full} min de alergare continuă, la pas de conversație, puls ${hrz[0]}–${hrz[1]} bpm.${pace ? ` Ritm ușor: ${paceChart(st, date)[1].pace}–${paceChart(st, date)[0].pace} min/km (75–80% din pragul de ${pace.thrPace}); pulsul are ultimul cuvânt.` : ''} Te oprești dacă pulsul urcă cu 10% la același ritm.` };
  }
  if (block.kind === 'sprint' && machine === 'run') return runSprint(base, level, block.starts, note);
  if (block.kind === 'sprint') {
    const phases = [{ label: 'Încălzire', sec: 480, cls: 'easy', sub: 'Progresiv, 2 accelerări scurte' }];
    for (let i = 1; i <= L.n; i++) { phases.push({ label: `Sprint ${i}/${L.n}`, sec: L.work, cls: 'work', sub: '100% din prima secundă' }); if (i < L.n) phases.push({ label: 'Pauză completă', sec: L.rest, cls: 'rest' }); }
    const where = machine === 'run' ? 'la deal (panta încetinește impactul), din ghemuit sau din poziția de flotare (p354, 429)' : `pe ${M.name}, pornire din oprire, rezistență mare`;
    return { ...base, structure: `${L.n} × ${L.work} s`, min: Math.round(8 + (L.n * L.work + (L.n - 1) * L.rest) / 60), phases, note: `${note}${L.n} sprinturi de ${L.work} s ${where}, ${L.rest} s pauză completă, coborârea la pas.` };
  }
  const min = Math.round(L.min * (legCut ? 2 / 3 : 1));
  const drift = block.kind === 'z2' && tomorrowKeystone(st, date) ? 5 : 10;
  const hrz = machine === 'bike' || machine === 'air' ? [hr.z2[0] - 7, hr.z2[1] - 7] : hr.z2;
  return { ...base, min, structure: `${min} min`, hr: hrz, drift, vt1: hr.vt1,
    phases: [{ label: C.name, sec: min * 60, cls: 'easy', sub: `Puls ${hrz[0]}–${hrz[1]} bpm` }],
    note: `${note}${legNote ? `${legNote.trim()} ` : ''}${runPainRecent(st, date) && block.machine === 'auto' ? 'Ai notat dureri la alergare în ultimele 7 zile: azi pe bicicletă (cartea: la accidentare schimbi modalitatea). ' : ''}${min} min pe ${M.name.toLowerCase()}, puls ${hrz[0]}–${hrz[1]} bpm${machine === 'bike' ? ' (pe bicicletă pulsul e cu ~7 bpm mai mic la același efort)' : ''}. Te oprești dacă pulsul urcă cu ${drift}% la același efort${drift === 5 ? ': mâine e sesiune-cheie' : ''}.${!hr.vt1 ? ' Fă testul vorbirii ca zona să fie a ta: notează pulsul la care încă poți spune o frază lungă.' : ''}` };
}

/* ───────── plyometrics: foot speed → small hops → dynamic jumps (p133–134) ───────── */
export const PLYO_NAMES = ['Viteza picioarelor', 'Sărituri mici', 'Sărituri dinamice'];
export function plyoLevel(st, date = iso()) {
  const weeks = [new Set(), new Set(), new Set()];
  for (const s of st.sessions) for (const d of Object.values(s.drills || {})) { if (s.done && d.done && !d.pain && d.level != null) weeks[d.level].add(monIso(s.date)); }
  const painRecent = st.sessions.some((s) => Object.values(s.drills || {}).some((d) => d.pain) && daysBetween(s.date, date) <= 14 && s.date <= date);
  let level = 0;
  if (weeks[0].size >= 4) level = 1;
  if (level === 1 && weeks[1].size >= 4) level = 2;
  const why = [];
  if (heavy(st) && level > 0) { level = 0; why.push(`peste ${LAND_MAX_KG} kg, fără aterizări`); }
  if (st.profile?.knee && level > 1) { level = 1; why.push('genunchii sensibili'); }
  if (painRecent) { level = 0; why.push('dureri notate în ultimele 2 săptămâni'); }
  const left = level < 2 ? Math.max(0, 4 - weeks[level].size) : 0;
  return { level, name: PLYO_NAMES[level], why, left };
}
/* Plyometrics (Viada, ch. 9): three families - bounding and skipping, ground contact, footspeed - and at most
   3–4 drills a day. Mid-week agility rotates its drills every week. Above 120 kg or with sore knees nothing lands:
   only footspeed and balance, still from different families where the family allows it. */
export const PLYO_CAT = { bound: 'Sărituri și skipping', contact: 'Contact cu solul', feet: 'Viteza picioarelor', agil: 'Agilitate', power: 'Putere fără aterizare' };
const FEET = [
  { k: 'ladder', sets: 3, work: 15, rest: 45, cat: 'feet', t: 'Scăriță: un pas în fiecare pătrat', d: '3 × 15 s, contact scurt, brațele lucrează.' },
  { k: 'ickey', sets: 3, work: 15, rest: 45, cat: 'feet', t: 'Ickey shuffle pe scăriță', d: '3 × 15 s: doi pași în pătrat, unul în afară, pe toată talpa.' },
  { k: 'hopscotch', sets: 3, work: 15, rest: 45, cat: 'feet', t: 'Șotron fără săritură', d: '3 × 15 s: pași rapizi deschis-închis pe scăriță, fără faza de zbor.' },
  { k: 'lines', sets: 3, work: 15, rest: 45, cat: 'feet', t: 'Pași rapizi peste linie', d: '3 × 15 s înainte-înapoi și lateral peste o linie.' },
];
const CONTACT = [
  { k: 'pogo', sets: 3, work: 10, rest: 60, what: '10 sărituri mici', cat: 'contact', t: 'Pogo mic', d: '3 × 10 sărituri mici pe ambele picioare, glezne rigide, aterizare liniștită.' },
  { k: 'skater', sets: 3, work: 20, rest: 60, what: '4 pe fiecare parte', cat: 'contact', t: 'Skater mic lateral', d: '3 × 4 pe fiecare parte, aterizare ținută 1 s.' },
  { k: 'slhop', sets: 3, work: 20, rest: 60, what: '5 pe fiecare picior', cat: 'contact', t: 'Sărituri mici pe un picior', d: '3 × 5 pe fiecare picior, pe loc, contact scurt.' },
];
const BOUND = [
  { k: 'askip', sets: 3, work: 15, rest: 60, what: '20 m', cat: 'bound', t: 'A-skip', d: '3 × 20 m, genunchiul sus, talpa sub șold.' },
  { k: 'bskip', sets: 3, work: 15, rest: 60, what: '20 m', cat: 'bound', t: 'Skipping în lungime', d: '3 × 20 m, împingi în spate și sus, aterizare pe toată talpa.' },
  { k: 'broad', sets: 4, work: 10, rest: 60, what: '2 sărituri, aterizare ținută 2 s', cat: 'bound', t: 'Săritură în lungime de pe loc', d: '4 × 2, pauză 60 s, aterizare stabilă ținută 2 s.' },
];
const AGIL = [
  { k: 'shuffle', sets: 4, work: 10, rest: 40, what: 'schimbi direcția la semnal', cat: 'agil', t: 'Deplasări laterale reactive', d: '4 × 10 s în gardă, schimbi direcția la semnal.' },
  { k: 'decel', sets: 3, work: 20, rest: 60, what: '3 pe fiecare parte', cat: 'agil', t: 'Frânare și schimbare de direcție', d: '3 × 3 pe fiecare parte: frânezi controlat, la 45° și 90°.' },
  { k: 'agil', sets: 4, work: 8, rest: 90, what: 'o navetă, maximal', cat: 'agil', t: 'Navetă 5-10-5', d: '4 × 1, maximal, pauză 90 s.' },
  { k: 'mirror', sets: 4, work: 10, rest: 40, cat: 'agil', t: 'Oglinda (cu partener sau la semnal)', d: '4 × 10 s: copiezi deplasarea partenerului în gardă.' },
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
  const p = plyoLevel(st, date); const h = heavy(st); const wk = phase(st, date).idx;
  const bal = { k: 'bal', sets: 2, work: 40, rest: 20, what: '20 s pe fiecare picior', cat: 'contact', t: 'Echilibru dinamic pe un picior', d: '2 × 20 s pe fiecare picior: atingi solul în față, lateral și în spate cu piciorul liber.' };
  const mb = { k: 'mb', sets: 3, work: 15, rest: 60, what: '3 aruncări', cat: 'power', t: 'Aruncări cu mingea medicinală', d: '3 × 3 aruncări înainte-sus din genuflexiune, maximal: puterea șoldului fără aterizare.' };
  const land = p.level > 0;
  if (kind === 'speed') return { p, items: [
    pick(FEET, wk),
    land ? (p.level === 1 ? CONTACT[0] : pick(BOUND, wk)) : bal,
    mb,
  ] };
  // mid-week agility: 3 drills from different families, a different set every week
  const ag = pick(AGIL, wk);
  return { p, items: [
    h && ag.k === 'agil' ? { ...ag, sets: 3, what: 'o navetă în ritm controlat', d: '3 × 1 în ritm controlat, frânezi în 2 pași.' } : ag,
    pick(FEET, wk + 1),
    land ? pick(p.level === 1 ? CONTACT : [...CONTACT, ...BOUND], wk) : { ...bal, k: 'bal2' },
  ] };
}

/* ───────── week view and weekly volume buckets (p218–223) ───────── */
export function weekSummary(st, date = iso()) {
  const mon = monIso(date); const end = iso(addDays(parseIso(mon), 6));
  const ss = st.sessions.filter((s) => s.done && s.date >= mon && s.date <= end);
  let easy = 0, hard = 0, sets = 0, fight = 0;
  for (const s of ss) {
    for (const [k, e] of Object.entries(s.cardio || {})) if (e.done) { if (k === 'z2' || k === 'lsd') easy += +e.min || 0; else hard += +e.min || 0; }
    for (const e of Object.values(s.fight || {})) if (e.done) fight += +e.min || 0;
    for (const e of Object.values(s.lifts || {})) sets += e.sets.filter((x) => x.done).length;
  }
  return { days: ss.length, easy, hard, sets, fight };
}

export const dayDone = (s) => !!s?.done;

/* ───────── the week's budget: Viada's five buckets, none rising more than 10% a week ───────── */
const HI = new Set(['me', 'de', 'skill']);
export function buckets(st, from, to) {
  const b = { sub: 0, near: 0, over: 0, sets: 0, hypUp: 0, hypLo: 0 };
  for (const s of st.sessions) {
    if (s.date < from || s.date > to) continue;
    for (const [k, e] of Object.entries(s.cardio || {})) {
      if (!e.done) continue;
      const min = +e.min || 0; const L = CARDIO[k]?.levels?.[e.level ?? 0];
      if (e.test) b.near += 20;
      else if (k === 'z2' || k === 'lsd') b.sub += min;
      else if (k === 'nt' || k === 'mlss') b.near += min;
      else if (k === 'ana') { b.over += Math.round(((L?.n || 5) * 45) / 60); b.sets += L?.n || 5; }
      else if (k === 'sprint') b.sets += L?.n || 6;
    }
    for (const [k, e] of Object.entries(s.fight || {})) { if (!e.done) continue; const min = +e.min || 0; if (k === 'spar') b.over += Math.round(min * 0.6); else b.near += Math.round(min * 0.6); }
    for (const [id, e] of Object.entries(s.lifts || {})) {
      const n = (e.sets || []).filter((x) => x.done && !x.skip).length; if (!n) continue;
      if (HI.has(e.plan?.type)) b.sets += n;
      else if (EX[id]?.reg === 'lo') b.hypLo += n * 4; else b.hypUp += n * 4;
    }
  }
  return b;
}
export const BUCKET_NAMES = { sub: 'Minute sub VT1', near: 'Minute aproape de prag', over: 'Minute peste prag', sets: 'Serii de intensitate mare', hypUp: 'Repetări eficiente, sus', hypLo: 'Repetări eficiente, jos' };
export function budget(st, date = iso()) {
  const mon = monIso(date); const prevMon = iso(addDays(parseIso(mon), -7));
  const cur = buckets(st, mon, date); const prev = buckets(st, prevMon, iso(addDays(parseIso(mon), -1)));
  const over = Object.keys(cur).filter((k) => prev[k] > 0 && cur[k] > prev[k] * 1.1);
  return { cur, prev, over };
}

/* ───────── heart rate variability: a soft signal, read as a trend (Viada: wearables are one input, not the judge) ───────── */
export function hrvCheck(st, date = iso()) {
  const all = st.hrv || [];
  const v = (d) => all.find((x) => x.date === d)?.ms || null;
  const base = all.filter((x) => x.date < date && daysBetween(x.date, date) <= 7).map((x) => +x.ms).filter(Boolean);
  if (base.length < 4) return { base: null, today: v(date), need: 4 - base.length, low: false };
  const mean = Math.round(base.reduce((a, b) => a + b, 0) / base.length);
  const t = v(date);
  return { base: mean, today: t, low: !!(t && t < mean * 0.9) };
}

/* ───────── an early light week: two signals of accumulated fatigue in the first half of a block ───────── */
export function deloadSuggest(st, date = iso()) {
  const ph = phase(st, date);
  if (ph.deload || ph.wib > 2) return null;
  const why = [];
  const from10 = iso(addDays(parseIso(date), -10)); const from7 = iso(addDays(parseIso(date), -6));
  const brakes = st.sessions.filter((s) => s.date >= from10 && s.date <= date).flatMap((s) => Object.values(s.coach || {})).filter((c) => c?.verdict === 'Frânează').length;
  if (brakes >= 2) why.push(`antrenorul a spus „Frânează” de ${brakes} ori în 10 zile`);
  const days = Array.from({ length: 7 }, (_, i) => iso(addDays(parseIso(date), -i)));
  const hot = days.filter((d) => { const r = rhrCheck(st, d); return r.base && r.today && r.today >= r.base + 5; }).length;
  if (hot >= 3) why.push(`pulsul de dimineață a fost crescut ${hot} dimineți din 7`);
  const lowHrv = days.filter((d) => hrvCheck(st, d).low).length;
  if (lowHrv >= 3) why.push(`HRV sub media ta ${lowHrv} dimineți din 7`);
  const B = budget(st, date);
  if (B.over.length >= 2) why.push(`${B.over.length} găleți de volum au crescut cu peste 10%`);
  const rpe = [];
  for (const s of st.sessions) {
    if (s.date < from7 || s.date > date) continue;
    for (const e of Object.values(s.lifts || {})) for (const x of e.sets || []) if (x.done && +x.rpe > 0 && e.plan?.rpe) rpe.push(+x.rpe - e.plan.rpe);
  }
  if (rpe.length >= 6 && rpe.reduce((a, b) => a + b, 0) / rpe.length >= 1) why.push('seriile de forță au fost în medie cu peste un punct de RPE peste țintă');
  return why.length >= 2 ? { why, mon: monIso(date) } : null;
}

/* ───────── the pace chart (Viada: build your own chart from 75 to 125% and convert back to pace) ───────── */
const paceOf = (kmh) => { const sec = Math.round(3600 / kmh); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; };
export const PACE_PCTS = [75, 80, 85, 90, 95, 100, 105, 110, 115, 120, 125];
export const PACE_USE = { 75: 'alergare ușoară, Zona 2', 80: 'ușor-moderat, alergare lungă', 85: 'tempo ușor', 90: 'sub prag', 95: 'aproape de prag', 100: 'prag', 105: 'MLSS, peste prag', 110: 'intervale de 3–5 min', 115: 'intervale de 2–3 min', 120: 'intervale scurte, VO2', 125: 'intervale de 30–60 s' };
export function paceChart(st, date = iso()) {
  const R = runInfo(st, date); if (!R) return null;
  return PACE_PCTS.map((pct) => { const kmh = R.thr * pct / 100; return { pct, kmh: Math.round(kmh * 10) / 10, pace: paceOf(kmh), use: PACE_USE[pct] }; });
}

/* ───────── heat: 10–14 days to acclimatize, shorter and easier sessions first, heart rate is the target ───────── */
export function heatInfo(st, date = iso()) {
  const h = st.heat; if (!h?.start || date < h.start) return null;
  const day = daysBetween(h.start, date) + 1;
  if (day > 14) return { day, done: true, f: 1 };
  return { day, done: false, f: day <= 4 ? 0.6 : day <= 9 ? 0.75 : 0.9 };
}
function inHeat(st, t, date) {
  const H = heatInfo(st, date);
  if (!H || H.done || t.test) return t;
  const total = t.phases.reduce((a, p) => a + p.sec, 0); const cap = total * H.f;
  const keep = []; let acc = 0;
  for (const p of t.phases) { if (acc + p.sec > cap && keep.length) break; keep.push(p); acc += p.sec; }
  const last = t.phases.at(-1);
  if (last && last.cls === 'easy' && keep.at(-1) !== last) keep.push(last);
  return { ...t, phases: keep, min: Math.max(10, Math.round(t.min * H.f)), heat: H,
    note: `Căldură, ziua ${H.day} din 14 de aclimatizare: ~${Math.round(H.f * 100)}% din volum, ținta e pulsul, nu ritmul sau wații. Bea înainte și după. ${t.note}` };
}
/** Sweat loss from the weight before and after, plus what was drunk: drink 1.2–1.5 L for every kg lost. */
export function sweat(before, after, drankL = 0) {
  const loss = Math.round((before - after + drankL) * 100) / 100;
  if (!(loss > 0)) return null;
  return { loss, drink: [Math.round(loss * 1.2 * 10) / 10, Math.round(loss * 1.5 * 10) / 10] };
}

/* ───────── benchmark session: 3 × 10 min at 95% of the threshold, compared with the last one ───────── */
export const BENCH = { n: 3, work: 600, rest: 180, pct: 0.95 };
export function benchPlan(st, machine, date = iso()) {
  const F = ftpInfo(st, machine, date); if (!F) return null;
  const watts = Math.round(F.ftp * BENCH.pct);
  const phases = [{ label: 'Încălzire', sec: 600, cls: 'easy' }];
  for (let i = 1; i <= BENCH.n; i++) { phases.push({ label: `Interval ${i}/${BENCH.n}`, sec: BENCH.work, cls: 'work', sub: `${watts} W constant` }); if (i < BENCH.n) phases.push({ label: 'Pauză ușoară', sec: BENCH.rest, cls: 'rest' }); }
  phases.push({ label: 'Revenire', sec: 300, cls: 'easy' });
  const prev = (st.bench || []).filter((b) => b.machine === machine && b.date < date).sort(byDate).at(-1) || null;
  return { machine, watts, ftp: F.ftp, phases, prev };
}
/** The verdict of a benchmark against the previous one at about the same watts. */
export function benchVerdict(prev, cur) {
  if (!cur.all || +cur.rpe >= 9.5) return { k: 'down', f: 0.97, t: 'Nu ai ținut wații toate cele 3 intervale: pragul e prea sus, coboară cu 3%.' };
  if (prev && Math.abs(prev.watts - cur.watts) <= prev.watts * 0.03 && prev.hr && cur.hr) {
    if (cur.hr <= prev.hr - 5 && +cur.rpe <= +prev.rpe) return { k: 'up', f: 1.03, t: `Același efort, puls cu ${prev.hr - cur.hr} bpm mai mic: forma a crescut, pragul urcă cu 3% fără test.` };
    if (cur.hr >= prev.hr + 5) return { k: 'tired', f: 1, t: `Puls cu ${cur.hr - prev.hr} bpm mai mare decât data trecută: oboseală, căldură sau somn puțin. Pragul rămâne.` };
  }
  if (+cur.rpe <= 6) return { k: 'up', f: 1.02, t: 'Toate intervalele la RPE 6 sau mai puțin: pragul urcă cu 2%.' };
  return { k: 'same', f: 1, t: prev ? 'Ca data trecută: pragul e corect.' : 'Prima sesiune de referință: data viitoare HYBRID o compară cu asta.' };
}

/* ───────── strength dose per movement (Viada, ch. 2): twice a week, 4–6 heavy reps and 15–20 speed reps ───────── */
export const DOSE_GRPS = { hinge: 'Șold', knee: 'Împins jos', pushU: 'Împins sus', pullU: 'Tras sus' };
export function strengthDose(st, date = iso()) {
  const from = iso(addDays(parseIso(date), -6));
  const out = Object.fromEntries(Object.keys(DOSE_GRPS).map((g) => [g, { heavy: 0, speed: 0, days: new Set() }]));
  for (const s of st.sessions) {
    if (s.date < from || s.date > date) continue;
    for (const [id, e] of Object.entries(s.lifts || {})) {
      const g = EX[id]?.grp; if (!out[g]) continue;
      const done = (e.sets || []).filter((x) => x.done && !x.skip); if (!done.length) continue;
      const reps = done.reduce((a, x) => a + (+x.r || 0), 0); out[g].days.add(s.date);
      if (e.plan?.type === 'me') out[g].heavy += reps; else if (e.plan?.type === 'de' || e.plan?.type === 'skill') out[g].speed += reps;
    }
  }
  return Object.entries(out).map(([g, x]) => ({ g, name: DOSE_GRPS[g], heavy: x.heavy, speed: x.speed, days: x.days.size,
    ok: x.days.size >= 2 && x.heavy >= 4 && x.speed >= 15 }));
}

/* ───────── absolute and relative output (Viada, ch. 7): watts and watts per kilo, apart ───────── */
export function outputs(st, date = iso()) {
  const kg = latestKg(st); const goal = +st.profile?.goalKg || null;
  const rows = ['air', 'row', 'bike'].map((m) => { const f = ftpInfo(st, m, date); return f ? { m, name: MACHINES[m].name, w: f.ftp, wkg: kg ? Math.round((f.ftp / kg) * 100) / 100 : null, wkgGoal: goal ? Math.round((f.ftp / goal) * 100) / 100 : null } : null; }).filter(Boolean);
  const first = (m) => st.ftp.filter((x) => x.machine === m).sort(byDate)[0];
  for (const r of rows) { const f0 = first(r.m); const kg0 = st.body.filter((b) => b.date <= f0.date).sort(byDate).at(-1)?.kg || kg; r.w0 = f0.value; r.wkg0 = kg0 ? Math.round((f0.value / kg0) * 100) / 100 : null; }
  const R = runInfo(st, date);
  const pace = (kmh) => { const sec = Math.round(3600 / kmh); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; };
  // same aerobic power, less mass to carry: speed scales with kg / goal (the app's estimate, not the book's)
  const run = R ? { thr: R.thr, pace: R.thrPace, goalPace: goal && kg && goal < kg ? pace(R.thr * (kg / goal)) : null } : null;
  return { kg, goal, rows, run };
}

/* ───────── the talk test (Viada, ch. 8): +1 step every 30 s while saying a 20-word sentence ───────── */
export function talkTestPhases(machine) {
  const step = machine === 'run' || machine === 'walk' ? '+0,3 km/h' : '+15 W';
  const out = [{ label: 'Încălzire: mers sau pedalat ușor', sec: 420, cls: 'easy' }, { label: 'Pauză', sec: 60, cls: 'rest' }];
  for (let i = 1; i <= 24; i++) out.push({ label: `Treapta ${i}`, sec: 30, cls: i < 8 ? 'easy' : 'work', sub: `${i === 1 ? 'Foarte ușor' : step}. Spune fraza de 20 de cuvinte.` });
  out.push({ label: 'Revenire', sec: 300, cls: 'easy', sub: 'Notează pulsul din treapta în care fraza n-a mai ieșit fluent.' });
  return out;
}
