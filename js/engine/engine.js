// HYBRID engine: turns the program and the athlete's log into today's targets.
import { EX, BW, BW_WAVE, CARDIO, MACHINES, MACRO, BLOCKS, TM_STEP, RUN_MAX_KG, DB_MAX_KG, DAY_KEYS, DAY_NAMES, EASY_DAY, buildWeek, dayKeyOf } from '../data/program.js';
import { iso, parseIso, addDays, mondayOf, daysBetween, roundTo, clamp, brzycki, e1rm, zones, hrMaxFromAge } from './util.js';

const byDate = (a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
const monIso = (date) => iso(mondayOf(parseIso(date)));
const weeksBetween = (a, b) => Math.floor(daysBetween(monIso(a), monIso(b)) / 7);

export const latestKg = (st) => [...st.body].sort(byDate).at(-1)?.kg ?? st.profile?.weight ?? 0;
export const heavy = (st) => latestKg(st) >= RUN_MAX_KG;
export const sessionOf = (st, date) => st.sessions.find((s) => s.date === date) || null;
const doneBefore = (st, date) => st.sessions.filter((s) => s.done && s.date < date).sort(byDate);

/* ───────── macrocycle: 16 weeks, 4 blocks of 4, the 4th week of each block is a deload ───────── */
export function phase(st, date = iso()) {
  const start = st.profile?.start || monIso(iso());
  const idx = Math.max(0, weeksBetween(start, date));
  const week = (idx % MACRO.weeks) + 1;
  const block = Math.ceil(week / MACRO.blockLen);
  const wib = ((week - 1) % MACRO.blockLen) + 1;
  return { idx, week, cycle: Math.floor(idx / MACRO.weeks) + 1, block, wib, deload: wib === MACRO.blockLen, info: BLOCKS[block - 1] };
}
export const weekPlan = (st, date = iso()) => buildWeek(phase(st, date));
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

/** The plan for a date: the program's day, or the easy day when the morning heart rate says so. */
export function dayFor(st, date = iso()) {
  const key = dayKeyOf(parseIso(date));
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

const TYPE_TXT = { me: 'Efort maxim', de: 'Efort dinamic', skill: 'Tehnică (SKILL)', hyp: 'Hipertrofie' };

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
  if (!hist.length) return { ...base, reps: flat(slot.min), w: null, note: `Prima dată: alege o greutate pe care ai face-o de ~${slot.max + 2} ori. ${slot.type === 'hyp' ? '1–2 repetări în rezervă.' : 'Exploziv, cu control.'} De aici HYBRID crește singur.` };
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
const machineFor = (st, block) => {
  if (block.machine === 'auto') return heavy(st) ? 'walk' : 'run';
  if (block.kind === 'sprint' && !heavy(st)) return 'run';
  return block.machine;
};
const W = (f, k) => Math.round(f * k);

/** Today's cardio target for a block of the day. */
export function cardioTarget(st, block, date = iso()) {
  const C = CARDIO[block.kind]; const machine = machineFor(st, block); const M = MACHINES[machine];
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
      return { ...base, watts: w, ftp: f, structure: `${L.n} × 45 s`, min: Math.round(15 + (L.n * L.work + (L.n - 1) * L.rest) / 60), phases, note: `${note}${L.n} × 45 s la ${w[0]}–${w[1]} W, 4 min foarte ușor între ele.` };
    }
    const hi = W(f.ftp, 1.3); const mid = W(f.ftp, 1.05); const lo = W(f.ftp, 0.7);
    const phases = [{ label: 'Încălzire', sec: 480, cls: 'easy' }];
    for (let i = 1; i <= L.n; i++) phases.push({ label: `Runda ${i}/${L.n} · vârf`, sec: 15, cls: 'work', sub: `${hi} W` }, { label: `Runda ${i}/${L.n} · susținut`, sec: 45, cls: 'work', sub: `${mid} W` }, { label: `Runda ${i}/${L.n} · revenire`, sec: 60, cls: 'rest', sub: `${lo} W` });
    phases.push({ label: 'Revenire', sec: 240, cls: 'easy' });
    return { ...base, watts: [lo, mid, hi], ftp: f, structure: `${L.n} runde × 2 min`, min: 12 + L.n * 2, phases, note: `${note}${L.n} runde: 15 s la ${hi} W, 45 s la ${mid} W, 60 s la ${lo} W.` };
  }
  if (block.kind === 'sprint') {
    const phases = [{ label: 'Încălzire', sec: 480, cls: 'easy', sub: 'Progresiv, 2 accelerări scurte' }];
    for (let i = 1; i <= L.n; i++) { phases.push({ label: `Sprint ${i}/${L.n}`, sec: L.work, cls: 'work', sub: '100% din prima secundă' }); if (i < L.n) phases.push({ label: 'Pauză completă', sec: L.rest, cls: 'rest' }); }
    const where = machine === 'run' ? 'la deal, din ghemuit sau din poziția de flotare (p354, 429)' : `pe ${M.name}, pornire din oprire, rezistență mare`;
    return { ...base, structure: `${L.n} × ${L.work} s`, min: Math.round(8 + (L.n * L.work + (L.n - 1) * L.rest) / 60), phases, note: `${note}${L.n} sprinturi de ${L.work} s ${where}, ${L.rest} s pauză completă.${machine !== 'run' ? ` Sub ${RUN_MAX_KG} kg trec singure la deal.` : ''}` };
  }
  const min = L.min;
  const drift = block.kind === 'z2' && tomorrowKeystone(st, date) ? 5 : 10;
  const hrz = machine === 'bike' || machine === 'air' ? [hr.z2[0] - 7, hr.z2[1] - 7] : hr.z2;
  return { ...base, min, structure: `${min} min`, hr: hrz, drift, vt1: hr.vt1,
    phases: [{ label: C.name, sec: min * 60, cls: 'easy', sub: `Puls ${hrz[0]}–${hrz[1]} bpm` }],
    note: `${note}${min} min pe ${M.name.toLowerCase()}, puls ${hrz[0]}–${hrz[1]} bpm${machine === 'bike' ? ' (pe bicicletă pulsul e cu ~7 bpm mai mic la același efort)' : ''}. Te oprești dacă pulsul urcă cu ${drift}% la același efort${drift === 5 ? ': mâine e sesiune-cheie' : ''}.${!hr.vt1 ? ' Fă testul vorbirii ca zona să fie a ta: notează pulsul la care încă poți spune o frază lungă.' : ''}${machine === 'walk' ? ` Sub ${RUN_MAX_KG} kg devine alergare ușoară.` : ''}` };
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
  if (heavy(st) && level > 0) { level = 0; why.push(`peste ${RUN_MAX_KG} kg, fără aterizări`); }
  if (st.profile?.knee && level > 1) { level = 1; why.push('genunchii sensibili'); }
  if (painRecent) { level = 0; why.push('dureri notate în ultimele 2 săptămâni'); }
  const left = level < 2 ? Math.max(0, 4 - weeks[level].size) : 0;
  return { level, name: PLYO_NAMES[level], why, left };
}
export function drillItems(st, kind, date = iso()) {
  const p = plyoLevel(st, date); const h = heavy(st);
  if (kind === 'speed') return { p, items: [
    { k: 'feet', t: 'Viteza picioarelor', d: '3 × 15 s pe scăriță sau peste linii, contact scurt cu solul, pauză 45 s.' },
    p.level === 0 ? { k: 'bal', t: 'Echilibru dinamic pe un picior', d: '2 × 20 s pe fiecare picior: atingi solul în față, lateral și în spate cu piciorul liber.' }
      : p.level === 1 ? { k: 'pogo', t: 'Pogo mic', d: '3 × 10 sărituri mici pe ambele picioare, glezne rigide, aterizare liniștită.' }
        : { k: 'broad', t: 'Săritură în lungime de pe loc', d: '4 × 2, pauză 60 s, aterizare stabilă ținută 2 s.' },
    { k: 'mb', t: 'Aruncări cu mingea medicinală', d: '3 × 3 aruncări înainte-sus din genuflexiune, maximal: puterea șoldului fără aterizare.' },
  ] };
  return { p, items: [
    { k: 'shuffle', t: 'Deplasări laterale reactive', d: `4 × 10 s în gardă, schimbi direcția la semnal${h ? ', pe toată talpa' : ''}.` },
    { k: 'decel', t: 'Frânare și schimbare de direcție', d: h ? '3 × 3 pe fiecare parte: frânezi în 2 pași, controlat.' : '3 × 3 pe fiecare parte: frânezi într-un singur pas, la 45° și 90°.' },
    p.level === 0 ? { k: 'ladder', t: 'Scăriță laterală', d: '3 × 15 s, pași scurți și rapizi, fără sărituri.' }
      : p.level === 1 ? { k: 'skater', t: 'Skater mic lateral', d: '3 × 4 pe fiecare parte, aterizare ținută 1 s.' }
        : { k: 'agil', t: 'Navetă 5-10-5', d: '4 × 1, maximal, pauză 90 s.' },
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
