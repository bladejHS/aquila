// What NUTRIX reads from HYBRID through the cloud: the planned days around today, what was actually done, readiness and weight.
// NUTRIX rates days with its own effort weights, so blocks carry NUTRIX's kinds: workout, run, rounds (with focus), routine.
import { dayFor, sessionOf, cardioTarget, bwTarget, latestKg, phase, outputs, liftTitle, programOf } from './engine.js';
import { contestDate, m2LiftMin } from './m2.js';
import { EX, MACHINES } from '../data/program.js';
import { readiness } from './readiness.js';
import { iso, addDays, parseIso, mondayOf } from './util.js';

const HARD_CARDIO = new Set(['sprint', 'ana', 'mlss', 'nt', 'pace', 'vo2', 'erg']);

function minutes(st, b, date) {
  if (b.type === 'lifts' && b.m2) return m2LiftMin(b);
  if (b.type === 'lifts') return Math.round(b.list.reduce((a, x) => a + x.sets * ((x.type === 'hyp' ? 75 : b.rest) + 35), 0) / 60);
  if (b.type === 'bw') return Math.round(b.ids.reduce((a, id) => a + bwTarget(st, id, date).sets * 1.6, 0));
  if (b.type === 'cardio') return cardioTarget(st, b, date).min;
  if (b.type === 'recovery') return 30;
  return b.min || 10;
}

/** One HYBRID block in NUTRIX's terms. Ids start with the weekday (NUTRIX's questionnaire keys its answers by id, the same
 *  every week); lower-body lifting gets `lower-`, as NUTRIX treats a long leg session as a high day. */
export function toSession(st, b, D, part) {
  const min = minutes(st, b, D.date);
  const base = { part: D.when?.[part] || part, min };
  const id = (rest) => `${D.key}-${part}-${rest}`;
  if (b.type === 'event') return { ...base, id: id('evt-thr'), name: `Test Day · ${b.name}`, kind: 'run' };
  if (b.type === 'lifts') return { ...base, id: id(`${b.list.some((x) => EX[x.id]?.reg === 'lo') ? 'lower' : 'upper'}-lifts`), name: liftTitle(b), kind: 'workout' };
  if (b.type === 'bw') return { ...base, id: id('bw'), name: 'Bodyweight', kind: 'workout' };
  if (b.type === 'cardio') {
    const t = cardioTarget(st, b, D.date);
    const suffix = HARD_CARDIO.has(b.kind) || t.test ? '-thr' : b.kind === 'lsd' ? '-long' : '';
    return { ...base, id: id(`c-${b.kind}${suffix}`), name: t.test && !t.m2 ? `Test de prag · ${t.machineName}` : `${t.name} · ${t.machineName}`, kind: 'run' };
  }
  if (b.type === 'fight') return { ...base, id: id(`f-${b.kind}`), name: b.label, kind: 'rounds', focus: b.kind === 'spar' ? 'power' : 'combo' };
  if (b.type === 'drills') return { ...base, id: id(`d-${b.kind}`), name: b.kind === 'speed' ? 'Speed & Plyometrics' : 'Agility & Plyometrics', kind: 'rounds', focus: 'legs' };
  if (b.type === 'steps') {
    if (b.contest) return { ...base, id: id('meet-thr'), name: 'Concurs · probele', kind: 'run' };
    return b.feed ? { ...base, id: id(`s-${b.kind}`), name: b.label, kind: 'rounds', focus: b.feed } : { ...base, id: id(`s-${b.kind}`), name: b.label, kind: 'routine' };
  }
  if (b.type === 'mobility') return { ...base, id: id('mob'), name: 'Mobility', kind: 'routine' };
  return { ...base, id: id('rec'), name: 'Easy Recovery', kind: 'routine' };
}

