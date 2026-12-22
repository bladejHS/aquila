// Readiness is an estimate built from the logged work and the morning heart rate, not a measurement:
// every logged set or session adds fatigue to the muscles it used, and that fatigue fades over its recovery time.
import { iso, parseIso, addDays, mondayOf, clamp, fmtDate } from './util.js';
import { rhrCheck, tmInfo, ftpInfo } from './engine.js';
import { EX, TM_LIFTS } from '../data/program.js';

export const GROUPS = { quads: 'Cvadricepși', hams: 'Femurali', glutes: 'Fesieri', calves: 'Gambe', back: 'Spate', chest: 'Piept', shoulders: 'Umeri', arms: 'Brațe', core: 'Abdomen' };

const LIFT_MUSCLES = {
  trapDl: { hams: 1, glutes: 1, back: 0.6 }, hackSquat: { quads: 1, glutes: 0.6 }, pushPress: { shoulders: 1, arms: 0.5, quads: 0.3 },
  machRow: { back: 1, arms: 0.5 }, chestPress: { chest: 1, arms: 0.5, shoulders: 0.4 }, slLegPress: { quads: 1, glutes: 0.6 },
  backExt: { hams: 0.8, glutes: 0.8, back: 0.5 }, legPress: { quads: 1, glutes: 0.5 }, hamCurl: { hams: 1 }, hipThrust: { glutes: 1, hams: 0.4 },
  legExt: { quads: 1 }, bulgSplit: { quads: 1, glutes: 0.8 }, inclineHammer: { chest: 1, shoulders: 0.5, arms: 0.4 }, cableLat: { shoulders: 1 },
  biCurl: { arms: 1 }, triPush: { arms: 1 }, nLatPull: { back: 1, arms: 0.5 }, inclineCurl: { arms: 1 }, triRope: { arms: 1 }, rearDelt: { shoulders: 1, back: 0.3 },
  pushup: { chest: 1, arms: 0.6, shoulders: 0.4 }, situp: { core: 1 }, pullup: { back: 1, arms: 0.6 }, squatBw: { quads: 1, glutes: 0.5 },
};
// the movement key's alternatives load the muscles of their pattern
const GRP_MUSCLES = { carry: { back: 0.5, core: 0.8, glutes: 0.4 }, hinge: { hams: 1, glutes: 1, back: 0.6 }, knee: { quads: 1, glutes: 0.6 }, pushU: { chest: 0.7, shoulders: 0.8, arms: 0.5 }, pullU: { back: 1, arms: 0.5 }, tri: { arms: 1 }, bi: { arms: 1 }, delt: { shoulders: 1 }, quad: { quads: 1 }, ham: { hams: 0.7, glutes: 0.8 }, calf: { calves: 1 }, core: { core: 1 } };
const musclesOf = (id) => LIFT_MUSCLES[id] || (EX[id]?.jump ? { quads: 0.6, calves: 1 } : null) || GRP_MUSCLES[EX[id]?.grp] || {};
// points per set and recovery hours by strength type
const LIFT_LOAD = { me: [9, 72], skill: [6, 48], de: [6, 48], hyp: [7, 48], str: [8, 60], pow: [3, 24], try: [4, 36] };
const BW_LOAD = [3, 24];
const CARDIO_LOAD = {
  sprint: [{ quads: 15, glutes: 10 }, 24], ana: [{ quads: 25, glutes: 12, shoulders: 6, back: 6 }, 36], mlss: [{ quads: 16, back: 8 }, 30],
  nt: [{ quads: 20, glutes: 8 }, 36], z2: [{ quads: 8 }, 12], lsd: [{ quads: 12, calves: 16 }, 24],
  pace: [{ quads: 14, hams: 14, calves: 16 }, 36], vo2: [{ quads: 22, glutes: 8 }, 30], erg: [{ quads: 12, back: 12, arms: 6 }, 30],
};
// the contest program's checklists: rope and couplets, the chain of events, the circuit, tests
const STEP_LOAD = {
  posts: [{ back: 16, arms: 14, chest: 8 }, 36, 'Funie, tracțiuni și posturi'], posts2: [{ back: 12, arms: 10, chest: 8 }, 36, 'Flotări și tracțiuni'], chain: [{ chest: 14, core: 16, quads: 12, arms: 10 }, 36, 'Lanțul probelor'],
  circ: [{ back: 14, chest: 14, arms: 14, core: 12, quads: 16 }, 48, 'Circuitul zilei 2'], max: [{ back: 14, arms: 12, chest: 10 }, 36, 'Teste de maxim'], meet: [{ quads: 25, hams: 20, calves: 20, chest: 20, core: 20, back: 12 }, 60, 'Concurs'],
  first: [{ quads: 10, hams: 12, calves: 10 }, 30, 'Sprint și săritură'], care: [{ quads: 6, chest: 5, core: 5 }, 18, 'Genunchi și trunchi'], air: [{ quads: 10, shoulders: 6 }, 24, 'AirBike'],
};
const FIGHT_LOAD = { tech: [{ shoulders: 15, core: 10, calves: 8 }, 24], bag: [{ shoulders: 16, core: 8, arms: 6 }, 24], spar: [{ shoulders: 25, core: 15, quads: 10, calves: 10 }, 36] };
const CNS_LOAD = { me: [25, 48], str: [8, 48], pace: [15, 36], vo2: [14, 36], erg: [8, 30], circ: [20, 48], meet: [35, 72], max: [18, 48], sprint: [15, 48], ana: [22, 48], spar: [25, 48], nt: [12, 36], mlss: [10, 36] };
const AM = 8; const PM = 19;
const HOUR = 3600e3;

