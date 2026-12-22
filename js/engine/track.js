// Training tracking: tonnage, real times and per-exercise history, derived from the sets already stored.
// Every completed set carries `at` (ms), every completed cardio/fight/drill entry too; nothing else is kept,
// so old sessions simply have no timing and are skipped by the timing functions.
import { iso, parseIso, addDays, mondayOf } from './util.js';

const num = (v) => (v === '' || v == null || Number.isNaN(+v) ? 0 : +v);
export const setKg = (x) => num(x.w) * num(x.r);
// a set whose first number is assistance, a distance or a time carries no tonnage; a held set has no repetitions
const liftKg = (e, x) => (e.plan?.m ? 0 : setKg(x));
const liftReps = (e, x) => (e.plan?.m === 'sec' ? 0 : num(x.r));

export function sessionTonnage(s) {
  let kg = 0; let sets = 0; let reps = 0;
  for (const e of Object.values(s?.lifts || {})) for (const x of e.sets || []) if (x.done) { kg += liftKg(e, x); sets++; reps += liftReps(e, x); }
  for (const e of Object.values(s?.bw || {})) for (const x of e.sets || []) if (x.done) { sets++; reps += num(x.r); }
  return { kg: Math.round(kg), sets, reps };
}

export function tonnageBetween(sessions, from, to) {
  const byEx = {}; let kg = 0;
  for (const s of sessions) {
    if (s.date < from || s.date > to) continue;
    for (const [id, e] of Object.entries(s.lifts || {})) for (const x of e.sets || []) if (x.done) { const v = liftKg(e, x); if (!v) continue; kg += v; byEx[id] = (byEx[id] || 0) + v; }
  }
  return { kg: Math.round(kg), byEx: Object.fromEntries(Object.entries(byEx).map(([k, v]) => [k, Math.round(v)]).sort((a, b) => b[1] - a[1])) };
}

export function weeklyTonnage(sessions, todayIso, weeks = 8) {
  const mon = mondayOf(parseIso(todayIso));
  return Array.from({ length: weeks }, (_, i) => {
    const start = addDays(mon, -7 * (weeks - 1 - i));
    const from = iso(start); const to = iso(addDays(start, 6));
    return { from, kg: tonnageBetween(sessions, from, to).kg };
  });
}

export function exerciseHistory(sessions, id) {
  const out = [];
  for (const s of [...sessions].sort((a, b) => (a.date < b.date ? -1 : 1))) {
    const e = s.lifts?.[id] || s.bw?.[id]; if (!e) continue;
    const done = (e.sets || []).filter((x) => x.done); if (!done.length) continue;
    // less help and a shorter time are the better sets
    const low = e.plan?.m === 'help' || e.plan?.m === 's'; const better = (x, a) => (low ? num(x.w) < num(a.w) : num(x.w) > num(a.w)) || (num(x.w) === num(a.w) && num(x.r) > num(a.r));
    const top = done.reduce((a, x) => (better(x, a) ? x : a), done[0]);
    out.push({ m: e.plan?.m || null, best: Math.max(...done.map((x) => num(x.r))), date: s.date, sets: done.length, reps: done.reduce((a, x) => a + num(x.r), 0), kg: Math.round(done.reduce((a, x) => a + liftKg(e, x), 0)), topW: num(top.w), topR: num(top.r), bw: !s.lifts?.[id] });
  }
  return out;
}

export function trackedExercises(sessions) {
  const last = {};
  for (const s of sessions) for (const k of ['lifts', 'bw']) for (const [id, e] of Object.entries(s[k] || {})) if ((e.sets || []).some((x) => x.done) && (!last[id] || s.date > last[id])) last[id] = s.date;
  return Object.entries(last).sort((a, b) => (a[1] < b[1] ? 1 : -1)).map(([id]) => id);
}

// Timestamps of the moments a block was completed, in the order they happened.
export function blockEnd(b, s) {
  if (!s) return null;
  const ats = [];
  if (b.type === 'lifts') for (const x of b.list) for (const y of s.lifts?.[x.id]?.sets || []) if (y.done && y.at) ats.push(y.at);
  if (b.type === 'bw') for (const id of b.ids) for (const y of s.bw?.[id]?.sets || []) if (y.done && y.at) ats.push(y.at);
  if (['cardio', 'fight', 'drills'].includes(b.type)) { const e = s[b.type]?.[b.kind]; if (e?.done && e.at) ats.push(e.at); }
  if (b.type === 'steps' && s.steps?.[b.kind]?.done && s.steps[b.kind].at) ats.push(s.steps[b.kind].at);
  if (b.type === 'mobility' && s.mob?.done && s.mob.at) ats.push(s.mob.at);
  return ats.length ? Math.max(...ats) : null;
}

// Real minutes per block of one part: from the part's start (or the previous block's end) to the block's end.
export function partTiming(blocks, s, part, planMin) {
  const start = s?.started?.[part]; if (!start) return null;
  let prev = start; let real = 0;
  const rows = blocks.map((b) => {
    const end = blockEnd(b, s); const plan = planMin(b);
    if (!end || end < prev) return { key: b.key, plan, real: null };
    const m = Math.max(1, Math.round((end - prev) / 60000)); prev = end; real += m;
    return { key: b.key, plan, real: m };
  });
  const finished = s.ended?.[part] || (rows.every((r) => r.real != null) ? prev : null);
  return { rows, plan: rows.reduce((a, r) => a + r.plan, 0), real: finished ? Math.max(1, Math.round((finished - start) / 60000)) : real, done: !!finished };
}

// Seconds between consecutive completed sets of the same exercise: the real rhythm (rest plus the set itself).
export function setIntervals(s) {
  const gaps = [];
  for (const k of ['lifts', 'bw']) for (const e of Object.values(s?.[k] || {})) {
    const ats = (e.sets || []).filter((x) => x.done && x.at).map((x) => x.at).sort((a, b) => a - b);
    for (let i = 1; i < ats.length; i++) { const g = (ats[i] - ats[i - 1]) / 1000; if (g > 5 && g < 900) gaps.push(g); }
  }
  return gaps;
}
export const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
