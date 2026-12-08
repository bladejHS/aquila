// XP, niveluri și realizări. XP-ul se acordă o singură dată pe eveniment (sesiune, cursă, test, zi de provocare).
import { DAY_KEYS } from '../data/program.js';
import { weekIndex, weekStats } from './engine.js';
import { CHALLENGES, CHALLENGE_DAYS, challengeDays, dopaBest } from './challenges.js';

export const TITLES = ['Recrut', 'Soldat', 'Luptător', 'Războinic', 'Veteran', 'Elită', 'Comandant', 'Legendă'];
// pragul nivelului L: 250 · L · (L − 1) → 0, 500, 1500, 3000, 5000, 7500…
export const xpFor = (L) => 250 * L * (L - 1);
export function levelOf(xp) {
  let L = 1; while (xp >= xpFor(L + 1)) L++;
  return { level: L, title: TITLES[Math.min(TITLES.length - 1, L - 1)], from: xpFor(L), to: xpFor(L + 1), into: xp - xpFor(L), need: xpFor(L + 1) - xpFor(L) };
}

// XP pentru o sesiune finalizată
export function sessionXp(s) {
  const sets = Object.values(s.lifts || {}).reduce((a, e) => a + e.sets.filter((x) => x.done).length, 0)
    + Object.values(s.core || {}).reduce((a, e) => a + e.sets.filter((x) => x.done).length, 0);
  const blocks = ['run', 'thr', 'cond', 'fin', 'sport', 'swim'].filter((k) => s[k]?.done).length + (s.rec ? 1 : 0) + Object.keys(s.tests || {}).length;
  const parts = [['Sesiune finalizată', 100], ['Serii bifate', sets * 5], ['Blocuri complete', blocks * 20], ['Recorduri', (s.prs?.length || 0) * 50], ['Check-in', s.readiness ? 25 : 0]];
  return { total: parts.reduce((a, p) => a + p[1], 0), parts: parts.filter((p) => p[1] > 0) };
}

/* ───────── realizări ───────── */
export const BADGES = [
  { id: 'first', name: 'Primul antrenament', desc: 'Prima sesiune finalizată', icon: 'dumb' },
  { id: 's10', name: '10 sesiuni', desc: 'Zece sesiuni finalizate', icon: 'bars' },
  { id: 's50', name: '50 de sesiuni', desc: 'Cincizeci de sesiuni finalizate', icon: 'bars' },
  { id: 'week6', name: 'Săptămână perfectă', desc: 'Cel puțin 6 zile bifate într-o săptămână', icon: 'flame' },
  { id: 'streak3', name: 'De neoprit', desc: '3 săptămâni la rând cu 4+ sesiuni', icon: 'flame' },
  { id: 'pr1', name: 'Primul record', desc: 'Un record personal nou', icon: 'trophy' },
  { id: 'pr10', name: 'Rege al recordurilor', desc: '10 recorduri personale', icon: 'crown' },
  { id: 'race1', name: 'Prima misiune', desc: 'O cursă simulată terminată', icon: 'flag' },
  { id: 'chal30', name: '30 din 30', desc: 'O provocare de 30 de zile completă', icon: 'shield' },
  { id: 'dopa7', name: 'Minte de oțel', desc: '7 zile curate de Dopamine Discipline', icon: 'shield' },
  { id: 'test', name: 'Testat', desc: '5 rezultate de test salvate', icon: 'target' },
  { id: 'lvl5', name: 'Elită', desc: 'Nivelul 5', icon: 'crown' },
];

export function earnedBadges(st) {
  const done = st.sessions.filter((s) => s.done);
  const prs = done.reduce((a, s) => a + (s.prs?.length || 0), 0);
  const w = weekIndex(st);
  let bestWeek = 0, streak = 0, run = 0;
  for (let i = 0; i <= w; i++) { const ws = weekStats(st, i); bestWeek = Math.max(bestWeek, ws.days.size); run = ws.sessions >= 4 ? run + 1 : 0; streak = Math.max(streak, run); }
  const chalDone = CHALLENGES.some((c) => st.chal[c.id] && challengeDays(st, c, st.chal[c.id]).filter(Boolean).length >= CHALLENGE_DAYS);
  const tests = st.tests.length + st.bench.length;
  const ok = {
    first: done.length >= 1, s10: done.length >= 10, s50: done.length >= 50, week6: bestWeek >= 6, streak3: streak >= 3,
    pr1: prs >= 1, pr10: prs >= 10, race1: st.races.length >= 1, chal30: chalDone, dopa7: dopaBest(st.disc.dopa) >= 7,
    test: tests >= 5, lvl5: levelOf(st.xp || 0).level >= 5,
  };
  return BADGES.filter((b) => ok[b.id]).map((b) => b.id);
}
export { DAY_KEYS };