const at = (date, h) => parseIso(date).getTime() + h * HOUR;
const left = (c, now) => c.load * clamp(1 - Math.max(0, now - c.t) / (c.h * HOUR), 0, 1);

/** Every fatigue contribution from the last five days: muscle (g) or nervous system (g = 'cns'). */
export function contributions(st, now = Date.now()) {
  const from = iso(addDays(new Date(now), -5));
  const out = [];
  const add = (g, load, h, t, src) => { if (load > 0 && t <= now) out.push({ g, load, h, t, src }); };
  for (const s of st.sessions) {
    if (s.date < from) continue;
    const day = fmtDate(s.date);
    let liftSets = 0;
    for (const [id, e] of Object.entries(s.lifts || {})) {
      const n = (e.sets || []).filter((x) => x.done && !x.skip).length; if (!n) continue;
      liftSets += n;
      const [pts, h] = LIFT_LOAD[e.plan?.type] || LIFT_LOAD.hyp;
      for (const [g, w] of Object.entries(musclesOf(id))) add(g, n * pts * w, h, at(s.date, AM), `${EX[id]?.name || id} · ${n} ${n === 1 ? 'serie' : 'serii'} · ${day}`);
      if (e.plan?.type === 'me') add('cns', CNS_LOAD.me[0], CNS_LOAD.me[1], at(s.date, AM), `${EX[id]?.name || id}, efort maxim · ${day}`);
      if (e.plan?.type === 'str' && EX[id]?.tier === 'p') add('cns', CNS_LOAD.str[0], CNS_LOAD.str[1], at(s.date, AM), `${EX[id].name}, serii grele · ${day}`);
    }
    if (liftSets) add('cns', liftSets * 0.6, 36, at(s.date, AM), `${liftSets} serii de forță · ${day}`);
    for (const [id, e] of Object.entries(s.bw || {})) {
      const n = (e.sets || []).filter((x) => x.done).length; if (!n) continue;
      for (const [g, w] of Object.entries(LIFT_MUSCLES[id] || {})) add(g, n * BW_LOAD[0] * w, BW_LOAD[1], at(s.date, AM), `${EX[id]?.name || id} · ${n} serii · ${day}`);
    }
    for (const [k, e] of Object.entries(s.cardio || {})) {
      if (!e.done) continue;
      const kind = e.test && !['pace', 'erg'].includes(k) ? 'nt' : k; const L = CARDIO_LOAD[kind]; if (!L) continue;
      const t = at(s.date, ['sprint', 'pace', 'erg'].includes(k) ? AM : PM); const name = kind === 'nt' && e.test ? 'Test de prag' : { sprint: 'Sprinturi', ana: 'Intervale anaerobe', mlss: 'MLSS+', nt: 'Intervale la prag', z2: 'Zona 2', lsd: 'Efort lung', pace: 'Alergare în ritmul probei', vo2: 'Intervale pe bicicletă', erg: 'Rower' }[k];
      for (const [g, v] of Object.entries(L[0])) add(g, v, L[1], t, `${name} · ${day}`);
      if (e.machine === 'row' && k !== 'erg') add('back', 10, L[1], t, `${name} pe rower · ${day}`);
      if (CNS_LOAD[kind]) add('cns', CNS_LOAD[kind][0], CNS_LOAD[kind][1], t, `${name} · ${day}`);
    }
    for (const [k, e] of Object.entries(s.fight || {})) {
      if (!e.done || !FIGHT_LOAD[k]) continue;
      const t = at(s.date, PM); const name = { spar: 'Sparring', bag: 'Sac' }[k] || 'Kickboxing tehnică';
      for (const [g, v] of Object.entries(FIGHT_LOAD[k][0])) add(g, v, FIGHT_LOAD[k][1], t, `${name} · ${day}`);
      if (k === 'spar') add('cns', CNS_LOAD.spar[0], CNS_LOAD.spar[1], t, `${name} · ${day}`);
    }
    for (const [k, e] of Object.entries(s.steps || {})) {
      const L = STEP_LOAD[k]; if (!e.done || !L) continue;
      for (const [g, v] of Object.entries(L[0])) add(g, v, L[1], at(s.date, AM), `${L[2]} · ${day}`);
      if (CNS_LOAD[k]) add('cns', CNS_LOAD[k][0], CNS_LOAD[k][1], at(s.date, AM), `${L[2]} · ${day}`);
    }
    for (const e of Object.values(s.drills || {})) if (e.done) { add('quads', 8, 24, at(s.date, AM), `Pliometrie · ${day}`); add('calves', 12, 24, at(s.date, AM), `Pliometrie · ${day}`); }
  }
  return out;
}

