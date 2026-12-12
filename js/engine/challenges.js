// Provocări: cursele simulate (ceas pe timestamp-uri), provocările de 30 de zile și disciplina (No Fap, Dopamine Discipline).
import { addDays as addDate, daysBetween, iso, parseIso } from './util.js';
const addDays = (d, n) => iso(addDate(parseIso(d), n));

/* ───────── cursa în desfășurare ───────── */
export const newRun = (ev, lvl, now) => ({ ev, lvl, i: 0, start: now, paused: 0, pausedAt: null, splits: [] });
export const elapsed = (r, now) => Math.max(0, ((r.pausedAt ?? now) - r.start - r.paused) / 1000);
export const segElapsed = (r, now) => Math.max(0, elapsed(r, now) - r.splits.reduce((s, x) => s + x, 0));
export function pause(r, now) { if (r.pausedAt === null) r.pausedAt = now; }
export function resume(r, now) { if (r.pausedAt === null) return; r.paused += now - r.pausedAt; r.pausedAt = null; }
export function advance(r, now, sec) { r.splits.push(sec ?? segElapsed(r, now)); r.i++; }
export function back(r, now, restart = false) {
  if (!r.splits.length) return;
  r.splits.pop(); r.i--;
  if (restart) r.paused += segElapsed(r, now) * 1000;
}
export function bestTime(st, ev, lvl) {
  const t = st.races.filter((e) => e.ev === ev && e.lvl === lvl).map((e) => e.dur);
  return t.length ? Math.min(...t) : undefined;
}
export const raceTime = (sec) => {
  sec = Math.max(0, Math.round(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
};

/* ───────── provocări de 30 de zile ───────── */
export const CHALLENGE_DAYS = 30;
// auto: ticked from what is logged in HYBRID; manual: the athlete ticks the day
export const CHALLENGES = [
  { id: 'plan', name: '30 Days On Plan', sub: 'O zi HYBRID bifată în fiecare zi (duminica de refacere contează).', auto: (st, d) => st.sessions.some((s) => s.date === d && s.done) },
  { id: 'core', name: '30 Days of Core', sub: 'Greutatea corpului în fiecare zi: blocul din plan sau seriile scurte de peste zi, bifate de tine.', auto: (st, d) => st.sessions.some((s) => s.date === d && Object.values(s.bw || {}).some((e) => e.sets.some((x) => x.done))) },
  { id: 'mob', name: '30 Days of Mobility', sub: '10 minute de mobilitate pe zi. Mobilitatea de miercuri și refacerea de duminică se bifează singure.', auto: (st, d) => st.sessions.some((s) => s.date === d && (s.mob?.done || (s.rec && Object.values(s.rec.items || {}).filter(Boolean).length >= 2))) },
  { id: 'steps', name: '30 Days 10k Steps', sub: '10.000 de pași pe zi. Bifezi seara.' },
  { id: 'cold', name: '30 Cold Showers', sub: 'Duș alternativ: 1 minut rece / 1 minut cald, zilnic.' },
  { id: 'breath', name: '30 Days of Breath', sub: '5 minute de respirație 4-7-8 sau box breathing pe zi.' },
];
export function challengeDays(st, c, start) {
  const man = st.chalManual?.[c.id] || {};
  return Array.from({ length: CHALLENGE_DAYS }, (_, i) => {
    const d = addDays(start, i);
    return !!man[d] || !!(c.auto && c.auto(st, d));
  });
}

/* ───────── disciplină ───────── */
export const DOPA_RULES = [
  { id: 'social', t: 'Fără scroll pe social media' },
  { id: 'porn', t: 'Fără conținut porno' },
  { id: 'junk', t: 'Fără zahăr și junk food' },
  { id: 'games', t: 'Fără jocuri video și seriale pe bandă' },
  { id: 'phone', t: 'Telefonul nu în prima oră după trezire' },
  { id: 'cold', t: 'Duș rece' },
  { id: 'quiet', t: '10 minute de liniște, fără ecran' },
];
export const MILESTONES = [7, 14, 30, 60, 90, 180, 365];
export const freshDiscipline = () => ({ nofap: { start: null, best: 0, resets: [] }, dopa: { started: null, days: {} } });
export const nofapDays = (n, today) => (n.start ? Math.max(0, daysBetween(n.start, today)) : 0);
export const nextMilestone = (days) => MILESTONES.find((m) => m > days) ?? days + 30;
export const dopaClean = (d, day) => { const kept = d.days[day] || []; return DOPA_RULES.every((r) => kept.includes(r.id)); };
export function dopaStreak(d, today) {
  let k = dopaClean(d, today) ? today : addDays(today, -1); let n = 0;
  while (dopaClean(d, k)) { n++; k = addDays(k, -1); }
  return n;
}
export function dopaBest(d) {
  const clean = Object.keys(d.days).filter((k) => dopaClean(d, k)).sort();
  let best = 0, run = 0, prev = '';
  for (const k of clean) { run = prev && addDays(prev, 1) === k ? run + 1 : 1; best = Math.max(best, run); prev = k; }
  return best;
}
export const RO_DAYS = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă'];
export const dayShort = (d) => RO_DAYS[parseIso(d).getDay()].slice(0, 2);
export const todayIso = () => iso();
