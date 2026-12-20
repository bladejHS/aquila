// Readiness is an estimate built from the logged work and the morning heart rate, not a measurement:
// every logged set or session adds fatigue to the muscles it used, and that fatigue fades over its recovery time.
import { iso, parseIso, addDays, mondayOf, clamp, fmtDate } from './util.js';
import { rhrCheck, rmInfo, n4Watts } from './engine.js';
import { EX, MAIN_LIFTS } from '../data/program.js';

export const GROUPS = { quads: 'Cvadricepși', hams: 'Femurali', glutes: 'Fesieri', calves: 'Gambe', back: 'Spate', chest: 'Piept', shoulders: 'Umeri', arms: 'Brațe', core: 'Abdomen' };

const LIFT_MUSCLES = {
  trapDl: { hams: 1, glutes: 1, back: 0.6 }, hackSquat: { quads: 1, glutes: 0.6 }, pushPress: { shoulders: 1, arms: 0.5, quads: 0.3 },
  machRow: { back: 1, arms: 0.5 }, chestPress: { chest: 1, arms: 0.5, shoulders: 0.4 }, slLegPress: { quads: 1, glutes: 0.6 },
  backExt: { hams: 0.8, glutes: 0.8, back: 0.5 }, legPress: { quads: 1, glutes: 0.5 }, hamCurl: { hams: 1 }, hipThrust: { glutes: 1, hams: 0.4 },
  legExt: { quads: 1 }, bulgSplit: { quads: 1, glutes: 0.8 }, inclineHammer: { chest: 1, shoulders: 0.5, arms: 0.4 }, cableLat: { shoulders: 1 },
  biCurl: { arms: 1 }, triPush: { arms: 1 }, nLatPull: { back: 1, arms: 0.5 }, inclineCurl: { arms: 1 }, triRope: { arms: 1 }, rearDelt: { shoulders: 1, back: 0.3 },
  pushup: { chest: 1, arms: 0.6, shoulders: 0.4 }, situp: { core: 1 }, pullup: { back: 1, arms: 0.6 }, squatBw: { quads: 1, glutes: 0.5 },
  wPull: { back: 1, arms: 0.6 }, rdl: { hams: 1, glutes: 0.6, back: 0.3 }, seatedDb: { shoulders: 1, arms: 0.5 }, csRow: { back: 1, arms: 0.5 },
  nordic: { hams: 1 }, cae: { core: 0.5 }, neck4: {}, imtp: { back: 0.4, glutes: 0.4 }, isoPress: { chest: 0.4, arms: 0.3 }, mbRot: { core: 0.6 }, kbSwing: { glutes: 0.6, hams: 0.5 },
};
// the movement key's alternatives load the muscles of their pattern
const GRP_MUSCLES = { carry: { back: 0.5, core: 0.8, glutes: 0.4 }, hinge: { hams: 1, glutes: 1, back: 0.6 }, knee: { quads: 1, glutes: 0.6 }, pushU: { chest: 0.7, shoulders: 0.8, arms: 0.5 }, pullU: { back: 1, arms: 0.5 }, tri: { arms: 1 }, bi: { arms: 1 }, delt: { shoulders: 1 }, quad: { quads: 1 }, ham: { hams: 0.7, glutes: 0.8 }, calf: { calves: 1 }, core: { core: 1 } };
const musclesOf = (id) => LIFT_MUSCLES[id] || GRP_MUSCLES[EX[id]?.grp] || {};
// points per set and recovery hours by strength type
const LIFT_LOAD = { top: [9, 72], str: [7, 60], hyp: [7, 48], ball: [3, 24], iso: [3, 24], neck: [3, 24], nordic: [9, 72], cae: [5, 48] };
const BW_LOAD = [3, 24];
const CARDIO_LOAD = {
  alactic: [{ quads: 15, glutes: 10 }, 24], buff: [{ quads: 25, glutes: 12, shoulders: 6, back: 6 }, 36],
  n4x4: [{ quads: 20, glutes: 8 }, 36], z2: [{ quads: 8 }, 12],
};
const TECH = [{ shoulders: 15, core: 10, calves: 8 }, 24]; const SPAR = [{ shoulders: 25, core: 15, quads: 10, calves: 10 }, 36];
const FIGHT_LOAD = { tech: TECH, clinch: [{ shoulders: 15, back: 10, core: 10 }, 24], open: TECH, spar: SPAR, hard: SPAR };
const CNS_LOAD = { top: [25, 48], alactic: [15, 48], buff: [22, 48], spar: [25, 48], n4x4: [12, 36] };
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
      if (e.plan?.type === 'top') add('cns', CNS_LOAD.top[0], CNS_LOAD.top[1], at(s.date, AM), `${EX[id]?.name || id}, single greu · ${day}`);
    }
    if (liftSets) add('cns', liftSets * 0.6, 36, at(s.date, AM), `${liftSets} serii de forță · ${day}`);
    for (const [id, e] of Object.entries(s.bw || {})) {
      const n = (e.sets || []).filter((x) => x.done).length; if (!n) continue;
      for (const [g, w] of Object.entries(LIFT_MUSCLES[id] || {})) add(g, n * BW_LOAD[0] * w, BW_LOAD[1], at(s.date, AM), `${EX[id]?.name || id} · ${n} serii · ${day}`);
    }
    for (const [k, e] of Object.entries(s.cardio || {})) {
      if (!e.done) continue;
      const kind = k; const L = CARDIO_LOAD[kind]; if (!L) continue;
      const t = at(s.date, k === 'z2' ? PM : AM); const name = { alactic: 'Sprinturi alactice', buff: 'BUFF', n4x4: 'Norvegian 4×4', z2: 'Zona 2' }[k];
      for (const [g, v] of Object.entries(L[0])) add(g, v, L[1], t, `${name} · ${day}`);
      if (e.machine === 'row') add('back', 10, L[1], t, `${name} pe rower · ${day}`);
      if (CNS_LOAD[kind]) add('cns', CNS_LOAD[kind][0], CNS_LOAD[kind][1], t, `${name} · ${day}`);
    }
    for (const [k, e] of Object.entries(s.fight || {})) {
      if (!e.done || !FIGHT_LOAD[k]) continue;
      const hard = k === 'spar' || k === 'hard';
      const t = at(s.date, PM); const name = hard ? 'Sparring' : 'Kickboxing tehnică';
      for (const [g, v] of Object.entries(FIGHT_LOAD[k][0])) add(g, v, FIGHT_LOAD[k][1], t, `${name} · ${day}`);
      if (hard) add('cns', CNS_LOAD.spar[0], CNS_LOAD.spar[1], t, `${name} · ${day}`);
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
    for (const e of Object.values(s.cardio || {})) if (e.done) end += +e.min || 0;
    for (const e of Object.values(s.fight || {})) if (e.done) end += +e.min || 0;
  }
  const total = str + end;
  if (!total) return null;
  const sp = Math.round((str / total) * 100);
  return { str: sp, end: 100 - sp, strMin: Math.round(str), endMin: Math.round(end), text: Math.abs(sp - 50) <= 10 ? 'echilibru bun' : sp > 50 ? 'înclinat spre forță' : 'înclinat spre anduranță' };
}

/** Weekly strength (mean change of the estimated maxes of the main lifts) and endurance (mean change of the 4×4 watts), in %. */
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
  const s = series(MAIN_LIFTS, (id, d) => rmInfo(st, id, iso(addDays(parseIso(d), 1))).rm);
  const W = n4Watts(st, date);
  const e = series(Object.keys(W), (m, d) => W[m].filter((x) => x.date <= d).at(-1)?.w);
  const pts = ends.map((d, i) => ({ date: d, s: s[i], e: e[i] }));
  const startAt = pts.findIndex((p) => p.s != null || p.e != null);
  return startAt < 0 ? [] : pts.slice(startAt);
}