const scoreAt = (cs, now) => clamp(Math.round(100 - cs.reduce((a, c) => a + left(c, now), 0)), 0, 100);
/** Hours until the score reaches 95%, at most 5 days. */
const hoursTo = (cs, now) => { for (let h = 0; h <= 120; h++) if (scoreAt(cs, now + h * HOUR) >= 95) return h; return 120; };

const STATES = [[85, 'OPTIM', 'Refăcut. Gata pentru o zi grea, cu ambele sesiuni.'], [70, 'BUN', 'Refacere bună. Ții țintele și asculți RPE-ul.'], [55, 'REDUS', 'Refacere incompletă: faci ziua, dar te oprești la RPE-ul țintă, fără serii în plus.'], [0, 'SCĂZUT', 'Corpul încă se reface: azi ușor, somn și mâncare. Ziua grea așteaptă.']];

export function readiness(st, now = Date.now()) {
  const cs = contributions(st, now);
  const groups = {};
  for (const g of Object.keys(GROUPS)) {
    const mine = cs.filter((c) => c.g === g);
    groups[g] = { r: scoreAt(mine, now), hours: hoursTo(mine, now), src: mine.filter((c) => left(c, now) >= 1).map((c) => ({ src: c.src, left: Math.round(left(c, now)) })).sort((a, b) => b.left - a.left) };
  }
  const rs = Object.values(groups).map((x) => x.r);
  const musc = Math.round(0.5 * Math.min(...rs) + 0.5 * (rs.reduce((a, b) => a + b, 0) / rs.length));
  const rhr = rhrCheck(st, iso(new Date(now)));
  const rhrPenalty = rhr.base && rhr.today ? Math.max(0, rhr.today - rhr.base) * 4 : 0;
  const cnsC = cs.filter((c) => c.g === 'cns');
  const cns = clamp(scoreAt(cnsC, now) - rhrPenalty, 0, 100);
  const overall = Math.round((cns + musc) / 2);
  const [, state, text] = STATES.find(([min]) => overall >= min);
  return { cns, musc, overall, state, text, groups, rhrPenalty, rhrUsed: !!(rhr.base && rhr.today), logged: cs.length > 0, cnsSrc: cnsC.filter((c) => left(c, now) >= 1).map((c) => ({ src: c.src, left: Math.round(left(c, now)) })) };
}