/** The share of a block that was done, 0–1. Partly done lifting still costs fuel, so it counts in proportion. */
export function doneShare(b, s) {
  if (!s) return 0;
  const share = (rows) => (rows.length ? rows.filter((y) => y.done).length / rows.length : 0);
  if (b.type === 'lifts') { const rows = b.list.flatMap((x) => s.lifts?.[x.id]?.sets || []); return share(rows); }
  if (b.type === 'bw') { const rows = b.ids.flatMap((id) => s.bw?.[id]?.sets || []); return share(rows); }
  if (b.type === 'cardio') return s.cardio?.[b.kind]?.done ? 1 : 0;
  if (b.type === 'fight') return s.fight?.[b.kind]?.done ? 1 : 0;
  if (b.type === 'event') return s.event?.done ? 1 : 0;
  if (b.type === 'drills') return s.drills?.[b.kind]?.done ? 1 : 0;
  if (b.type === 'steps') { const e = s.steps?.[b.kind]; if (e?.done) return 1; const n = Object.values(e?.items || {}).filter(Boolean).length; return b.items.length ? Math.min(1, n / b.items.length) : 0; }
  if (b.type === 'mobility') return s.mob?.done ? 1 : 0;
  return Object.values(s.rec?.items || {}).filter(Boolean).length >= 3 ? 1 : 0;
}

function rpeOf(b, s) {
  if (b.type === 'lifts') { const r = b.list.flatMap((x) => s.lifts?.[x.id]?.sets || []).filter((y) => y.done && +y.rpe).map((y) => +y.rpe); return r.length ? Math.round(r.reduce((a, c) => a + c, 0) / r.length) : undefined; }
  if (b.type === 'cardio') return +s.cardio?.[b.kind]?.rpe || undefined;
  return undefined;
}

function loggedMin(b, s, planned, share) {
  if (b.type === 'cardio' && +s.cardio?.[b.kind]?.min) return +s.cardio[b.kind].min;
  if (b.type === 'fight' && +s.fight?.[b.kind]?.min) return +s.fight[b.kind].min;
  return Math.round(planned * share);
}

/** Last Monday's week and the next two: NUTRIX plans the coming days and rates the past ones on what was done. */
export function buildFeed(st, now = Date.now()) {
  const today = iso(new Date(now));
  const from = addDays(mondayOf(parseIso(today)), -7);
  const days = {}; const log = {};
  for (let i = 0; i < 28; i++) {
    const date = iso(addDays(from, i));
    const D = dayFor(st, date);
    const sessions = [...D.am.map((b) => toSession(st, b, D, 'am')), ...D.pm.map((b) => toSession(st, b, D, 'pm'))];
    days[date] = { title: D.title, rest: !!D.rest, keystone: !!D.keystone, easy: !!D.easy, sessions };
    const s = sessionOf(st, date);
    if (date > today) continue;
    const done = [];
    for (const [part, list] of [['am', D.am], ['pm', D.pm]]) {
      for (const b of list) {
        const share = doneShare(b, s); if (share <= 0) continue;
        const plan = toSession(st, b, D, part);
        const rpe = rpeOf(b, s);
        done.push({ block: plan.id, name: plan.name, kind: plan.kind, min: loggedMin(b, s, plan.min, share), ...(rpe ? { rpe } : {}) });
      }
    }
    for (const b of (st.bench || []).filter((x) => x.date === date)) done.push({ block: `${D.key}-bench`, name: `Benchmark · ${MACHINES[b.machine]?.name || b.machine}`, kind: 'run', min: 50, ...(+b.rpe ? { rpe: +b.rpe } : {}) });
    if (done.length) log[date] = done;
  }
  const r = readiness(st, now);
  const ph = phase(st, today);
  const contest = programOf(st, today) === 'm2' ? contestDate(st) : null;
  return {
    v: 1, today, start: st.profile?.start || null,
    phase: { week: ph.week, cycle: ph.cycle, block: ph.block, deload: ph.deload },
    days, log,
    readiness: { date: today, cns: r.cns, musc: r.musc, overall: r.overall, state: r.state, logged: r.logged },
    weight: { kg: latestKg(st) || null, body: [...st.body].sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-60) },
    event: contest && contest >= today ? { date: contest, name: 'Concurs', type: 'other', min: 90 } : st.event?.date ? { date: st.event.date, name: st.event.name || 'Test', type: st.event.type || 'other', min: +st.event.min || null } : null,
    heat: null,
    ftp: outputs(st, today).rows.map((r) => ({ machine: r.m, name: r.name, w: r.w })),
    run: (() => { const R = outputs(st, today).run; return R ? { thrKmh: R.thr } : null; })(),
  };
}