/** Strength against endurance over the last 7 days, in minutes. */
export function loadBalance(st, date = iso()) {
  const from = iso(addDays(parseIso(date), -6));
  let str = 0, end = 0;
  for (const s of st.sessions) {
    if (s.date < from || s.date > date) continue;
    for (const e of Object.values(s.lifts || {})) str += (e.sets || []).filter((x) => x.done).length * 2.5;
    for (const e of Object.values(s.bw || {})) str += (e.sets || []).filter((x) => x.done).length;
    for (const e of Object.values(s.drills || {})) if (e.done) str += 12;
    for (const [k, e] of Object.entries(s.steps || {})) if (e.done) { if (k === 'circ' || k === 'meet' || k === 'air') end += +e.min || 0; else str += +e.min || 0; }
    for (const e of Object.values(s.cardio || {})) if (e.done) end += +e.min || 0;
    for (const e of Object.values(s.fight || {})) if (e.done) end += +e.min || 0;
  }
  const total = str + end;
  if (!total) return null;
  const sp = Math.round((str / total) * 100);
  return { str: sp, end: 100 - sp, strMin: Math.round(str), endMin: Math.round(end), text: Math.abs(sp - 50) <= 10 ? 'echilibru bun' : sp > 50 ? 'înclinat spre forță' : 'înclinat spre anduranță' };
}

/** Weekly strength (mean change of the training maxes) and endurance (mean change of the thresholds), in %. */
export function progression(st, date = iso(), weeks = 12) {
  const mon = mondayOf(parseIso(date));
  const ends = Array.from({ length: weeks }, (_, i) => iso(addDays(mon, (i - weeks + 1) * 7 + 6)));
  const series = (ids, val) => {
    const first = {};
    return ends.map((d) => {
      const ch = [];
      for (const id of ids) { const v = val(id, d); if (!v) continue; first[id] ??= v; ch.push((v / first[id] - 1) * 100); }
      return ch.length ? Math.round((ch.reduce((a, b) => a + b, 0) / ch.length) * 10) / 10 : null;
    });
  };
  const s = series(TM_LIFTS, (id, d) => tmInfo(st, id, d).tm);
  const e = series(['air', 'row', 'bike'], (m, d) => ftpInfo(st, m, d)?.ftp);
  const pts = ends.map((d, i) => ({ date: d, s: s[i], e: e[i] }));
  const startAt = pts.findIndex((p) => p.s != null || p.e != null);
  return startAt < 0 ? [] : pts.slice(startAt);
}

/** Effective hypertrophy reps per muscle group this week (Viada, ch. 2): ~4 a set, 32–48 is the aim, 70–80 the most. */
export function hypReps(st, date = iso()) {
  const mon = iso(mondayOf(parseIso(date)));
  const out = Object.fromEntries(Object.keys(GROUPS).map((g) => [g, 0]));
  for (const s of st.sessions) {
    if (s.date < mon || s.date > date) continue;
    for (const [id, e] of Object.entries(s.lifts || {})) {
      if (e.plan?.type !== 'hyp' && e.plan?.type !== 'str') continue;
      const n = (e.sets || []).filter((x) => x.done && !x.skip).length; if (!n) continue;
      for (const [g, w] of Object.entries(musclesOf(id))) if (g in out) out[g] += n * 4 * w;
    }
    for (const [id, e] of Object.entries(s.bw || {})) {
      const n = (e.sets || []).filter((x) => x.done).length; if (!n) continue;
      for (const [g, w] of Object.entries(musclesOf(id))) if (g in out) out[g] += n * 2 * w;
    }
  }
  return Object.entries(out).map(([g, v]) => ({ g, name: GROUPS[g], reps: Math.round(v), state: v > 80 ? 'over' : v >= 32 ? 'ok' : 'low' }));
}
