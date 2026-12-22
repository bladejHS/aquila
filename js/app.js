// HYBRID: Alex Viada's programs and the contest program (engine/m2.js), automatic targets, a quiet graphite-and-champagne interface.
import { EX, MACHINES, BW_IDS, TM_LIFTS, DAY_KEYS, DAY_NAMES, RULES, SOURCE, MACRO, FIGHT_KEY, TALL_RULES, TIER, GRP, swapOptions, PROGRAMS, M2_PROGRAM, ADDED } from './data/program.js';
import { SPORTS } from './data/sports.js';
import { GLOSSARY } from './data/glossary.js';
import { load, save, blank, migrate } from './engine/store.js';
import { iso, uid, esc, fmtDate, parseIso, addDays, mondayOf, daysBetween } from './engine/util.js';
import {
  phase, dayFor, blocksOf, liftTarget, tmInfo, tmFromSet, bwTarget, bwLevel, gtgOf, cardioTarget, ftpInfo, hrInfo,
  drillItems, rhrCheck, latestKg, sessionOf, weekSummary, dateOfDay,
  runInfo, budget, BUCKET_NAMES, deloadSuggest,
  paceChart,
  programOf, chosenProgram, strengthDose, outputs, talkTestPhases, liftTitle, PLYO_CAT, EVENT_MIN, HYP_MAX_SETS, drillPhases,
} from './engine/engine.js';
import { M2_FROM, m2LiftMin, mondayOfWeek, weekOf, shiftsOf, gateOn, contestOk, contestDate, eventOf, readResult, showResult, toSec, splitSec, mark } from './engine/m2.js';
import { stepsBody, fieldsHtml, markText, countdownCard, startCard, morningCard, weekNav, shiftCard, levelsHtml, roadCard, scoreCard, eventSheet, gatesCard, checkCard, guidesCard } from './ui/m2.js';
import { itimer } from './ui/inline-timer.js';
import { readiness, loadBalance, progression, GROUPS, hypReps } from './engine/readiness.js';
import { viadaMax } from './engine/tools.js';
import { runPhases, sound, unlockAudio, beep, buzz } from './ui/timer.js';
import { lineChart } from './ui/charts.js';
import { RACES, LEVEL_NAMES, raceById } from './data/races.js';
import { newRun, bestTime, raceTime, CHALLENGES, CHALLENGE_DAYS, challengeDays, DOPA_RULES, MILESTONES, nofapDays, nextMilestone, dopaClean, dopaStreak, dopaBest, dayShort } from './engine/challenges.js';
import { openRace } from './ui/race.js';
import { SUNDAY, movePhases, breath478, wimHof } from './data/sunday.js';
import { figureFor, hasFigure, zoneLabel } from './ui/figures.js';
import { guideHtml, guideMap, guideCaption, guideSteps } from './ui/drill-guide.js';
import { haptic, setHaptics, fillRings, pendulum, expandFrom, ripple, parallax, calm, collapseUp } from './ui/fx.js';
import { bodyFront, bodyBack } from './ui/anatomy.js';
import { hybridChart, bindHybridChart } from './ui/hybrid-chart.js';
import { syncInfo, setSyncInfo, linkCode, ensureCode, setLinkCode, normalizeCode, pull, push } from './engine/cloud.js';
import { buildFeed } from './engine/feed.js';
import { coachReview } from './engine/coach.js';
import { quoteFor } from './data/quotes.js';
import { oneRm, platesFor, swFresh, swElapsed, swToggle, swLap, cdFresh, cdLeft, cdStart, cdPause, intervalPhases } from './engine/tools.js';
import { sessionTonnage, tonnageBetween, weeklyTonnage, exerciseHistory, trackedExercises, partTiming, setIntervals, avg } from './engine/track.js';
try { localStorage.removeItem('hybrid:skin'); } catch { /* storage blocked */ }

let st = load();
const ui = { tab: 'cmd', date: null, open: new Set(), prog: 'pushup', chSeg: 'races', raceOpen: null, wkSeg: 'day', wkFrom: 'day', wkPlay: false, session: null, rest: null, flash: null, leaving: null, lastCur: null, played: false, hp: '1m', hpDraw: false, per: 7, hf: 'all', hOpen: null, slide: null, dg: {}, dgOpen: new Set(), wkMon: null, amEdit: false };
const main = document.getElementById('main');
const sessEl = document.getElementById('session');
const persist = () => { saveLive(); if (!save(st)) toast('Nu pot salva datele. Exportă un backup din Operator.'); setSyncInfo({ modified: Date.now() }); schedulePush(); };

/* ───────── cloud: the whole state as a backup, plus the feed NUTRIX reads ───────── */
let pushTimer = 0;
function schedulePush(delay = 3000) {
  if (!st.profile) return;
  clearTimeout(pushTimer); pushTimer = setTimeout(() => { pushNow().catch(() => {}); }, delay);
}
async function pushNow() {
  if (!st.profile) return;
  ensureCode();
  const savedAt = syncInfo().modified || Date.now();
  if (!syncInfo().modified) setSyncInfo({ modified: savedAt });
  ui.cloudBusy = true;
  try {
    await push('hybrid', { v: 1, savedAt, state: st, feed: buildFeed(st) });
    setSyncInfo({ pushed: savedAt, feedDay: today(), at: Date.now() }); ui.cloudErr = null;
  } catch (e) { ui.cloudErr = cloudError(e); throw e; } finally { ui.cloudBusy = false; if (ui.tab === 'me') render(); }
}
function adopt(remote) {
  st = migrate(remote.data.state); save(st); setSyncInfo({ modified: remote.data.savedAt, pushed: remote.data.savedAt, at: Date.now() });
  applySettings(); ui.session = null; ui.played = false; render();
}
/** On start, on return to the app and when the network comes back. The newer copy wins; a copy saved elsewhere since the last sync is taken over. */
async function syncNow() {
  if (!st.profile || !linkCode()) { if (st.profile) await pushNow().catch((e) => { ui.cloudErr = cloudError(e); }); return; }
  try {
    const remote = await pull('hybrid'); const info = syncInfo(); const at = +remote?.data?.savedAt || 0;
    if (remote?.data?.state && at > info.pushed && at > info.modified) { adopt(remote); toast('Am adus datele noi din cloud.'); return; }
    if (!remote || info.modified > info.pushed || info.feedDay !== today()) await pushNow();
    else { setSyncInfo({ at: Date.now() }); ui.cloudErr = null; }
  } catch (e) { ui.cloudErr = cloudError(e); }
  if (ui.tab === 'me' || !st.profile) render();
}
function cloudError(e) {
  if (!navigator.onLine) return 'Fără internet: salvez pe telefon și trimit când revine conexiunea.';
  return `Sincronizarea nu a mers (${e?.message || 'eroare'}). Reîncerc automat.`;
}
const applySettings = () => { sound.on = st.settings.sound; sound.vib = st.settings.vibrate; setHaptics(st.settings.vibrate); };
applySettings();

const today = () => iso();
const curDate = () => ui.date || today();
const onM2 = (date = today()) => programOf(st, date) === 'm2';
const logDate = () => ui.session?.date || curDate();
const numOr = (v) => (v === '' || v == null ? '' : Number(String(v).replace(',', '.')));
const pagePos = { cmd: 0, wk: 1, an: 2, chal: 3, me: 4 };
const BG = '#090909';
const mmss = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

/* ───────── icons ───────── */
const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
const I = {
  cmd: svg('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
  wk: svg('<path d="M6.5 6.5l11 11M4 9l5-5M15 20l5-5M3 12l1.5-1.5M12 3l-1.5 1.5M21 12l-1.5 1.5M12 21l1.5-1.5"/>'),
  an: svg('<path d="M5 20V13M10 20V8M15 20v-5M20 20V5"/>'),
  chal: svg('<path d="M5 21V4h11l-2 4 2 4H5"/>'),
  me: svg('<circle cx="12" cy="8" r="4"/><path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'stroke-width="2.6"'),
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>',
  chev: svg('<path d="M6 9l6 6 6-6"/>', 'class="chev"'),
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>'),
  moon: svg('<path d="M20 14.5A8 8 0 119.5 4a6.5 6.5 0 0010.5 10.5z"/>'),
  x: svg('<path d="M6 6l12 12M18 6L6 18"/>', 'stroke-width="2"'),
  timer: svg('<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 2.5h5M12 2.5V6M18.5 6.5l1.5-1.5"/>'),
  heart: '<svg class="beat" viewBox="0 0 24 24" fill="currentColor"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>',
};
const CHK = '<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7.2 12.6l3.1 3.1 6.6-6.8"/></svg>';

/* ───────── sessions ───────── */
function ensureSess(date = logDate()) {
  let s = sessionOf(st, date);
  if (!s) { s = { id: uid(), date, day: DAY_KEYS[(parseIso(date).getDay() + 6) % 7], lifts: {}, bw: {}, cardio: {}, fight: {}, drills: {}, steps: {}, done: false }; st.sessions.push(s); }
  for (const k of ['lifts', 'bw', 'cardio', 'fight', 'drills', 'steps']) s[k] ||= {};
  return s;
}
function setPath(o, path, val) {
  const ks = path.split('.'); let x = o;
  for (const k of ks.slice(0, -1)) x = (x[k] ||= {});
  x[ks.at(-1)] = val;
}
const slotOf = (D, id) => blocksOf(D).filter((b) => b.type === 'lifts').flatMap((b) => b.list).find((x) => x.id === id);
function liftEntry(s, D, id) {
  if (s.lifts[id]) return s.lifts[id];
  const slot = slotOf(D, id); const t = liftTarget(st, slot, s.date);
  s.lifts[id] = { plan: { type: t.type, sets: t.sets, reps: t.reps[0], rpe: t.rpe, pct: slot.pct || null, tm: t.tm || null, calib: !!t.calib, w: t.w, ...(slot.m2 ? { min: slot.min, max: slot.max, m: EX[id].m || null } : {}) }, sets: t.reps.map((r) => ({ w: t.w ?? '', r, rpe: '', done: false })) };
  return s.lifts[id];
}
function bwEntry(s, id) {
  if (s.bw[id]) return s.bw[id];
  const t = bwTarget(st, id, s.date);
  s.bw[id] = { mode: t.mode, per: t.per, level: t.level, sets: Array.from({ length: t.sets }, (_, i) => ({ r: (t.mode !== 'train' && i === 0) ? '' : t.per ?? '', done: false })) };
  return s.bw[id];
}
function blockDone(b, s) {
  if (!s) return false;
  if (b.type === 'lifts') return b.list.every((x) => s.lifts?.[x.id]?.sets?.every((y) => y.done));
  if (b.type === 'bw') return b.ids.every((id) => s.bw?.[id]?.sets?.every((y) => y.done));
  if (b.type === 'cardio') return !!s.cardio?.[b.kind]?.done;
  if (b.type === 'fight') return !!s.fight?.[b.kind]?.done;
  if (b.type === 'event') return !!s.event?.done;
  if (b.type === 'drills') return !!s.drills?.[b.kind]?.done;
  if (b.type === 'steps') return !!s.steps?.[b.kind]?.done;
  if (b.type === 'mobility') return !!s.mob?.done;
  return Object.values(s.rec?.items || {}).filter(Boolean).length >= 3;
}
const partDone = (D, s, part) => !!s?.parts?.[part] || (D[part].length > 0 && D[part].every((b) => blockDone(b, s)));
const PART = { am: 'Dimineața', pm: 'Seara' };
const partName = (D, part) => D.parts?.[part] || PART[part];

function blockTitle(b, D) {
  if (b.type === 'event') return [b.name, `${b.min} min · ziua testului`, 'run'];
  if (b.type === 'steps') return [b.label, b.sub, b.cat === 'str' ? 'core' : 'run'];
  if (b.type === 'lifts' && b.m2) return [b.label, b.list.map((x) => EX[x.id].name).slice(0, 3).join(' · '), 'lift'];
  if (b.type === 'lifts') return [liftTitle(b), `${b.list.length} exerciții · ${b.list.reduce((a, x) => a + x.sets, 0)} serii`, 'lift'];
  if (b.type === 'bw') return ['Bodyweight', b.ids.map((id) => EX[id].name).join(' · '), 'core'];
  if (b.type === 'cardio') { const t = cardioTarget(st, b, D.date); if (t.m2) return [t.name, `${t.structure} · ${t.machineName}`, 'run']; return [t.test === 'run' ? '12-Minute Run Test' : t.test ? `Threshold Test · ${t.machineName}` : t.name, t.test ? '20 min la efort maxim constant' : `${t.structure} · ${t.machineName}`, 'run']; }
  if (b.type === 'fight' && b.dose) return [b.label, b.dose, 'fight'];
  if (b.type === 'fight') return [b.label, `${b.rounds} reprize × ${b.work / 60} min · ${b.theme}`, 'fight'];
  if (b.type === 'drills') { const { p } = drillItems(st, b.kind, D.date); return [b.kind === 'speed' ? 'Speed & Plyometrics' : 'Agility & Plyometrics', `${b.min} min · nivelul ${p.level + 1}: ${p.name}`, 'speed']; }
  if (b.type === 'mobility') return ['Mobility', `${b.min} min · flow ghidat`, 'rest'];
  return ['Recovery', 'Mers, mobilitate, stretching, respirație', 'rest'];
}
const STEP_KIND = { chain: 'Probe', circ: 'Circuit', posts: 'Posturi', posts2: 'Posturi', care: 'Genunchi', first: 'Viteză', max: 'Teste', meet: 'Concurs', air: 'Anduranță' };
const kindOf = (b) => (b.type === 'steps' ? STEP_KIND[b.kind] || 'Probe' : b.type === 'cardio' && b.kind === 'sprint' && b.m2 ? 'Viteză' : b.type === 'lifts' && b.m2 && b.list.every((x) => x.type === 'pow') ? 'Putere' : KIND[b.type]);
const KIND = { event: 'Test', lifts: 'Forță', bw: 'Greutatea corpului', cardio: 'Anduranță', fight: 'Kickboxing', drills: 'Viteză', mobility: 'Mobilitate', recovery: 'Refacere' };
function blockMin(b, D) {
  if (b.type === 'lifts' && b.m2) return m2LiftMin(b);
  if (b.type === 'lifts') return Math.round(b.list.reduce((a, x) => a + x.sets * ((x.type === 'hyp' ? 75 : b.rest) + 35), 0) / 60);
  if (b.type === 'bw') return Math.round(b.ids.reduce((a, id) => a + bwTarget(st, id, D.date).sets * 1.6, 0));
  if (b.type === 'cardio') return cardioTarget(st, b, D.date).min;
  if (b.type === 'recovery') return 30;
  return b.min || 10;
}
const partMin = (D, part) => D[part].reduce((a, b) => a + blockMin(b, D), part === 'am' ? D.warm?.[1] || 0 : 0);

/* ───────── shell ───────── */
function head(title, sub, chip = '') {
  return `<header class="top"><div><h1>${title}</h1><p>${sub}</p></div>${chip}</header>`;
}
const HARD = new Set(['sprint', 'ana', 'mlss', 'nt', 'pace', 'vo2', 'erg']);
const CAT = { lifts: 'str', bw: 'str', cardio: 'end', drills: 'spd', fight: 'cond' };
function weekExec() {
  const mon = mondayOf(parseIso(today())); const out = { str: [0, 0], end: [0, 0], spd: [0, 0], cond: [0, 0] };
  DAY_KEYS.forEach((_, i) => {
    const d = iso(addDays(mon, i)); if (d > today()) return;
    const D = dayFor(st, d); const x = sessionOf(st, d);
    for (const b of blocksOf(D)) { const c = b.cat || CAT[b.type]; if (!c) continue; const m = blockMin(b, D); out[c][1] += m; if (blockDone(b, x)) out[c][0] += m; }
  });
  return Object.fromEntries(Object.entries(out).map(([k, [a, t]]) => [k, t ? Math.round(a / t * 100) : null]));
}
function periodSum(days) {
  const from = iso(addDays(parseIso(today()), -(days - 1)));
  const ss = st.sessions.filter((x) => x.done && x.date >= from && x.date <= today());
  let sets = 0, vol = 0, easy = 0, hard = 0, fight = 0;
  for (const x of ss) {
    const T = sessionTonnage({ lifts: x.lifts }); sets += T.sets; vol += T.kg;
    for (const [k, e] of Object.entries(x.cardio || {})) if (e.done) { if (k === 'z2' || k === 'lsd') easy += +e.min || 0; else hard += +e.min || 0; }
    for (const e of Object.values(x.fight || {})) if (e.done) fight += +e.min || 0;
  }
  return { days: ss.length, sets, vol: Math.round(vol), cardio: easy + hard, fight };
}
const MET = { steps: 7, lifts: 5, bw: 4.5, cardio: 8, fight: 9, drills: 6, mobility: 2.5, recovery: 2 };
function partStats(date, part) {
  const D = dayFor(st, date); const s = sessionOf(st, date); const list = D[part];
  const done = list.filter((b) => blockDone(b, s)); const kg = latestKg(st) || st.profile.weight || 100;
  let vol = 0, sets = 0;
  for (const b of done.concat(list.filter((b) => !blockDone(b, s)))) {
    if (b.type === 'lifts') { const T = sessionTonnage({ lifts: Object.fromEntries(b.list.map((x) => [x.id, s?.lifts?.[x.id] || {}])) }); sets += T.sets; vol += T.kg; }
    if (b.type === 'bw') for (const id of b.ids) for (const y of s?.bw?.[id]?.sets || []) if (y.done) sets++;
  }
  const min = Math.max(1, Math.round((Date.now() - (s?.started?.[part] || Date.now())) / 60000));
  const kcal = Math.round(done.reduce((a, b) => a + blockMin(b, D) * (MET[b.type] || 4) * kg / 60, 0));
  const gap = avg(setIntervals(s));
  return { pct: list.length ? Math.round(done.length / list.length * 100) : 100, min, plan: partMin(D, part), gap, vol: Math.round(vol), sets, kcal, title: D.title, part, label: partName(D, part) };
}
function doneScreen(x, review = null) {
  const el = document.createElement('div'); el.className = 'finale'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Sesiune încheiată');
  const len = (2 * Math.PI * 80).toFixed(1);
  el.innerHTML = `<i class="fn-sweep" aria-hidden="true"></i><div class="fn-in">
    <p class="fn-k">${esc(x.label)} · ${esc(x.title)}</p>
    <div class="fn-ring"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="trk" cx="100" cy="100" r="80"/><circle class="arc" cx="100" cy="100" r="80" stroke-dasharray="${len}" stroke-dashoffset="${len}" style="--to:${(len * (1 - x.pct / 100)).toFixed(1)}"/></svg><div><b data-count="${x.pct}">0</b><span>%</span><small>executat</small></div></div>
    <h2 class="fn-t">Sesiune încheiată</h2>
    <div class="fn-s"><div><b data-count="${x.min}">0</b><em>min</em><small>durată</small></div><div><b data-count="${x.kcal}">0</b><em>kcal</em><small>estimare</small></div><div><b data-count="${x.vol}">0</b><em>kg</em><small>volum</small></div><div><b data-count="${x.sets}">0</b><em></em><small>serii</small></div></div>
    <p class="fn-x">${x.min} min reale din ${x.plan} planificate${x.gap ? `, ${mmss(x.gap)} între serii în medie` : ''}</p>
    ${review ? `<section class="fn-c">${coachBody(review)}</section>` : ''}
    <button class="btn gold wide" data-fin>Continuă</button></div>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('on'));
  setTimeout(() => countUp(el), 500);
  haptic(30);
  el.querySelector('[data-fin]')?.addEventListener('click', () => { el.classList.add('off'); setTimeout(() => el.remove(), 420); });
}
function cineTab(kind, eyebrow, title, stats, extra = '') {
  const nums = stats.map(([label, v, unit, dec = 0]) => `<div><b data-count="${v}" data-dec="${dec}">${Number(v).toFixed(dec)}</b><em>${unit}</em><small>${label}</small></div>`).join('');
  return `${kind === 'operator' ? '<div class="hero-ph" aria-hidden="true"><img src="assets/img/op-aurora.jpg" alt="" decoding="async"></div>' : ''}<header class="ph${kind === 'operator' ? ' ph-tall' : ''}"><p class="ph-k">${eyebrow}</p><h1>${title}</h1></header>${stats.length ? `<section class="km">${nums}</section>` : ''}${extra}`;
}
function countUp(root) {
  root.querySelectorAll('[data-count]').forEach((el, i) => {
    if (!(el instanceof HTMLElement)) return;
    const to = Number(el.dataset.count); const dec = Number(el.dataset.dec) || 0;
    if (calm() || !Number.isFinite(to)) { el.textContent = to.toFixed(dec); return; }
    const t0 = performance.now() + 250 + i * 90; const ms = 1100;
    el.textContent = (0).toFixed(dec);
    const step = (now) => { const k = Math.min(1, Math.max(0, (now - t0) / ms)); const e = 1 - Math.pow(2, -10 * k); el.textContent = (to * (k >= 1 ? 1 : e)).toFixed(dec); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
function nav() {
  const t = [['cmd', 'Acasă'], ['wk', 'Plan'], ['an', 'Telemetrie'], ['chal', 'Provocări'], ['me', 'Operator']];
  const n = document.getElementById('nav');
  n.hidden = !st.profile;
  if (!n.querySelector('.tab-ind')) n.innerHTML = `<div class="in"><i class="tab-ind" aria-hidden="true"></i>${t.map(([k, l]) => `<button data-a="tab" data-v="${k}">${I[k]}<span>${l}</span></button>`).join('')}</div>`;
  n.querySelectorAll('button[data-v]').forEach((b) => { if (b.getAttribute('data-v') === ui.tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  const ind = n.querySelector('.tab-ind'); if (ind instanceof HTMLElement) ind.style.setProperty('--k', String(pagePos[ui.tab] ?? 0));
}
let lastTab = null;
function render() {
  document.documentElement.dataset.tab = st.profile ? ui.tab : 'start';
  nav();
  if (!st.profile) { main.innerHTML = onboarding(); renderSession(); return; }
  const v = { cmd: viewCommand, wk: viewWorkout, an: viewAnalytics, chal: viewChallenges, me: viewProfile }[ui.tab];
  main.innerHTML = v();
  if (lastTab !== ui.tab) {
    main.style.setProperty('--dx', `${lastTab && pagePos[ui.tab] < pagePos[lastTab] ? -14 : 14}px`);
    lastTab = ui.tab; main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter');
    countUp(main);
    reveal(main);
  }
  afterRender(main);
  renderSession();
  ui.flash = null;
}
let pending = [];
function revealCheck() {
  if (!pending.length) return;
  const fold = window.innerHeight * 0.94; let lead = 0;
  pending = pending.filter((el) => {
    if (!el.isConnected) return false;
    if (el.getBoundingClientRect().top > fold) return true;
    el.style.setProperty('--rd', `${lead++ * 80}ms`); el.classList.add('on');
    const done = (e) => { if (e.target !== el) return; el.classList.remove('rv', 'on'); el.removeEventListener('animationend', done); };
    el.addEventListener('animationend', done);
    return false;
  });
}
function reveal(root) {
  pending = [];
  if (calm()) return;
  const fold = window.innerHeight * 0.94;
  root.querySelectorAll(':scope > .card, :scope > .ha-duo, :scope > .blk, :scope > .dslide > .card, :scope > .dslide > .blk').forEach((el) => {
    if (el instanceof HTMLElement && el.getBoundingClientRect().top > fold) { el.classList.add('rv'); pending.push(el); }
  });
}
function afterRender(root) {
  const rings = root.querySelector('.rings');
  if (rings) fillRings(rings);
  const knob = root.querySelector('.knob');
  if (knob instanceof HTMLElement && !ui.played) { pendulum(knob, Number(knob.dataset.to)); ui.played = true; }
  const hc = root.querySelector('.hc'); if (hc) bindHybridChart(hc, ui.prog2 || []);
  const car = root.querySelector('.carousel'); if (car) parallax(car);
  bindSwipe(root);
  const rc = root.querySelector('#restCard'); if (rc) tickRest();
}

/* ───────── onboarding and "my data" ───────── */
const fld = (name, label, val = '', unit = '', mode = 'decimal', ph = '') => `<label class="fld"><span>${label}</span><div><input name="${name}" value="${esc(val ?? '')}" inputmode="${mode}" placeholder="${esc(ph)}" autocomplete="off">${unit ? `<em>${unit}</em>` : ''}</div></label>`;
function dataForm(first) {
  const p = st.profile || {}; const lastV = (arr, f) => [...arr].filter(f).sort((a, b) => (a.date < b.date ? -1 : 1)).at(-1);
  const bwv = (id) => (first ? '' : lastV(st.tests, (t) => t.ex === id)?.value ?? '');
  const mon = iso(mondayOf(new Date())); const next = iso(addDays(mondayOf(new Date()), 7));
  return `<form id="dataForm" class="form" onsubmit="return false">
    <h3 class="sec">Despre tine</h3>
    <div class="grid2">${fld('name', 'Nume', p.name, '', 'text')}${fld('age', 'Vârsta', p.age, 'ani', 'numeric')}${fld('height', 'Înălțimea', p.height, 'cm', 'numeric')}${fld('weight', 'Greutatea de azi', first ? p.weight : latestKg(st) || '', 'kg')}${fld('hrMax', 'Puls maxim', p.hrMax, 'bpm', 'numeric', 'opțional')}${fld('hrRest', 'Puls de repaus', p.hrRest, 'bpm', 'numeric', 'opțional')}</div>
    ${first ? `<label class="fld"><span>Încep programul</span><div><select name="start"><option value="${mon}">săptămâna asta (luni ${fmtDate(mon)})</option><option value="${next}">de luni, ${fmtDate(next)}</option></select></div></label>` : ''}
    <h3 class="sec">Maximele tale curate</h3><p class="hint">O serie, fără pauză, doar repetări corecte. Lasă gol ce nu știi: le testezi în prima sesiune.</p>
    <div class="grid2">${BW_IDS.map((id) => fld(`bw_${id}`, EX[id].name, bwv(id), 'rep', 'numeric')).join('')}</div>
    <h3 class="sec">Forța: 5 repetări curate</h3><p class="hint">Greutatea cu care faci 5 repetări curate (RPE ~8). Lasă gol: le calibrezi în prima sesiune.</p>
    ${TM_LIFTS.map((id) => { const t = tmInfo(st, id); return `<div class="grid2">${fld(`w_${id}`, EX[id].name, '', 'kg', 'decimal', t.tm ? `TM acum ${t.tm} kg` : '')}${fld(`r_${id}`, 'Repetări', '', 'rep', 'numeric', '5')}</div>`; }).join('')}
    <h3 class="sec">Pragurile pe aparate</h3><p class="hint">Wattajul mediu dintr-un test de 20 de minute la efort maxim constant (pragul = 95%). Lasă gol: testul apare în prima sesiune de intervale pe aparatul respectiv.</p>
    <div class="grid2">${['air', 'row', 'bike'].map((m) => { const f = ftpInfo(st, m); return fld(`ftp_${m}`, MACHINES[m].name, '', 'W', 'numeric', f ? `prag acum ${f.ftp} W` : 'medie 20 min'); }).join('')}${fld('vt1', 'Puls VT1 (testul vorbirii)', first ? '' : hrInfo(st).vt1 || '', 'bpm', 'numeric', 'opțional')}</div>
    <button class="btn gold wide mt16" data-a="${first ? 'start' : 'saveData'}">${first ? 'Construiește-mi programul' : 'Salvează'}</button></form>`;
}
function readForm() {
  const f = document.getElementById('dataForm'); const g = (n) => f.elements.namedItem(n);
  const v = (n) => { const e = g(n); return e && 'value' in e ? numOr(e.value) : ''; };
  const t = (n) => { const e = g(n); return e && 'value' in e ? String(e.value).trim() : ''; };
  return { v, t };
}
function applyForm(first) {
  const { v, t } = readForm(); const startPick = first ? t('start') : '';
  const d = startPick && startPick < today() ? startPick : today();
  const age = +v('age'); const weight = +v('weight');
  if (!age || age < 14 || age > 80) { toast('Scrie vârsta.'); return false; }
  if (!weight || weight < 40 || weight > 250) { toast('Scrie greutatea în kg.'); return false; }
  const p = st.profile || {};
  st.profile = { ...p, name: t('name') || p.name || '', age, height: +v('height') || p.height || null, weight: p.weight || weight, hrMax: +v('hrMax') || null, hrRest: +v('hrRest') || null, start: first ? startPick || iso(mondayOf(new Date())) : p.start };
  st.body = st.body.filter((b) => b.date !== d); st.body.push({ date: d, kg: weight });
  for (const id of BW_IDS) { const x = +v(`bw_${id}`); if (x > 0 && (first || x !== bwLevel(st, id).base)) { st.tests = st.tests.filter((q) => !(q.ex === id && q.date === d)); st.tests.push({ date: d, ex: id, value: x }); } }
  for (const id of TM_LIFTS) { const w = +v(`w_${id}`); const r = +v(`r_${id}`) || 5; if (w > 0 && r >= 1 && r <= 10) { st.tm = st.tm.filter((q) => !(q.ex === id && q.date === d)); st.tm.push({ date: d, ex: id, value: tmFromSet(w, r) }); } }
  for (const m of ['air', 'row', 'bike']) { const w = +v(`ftp_${m}`); if (w > 20) { st.ftp = st.ftp.filter((q) => !(q.machine === m && q.date === d)); st.ftp.push({ date: d, machine: m, value: Math.round(w * 0.95) }); } }
  const vt = +v('vt1'); if (vt >= 90 && vt <= 200 && vt !== hrInfo(st).vt1) { st.vt1 = st.vt1.filter((q) => q.date !== d); st.vt1.push({ date: d, bpm: vt }); }
  persist(); return true;
}
function onboarding() {
  return `<section class="welcome"><h1>HYBRID <span>//</span> ONE</h1><p>Un singur program, construit din „The Ultimate Hybrid Athlete” de Alex Viada: forță, viteză, putere, rezistență, luptă, hipertrofie și agilitate. Completezi o dată, apoi totul se calculează singur.</p></section>
  <section class="card">${dataForm(true)}</section>
  <section class="card"><h3 class="ct">Ai mai folosit HYBRID?</h3><p class="mut">Scrie codul de legătură din vechiul HYBRID (tabul Operator sau Profil) și îți aduc datele: programul, seriile, TM-urile.</p>${codeForm()}</section>`;
}

function codeForm() {
  return `<div class="row mt8"><div class="in"><input id="linkIn" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX"></div><button class="btn gold" data-a="codeUse" ${ui.cloudBusy ? 'disabled' : ''}>Adu datele</button></div>${ui.cloudErr ? `<p class="note warn">${esc(ui.cloudErr)}</p>` : ''}`;
}
function cloudCard() {
  const code = linkCode(); const info = syncInfo();
  const when = info.at ? new Date(info.at).toLocaleString('ro-RO', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'încă nu';
  const waiting = info.modified > info.pushed;
  return `<section class="card"><h3 class="ct">Legătura cu NUTRIX</h3>
    <p class="mut">Datele se salvează singure în cloud. Codul de mai jos îl lipești <b>o singură dată</b> în NUTRIX (Mai mult → Plan), iar de atunci NUTRIX vede ce antrenamente ai și ce ai făcut.</p>
    <p class="big center mt12" style="font-size:22px;letter-spacing:.08em;font-variant-numeric:tabular-nums">${code ? esc(code) : '…'}</p>
    <button class="btn gold wide" data-a="codeCopy" ${code ? '' : 'disabled'}>Copiază codul</button>
    <p class="hint">Păstrează-l și în Notițe: cu el îți recuperezi datele dacă reinstalezi HYBRID.</p>
    <ul class="levels mt8"><li><span>Ultima salvare în cloud</span><b>${ui.cloudBusy ? 'acum…' : when}</b><small>${waiting ? 'Sunt modificări care așteaptă internetul.' : 'Totul e salvat.'}</small></li></ul>
    ${ui.cloudErr ? `<p class="note warn">${esc(ui.cloudErr)}</p>` : ''}
    <div class="row mt8"><button class="btn grow" data-a="cloudSync" ${ui.cloudBusy ? 'disabled' : ''}>Salvează acum</button><button class="btn ghost" data-a="codeOther">Am alt cod</button></div>
    ${ui.codeOther ? codeForm() : ''}</section>`;
}

/* ───────── COMMAND ───────── */
function ringSvg(cns, mus) {
  const arc = (r, v, cls) => { const len = 2 * Math.PI * r; return `<circle class="trk" cx="100" cy="100" r="${r}"/><circle class="arc ${cls}" cx="100" cy="100" r="${r}" stroke-dasharray="${len.toFixed(1)}" style="stroke-dashoffset:${len.toFixed(1)}" data-len="${len.toFixed(1)}" data-to="${(len * (1 - v / 100)).toFixed(1)}"/>`; };
  const ticks = [0, 90, 180, 270].map((a) => { const r1 = 94, r2 = 103; const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return `<line class="tick" x1="${100 + c * r1}" y1="${100 + s * r1}" x2="${100 + c * r2}" y2="${100 + s * r2}"/>`; }).join('');
  return `<svg class="rg" viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="rgA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB36B"/><stop offset="1" stop-color="#FF4D2E"/></linearGradient><linearGradient id="rgB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF8A3D"/><stop offset="1" stop-color="#5AA9FF"/></linearGradient></defs>
    <circle class="hud" cx="100" cy="100" r="98" stroke-dasharray="54 24"/><circle class="hud2" cx="100" cy="100" r="58"/>${ticks}
    ${arc(88, cns, 'a1')}${arc(74, mus, 'a2')}</svg>`;
}
const HP = { '1w': ['1S', 7, 1], '1m': ['1L', 5, 7], '3m': ['3L', 13, 7], '1y': ['1A', 12, 30] };
function doneMinOn(d) {
  const x = sessionOf(st, d); if (!x) return 0;
  const D = dayFor(st, d); return blocksOf(D).reduce((a, b) => a + (blockDone(b, x) ? blockMin(b, D) : 0), 0);
}
function kcalOn(d) {
  const x = sessionOf(st, d); if (!x) return 0;
  const D = dayFor(st, d); const kg = latestKg(st) || st.profile.weight || 100;
  return Math.round(blocksOf(D).reduce((a, b) => a + (blockDone(b, x) ? blockMin(b, D) * (MET[b.type] || 4) * kg / 60 : 0), 0));
}
function progressSeries(key) {
  const [, n, step] = HP[key]; const end = parseIso(today());
  const sum = (from, len) => { let m = 0; for (let k = 0; k < len; k++) { const d = iso(addDays(from, k)); if (d <= today()) m += doneMinOn(d); } return m; };
  const pts = []; for (let i = n - 1; i >= 0; i--) pts.push(sum(addDays(end, -(i + 1) * step + 1), step));
  const cur = sum(addDays(end, -n * step + 1), n * step); const prev = sum(addDays(end, -2 * n * step + 1), n * step);
  return { pts, delta: prev ? Math.round((cur - prev) / prev * 100) : null };
}
function progressCard() {
  const { pts, delta } = progressSeries(ui.hp); const draw = ui.hpDraw || lastTab !== 'cmd'; ui.hpDraw = false;
  const W = 200, H = 86, max = Math.max(...pts, 1), dx = W / Math.max(1, pts.length - 1);
  const xy = pts.map((v, i) => [+(i * dx).toFixed(1), +(H - 6 - (v / max) * (H - 16)).toFixed(1)]);
  const line = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  const any = pts.some((v) => v > 0);
  const vs = { '1w': 'față de săpt. trecută', '1m': 'față de luna trecută', '3m': 'față de cele 3 luni dinainte', '1y': 'față de anul trecut' }[ui.hp];
  return `<section class="card hp ${draw ? 'draw' : ''}"><div class="hc-h"><span class="hc-t"><i class="hc-ic">${I.an}</i>Progresul tău</span><button class="hc-l" data-a="tab" data-v="an">Vezi tot</button></div>
    <div class="hp-b"><svg class="hp-g" viewBox="-6 -6 ${W + 12} ${H + 12}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="hpF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8A3D" stop-opacity=".16"/><stop offset="1" stop-color="#FF8A3D" stop-opacity="0"/></linearGradient></defs>
      ${any ? `<path class="hp-a" d="${line} L${W} ${H} L0 ${H} Z" fill="url(#hpF)"/><path class="hp-l" d="${line}" pathLength="1"/>${xy.map(([x, y], i) => `<circle class="hp-p" cx="${x}" cy="${y}" r="3.6" style="--i:${i}"/>`).join('')}` : `<path class="hp-0" d="M0 ${H - 6} L${W} ${H - 6}"/>`}</svg>
      <div class="hp-v">${delta == null ? `<b>${pts.reduce((a, b) => a + b, 0)}</b><small>minute de antrenament</small>` : `<b><span data-count="${delta}">${delta}</span>%</b><small>${vs}</small>`}</div></div>
    <nav class="hp-s">${Object.entries(HP).map(([k, [l]]) => `<button data-a="hp" data-v="${k}" aria-pressed="${ui.hp === k}">${l}</button>`).join('')}</nav></section>`;
}
function kcalCard() {
  const days = Array.from({ length: 14 }, (_, i) => iso(addDays(parseIso(today()), i - 13)));
  const vals = days.map(kcalOn); const t = vals[13]; const y = vals[12]; const max = Math.max(...vals, 1);
  const ch = y && t ? Math.round((t - y) / y * 100) : null;
  return `<section class="card kc"><div class="hc-h"><span class="hc-t"><i class="hc-ic fl"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5c.6 3.2 4.8 5.6 4.8 10.6A4.8 4.8 0 017.2 13c0-2.4 1.3-3.6 2.3-4.8.3 1.6 1 2.6 2 3 .4-3.3-.4-6 .5-8.7z"/></svg></i>Calorii</span></div>
    <p class="kc-v"><b data-count="${t}">${t}</b><em>kcal</em></p>
    <p class="kc-d">${ch == null ? (!t && y ? `ieri ${y} kcal` : 'azi, din antrenament') : `${ch >= 0 ? '↑' : '↓'} ${Math.abs(ch)}% <small>față de ieri</small>`}</p>
    <div class="kc-b" aria-hidden="true">${vals.map((v, i) => `<i style="--h:${Math.max(6, Math.round(v / max * 100))}%;--i:${i}" class="${v ? '' : 'z'}"></i>`).join('')}</div></section>`;
}
function readinessRow(R) {
  const r = rhrCheck(st); const pulse = r.today || st.rhr.slice().sort((a, b) => (a.date < b.date ? -1 : 1)).at(-1)?.bpm || null;
  const read = (cls, k, v, u, sub) => `<div class="rd-s ${cls}"><small><i></i>${k}</small><b>${v}<em>${u}</em></b>${sub ? `<span>${sub}</span>` : ''}</div>`;
  return `<section class="rd2"><button class="rd2-m" data-a="cnsInfo" aria-label="Pregătire ${R.overall}%"><small>Pregătire</small><b><span data-count="${R.overall}">${R.overall}</span><em>%</em></b><i class="rd-st">${esc(R.state)}</i><u><s style="--v:${R.overall}%"></s></u></button>
    <div class="rd-3">${read('c', 'SNC', R.cns, '%', '')}${read('m', 'Muscular', R.musc, '%', '')}${read(`p ${r.alert ? 'warn' : ''}`, 'Puls repaus', pulse ?? '—', pulse ? ' bpm' : '', r.base ? `media ${r.base}` : '')}</div></section>`;
}
function execCard() {
  const ex = weekExec();
  const row = (k, label) => `<li><span>${label}</span><u><s style="--v:${ex[k] ?? 0}%"></s></u><b>${ex[k] == null ? '—' : `<i data-count="${ex[k]}">${ex[k]}</i>%`}</b></li>`;
  return `<section class="card exw"><div class="ch"><h3 class="ct">Execuția săptămânii</h3><small>din planul de până azi</small></div><ul class="xl">${row('str', 'Forță')}${row('end', 'Anduranță')}${row('spd', 'Viteză')}${row('cond', 'Condiție')}</ul></section>`;
}
function viewCommand() {
  const R = readiness(st); const bal = loadBalance(st); const D = dayFor(st, today()); const s = sessionOf(st, today());
  const r = rhrCheck(st); const p = st.profile;
  const part = D.rest ? null : ['am', 'pm'].find((k) => D[k].length && !partDone(D, s, k));
  const now = parseIso(today()); const dname = DAY_NAMES[DAY_KEYS[(now.getDay() + 6) % 7]];
  const top = `<header class="h-top"><div class="h-id"><span class="wm">HYBRID</span><p class="h-q">${esc(quoteFor(today()))}</p></div><div class="h-btns"><button class="h-me" data-a="tools" aria-label="Unelte">${I.timer}</button><button class="h-me" data-a="tab" data-v="me" aria-label="Operator">${esc((p.name || 'O').trim().charAt(0).toUpperCase())}</button></div></header>
    <section class="h-hi"><p>${dname}, ${fmtDate(today())}</p></section>`;
  const phases = part ? D[part].length : 0;
  const intens = (list) => (D.easy ? 'ușor' : list.some((b) => b.type === 'fight' || b.type === 'drills' || (b.type === 'cardio' && HARD.has(b.kind)) || (b.type === 'steps' && b.kind !== 'care')) ? 'intensitate mare' : list.some((b) => b.type === 'lifts') ? 'forță' : list.some((b) => b.type === 'cardio') ? 'anduranță' : 'ușor');
  const todayCard = D.rest
    ? `<p class="td-k">Azi, zi de odihnă</p><h2>Odihnă activă</h2><p class="td-m">${esc(D.focus)}</p><button class="btn inv" data-a="goWorkout">Refacerea ghidată</button>`
    : part
      ? `<p class="td-k">${D.parts?.am && D.shift ? `Azi, ${partName(D, part).toLowerCase()}` : D.am.length && D.pm.length ? `Azi, ${partName(D, part).toLowerCase()}` : 'Azi'}${D.keystone ? ' <em class="key-badge">zi-cheie</em>' : ''}</p><h2>${esc(D.title)}</h2>
        <p class="td-m"><span><b data-count="${partMin(D, part)}">${partMin(D, part)}</b> min</span><span>${intens(D[part])}</span><span>${phases} ${phases === 1 ? 'fază' : 'faze'}</span></p>
        <ol class="route">${D[part].map((b, i) => `<li class="${blockDone(b, s) ? 'ok' : ''}" style="--i:${i}"><i></i><span>${kindOf(b)}</span></li>`).join('')}</ol>
        <button class="btn inv" data-a="startSess" data-v="${part}">${s?.started?.[part] ? 'Continuă antrenamentul' : 'Începe antrenamentul'}</button>`
      : `<p class="td-k">Azi</p><h2>Gata pe azi</h2><p class="td-m">${esc(D.title)}: ziua e completă. Mănâncă, dormi, refă-te.</p><button class="btn inv" data-a="goWorkout">Vezi ziua</button>`;
  const tw = `<section class="today">${todayCard}</section>`;
  const mon = mondayOf(now);
  const week = `<section class="card wk7"><div class="ch"><h3 class="ct">Săptămâna</h3><small>${esc(phase(st).info.name)}</small></div><div class="w7">${DAY_KEYS.map((k, i) => {
    const d = iso(addDays(mon, i)); const W = dayFor(st, d); const x = sessionOf(st, d); const cls = d === today() ? 'now' : x?.done ? 'ok' : x?.missed ? 'miss' : d < today() ? 'past' : '';
    return `<button class="w7d ${cls} ${W.rest ? 'rest' : ''} ${x?.done ? 'ok' : ''}" data-a="openDay" data-v="${d}" style="--i:${i}"><small>${DAY_NAMES[k].slice(0, 2)}</small><i>${x?.done ? I.check : String(parseIso(d).getDate())}</i><span>${W.rest ? 'Odihnă' : esc(W.title)}</span></button>`;
  }).join('')}</div></section>`;
  const duo = `<div class="ha-duo">${progressCard()}${kcalCard()}</div>`;
  const brief = D.rest ? '' : `<section class="card brief"><div class="ch"><h3 class="ct">Planul zilei</h3><small>${partMin(D, 'am') + partMin(D, 'pm')} min</small></div>
    ${D.replaced ? `<p class="note warn">Planul inițial era „${esc(D.replaced)}”. <button class="linkbtn" data-a="keepPlan">Fac totuși sesiunea</button></p>` : ''}
    ${['am', 'pm'].filter((k) => D[k].length).map((k) => `<p class="eyebrow">${partName(D, k)}${partDone(D, s, k) ? ' · gata' : ''}</p><ol class="tl">${D[k].map((b, i) => {
      const done = blockDone(b, s);
      return `<li class="${done ? 'done' : ''}" style="--i:${i}"><span class="tl-d">${done ? I.check : 'ABCDEF'[i]}</span><div><small>${kindOf(b)}</small><b>${esc(blockTitle(b, D)[0])}</b></div><em>${blockMin(b, D)}′</em></li>`;
    }).join('')}</ol>`).join('')}</section>`;
  const bp = bal ? bal.str : 50;
  const balance = `<section class="card"><h3 class="ct">Balanța ultimelor 7 zile</h3>
    <div class="bal-v big2"><b data-count="${bal ? bal.str : 0}">${bal ? bal.str : '—'}</b><span>%</span><i></i><b class="ice" data-count="${bal ? bal.end : 0}">${bal ? bal.end : '—'}</b><span class="ice">%</span></div>
    <div class="bal-l"><span>Forță &amp; putere</span><span>Anduranță &amp; sprint</span></div>
    <div class="bal"><div class="bal-tr"></div><i class="knob" data-to="${bp}" style="left:${ui.played ? bp : 50}%"></i></div>
    <p class="hint">${bal ? `${bal.text} (${bal.strMin} min forță, ${bal.endMin} min anduranță).` : 'Se calculează din ce notezi în ultimele 7 zile.'}</p></section>`;
  const rhr = `<section class="card rhr"><div><h3 class="ct">Puls de dimineață</h3><small>${r.base ? `Media pe 7 zile: ${r.base} bpm${R.rhrPenalty ? ` · azi +${Math.round(R.rhrPenalty / 4)} bpm` : ''}` : `Încă ${r.need} ${r.need === 1 ? 'dimineață' : 'dimineți'} până la media ta`}</small></div><input data-rhr inputmode="numeric" value="${r.today ?? ''}" placeholder="bpm" aria-label="Puls de dimineață"><button class="btn sm" data-a="rhrSave">${r.today ? 'OK' : 'Salvează'}</button></section>`;
  const picked = chosenProgram(st) === 'm2'; const m2 = onM2();
  const goal = m2 ? countdownCard(st, today()) : picked ? startCard(st, today(), PROGRAMS[programOf(st)]?.name || 'programul de acum') : '';
  return top + readinessRow(R) + (m2 ? morningCard(st, today(), ui.amEdit) : lightCard()) + (m2 ? tw + goal : goal + tw) + coachCard() + week + execCard() + duo + brief + balance + (m2 ? '' : rhr);
}
function lightCard() {
  const ph = phase(st); const mon = iso(mondayOf(new Date()));
  if (ph.early) return `<section class="card lightc"><h3 class="ct">Săptămână ușoară</h3><p class="mut">Ai acceptat descărcarea: forța trece pe tehnică, intervalele grele iau pauză. Luni revii la plan.</p><button class="linkbtn" data-a="deloadUndo">Anulează</button></section>`;
  if (ph.taper) return `<section class="card lightc"><h3 class="ct">Săptămâna dinaintea testului</h3><p class="mut">${esc(st.event.name)}, ${fmtDate(st.event.date)}: volum redus, tehnică curată, ca să ajungi proaspăt.</p></section>`;
  const d = deloadSuggest(st); if (!d || ui.deloadNo === mon) return '';
  return `<section class="card lightc"><h3 class="ct">Oboseala se adună</h3><ul class="bul">${d.why.map((w) => `<li>${esc(w)}</li>`).join('')}</ul><p class="hint">Viada: oboseala ascunde forma. O săptămână ușoară acum costă mai puțin decât un bloc stricat.</p><div class="row mt12"><button class="btn" data-a="deloadNo">Nu acum</button><button class="btn gold grow" data-a="deloadYes">Fac săptămâna ușoară</button></div></section>`;
}

/* ───────── ACTIVE SESSION: one focused exercise, the set in big type, steppers, a rest dial ───────── */
const RR = 2 * Math.PI * 92;
function focusLift(b, s) {
  const open = b.list.filter((x) => s.lifts[x.id]?.sets.some((y) => !y.done));
  if (!open.length) return null;
  const pick = open.find((x) => x.id === ui.focusEx);
  if (pick) return pick;
  const first = open[0]; if (!first.ss) return first;
  const doneN = (x) => s.lifts[x.id].sets.filter((y) => y.done).length;
  return open.filter((x) => x.ss === first.ss).reduce((a, x) => (doneN(x) < doneN(a) ? x : a), first);
}
const stepper = (label, path, val, unit, d) => `<div class="stp"><small>${label}</small><div><button data-a="step" data-f="${path}" data-d="${-d}" aria-label="${label} minus ${d}">−</button><label class="stp-v ${String(val ?? '').length > 3 ? 'lg' : ''}"><input data-f="${path}" value="${esc(val ?? '')}" placeholder="0" inputmode="decimal" aria-label="${label}"><em>${unit}</em></label><button data-a="step" data-f="${path}" data-d="${d}" aria-label="${label} plus ${d}">+</button></div></div>`;
function restDial() {
  const left = Math.max(0, Math.ceil((ui.rest.end - Date.now()) / 1000)); const frac = Math.min(1, left / ui.rest.total);
  return `<div class="rdial" id="restCard" role="timer"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="trk" cx="100" cy="100" r="92"/><circle class="rr-arc" cx="100" cy="100" r="92" stroke-dasharray="${RR.toFixed(1)}" style="stroke-dashoffset:${(RR * (1 - frac)).toFixed(1)}"/></svg>
    <div class="rd-in"><small>Pauză</small><b class="rt">${mmss(left)}</b><span>din ${mmss(ui.rest.total)}</span></div>
    <div class="rbtn"><button data-a="restAdd">+30 s</button><button data-a="restSkip">Gata, următoarea</button></div>
    ${bgAsk() ? '<button class="linkbtn rd-bg" data-a="bgAlert">Anunță-mă și când telefonul e blocat</button>' : ''}</div>`;
}
function focusPanel(b, D, s) {
  if (b.type === 'lifts') {
    for (const x of b.list) liftEntry(s, D, x.id);
    const slot = focusLift(b, s); if (!slot) return '';
    const ex = EX[slot.id]; const e = s.lifts[slot.id]; const i = e.sets.findIndex((y) => !y.done); const x = e.sets[i]; const t = liftTarget(st, slot, D.date);
    const p = `lifts.${slot.id}.sets.${i}`; const w = x.w === '' ? e.plan.w ?? '' : x.w; const r = x.r === '' ? e.plan.reps : x.r;
    const resting = ui.rest && ui.rest.date === s.date && b.list.some((q) => q.id === ui.rest.ex);
    const others = b.list.filter((q) => q.id !== slot.id).map((q) => { const sets = s.lifts[q.id].sets; const n = sets.filter((y) => y.done).length;
      return `<button class="fx-o ${n === sets.length ? 'ok' : ''}" data-a="focusEx" data-v="${q.id}"><span>${esc(EX[q.id].name)}</span><i>${sets.map((y) => `<s class="${y.done ? 'on' : ''}"></s>`).join('')}</i></button>`; }).join('');
    return `<div class="fx"><div class="fx-h"><span class="tag">${TYPE[slot.type]}</span>${slot.ss ? `<span class="tag">superset ${slot.ss}</span>` : ''}<button class="linkbtn" data-a="setClock">Cronometrează seria</button><button class="linkbtn" data-a="exHist" data-v="${slot.id}">Istoric</button>${e.sets.some((y) => y.done) || !swapOptions(slot.orig || slot.id, slot.tm).length ? '' : `<button class="linkbtn" data-a="swapOpen" data-v="${slot.id}">Înlocuiește</button>`}</div>
      <h2 class="fx-n">${esc(ex.name)}</h2><p class="fx-s">Seria ${i + 1} <em>din ${e.sets.length}</em></p>
      <p class="fx-t">${t.calib ? 'Calibrare: 5 repetări curate' : slot.m2 ? `Ținta: ${doseText(slot, t, ex)}` : `Ținta: ${t.sets} × ${t.reps[0]}${t.w ? ` la ${fmtW(t.w, ex)}` : ''}`}</p>${slot.m2 ? `<p class="fx-c">${esc(t.note)}</p>` : ''}
      <div class="fx-in ${wUnit(ex) && ex.m !== 'cm' && ex.m !== 's' ? '' : 'one'}">${wUnit(ex) ? stepper(wUnit(ex)[0], `${p}.w`, w, wUnit(ex)[1], slot.m2 ? wUnit(ex)[2] : 2.5) : ''}${ex.m === 'cm' || ex.m === 's' ? '' : stepper(rUnit(ex)[0], `${p}.r`, r, ex.m === 'sec' ? ' s' : '', rUnit(ex)[2])}</div>
      ${effortless(slot) ? '' : `<label class="lbl">Cât de greu a fost (RPE)</label>${rpeSeg(`${p}.rpe`, x.rpe, 6)}`}
      ${resting ? restDial() : `<button class="btn gold wide fx-go" data-a="setDone" data-id="${slot.id}" data-i="${i}">Serie gata</button>`}
      <div class="fx-dots" aria-label="${e.sets.filter((y) => y.done).length} serii din ${e.sets.length}">${e.sets.map((y, k) => `<s class="${y.done ? 'on' : k === i ? 'now' : ''}"></s>`).join('')}</div>
      ${others ? `<div class="fx-os">${others}</div>` : ''}</div>`;
  }
  if (b.type === 'bw') {
    for (const id of b.ids) bwEntry(s, id);
    const open = b.ids.filter((id) => s.bw[id].sets.some((y) => !y.done)); if (!open.length) return '';
    const id = open.includes(ui.focusEx) ? ui.focusEx : open[0]; const e = s.bw[id]; const i = e.sets.findIndex((y) => !y.done); const x = e.sets[i];
    const test = e.mode !== 'train' && i === 0; const resting = ui.rest && ui.rest.date === s.date && b.ids.includes(ui.rest.ex);
    const others = b.ids.filter((q) => q !== id).map((q) => { const sets = s.bw[q].sets; const n = sets.filter((y) => y.done).length;
      return `<button class="fx-o ${n === sets.length ? 'ok' : ''}" data-a="focusEx" data-v="${q}"><span>${esc(EX[q].name)}</span><i>${sets.map((y) => `<s class="${y.done ? 'on' : ''}"></s>`).join('')}</i></button>`; }).join('');
    return `<div class="fx"><div class="fx-h"><span class="tag">${test ? 'TEST' : 'BW'}</span><button class="linkbtn" data-a="setClock">Cronometrează seria</button><button class="linkbtn" data-a="exHist" data-v="${id}">Istoric</button></div>
      <h2 class="fx-n">${esc(EX[id].name)}</h2><p class="fx-s">${test ? 'Maxim' : `Seria ${i + 1}`} <em>din ${e.sets.length}</em></p>
      <p class="fx-t">${test ? 'O serie, fără pauză, doar repetări corecte' : `Ținta: ${e.per ?? '—'} repetări`}</p>
      <div class="fx-in one">${stepper('Repetări', `bw.${id}.sets.${i}.r`, x.r === '' && !test ? e.per : x.r, '', 1)}</div>
      ${resting ? restDial() : `<button class="btn gold wide fx-go" data-a="bwDone" data-id="${id}" data-i="${i}">Serie gata</button>`}
      <div class="fx-dots">${e.sets.map((y, k) => `<s class="${y.done ? 'on' : k === i ? 'now' : ''}"></s>`).join('')}</div>
      ${others ? `<div class="fx-os">${others}</div>` : ''}</div>`;
  }
  return '';
}
function renderSession() {
  if (!ui.session) { sessEl.hidden = true; sessEl.innerHTML = ''; document.body.classList.remove('in-session'); return; }
  const { date, part } = ui.session; const D = dayFor(st, date); const s = ensureSess(date); const list = D[part];
  const cur = list.findIndex((b) => !blockDone(b, s));
  const n = st.sessions.filter((x) => x.done && x.date >= (st.profile.start || '') && x.date < date).length + 1;
  const started = s.started?.[part] || Date.now();
  for (const q of list) { if (q.type === 'lifts') q.list.forEach((x) => liftEntry(s, D, x.id)); if (q.type === 'bw') q.ids.forEach((id) => bwEntry(s, id)); }
  const T = partTiming(list, s, part, (b) => blockMin(b, D)); const ton = sessionTonnage(s);
  const totalSets = list.reduce((a, b) => a + (b.type === 'lifts' ? b.list.reduce((q, x) => q + (s.lifts[x.id]?.sets.length ?? x.sets), 0) : b.type === 'bw' ? b.ids.reduce((q, id) => q + (s.bw[id]?.sets.length ?? 0), 0) : 0), 0);
  const rail = list.map((b, i) => { const r = T?.rows[i]; const st8 = i < cur || cur < 0 ? 'ok' : i === cur ? 'now' : '';
    return `<li class="${st8}" style="--w:${blockMin(b, D)}"><i></i><b>${'ABCDEF'[i]}</b><span>${kindOf(b)}</span><small>${r?.real != null ? `${r.real}′ din ${r.plan}′` : `${blockMin(b, D)}′`}</small></li>`; }).join('');
  const b = cur >= 0 ? list[cur] : null;
  const focus = b ? focusPanel(b, D, s) : '';
  const [title, sub] = b ? blockTitle(b, D) : ['', ''];
  const curCard = b ? `<section class="sblk cur" data-k="${b.key}"><p class="sb-k">Faza ${'ABCDEF'[cur]}, ${kindOf(b).toLowerCase()}</p><p class="sb-t">${esc(title)}</p><p class="sb-u">${esc(sub)}</p>
      ${focus || bodyOf(b, D, s)}${focus ? `<details class="cue sb-all"><summary>Toate seriile din fază</summary>${bodyOf(b, D, s)}</details>` : ''}</section>` : '';
  const nb = cur >= 0 ? list[cur + 1] : null;
  const next = nb ? `<section class="sblk next"><p class="sb-k">Urmează</p><p class="mut">${esc(blockTitle(nb, D)[0])}, ${blockMin(nb, D)} min</p></section>` : '';
  sessEl.hidden = false; document.body.classList.add('in-session');
  sessEl.innerHTML = `<div class="s-wrap"><header class="s-top"><button class="iconbtn" data-a="closeSess" aria-label="Închide">${I.x}</button><div><p>Antrenamentul ${n}, ${partName(D, part).toLowerCase()}</p><h1>${esc(D.title)}</h1></div><button class="iconbtn s-tools" data-a="tools" aria-label="Unelte">${I.timer}</button></header>
    <div class="s-clock"><b id="elapsed">${mmss((Date.now() - started) / 1000)}</b><span>din ${partMin(D, part)} min planificate</span></div>
    <div class="s-live"><div><b>${ton.kg.toLocaleString('ro-RO')}</b><small>kg tonaj</small></div><div><b>${ton.sets}<em>/${totalSets}</em></b><small>serii</small></div><div><b>${ton.reps}</b><small>repetări</small></div></div>
    <ol class="s-rail">${rail}</ol>
    ${curCard}${next}
    ${cur < 0 ? `<section class="sblk done-all"><p class="sb-t">Toate fazele sunt gata</p><p class="mut">${T ? `${T.real} min reale din ${T.plan} planificate.` : ''}</p></section><button class="btn gold wide mt16" data-a="finishPart">Termină sesiunea</button>` : `<button class="linkbtn center-b mt16" data-a="finishPart">Termină mai devreme</button>`}</div>`;
  afterRender(sessEl);
}
setInterval(() => {
  const el = document.getElementById('elapsed'); if (!el || !ui.session) return;
  const s = sessionOf(st, ui.session.date); const t0 = s?.started?.[ui.session.part]; if (t0) el.textContent = mmss((Date.now() - t0) / 1000);
}, 1000);

/* ───────── rest between sets: a liquid that drains left to right ───────── */
function restCard() {
  const left = Math.max(0, Math.ceil((ui.rest.end - Date.now()) / 1000)); const frac = Math.min(1, left / ui.rest.total);
  const txt = `<span class="rl"><small>Temporizator recuperare</small><b class="rt">${mmss(left)}</b></span>`;
  return `<div class="rest" id="restCard" role="timer" aria-live="off"><div class="rbase">${txt}</div><div class="liq" style="clip-path:inset(0 0 0 ${((1 - frac) * 100).toFixed(1)}%)"><div class="rbase dark">${txt}</div></div>
    <div class="rbtn"><button data-a="restAdd">+30s</button><button data-a="restSkip">Următor</button></div><div class="rbar"><i style="transform:scaleX(${frac.toFixed(3)})"></i></div></div>`;
}
let restTimer = null;
function tickRest() {
  clearInterval(restTimer);
  const step = () => {
    const el = document.getElementById('restCard');
    if (!ui.rest || !el) { clearInterval(restTimer); return; }
    const left = Math.max(0, (ui.rest.end - Date.now()) / 1000); const frac = Math.min(1, left / ui.rest.total);
    el.querySelectorAll('.rt').forEach((x) => { x.textContent = mmss(Math.ceil(left)); });
    const liq = el.querySelector('.liq'); if (liq instanceof HTMLElement) liq.style.clipPath = `inset(0 0 0 ${((1 - frac) * 100).toFixed(1)}%)`;
    const bar = el.querySelector('.rbar i'); if (bar instanceof HTMLElement) bar.style.transform = `scaleX(${frac.toFixed(3)})`;
    const arc = el.querySelector('.rr-arc'); if (arc instanceof SVGElement) arc.style.strokeDashoffset = (RR * (1 - frac)).toFixed(1);
    el.classList.toggle('warn', left > 0 && left <= 5);
    if (left <= 0) { clearInterval(restTimer); endRest(el); }
  };
  step(); restTimer = setInterval(step, 100);
}
function endRest(el, quiet = false) {
  const ex = ui.rest?.ex; ui.rest = null; saveLive();
  if (!quiet) { beep(880, 0.18); buzz([60, 40, 60]); haptic(20); }
  el.classList.add('end');
  setTimeout(() => {
    el.classList.add('gone');
    setTimeout(() => {
      el.remove();
      if (ui.session) { renderSession(); return; }
      const host = document.querySelector(`.ex[data-ex="${ex}"]`) || el.parentElement;
      const next = (host?.closest('.sblk, .blk-b') || document).querySelector('.set:not(.ok)');
      next?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'center' });
    }, calm() ? 0 : 380);
  }, calm() ? 0 : 520);
}
const restAfter = (id) => (!ui.session && ui.rest && ui.rest.ex === id && ui.rest.date === logDate() ? restCard() : '');

/* ───────── block bodies (shared by the workout tab and the active session) ───────── */
const rpeSeg = (path, val, from = 5) => `<div class="seg" role="group" aria-label="RPE">${Array.from({ length: 11 - from }, (_, i) => from + i).map((v) => `<button data-a="seg" data-f="${path}" data-v="${v}" aria-pressed="${+val === v}">${v}</button>`).join('')}</div>`;
const ynSeg = (path, val) => `<div class="seg" role="group"><button data-a="seg" data-f="${path}" data-v="true" aria-pressed="${val === true}">Da</button><button data-a="seg" data-f="${path}" data-v="false" aria-pressed="${val === false}">Nu</button></div>`;
const inp = (path, val, ph, unit = '', mode = 'decimal') => `<label class="in"><input data-f="${path}" value="${esc(val ?? '')}" placeholder="${esc(ph)}" inputmode="${mode}" aria-label="${esc(ph)}">${unit ? `<em>${unit}</em>` : ''}</label>`;
const ii = (path, val, ph, mode = 'decimal', w = 3) => `<input class="ii" data-f="${path}" value="${esc(val ?? '')}" placeholder="${esc(ph)}" inputmode="${mode}" aria-label="${esc(ph)}" style="width:${w + 0.6}ch">`;
const num1 = (v) => String(v).replace('.', ',');
const fmtW = (w, ex) => (ex.m === 'help' ? (w === 0 || w === '0' ? 'fără ajutor' : w == null || w === '' ? '—' : `${num1(w)} kg ajutor`) : w == null || w === '' ? '—' : ex.m === 'cm' || ex.m === 's' ? `${num1(w)} ${ex.m}` : `${w} kg${ex.kind === 'db' ? '/mână' : ''}`);
/* what the two numbers of a set are: only reps, only seconds, a distance, a time, assistance or a load */
const wUnit = (ex) => (ex.m === 'rep' || ex.m === 'sec' ? null : ex.m === 'cm' ? ['Distanța', ' cm', 5] : ex.m === 's' ? ['Timpul', ' s', 0.1] : ex.m === 'help' ? ['Ajutor', ' kg', 2.5] : ['Greutate', ex.kind === 'db' ? ' kg/mână' : ' kg', ex.kind === 'db' ? 2 : 2.5]);
const rUnit = (ex) => (ex.m === 'sec' ? ['Secunde', 's', 5] : ['Repetări', 'rep', 1]);
const effortless = (slot) => slot.m2 && (slot.type === 'pow' || slot.type === 'try');
function doseText(slot, t, ex) {
  const reps = `${t.sets} × ${t.reps[0]}${ex.m === 'sec' ? ' s' : ''}${slot.m2 && slot.max > slot.min ? ` (${slot.min}–${slot.max})` : ''}${slot.per ? ` ${slot.per}` : ''}`;
  return wUnit(ex) && t.w != null && ex.m !== 'cm' && ex.m !== 's' ? `${reps} · ${fmtW(t.w, ex)}` : reps;
}
const TYPE = { me: 'ME', de: 'DE', skill: 'SKILL', hyp: 'HYP', str: 'STR', pow: 'PUTERE', try: 'PROBĂ' };
const setRow = (cls, flashKey, label, inner, action, id, i) => `<div class="set ${cls} ${ui.flash === flashKey ? 'just' : ''}"><button class="chk" data-a="${action}" data-id="${id}" data-i="${i}" aria-label="Serie gata">${CHK}</button><div class="sm"><small>${label}</small><div class="si">${inner}</div></div></div>`;

const m2Steps = (b, D, s) => stepsBody(b, D, s, { running: st.race?.src?.date === D.date && st.race.src.kind === b.kind, contest: !!b.contest });
function bodyOf(b, D, s) { return { event: eventBody, steps: m2Steps, lifts: liftsBody, bw: bwBody, cardio: cardioBody, fight: fightBody, drills: drillsBody, mobility: mobBody, recovery: recBody }[b.type](b, D, s); }
const swapBtn = (slot, doneN) => (doneN || !swapOptions(slot.orig || slot.id, slot.tm).length ? '' : `<button class="linkbtn swp" data-a="swapOpen" data-v="${slot.id}">${slot.orig ? `În loc de ${esc(EX[slot.orig].name)} · schimbă` : 'Înlocuiește exercițiul'}</button>`);
function swapSheet(id) {
  const D = dayFor(st, logDate()); const slot = slotOf(D, id); if (!slot) return;
  const orig = slot.orig || slot.id; const used = new Set(blocksOf(D).filter((b) => b.type === 'lifts').flatMap((b) => b.list.map((x) => x.id)));
  const opts = [orig, ...swapOptions(orig, slot.tm)].filter((k) => k === id || k === orig || !used.has(k));
  const tierOf = (k) => EX[k].tier || 'f';
  const byTier = ['p', 's', 'b', 'f'].map((t) => [t, opts.filter((k) => tierOf(k) === t)]).filter(([, l]) => l.length);
  sheet(`<h2>Înlocuiește</h2><p class="mut mt8">${esc(GRP[EX[orig].grp] || '')}: aceeași mișcare, alt exercițiu (cheia mișcărilor din cartea lui Viada). Schimbarea rămâne în toate săptămânile, până o schimbi înapoi.${slot.tm ? ' La un exercițiu cu TM apar doar variante primare sau sprijinite, iar noul exercițiu se calibrează la prima sesiune.' : ''}</p>
    ${byTier.map(([t, l]) => `<h4 class="sub">${TIER[t]}</h4><ul class="swl">${l.map((k) => `<li><button class="${k === id ? 'on' : ''}" data-a="swapPick" data-id="${orig}" data-v="${k}"><b>${esc(EX[k].name)}</b><small>${esc(EX[k].muscle)}${k === orig ? ' · din program' : ''}</small></button></li>`).join('')}</ul>`).join('')}`);
}
function setInputs(slot, ex, x, i) {
  const p = `lifts.${slot.id}.sets.${i}`; const W = wUnit(ex); const measured = ex.m === 'cm' || ex.m === 's';
  return `${W ? `${ii(`${p}.w`, x.w, W[1].trim().split('/')[0], 'decimal', 4.6)}<em>${ex.m === 'help' ? 'kg ajutor' : W[1].trim()}${measured ? '' : ' ×'}</em>` : ''}${measured ? '' : `${ii(`${p}.r`, x.r, rUnit(ex)[1], 'numeric', 2)}<em>${rUnit(ex)[1]}</em>`}${effortless(slot) ? '' : `<em>· RPE</em>${ii(`${p}.rpe`, x.rpe, '–', 'decimal', 2)}`}`;
}
function liftsBody(b, D, s) {
  const head = b.m2 ? (b.list.some((x) => x.ss) ? '<p class="hint">Aceeași literă înseamnă pereche: faci câte o serie din fiecare, pe rând, cu pauza scrisă la fiecare.</p>' : '') : `<p class="hint">Pauză: ${b.rest} s la forță, 60–90 s la hipertrofie. Supersetul (A) se face fără pauză între exerciții.</p>`;
  return head + b.list.map((slot) => {
    const ex = EX[slot.id]; const e = s?.lifts?.[slot.id]; const t = liftTarget(st, slot, D.date);
    const sets = e ? e.sets : t.reps.map((r) => ({ w: t.w ?? '', r, rpe: '', done: false }));
    const doneN = sets.filter((x) => x.done).length;
    const target = t.calib ? 'Calibrare · 5 repetări curate' : slot.m2 ? `${doseText(slot, t, ex)} · pauză ${slot.restS >= 120 ? `${num1(slot.restS / 60)} min` : `${slot.restS} s`}` : `${t.sets} × ${t.reps[0]}${slot.max && !slot.tm && slot.max !== t.reps[0] ? `–${slot.max}` : ''} · ${fmtW(t.w, ex)}`;
    return `<div class="ex" data-ex="${slot.id}"><div class="ex-h"><span class="tag ${slot.type}">${TYPE[slot.type]}</span>${slot.ss ? `<span class="tag ss">${slot.m2 ? slot.ss : 'A'}</span>` : ''}<b>${esc(ex.name)}</b><span class="cnt">${doneN} din ${sets.length}</span></div>
      <p class="tgt">${esc(target)}</p><p class="note">${esc(t.note)}</p>
      <details class="cue"><summary>Execuție</summary><p>${esc(ex.cue)}</p></details>
      ${swapBtn(slot, doneN)}
      <div class="sets">${sets.map((x, i) => setRow(x.done ? 'ok' : '', `${slot.id}:${i}`, `Seria ${i + 1}`,
        slot.m2 ? setInputs(slot, ex, x, i) : `${ii(`lifts.${slot.id}.sets.${i}.w`, x.w, 'kg')}<em>kg ×</em>${ii(`lifts.${slot.id}.sets.${i}.r`, x.r, 'rep', 'numeric', 2)}<em>rep · RPE</em>${ii(`lifts.${slot.id}.sets.${i}.rpe`, x.rpe, '–', 'decimal', 2)}`, 'setDone', slot.id, i)).join('')}</div>${restAfter(slot.id)}</div>`;
  }).join('');
}
function bwBody(b, D, s) {
  return b.ids.map((id) => {
    const e = s?.bw?.[id]; const t = bwTarget(st, id, D.date); const mode = e?.mode || t.mode; const per = e?.per ?? t.per;
    const n = e ? e.sets.length : t.sets;
    const rows = Array.from({ length: n }, (_, i) => { const x = e?.sets[i] || { r: '', done: false }; const test = mode !== 'train' && i === 0;
      return setRow(x.done ? 'ok' : '', `${id}:${i}`, test ? 'Maxim' : `Seria ${i + 1}`, `${ii(`bw.${id}.sets.${i}.r`, x.r, test ? 'max' : String(per ?? '–'), 'numeric', 3)}<em>repetări</em>`, 'bwDone', id, i); }).join('');
    return `<div class="ex" data-ex="${id}"><div class="ex-h"><b>${esc(EX[id].name)}</b>${t.level ? `<span class="lvl">nivel ${t.level}</span>` : ''}</div>
      <p class="tgt">${mode === 'test' ? 'Test de maxim' : mode === 'check' ? `Verificare + ${n - 1} × ${per}` : `${n} × ${per}`}</p><p class="note">${esc(t.note)}</p>
      <details class="cue"><summary>Execuție</summary><p>${esc(EX[id].cue)}</p></details><div class="sets">${rows}</div>${restAfter(id)}</div>`;
  }).join('');
}
function cardioBody(b, D, s) {
  const t = cardioTarget(st, b, D.date); const r = s?.cardio?.[b.kind] || {}; const p = `cardio.${b.kind}`;
  const watts = t.watts ? (t.watts.length === 3 ? `${t.watts[2]}/${t.watts[1]}/${t.watts[0]}` : `${t.watts[0]}–${t.watts[1]}`) : null;
  const runT = t.test === 'run';
  const heroE = `<div class="eh"><small>${esc(runT ? 'Testul de 12 minute' : t.machineName)}</small><b class="eh-big ${t.structure?.length > 13 ? 'long' : ''}">${esc(runT ? '12 min' : t.test && !t.m2 ? '20 min' : t.structure)}</b>
    <div class="eh-g"><div><small>Țintă</small><b>${t.m2 ? esc(t.goal || (t.kind === 'z2' ? 'ușor' : '—')) : watts ? `${watts}<em> W</em>` : runT ? 'distanța<em> maximă</em>' : t.test ? 'maxim<em> constant</em>' : '—'}</b></div><div><small>Puls</small><b class="hr">${I.heart}${t.hr ? `${t.hr[0]}–${t.hr[1]}` : '—'}</b></div><div><small>Durată</small><b>${t.min}<em> min</em></b></div></div></div>`;
  const pain = t.machine === 'run' && !t.test ? `<label class="lbl">Dureri la genunchi, tibie sau tendon?</label>${ynSeg(`${p}.pain`, r.pain)}` : '';
  const log = t.m2 && t.kind !== 'z2' ? `${fieldsHtml(p, r, t.fields)}${t.test ? '' : `<label class="lbl">Cât de greu (RPE)</label>${rpeSeg(`${p}.rpe`, r.rpe)}`}${pain}`
    : runT
    ? `<div class="row">${inp(`${p}.km`, r.km, 'Distanța în 12 minute', 'km')}</div>`
    : t.test
    ? `<div class="row">${inp(`${p}.avg`, r.avg, 'Wattaj mediu 20 min', 'W', 'numeric')}</div>`
    : ['z2', 'lsd'].includes(b.kind)
      ? `<div class="row">${inp(`${p}.min`, r.min ?? t.min, 'Minute', 'min', 'numeric')}${inp(`${p}.hr`, r.hr, 'Puls mediu', 'bpm', 'numeric')}</div>${b.kind === 'z2' ? `<div class="row mt8">${inp(`${p}.vt1`, r.vt1, 'Pulsul la care încă vorbeai', 'bpm', 'numeric')}</div>` : ''}<label class="lbl">Cât de greu (RPE)</label>${rpeSeg(`${p}.rpe`, r.rpe, 1)}${pain}`
      : `<div class="row">${inp(`${p}.watts`, r.watts, 'Wattaj mediu pe interval', 'W', 'numeric')}</div><label class="lbl">Cât de greu (RPE)</label>${rpeSeg(`${p}.rpe`, r.rpe)}<label class="lbl">Toate intervalele, la fel de puternic?</label>${ynSeg(`${p}.all`, r.all)}${pain}`;
  return `${heroE}<p class="note">${esc(t.note)}</p>${t.how && (t.m2 || !t.test) ? `<p class="hint">${esc(t.how)}</p>` : ''}
    ${itimer(`cardio:${D.date}:${b.kind}`, t.phases, { title: runT ? 'Testul de 12 minute' : t.test && !t.m2 ? 'Test de prag' : t.structure })}
    ${log}<div class="row mt12"><button class="btn ${r.done ? '' : 'gold'} grow" data-a="cardioDone" data-v="${b.kind}">${r.done ? 'Bifat ✓' : 'Bifează'}</button></div>`;
}
function fightBody(b, D, s) {
  const r = s?.fight?.[b.kind] || {};
  const combos = !b.combos.length ? '' : `<h4 class="sub">Combinațiile săptămânii · ${esc(b.theme)}</h4><p class="hint">${esc(b.goal)}</p>
    <ol class="combos">${b.combos.map((x) => `<li><b>${esc(x.c)}</b><small>${esc(x.why)}</small></li>`).join('')}</ol>
    ${b.restrict ? `<h4 class="sub">Sparring cu restricții</h4><ul class="bul">${b.restrict.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    <details class="cue"><summary>Legenda și regulile luptătorului înalt</summary><p>${esc(FIGHT_KEY)}</p><ul class="bul mt8">${TALL_RULES.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details>`;
  return `<ul class="bul">${b.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>${combos}
    <div class="row">${inp(`fight.${b.kind}.min`, r.min ?? b.min, 'Minute', 'min', 'numeric')}</div><label class="lbl">Cât de greu (RPE)</label>${rpeSeg(`fight.${b.kind}.rpe`, r.rpe)}
    <div class="row mt12"><button class="btn" data-a="fightTimer" data-v="${b.kind}">${I.play}${b.phases ? 'Cronometrul' : `Reprize ${b.rounds} × ${b.work / 60}′`}</button><button class="btn ${r.done ? '' : 'gold'} grow" data-a="fightDone" data-v="${b.kind}">${r.done ? 'Bifat ✓' : 'Bifează'}</button></div>`;
}
function drillsBody(b, D, s) {
  const { p, items } = drillItems(st, b.kind, D.date); const r = s?.drills?.[b.kind] || {}; const got = r.items || {};
  return `<p class="note">${p.why.length ? `Rămâi la nivelul ${p.level + 1} (${esc(p.why.join(', '))}).` : p.level < 2 ? `Încă ${p.left} ${p.left === 1 ? 'săptămână' : 'săptămâni'} fără dureri la nivelul ăsta, apoi urci.` : 'Ultimul nivel: calitatea rămâne regula.'} Picioare proaspete, cel mult 3–4 exerciții, oprești la prima aterizare grea.</p>
    ${items.map((x) => `<div class="drill">${hasFigure(`drill:${x.k}`) ? `<div class="dr-fig" aria-hidden="true">${figureFor(`drill:${x.k}`, false)}</div>` : ''}<label class="item"><input type="checkbox" data-a="drillItem" data-k="${b.kind}" data-v="${x.k}" ${got[x.k] ? 'checked' : ''}><span><b>${esc(x.t)}</b><small><em class="cat">${esc(PLYO_CAT[x.cat] || '')}</em> ${esc(x.d)}</small></span></label>${guideHtml(x.k, x.t, ui.dg[x.k] ?? null, ui.dgOpen.has(x.k))}${x.sets ? itimer(`drill:${D.date}:${b.kind}:${x.k}`, drillPhases(x), { title: `${x.sets} × ${x.work} s, pauză ${x.rest} s` }) : ''}</div>`).join('')}
    <label class="item warn"><input type="checkbox" data-a="drillPain" data-k="${b.kind}" ${r.pain ? 'checked' : ''}><span><b>Am simțit dureri</b><small>genunchi, tendoane: nivelul coboară automat 2 săptămâni</small></span></label>
    <button class="btn ${r.done ? '' : 'gold'} wide mt12" data-a="drillDone" data-v="${b.kind}">${r.done ? 'Bifat ✓' : 'Bifează'}</button>`;
}
function eventBody(b, D, s) {
  const done = !!s?.event?.done;
  return `<p class="note">Azi e ${esc(b.name)}. Nimic altceva: încălzire scurtă, apoi tot ce ai. NUTRIX are pentru azi alimentarea de concurs: 1,5 g carbohidrați pe kg pe oră și 800 ml cu 90 de minute înainte, 400 ml cu 30 de minute înainte, 750 ml pe oră.</p>
    <button class="btn ${done ? '' : 'gold'} wide mt12" data-a="eventDone">${done ? 'Bifat ✓' : 'Am terminat testul'}</button>`;
}
/** Stretching and mobility shown in the card: every move animated, and one timer that walks through them. */
function movesHtml(id, moves, date) {
  const phases = moves.flatMap(movePhases).map((p) => ({ ...p, cls: 'easy', fig: figureFor(p.name) }));
  const list = moves.map((m) => `<li class="mv">${hasFigure(m.name) ? `<div class="mv-fig" aria-hidden="true">${figureFor(m.name)}</div>` : ''}<div><b>${esc(m.name)}</b><small>${m.sides ? `${Math.round(m.sec / 2)} s pe fiecare parte` : `${m.sec} s`}${zoneLabel(m.name) ? ` · o simți în ${esc(zoneLabel(m.name))}` : ''}</small><p>${esc(m.cue)}</p></div></li>`).join('');
  return `${itimer(`mv:${date}:${id}`, phases, { title: 'Ghidat, mișcare cu mișcare' })}<ul class="mvs">${list}</ul>`;
}
function mobBody(b, D, s) {
  return `<p class="hint">Flow ghidat: coloana toracică, șolduri, glezne. Ajută loviturile și schimbările de direcție. Urmărește omulețul: pata care pulsează arată unde trebuie să simți întinderea.</p>${movesHtml('flow', SUNDAY.flow.moves, D.date)}<div class="row mt12"><button class="btn ${s?.mob?.done ? '' : 'gold'} grow" data-a="mobDone">${s?.mob?.done ? 'Bifat ✓' : 'Bifează'}</button></div>`;
}
function recBody(b, D, s) {
  const items = s?.rec?.items || {};
  return b.items.map((id) => {
    const R = SUNDAY[id]; const on = !!items[id];
    const go = id === 'breath' ? `<button class="btn sm" data-a="breath" data-v="478">${I.play}4-7-8</button><button class="btn sm" data-a="breath" data-v="wh">${I.play}Wim Hof</button>`
      : R ? `<button class="btn sm" data-a="recGo" data-v="${id}">${I.play}${Math.round(R.moves.reduce((a, m) => a + m.sec, 0) / 60)} min</button>` : '';
    const title = id === 'breath' ? 'Respirație' : R?.title || id;
    const how = R && R.moves.some((m) => hasFigure(m.name)) ? `<details class="mvd"><summary>Cum se face · ${R.moves.length} ${R.moves.length === 1 ? 'mișcare' : 'mișcări'}, animate</summary>${movesHtml(id, R.moves, D.date)}</details>` : '';
    return `<div class="recrow"><label class="item"><input type="checkbox" data-a="recItem" data-v="${id}" ${on ? 'checked' : ''}><span><b>${esc(title)}</b></span></label><div class="row">${go}</div>${how}</div>`;
  }).join('') + '<p class="hint">Somn 8–9 ore, mese cu proteine. Odihna e parte din program.</p>';
}

/* ───────── WORKOUT (day + plan) ───────── */
const BI = {
  steps: svg('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 5.6l.9.9L6.6 4.8M4 11.6l.9.9 1.7-1.7M4 17.6l.9.9 1.7-1.7"/>', 'stroke-width="2"'),
  lifts: svg('<path d="M6 7v10M3.5 9.5v5M18 7v10M20.5 9.5v5M6 12h12"/>', 'stroke-width="2"'),
  bw: svg('<circle cx="12" cy="4.5" r="2"/><path d="M12 7v7M7 10l5-2 5 2M9 21l3-7 3 7"/>', 'stroke-width="2"'),
  cardio: svg('<circle cx="14" cy="4" r="2"/><path d="M8 21l3-6 3 2 2 5M6 12l3-4 4 1 3 4 3 1"/>', 'stroke-width="2"'),
  fight: svg('<path d="M7 11V7a2 2 0 014 0v3M11 10V6a2 2 0 014 0v4M15 10V8a2 2 0 014 0v5a7 7 0 01-7 7h-1a6 6 0 01-6-6v-2a2 2 0 014 0"/>', 'stroke-width="2"'),
  drills: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
  mobility: svg('<path d="M6 6l12 12M18 6L6 18"/><circle cx="6" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="18" r="2"/>', 'stroke-width="2"'),
  recovery: svg('<path d="M20 14.5A8 8 0 119.5 4a6.5 6.5 0 0010.5 10.5z"/>', 'stroke-width="2"'),
};
function card(b, D, s) {
  const [title, sub, cls] = blockTitle(b, D); const done = blockDone(b, s); const key = `${D.date}:${b.key}`; const open = ui.open.has(key);
  return `<article class="blk ${cls} ${done ? 'ok' : ''} ${open ? 'open' : ''}"><button class="blk-h" data-a="toggle" data-v="${key}" aria-expanded="${open}"><i class="bi">${BI[b.type] || I.wk}</i><i class="dot">${done ? I.check : ''}</i><div><b>${esc(title)}</b><small>${esc(sub)}</small></div>${I.chev}</button>${open ? `<div class="blk-b">${bodyOf(b, D, s)}</div>` : ''}</article>`;
}
/* 2026-12-16, the athlete: "Log vreau să o redenumești în Plan ... mai organizat, mai plăcut și mai spectaculos".
   Three views under one switch: the day, the week and the program; a view plays its entrance only when it is opened. */
const WK_SEGS = [['day', 'Ziua'], ['week', 'Săptămâna'], ['prog', 'Programul']];
function viewWorkout() {
  const ph = phase(st);
  if (!WK_SEGS.some(([k]) => k === ui.wkSeg)) ui.wkSeg = 'day';
  const idx = (k) => Math.max(0, WK_SEGS.findIndex(([x]) => x === k));
  const play = ui.wkPlay; ui.wkPlay = false; skyPlay = play;
  const seg = `<nav class="tabs2 wk-seg${play ? ' go' : ''}" role="tablist" style="--n:${WK_SEGS.length};--x:${idx(ui.wkSeg)};--from:${idx(ui.wkFrom)}"><i class="t2-ind" aria-hidden="true"></i>${WK_SEGS.map(([k, l]) => `<button role="tab" data-a="wkSeg" data-v="${k}" aria-selected="${ui.wkSeg === k}">${l}</button>`).join('')}</nav>`;
  const wk = weekSummary(st);
  const weeks = ph.weeks || MACRO.weeks; const m2 = !!ph.m2;
  const bar = `<div class="cine-wk" aria-label="Săptămâna ${ph.week} din ${weeks}">${Array.from({ length: weeks }, (_, i) => `<i class="${i + 1 < ph.week ? 'on' : i + 1 === ph.week ? 'now' : ''}" style="--d:${i * 35}ms"></i>`).join('')}</div>`;
  const body = ui.wkSeg === 'prog' ? (chosenProgram(st) === 'm2' ? planPartM2() : planPart()) : ui.wkSeg === 'week' ? weekPart() : dayPart();
  return cineTab('strength', m2 ? (ph.week ? `Săptămâna ${ph.week} din ${weeks}${ph.left < -1 ? ' de după concurs' : ''}` : 'Săptămâna de teste') : `Ciclul ${ph.cycle} · săptămâna ${ph.week} din ${MACRO.weeks}${ph.deload ? ' · descărcare' : ''}`, `Plan <span>//</span> ${esc(ph.info.name)}`,
    [['zile bifate', wk.days, '/7'], ['serii de forță', wk.sets, ''], ['min cardio', wk.easy + wk.hard, '']], bar) + seg + `<div class="wk-panel${play ? ' go' : ''}" style="--dx:${Math.sign(idx(ui.wkSeg) - idx(ui.wkFrom)) * 26}px">${body}</div>`;
}
/** The week: the route of the seven days, what the week asks for and the bodyweight levels. */
const thisMon = () => iso(mondayOf(parseIso(today())));
const shownMon = () => (ui.wkMon && onM2(iso(addDays(parseIso(ui.wkMon), 6))) ? ui.wkMon : thisMon());
function weekPart() {
  const mon0 = shownMon(); const m2 = onM2(iso(addDays(parseIso(mon0), 6)));
  const W = DAY_KEYS.map((k) => dayFor(st, dateOfDay(mon0, k)));
  const total = W.reduce((a, D) => a + partMin(D, 'am') + partMin(D, 'pm'), 0);
  const sessions = W.reduce((a, D) => a + (D.am.length ? 1 : 0) + (D.pm.length ? 1 : 0), 0);
  const keys = W.filter((D) => D.keystone).length; const rest = W.filter((D) => D.rest).length;
  const tile = (v, unit, label, i) => `<div style="--i:${i}"><b>${v}<em>${unit}</em></b><small>${label}</small></div>`;
  const ahead = !m2 && chosenProgram(st) === 'm2' ? `<p class="center mb12"><button class="linkbtn" data-a="m2Open" data-v="0">Vezi ${esc(M2_PROGRAM.name)}, din ${fmtDate(M2_FROM)}</button></p>` : '';
  return `${m2 ? weekNav(st, mon0, today()) + shiftCard(st, mon0) : ahead}<section class="wk-sum">${tile((Math.round(total / 6) / 10).toLocaleString('ro-RO'), ' h', 'de antrenament', 0)}${tile(sessions, '', 'sesiuni', 1)}${tile(keys, '', keys === 1 ? 'zi-cheie' : 'zile-cheie', 2)}${tile(rest, '', rest === 1 ? 'zi liberă' : 'zile libere', 3)}</section>
  ${weekRoute(W)}
  ${m2 ? (weekOf(mon0) >= 0 ? levelsHtml(st, iso(addDays(parseIso(mon0), 6))) : '') : levelsCard(today())}`;
}
function dayPart() {
  const date = curDate(); const D = dayFor(st, date); const s = sessionOf(st, date);
  const mon = mondayOf(parseIso(date)); const m2 = onM2(date); const nav = m2 || (chosenProgram(st) === 'm2' && addDays(mon, 7) >= parseIso(M2_FROM));
  const strip = DAY_KEYS.map((k, i) => { const d = iso(addDays(mon, i)); const x = sessionOf(st, d);
    const key = dayFor(st, d).keystone;
    return `<button data-a="pick" data-v="${d}" aria-pressed="${d === date}" class="${x?.done ? 'done' : ''} ${x?.missed ? 'miss' : ''} ${d === today() ? 'now' : ''} ${key ? 'key' : ''}"${key ? ' aria-label="zi-cheie"' : ''}><small>${DAY_NAMES[k].slice(0, 2)}</small><i>${x?.done ? I.check : parseIso(d).getDate()}</i></button>`; }).join('');
  const all = blocksOf(D); const doneN = all.filter((b) => blockDone(b, s)).length;
  const future = date > today();
  const sec = (label, icon, list) => (list.length ? `<h2 class="part">${icon}<span>${label}</span></h2>${list.map((b) => card(b, D, s)).join('')}` : '');
  const arrow = (d, l, t) => `<button data-a="pick" data-v="${iso(addDays(parseIso(date), d))}" aria-label="${t}" ${iso(addDays(mon, d)) < thisMon() && d < 0 && !m2 ? 'disabled' : ''}>${l}</button>`;
  return `${nav ? `<nav class="m2nav sm">${arrow(-7, '‹', 'Săptămâna dinainte')}<div><b>${fmtDate(iso(mon))} – ${fmtDate(iso(addDays(mon, 6)))}</b></div>${arrow(7, '›', 'Săptămâna următoare')}</nav>` : ''}<nav class="strip" aria-label="Zilele săptămânii">${strip}</nav>
  <div class="dslide ${ui.slide ? `s-${ui.slide}` : ''}">
  <section class="hero">
    <p class="eyebrow">${D.name} ${fmtDate(date)}${D.shift ? `, ${{ 1: 'tura 1', 2: 'tura 2', 3: 'tura de noapte', L: 'liber la serviciu' }[D.shift]}` : ''}</p>
    ${D.keystone ? `<p class="key-line"><em class="key-badge">zi-cheie</em><span>${m2 ? 'O faci odihnit sau o muți.' : 'Cea mai importantă zi a săptămânii: o faci proaspăt sau o muți.'}</span></p>` : ''}
    <h2>${esc(D.title)}</h2><p>${esc(D.focus)}</p>${D.place || D.warm ? `<p class="m2pl">${D.place ? `<span>Unde: <b>${esc(D.place)}</b></span>` : ''}${D.warm ? `<span>Încălzire: <b>${esc(D.warm[0])}</b></span>` : ''}</p>` : ''}
    ${D.cut ? '<p class="note"><button class="linkbtn" data-a="keepPlan">Fac totuși ședința întreagă</button></p>' : ''}
    ${D.replaced ? `<p class="note warn">Planul inițial era „${esc(D.replaced)}”. <button class="linkbtn" data-a="keepPlan">Fac totuși sesiunea</button></p>` : ''}
    ${all.length ? (() => { const mins = partMin(D, 'am') + partMin(D, 'pm'); const next = all.find((b) => !blockDone(b, s)); const f = doneN / all.length;
      return `<div class="d-ring"><div class="dr-c" role="img" aria-label="${doneN} din ${all.length} blocuri"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="bg" cx="32" cy="32" r="27"/><circle class="fg" cx="32" cy="32" r="27" pathLength="100" style="--off:${(100 - f * 100).toFixed(1)}"/></svg><b>${doneN}<em>/${all.length}</em></b></div>
        <dl><div><dt>Durata</dt><dd>${mins} min</dd></div><div><dt>${next ? 'Urmează' : 'Gata'}</dt><dd>${next ? esc(blockTitle(next, D)[0]) : 'toate blocurile'}</dd></div></dl></div>`; })() : ''}
  </section>
  ${sec(partName(D, 'am'), I.sun, D.am)}${sec(partName(D, 'pm'), I.moon, D.pm)}
  ${D.pm.length && D.am.length ? `<p class="hint center">${m2 ? 'Între sală și bicicletă: cel puțin 3 ore și o masă.' : 'Între sesiuni: 6–8 ore și o masă cu proteine și carbohidrați.'}</p>` : ''}
  ${all.length && !future ? `<div class="finish">${s?.done ? `<p class="note good">Ziua e bifată.</p><button class="btn wide" data-a="reopen">Redeschide</button>` : s?.missed ? `<p class="note">Zi ratată.</p><button class="btn wide" data-a="unmiss">Anulează</button>` : `<button class="btn gold wide" data-a="finish">Termină ziua</button><button class="btn ghost wide mt8" data-a="miss">Zi ratată</button>`}</div>` : ''}
  <p class="hint center"><button class="linkbtn" data-a="glossary">Nu știi o abreviere? Vezi ce înseamnă</button></p>
  ${future ? '<p class="hint center">Ziua n-a venit încă: poți vedea ce urmează, notezi în ziua respectivă.</p>' : ''}
  </div>`;
}
function levelsCard(date) {
  const rows = BW_IDS.map((id) => { const L = bwLevel(st, id, date); return `<li><span>${EX[id].name}</span><b>${L.level ?? '—'}</b><small>${L.level ? `peste zi: ${gtgOf(L.level)} × 3–5 serii scurte` : 'test în prima sesiune'}</small></li>`; }).join('');
  return `<section class="card"><div class="ch"><h3 class="ct">Nivelurile săptămânii</h3><small>maxim curat țintă</small></div><ul class="levels">${rows}</ul><p class="hint">„Peste zi” e opțional (grease the groove): serii scurte, departe de cedare, în zilele fără exercițiul respectiv.</p></section>`;
}
function planPart() {
  const ph = phase(st);
  const weeks = Array.from({ length: MACRO.weeks }, (_, i) => { const w = i + 1; return `<i class="${w === ph.week ? 'now' : w < ph.week ? 'past' : ''} ${w % 4 === 0 ? 'dl' : ''}" title="Săptămâna ${w}"></i>`; }).join('');
  const tms = TM_LIFTS.map((o) => st.swaps[o] || o).map((id) => { const t = tmInfo(st, id); return `<li><span>${EX[id].name}</span><b>${t.tm ? `${t.tm} kg` : '—'}</b><small>${t.tm ? `din ${fmtDate(t.from)}${t.bumps ? ` · +${t.bumps} creșteri` : ''}` : 'calibrare în prima sesiune'}</small></li>`; }).join('');
  const ftps = ['air', 'row', 'bike'].map((m) => { const f = ftpInfo(st, m); return `<li><span>${MACHINES[m].name}</span><b>${f ? `${f.ftp} W` : '—'}</b><small>${f ? `din ${fmtDate(f.from)}${f.bumps ? ` · +${f.bumps} × 2%` : ''}` : 'test la prima sesiune de intervale'}</small></li>`; }).join('');
  const hr = hrInfo(st);
  return `<section class="card"><p class="eyebrow">Ciclul ${ph.cycle} · săptămâna ${ph.week} din ${MACRO.weeks}</p><h2>Blocul ${ph.block}: ${esc(ph.info.name)}</h2><p class="mut">${esc(ph.info.focus)}</p>
      <div class="weeks" aria-label="Cele 16 săptămâni">${weeks}</div><p class="hint">Fiecare bloc are 4 săptămâni; a patra e de descărcare și verificare.</p></section>
    ${programCard()}
    <h2 class="part grp">Progresul tău</h2>
    <section class="card"><h3 class="ct">Forța · maxim de lucru (TM)</h3><ul class="levels">${tms}</ul><p class="hint">TM = 96% din maximul estimat dintr-un 5RM curat (p325–328). Crește la începutul fiecărui bloc dacă ai făcut toate seriile la RPE-ul țintă.</p><button class="btn wide mt12" data-a="vmOpen">Calculează TM cu protocolul Viada</button></section>
    <section class="card"><h3 class="ct">Praguri cardio</h3><ul class="levels">${ftps}<li><span>Zona 2 (puls)</span><b>${hr.z2[0]}–${hr.z2[1]}</b><small>${hr.vt1 ? `VT1 ${hr.vt1} bpm` : 'din vârstă; fă testul vorbirii'}</small></li></ul><p class="hint">Pragul crește singur cu 2% după 3 sesiuni la rând mai ușoare decât ținta și scade cu 3% după 2 sesiuni ratate.</p></section>
    ${testsCard(ph)}
    <h2 class="part grp">Ajustări</h2>
    ${swapsCard()}
    <h2 class="part grp">Ghiduri</h2>
    <section class="card"><div class="ch"><h3 class="ct">Abrevieri și termeni</h3><small>${GLOSSARY.reduce((a, g) => a + g.items.length, 0)} explicații</small></div><p class="mut">VT1, MLSS+, ME, DE, RIR, TM, Lower Strength… tot ce scrie în aplicație, explicat pe scurt.</p><button class="btn wide mt12" data-a="glossary">Deschide lista</button></section>
    <section class="card"><div class="ch"><h3 class="ct">Ghidul sporturilor</h3><small>alergare, înot, forță…</small></div><p class="mut">Ce cere fiecare sport unui atlet hibrid: alergare și ultra, powerlifting, ciclism, înot, ruck, strongman, căldură.</p><button class="btn wide mt12" data-a="sports">Deschide ghidul</button></section>
    <section class="card"><details><summary class="ch"><h3 class="ct">Regulile sistemului</h3>${I.chev}</summary><ul class="rules">${RULES.map(([t, d]) => `<li><b>${esc(t)}</b>${esc(d)}</li>`).join('')}</ul><h4 class="sub">Adăugate de HYBRID, nu din carte</h4><ul class="rules added">${ADDED.map(([t, d]) => `<li><b>${esc(t)}</b>${esc(d)}</li>`).join('')}</ul><p class="hint">${esc(SOURCE)}</p></details></section>`;
}
function planPartM2() {
  const d = today();
  return `${roadCard(st, d)}${scoreCard(st, d)}${gatesCard(st, d)}${checkCard(st)}
    <h2 class="part grp">Ghiduri</h2>${guidesCard()}
    <h2 class="part grp">Ajustări</h2>${programCard()}${swapsCard()}
    <section class="card"><div class="ch"><h3 class="ct">Abrevieri și termeni</h3><small>${GLOSSARY.reduce((a, g) => a + g.items.length, 0)} explicații</small></div><button class="btn wide mt12" data-a="glossary">Deschide lista</button></section>`;
}
const STEP_LOAD = { chain: 2.5, circ: 3.5, posts: 2, posts2: 2, care: 0.6, first: 1.5, max: 3, meet: 5, air: 1.5 };
const LOAD = { event: 4, lifts: 3, fight: 2.5, drills: 1, bw: 1, mobility: 0.5, recovery: 0.3 };
const blockLoad = (b) => (b.type === 'steps' ? STEP_LOAD[b.kind] ?? 1 : b.type === 'fight' && b.kind === 'bag' ? 1 : b.type === 'cardio' ? (HARD.has(b.kind) ? 3 : 2) : b.type === 'fight' && b.kind === 'spar' ? 3.5 : LOAD[b.type] ?? 1);
/** The week as a route: one node a day on a drawn line, the day's English name, its sessions as chips and a load bar. */
/* 2026-12-18, the athlete: "evidențiază zilele-cheie și aranjează săptămâna diferit, cu o animație spectaculoasă, rară
   și estetică". The week is a constellation: each day a star, higher and larger the harder the day, the key days the
   brightest. The line draws through it once, each star lights as the line reaches it, a single shooting star closes the
   sequence; the day cards open in the same rhythm. It plays only when the week is opened, never on a re-render. */
let skyPlay = false;
const SKY_W = 340; const SKY_H = 176;
function skyDust() {
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  return Array.from({ length: 46 }, () => [rnd() * SKY_W, rnd() * (SKY_H - 34), rnd() < 0.18 ? 0.9 : 0.5, rnd()]);
}
const SKY_DUST = skyDust();
function weekRoute(W) {
  const t = today();
  const loads = W.map((D) => blocksOf(D).reduce((a, b) => a + blockLoad(b), 0)); const top = Math.max(...loads, 1);
  const step = 1500 / 6;
  const pts = W.map((D, i) => { const v = D.rest ? 0 : loads[i] / top; return { x: 24 + i * ((SKY_W - 48) / 6), y: D.rest ? SKY_H - 40 : SKY_H - 48 - v * 96, v, D, at: 260 + i * step }; });
  const path = pts.map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' ');
  const spark = (q) => `M${q.x} ${q.y - 15}Q${q.x + 1.6} ${q.y - 1.6} ${q.x + 15} ${q.y}Q${q.x + 1.6} ${q.y + 1.6} ${q.x} ${q.y + 15}Q${q.x - 1.6} ${q.y + 1.6} ${q.x - 15} ${q.y}Q${q.x - 1.6} ${q.y - 1.6} ${q.x} ${q.y - 15}Z`;
  const stars = pts.map((q, i) => { const { D } = q; const s = sessionOf(st, D.date); const cls = [D.keystone ? 'key' : '', D.rest ? 'rest' : '', D.date === t ? 'now' : '', s?.done ? 'done' : ''].join(' ');
    const r = D.keystone ? 4.2 : D.rest ? 1.8 : 2.4 + q.v * 1.6;
    return `<g class="sk-st ${cls}" style="--at:${q.at}ms;transform-origin:${q.x.toFixed(1)}px ${q.y.toFixed(1)}px">
      ${D.keystone ? `<circle class="sk-halo" cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="13"/><path class="sk-spark" d="${spark({ x: +q.x.toFixed(1), y: +q.y.toFixed(1) })}"/>` : ''}
      ${D.date === t ? `<circle class="sk-ring" cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${(r + 5).toFixed(1)}"/>` : ''}
      <circle class="sk-core" cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${r.toFixed(1)}"/>
      </g><text class="sk-lb ${cls}" style="--at:${q.at}ms" x="${q.x.toFixed(1)}" y="${SKY_H - 8}" text-anchor="middle">${esc(D.name.slice(0, 2))}</text>`; }).join('');
  const dust = SKY_DUST.map(([x, y, r, k]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" style="--k:${k.toFixed(2)}"/>`).join('');
  const sky = `<div class="sky${skyPlay ? ' go' : ''}"><svg viewBox="0 0 ${SKY_W} ${SKY_H}" role="img" aria-label="Harta săptămânii: ${W.filter((D) => D.keystone).map((D) => D.name).join(' și ') || 'fără'} ${W.filter((D) => D.keystone).length === 1 ? 'e zi-cheie' : 'sunt zile-cheie'}">
    <defs><linearGradient id="skLine" x1="0" x2="1"><stop offset="0" stop-color="#5AA9FF" stop-opacity=".2"/><stop offset=".5" stop-color="#FFB36B" stop-opacity=".75"/><stop offset="1" stop-color="#5AA9FF" stop-opacity=".25"/></linearGradient>
      <radialGradient id="skGlow"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <g class="sk-dust">${dust}</g>
    <path class="sk-line" d="${path}" pathLength="1"/>
    ${stars}
    <path class="sk-meteor" d="M${SKY_W - 40} 8 L${SKY_W - 150} 58" pathLength="1"/></svg>
    <p class="sky-leg"><span class="lg-key">zi-cheie</span><span>cu cât mai sus, cu atât mai grea</span></p></div>`;
  const chip = (b, D) => { const [title] = blockTitle(b, D); return `<i class="rc rc-${b.type === 'cardio' && HARD.has(b.kind) ? 'hard' : b.type}">${BI[b.type] || ''}<span>${esc(title)}</span><em>${blockMin(b, D)}′</em></i>`; };
  const cards = W.map((D, i) => { const s = sessionOf(st, D.date); const state = s?.done ? 'done' : D.date === t ? 'now' : D.date < t ? 'past' : '';
    const mins = partMin(D, 'am') + partMin(D, 'pm');
    return `<li class="wd ${state}${D.rest ? ' rest' : ''}${D.keystone ? ' key' : ''}" style="--at:${pts[i].at}ms">
      <button data-a="goDay" data-v="${D.date}">
        <div class="wd-h"><span class="wd-n">${s?.done ? I.check : esc(D.name.slice(0, 2))}</span><small>${esc(D.name)} ${parseIso(D.date).getDate()}</small>${D.keystone ? '<em class="key-badge">zi-cheie</em>' : ''}${D.date === t ? '<em class="wd-now">azi</em>' : ''}</div>
        <b class="wd-t">${esc(D.title)}</b>
        ${D.keystone && !D.m2 ? '<p class="wd-why">Vii odihnit: somn de 8 ore și carbohidrați la cina de dinainte.</p>' : ''}${D.shift ? `<p class="wd-why">${{ 1: 'tura 1', 2: 'tura 2', 3: 'tura de noapte', L: 'liber' }[D.shift]}</p>` : ''}
        ${D.am.length ? `<div class="rt-p">${D.short && !D.short.am ? '' : `<small>${D.short ? D.short.am : 'AM'}</small>`}${D.am.map((b) => chip(b, D)).join('')}</div>` : ''}
        ${D.pm.length ? `<div class="rt-p">${D.short && !D.short.pm ? '' : `<small>${D.short ? D.short.pm : 'PM'}</small>`}${D.pm.map((b) => chip(b, D)).join('')}</div>` : ''}
        ${D.rest ? '' : `<div class="wd-f"><span>${mins} min</span><div class="rt-l" aria-label="Încărcarea zilei"><s style="--v:${Math.round((loads[i] / top) * 100)}%"></s></div></div>`}
      </button></li>`; }).join('');
  return `<section class="card wroute${skyPlay ? ' go' : ''}"><div class="ch"><h3 class="ct">Harta săptămânii</h3><button class="linkbtn" data-a="glossary">Ce înseamnă?</button></div>${sky}<ol class="wd-grid">${cards}</ol></section>`;
}
function glossaryHtml(q) {
  const n = q.trim().toLowerCase();
  const groups = GLOSSARY.map((g) => [g.group, g.items.filter(([t, d]) => !n || t.toLowerCase().includes(n) || d.toLowerCase().includes(n))]).filter(([, l]) => l.length);
  return groups.length ? groups.map(([g, l]) => `<h4 class="sub">${esc(g)}</h4><dl class="gl">${l.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join('')}</dl>`).join('') : '<p class="empty">Nimic găsit. Încearcă alt cuvânt.</p>';
}
function programCard() {
  const cur = chosenProgram(st); const wait = cur === 'm2' && !onM2();
  return `<section class="card"><div class="ch"><h3 class="ct">Programul</h3><small>${wait ? `până pe ${fmtDate(M2_FROM)}: ${esc(PROGRAMS[programOf(st)]?.name || '')}` : cur === 'm2' ? 'pentru concurs' : 'din cartea lui Viada'}</small></div>
    <ul class="swl"><li><button class="${cur === 'm2' ? 'on' : ''}" data-a="progSet" data-v="m2"><b>${esc(M2_PROGRAM.name)}</b><small>${esc(M2_PROGRAM.lead)}${wait ? ` Începe luni, ${fmtDate(M2_FROM)}.` : ''}</small></button></li>${Object.entries(PROGRAMS).map(([k, P]) => `<li><button class="${k === cur ? 'on' : ''}" data-a="progSet" data-v="${k}"><b>${esc(P.name)}</b><small>${esc(P.lead)}</small></button></li>`).join('')}</ul></section>`;
}
function testsCard(ph) {
  const R = runInfo(st); const ev = st.event;
  const due = ph.deload ? 'Săptămâna asta e de descărcare: momentul bun pentru teste.' : `Următoarea săptămână de test: a ${Math.ceil(ph.week / MACRO.blockLen) * MACRO.blockLen}-a.`;
  return `<section class="card"><div class="ch"><h3 class="ct">Teste</h3><small>la 4 săptămâni</small></div>
    <p class="mut">Viada testează „potențialul unei zile obișnuite”, fără vârf de formă: în săptămâna de descărcare, proaspăt. ${due}</p>
    <ul class="levels mt12">
      <li><span>Alergare 12 min</span><b>${R ? `${R.km} km` : '—'}</b><small>${R ? `prag ${R.thrPace} min/km · VO2 ${R.vvo2Pace}` : 'în săptămâna de descărcare, în locul alergării lungi'}</small></li>
      <li><span>VT1, testul vorbirii</span><b>${hrInfo(st).vt1 ? `${hrInfo(st).vt1} bpm` : '—'}</b><small>în orice sesiune de Zona 2</small></li>
      <li><span>Prag pe aparat</span><b>${['air', 'row', 'bike'].map((m) => ftpInfo(st, m)?.ftp).filter(Boolean).length || '—'}</b><small>20 min × 0,95 sau rampă × 0,78</small></li>
      <li><span>Forță (TM)</span><b>5RM</b><small>urci la o greutate de 5 curate; TM = 96% din maximul estimat</small></li></ul>
    ${paceCard()}
    <details class="cue mt12"><summary>Testul de 12 minute, de mână</summary><p>Încălzire: 6–8 min alergare ușoară, 2 accelerări de 100 m, 3 × (30 s rapid + 1 min mers), 1 min pauză. Apoi 12 minute cât mai departe. Viteza VO2 = km × 5 (km/h); pragul = 88% din ea.</p>
      <div class="row mt8"><label class="in grow"><input data-runkm inputmode="decimal" placeholder="Distanța"><em>km</em></label><button class="btn gold" data-a="runTestSave">Salvează</button></div></details>
    <details class="cue"><summary>Testul vorbirii (VT1), ghidat</summary><p>Alege o frază de 20 de cuvinte (~9 s rostită). Pornești foarte ușor și crești la fiecare 30 s; în fiecare treaptă spui fraza. Pulsul din treapta în care n-a mai ieșit fluent e VT1.</p>
      <div class="row mt8"><select class="sel" data-ttm>${['bike', 'air', 'row', 'run'].map((m) => `<option value="${m}">${MACHINES[m].name}</option>`).join('')}</select><button class="btn" data-a="talkGo">Cronometru</button></div>
      <div class="row mt8"><label class="in grow"><input data-vt1 inputmode="numeric" placeholder="Pulsul VT1"><em>bpm</em></label><button class="btn gold" data-a="vt1Save">Salvează</button></div></details>
    <details class="cue"><summary>Testul în rampă (alternativă la 20 min)</summary><p>Pornești de la 100 W și urci cu 25 W în fiecare minut până nu mai poți ține. Notezi wattajul ultimului minut întreg: pragul = 78% din el.</p>
      <div class="row mt8"><select class="sel" data-rampm>${['air', 'row', 'bike'].map((m) => `<option value="${m}">${MACHINES[m].name}</option>`).join('')}</select><label class="in grow"><input data-rampw inputmode="numeric" placeholder="Ultimul minut"><em>W</em></label><button class="btn gold" data-a="rampSave">Salvează</button></div></details>
    <details class="cue"><summary>Între teste</summary><p>Dacă aceleași sesiuni îți ies repetat mai ușor (puls mai mic, RPE mai mic), HYBRID urcă singur pragul și TM-ul: nu aștepți testul formal. Pragul +2% după 3 sesiuni ușoare, TM la început de bloc.</p></details>
    <h4 class="sub">Test sau selecție</h4><p class="hint">Săptămâna dinaintea datei devine descărcare (taper): volum jos, tehnică curată.</p>
    ${ev ? `<p class="mut">${esc(ev.name)}: ${fmtDate(ev.date)} <button class="linkbtn" data-a="eventClear">Șterge</button></p>` : `<div class="row mt8"><label class="in grow"><input data-evn placeholder="Ce test"></label><select class="sel" data-evt><option value="selection">Selecție</option><option value="endurance">Cursă sau marș lung</option><option value="other">Alt test</option></select></div><div class="row mt8"><input class="sel grow" type="date" data-evd min="${today()}"><label class="in"><input data-evm inputmode="numeric" placeholder="Durata"><em>min</em></label><button class="btn gold" data-a="eventSave">Setează</button></div>`}</section>`;
}
function paceCard() {
  const P = paceChart(st); if (!P) return '';
  return `<details class="cue mt12" open><summary>Ritmurile tale de alergare</summary><p>Din testul de 12 minute, ca procent din pragul tău (Viada: un tabel de la 75 la 125%).</p>
    <ul class="levels pace">${P.map((x) => `<li class="${x.pct === 100 ? 'now' : ''}"><span>${x.pct}%</span><b>${x.pace}<em> min/km</em></b><small>${esc(x.use)}</small></li>`).join('')}</ul></details>`;
}
function vmSheet() {
  const ids = TM_LIFTS.map((o) => st.swaps[o] || o); const v = ui.vm ||= { ex: ids[0], A: '', F: '' };
  if (!ids.includes(v.ex)) v.ex = ids[0];
  sheet(`<h2>Protocolul Viada</h2><p class="mut mt8">Urci la ~75% din cât crezi că e maximul, o greutate pe care ai face-o de ~6 ori cu încă 2 în rezervă: asta e A. HYBRID calculează restul.</p>
    <label class="fld mt12"><span>Exercițiul</span><div><select data-vm="ex">${ids.map((id) => `<option value="${id}" ${id === v.ex ? 'selected' : ''}>${esc(EX[id].name)}</option>`).join('')}</select></div></label>
    <div class="row mt8"><label class="in grow"><input data-vm="A" value="${esc(v.A)}" inputmode="decimal" placeholder="Greutatea A"><em>kg</em></label><label class="in grow"><input data-vm="F" value="${esc(v.F)}" inputmode="numeric" placeholder="Repetări F"><em>rep</em></label></div>
    <div id="vmOut" class="mt12">${vmOut()}</div>`);
}
function vmOut() {
  const v = ui.vm; const ex = EX[v.ex]; const R = viadaMax(+numOr(v.A), +numOr(v.F), ex.inc >= 5 ? 2.5 : ex.inc || 2.5);
  if (!R) return '<p class="hint">Scrie greutatea A.</p>';
  const rows = `<ol class="vm"><li><span>Seria 1: D = A + 10%</span><b>${R.D} kg × 5</b></li><li><span>Seria 2: E = D + 5% din A</span><b>${R.E} kg × maxim</b></li></ol>`;
  if (!R.G) return `${rows}<p class="hint">Fă seria 2 cât de multe repetări curate poți, apoi scrie-le la F.</p>`;
  return `${rows}<ul class="levels mt12"><li><span>Epley</span><b>${R.epley} kg</b></li><li><span>Brzycki</span><b>${R.brz} kg</b></li><li class="now"><span>Maxim estimat</span><b>${R.G} kg</b></li><li class="now"><span>TM (96%)</span><b>${R.tm} kg</b></li></ul>
    <button class="btn gold wide mt12" data-a="vmSave">Salvează TM ${R.tm} kg</button>`;
}
function swapsCard() {
  const list = Object.entries(st.swaps).filter(([o, n]) => EX[o] && EX[n]);
  return `<section class="card"><div class="ch"><h3 class="ct">Cheia mișcărilor</h3><small>${list.length ? `${list.length} ${list.length === 1 ? 'schimbare' : 'schimbări'}` : 'nimic schimbat'}</small></div>
    <p class="mut">Fiecare exercițiu are alternative din aceeași mișcare: primar, secundar, sprijinit, izolat. Le schimbi din sesiune, cu „Înlocuiește”, cât timp n-ai bifat nicio serie.</p>
    ${list.length ? `<ul class="levels mt12">${list.map(([o, n]) => `<li><span>${esc(EX[o].name)}</span><b>${esc(EX[n].name)}</b><small><button class="linkbtn" data-a="swapPick" data-id="${o}" data-v="${o}">Înapoi la original</button></small></li>`).join('')}</ul>` : ''}</section>`;
}

/* ───────── ANALYTICS ───────── */
function viewAnalytics() {
  const R = readiness(st);
  ui.prog2 = progression(st);
  const low = Object.entries(R.groups).sort((a, b) => a[1].r - b[1].r).slice(0, 3);
  const cur = [
    ...TM_LIFTS.map((id) => { const t = tmInfo(st, id); return t.tm ? [`TM · ${EX[id].name}`, `${t.tm}`, 'kg', `din ${fmtDate(t.from)}`] : null; }),
    ...['air', 'row', 'bike'].map((m) => { const f = ftpInfo(st, m); return f ? [`Prag · ${MACHINES[m].name}`, `${f.ftp}`, 'W', `din ${fmtDate(f.from)}`] : null; }),
    ...BW_IDS.map((id) => { const L = bwLevel(st, id); return L.level ? [`Nivel · ${EX[id].name}`, `${L.level}`, 'rep', `săpt. viitoare ${L.next}`] : null; }),
  ].filter((x) => x !== null);
  const kg = [...st.body].sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-30).map((b) => ({ x: fmtDate(b.date), y: +b.kg }));
  const L = bwLevel(st, ui.prog);
  const pts = (L.tests || []).map((t) => ({ x: fmtDate(t.date), y: +t.value }));
  const B = budget(st);
  const kgNow = latestKg(st); const kg0 = [...st.body].sort((a, b) => (a.date < b.date ? -1 : 1))[0]?.kg ?? st.profile.weight;
  return cineTab('endurance', 'Performanță și recuperare', 'Telemetrie', [['SNC pregătit', R.cns, '%'], ['greutate', kgNow, 'kg', 1], ['kg pierduți', Math.max(0, +kg0 - kgNow), 'kg', 1]])
    + `<section class="card"><h3 class="ct">Progres combinat (12 săptămâni)</h3>${hybridChart(ui.prog2)}<p class="hint">Plimbă degetul pe grafic. Forța = media schimbării TM-urilor; anduranța = media schimbării pragurilor pe aparate.</p></section>`
    + `<section class="card"><h3 class="ct">Hartă recuperare operator</h3><div class="heat"><div class="bodies">${bodyFront(R.groups)}${bodyBack(R.groups)}</div>
        <ul class="heat-l">${low.map(([g, x]) => `<li><button data-a="muscleRow" data-v="${g}"><span>${GROUPS[g]}:</span><b>${x.r}% pregătit</b></button></li>`).join('')}<li><button data-a="cnsInfo"><span>SNC:</span><b>${R.cns}% pregătit</b></button></li></ul></div>
        <p class="hint">Atinge o grupă musculară pentru detalii. Estimare din seriile și sesiunile notate.</p></section>`
    + `<section class="card"><h3 class="ct">Date operator</h3>${cur.length ? `<div class="carousel">${cur.map(([t, v, u, sub]) => `<div class="cr"><div class="cr-in"><small>${esc(t)}</small><b>${v}<em> ${u}</em></b><span>${esc(sub)}</span></div></div>`).join('')}</div>` : '<p class="empty">Apar după primele calibrări: TM, praguri și niveluri.</p>'}</section>`
    + `<section class="card"><div class="ch"><h3 class="ct">Greutatea</h3><small>${latestKg(st) ? `${latestKg(st)} kg` : ''}</small></div>${lineChart(kg, { color: '#FF8A3D', unit: ' kg' })}
      <div class="row mt8"><label class="in grow"><input id="kgIn" inputmode="decimal" placeholder="Greutatea de azi"><em>kg</em></label><button class="btn gold" data-a="saveKg">Salvează</button></div></section>`
    + `<section class="card"><div class="ch"><h3 class="ct">Greutatea corpului</h3><select class="sel" data-a="progSel">${BW_IDS.map((id) => `<option value="${id}" ${id === ui.prog ? 'selected' : ''}>${EX[id].name}</option>`).join('')}</select></div>
      ${lineChart(pts, { color: '#5AA9FF', unit: ' rep', step: true })}
      <p class="hint">${L.level ? `Nivelul săptămânii: ${L.level}, săptămâna viitoare ${L.next}. Ritmul tău: ${Math.round(L.rate * 1000) / 10}% pe săptămână, ajustat la fiecare verificare.` : 'Fă testul de maxim ca să apară nivelurile.'}</p></section>`
    + `<section class="card"><div class="ch"><h3 class="ct">Bugetul săptămânii</h3><small>acum · săpt. trecută</small></div>
      <ul class="levels">${Object.keys(BUCKET_NAMES).map((k) => `<li class="${B.over.includes(k) ? 'warn' : ''}"><span>${BUCKET_NAMES[k]}</span><b>${B.cur[k]}</b><small>${B.prev[k]}${B.over.includes(k) ? ` · +${Math.round((B.cur[k] / B.prev[k] - 1) * 100)}%` : ''}</small></li>`).join('')}</ul>
      <p class="hint">Cele cinci găleți ale lui Viada: minute sub VT1, aproape de prag, peste prag, serii de intensitate mare (forță maximă și dinamică, sprinturi, intervale maxime) și repetări eficiente de hipertrofie (~5 pe serie). Niciuna nu crește cu peste 10% pe săptămână: rândurile marcate au trecut. Doza minimă eficientă, plus unu.</p></section>`
    + (onM2() ? '' : doseCard()) + hypCard() + outputCard()
    + tonnageCard()
    + timingCard()
    + exerciseCard()
    + periodCard()
    + histCard();
}
function doseCard() {
  const D = strengthDose(st);
  return `<section class="card"><div class="ch"><h3 class="ct">Doza de forță</h3><small>ultimele 7 zile</small></div>
    <ul class="levels">${D.map((x) => `<li class="${x.ok ? 'now' : ''}"><span>${esc(x.name)}</span><b>${x.heavy} grele · ${x.speed} viteză</b><small>${x.days} ${x.days === 1 ? 'zi' : 'zile'} · țintă: 2 zile, 4–6 grele, 15–20 de viteză</small></li>`).join('')}</ul>
    <p class="hint">Viada: fiecare mișcare de cel puțin 2 ori pe săptămână, o zi grea și una de viteză. „Grele” = repetările la efort maxim, „viteză” = efort dinamic și tehnică.</p></section>`;
}
function hypCard() {
  const H = hypReps(st);
  const lbl = { ok: 'în țintă', low: 'sub țintă', over: 'peste maxim' };
  return `<section class="card"><div class="ch"><h3 class="ct">Hipertrofie pe grupe</h3><small>săptămâna asta</small></div>
    <ul class="levels">${H.map((x) => `<li class="${x.state === 'over' ? 'warn' : x.state === 'ok' ? 'now' : ''}"><span>${esc(x.name)}</span><b>${x.reps}</b><small>${lbl[x.state]}</small></li>`).join('')}</ul>
    <p class="hint">Repetări eficiente: ~4 pe serie la 1 repetare în rezervă. Viada: 32–48 pe grupă pe săptămână, cel mult 70–80. Planul ține cel mult ${HYP_MAX_SETS} serii de hipertrofie pe sesiune, la 8–10 repetări.</p></section>`;
}
function outputCard() {
  const O = outputs(st); const R = runInfo(st);
  return `<section class="card"><div class="ch"><h3 class="ct">Putere absolută și relativă</h3><small>${O.kg ? `${O.kg} kg` : ''}</small></div>
    ${O.rows.length ? `<ul class="levels">${O.rows.map((r) => `<li><span>${esc(r.name)}</span><b>${r.w} W · ${r.wkg ?? '—'} W/kg</b><small>la început ${r.w0} W · ${r.wkg0 ?? '—'} W/kg${r.wkgGoal ? ` · la ${O.goal} kg: ${r.wkgGoal} W/kg` : ''}</small></li>`).join('')}${R ? `<li><span>Alergare, prag</span><b>${R.thrPace} min/km</b><small>VO2 ${R.vvo2Pace} min/km</small></li>` : ''}</ul>` : '<p class="empty">Apare după primul prag pe un aparat.</p>'}
    ${O.run ? `<p class="mut mt8">Alergare: pragul acum ${O.run.pace} min/km.</p>` : ''}
    <div class="row mt12"><label class="in grow"><input data-goalkg inputmode="decimal" value="${esc(st.profile?.goalKg ?? '')}" placeholder="Greutatea țintă"><em>kg</em></label><button class="btn" data-a="goalKgSave">Salvează</button></div>
    <p class="hint">Viada: urmărește wații (absolut) separat de wați pe kg. Dacă wații cresc, programul merge, chiar dacă greutatea îi ascunde. Cât ești greu, alege curse mai plate.</p></section>`;
}
/** How an exercise's history reads: a load, assistance, a distance, a time, repetitions or seconds. */
function histUnit(id, bw) {
  const m = EX[id]?.m;
  if (m === 'help') return { unit: ' kg', what: 'ajutorul de la cea mai grea serie', y: (h) => h.topW, t: (h) => `${fmtW(h.topW, EX[id])} × ${h.topR}` };
  if (m === 'cm' || m === 's') return { unit: ` ${m}`, what: 'cel mai bun rezultat din fiecare sesiune', y: (h) => h.topW, t: (h) => (h.topW ? `${num1(h.topW)} ${m}` : `${h.sets} serii`) };
  if (m === 'sec') return { unit: ' s', what: 'cea mai lungă serie', y: (h) => h.best, t: (h) => `${h.best} s` };
  if (bw || m === 'rep') return { unit: ' rep', what: 'repetări pe sesiune', y: (h) => h.reps, t: (h) => `${h.reps} rep` };
  return { unit: ' kg', what: 'cea mai grea serie din fiecare sesiune', y: (h) => h.topW, t: (h) => `${h.topW} kg × ${h.topR}` };
}
function exHistSheet(id) {
  const H = exerciseHistory(st.sessions, id); const bw = H.some((h) => h.bw); const V = histUnit(id, bw);
  const pts = H.slice(-16).map((h) => ({ x: fmtDate(h.date), y: V.y(h) }));
  const rows = H.slice().reverse().slice(0, 12).map((h) => `<li><span>${fmtDate(h.date)}</span><b>${V.t(h)}</b><small>${h.sets} serii${h.kg ? `, ${h.kg.toLocaleString('ro-RO')} kg tonaj` : ''}</small></li>`).join('');
  sheet(`<h2>${esc(EX[id]?.name || id)}</h2><p class="mut mt8">${H.length ? `${H.length} ${H.length === 1 ? 'sesiune' : 'sesiuni'}, ${V.what}.` : 'Încă nu ai serii bifate la exercițiul ăsta.'}</p>
    ${H.length > 1 ? lineChart(pts, { color: '#FF8A3D', unit: V.unit }) : ''}${rows ? `<ul class="levels xh mt12">${rows}</ul>` : ''}`);
}
function tonnageCard() {
  const W = weeklyTonnage(st.sessions, today(), 8); const max = Math.max(1, ...W.map((w) => w.kg));
  const cur = W.at(-1).kg; const prev = W.at(-2).kg; const diff = prev ? Math.round((cur - prev) / prev * 100) : null;
  const mon = iso(mondayOf(parseIso(today()))); const top = Object.entries(tonnageBetween(st.sessions, mon, today()).byEx).slice(0, 5);
  return `<section class="card ton"><div class="ch"><h3 class="ct">Volum și tonaj</h3><small>kg ridicate pe săptămână</small></div>
    <div class="ton-big"><b data-count="${cur}">${cur.toLocaleString('ro-RO')}</b><em>kg săptămâna asta</em>${diff == null ? '' : `<span class="${diff > 10 ? 'warn' : ''}">${diff > 0 ? '+' : ''}${diff}% față de săptămâna trecută</span>`}</div>
    <div class="ton-b">${W.map((w, i) => `<div><i style="--h:${Math.round(w.kg / max * 100)}%;--i:${i}" class="${i === W.length - 1 ? 'now' : ''}"></i><small>${fmtDate(w.from).split(' ')[0]}</small></div>`).join('')}</div>
    ${top.length ? `<ul class="levels mt12">${top.map(([id, kg]) => `<li><button class="lk" data-a="exHist" data-v="${id}">${esc(EX[id]?.name || id)}</button><b>${kg.toLocaleString('ro-RO')} kg</b></li>`).join('')}</ul>` : '<p class="hint">Tonajul apare după primele serii de forță bifate.</p>'}</section>`;
}
function timingCard() {
  const recent = [...st.sessions].filter((x) => x.done && x.started).sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
  const rows = recent.flatMap((x) => { const D = dayFor(st, x.date); return ['am', 'pm'].filter((k) => x.started?.[k] && D[k].length).map((k) => ({ x, D, k, T: partTiming(D[k], x, k, (b) => blockMin(b, D)) })); }).filter((r) => r.T && r.T.done).slice(0, 6);
  const gaps = recent.flatMap((x) => setIntervals(x));
  const ratio = rows.length ? Math.round(rows.reduce((a, r) => a + r.T.real, 0) / Math.max(1, rows.reduce((a, r) => a + r.T.plan, 0)) * 100) : null;
  return `<section class="card tim"><div class="ch"><h3 class="ct">Timpi reali</h3><small>ultimele sesiuni cronometrate</small></div>
    ${rows.length ? `<div class="pgrid"><div><b>${ratio}</b><em>%</em><small>din timpul planificat</small></div><div><b>${gaps.length ? mmss(avg(gaps)) : '—'}</b><em></em><small>între serii, în medie</small></div><div><b>${rows.length}</b><em></em><small>sesiuni măsurate</small></div></div>
    <ul class="levels mt12">${rows.map((r) => `<li class="${r.T.real > r.T.plan * 1.25 ? 'warn' : ''}"><span>${fmtDate(r.x.date)}, ${esc(r.D.title)}</span><b>${r.T.real}′ <em>din ${r.T.plan}′</em></b></li>`).join('')}</ul>`
    : '<p class="hint">Pornește un antrenament din Acasă: timpul fiecărei faze și pauzele dintre serii se măsoară singure.</p>'}</section>`;
}
function exerciseCard() {
  const ids = trackedExercises(st.sessions).filter((id) => EX[id]);
  if (!ids.length) return '';
  const id = ids.includes(ui.exPick) ? ui.exPick : ids[0]; const H = exerciseHistory(st.sessions, id); const V = histUnit(id, H.some((h) => h.bw)); const last = H.at(-1); const first = H[0];
  return `<section class="card"><div class="ch"><h3 class="ct">Istoric pe exercițiu</h3><select class="sel" data-a="exPick">${ids.map((q) => `<option value="${q}" ${q === id ? 'selected' : ''}>${esc(EX[q].name)}</option>`).join('')}</select></div>
    ${H.length > 1 ? lineChart(H.slice(-16).map((h) => ({ x: fmtDate(h.date), y: V.y(h) })), { color: '#FF8A3D', unit: V.unit }) : ''}
    <ul class="levels"><li><span>Ultima dată, ${fmtDate(last.date)}</span><b>${V.t(last)}</b></li>${H.length > 1 ? `<li><span>Prima dată, ${fmtDate(first.date)}</span><b>${V.t(first)}</b></li>` : ''}<li><span>Sesiuni</span><b>${H.length}</b></li></ul>
    <button class="btn wide mt12" data-a="exHist" data-v="${id}">Toate sesiunile</button></section>`;
}
function periodCard() {
  const P = periodSum(ui.per); const fmtK = (v) => (v >= 10000 ? `${(v / 1000).toFixed(1)}` : String(v));
  const cell = (k, v, unit, label) => `<div><b data-tw="${k}" data-v="${v}">${k === 'vol' ? fmtK(v) : v}</b><em>${k === 'vol' && v >= 10000 ? 't' : unit}</em><small>${label}</small></div>`;
  return `<section class="card per"><div class="ch"><h3 class="ct">Statistici</h3><nav class="pseg" style="--k:${[7, 30, 90].indexOf(ui.per)}">${[7, 30, 90].map((n) => `<button data-a="per" data-v="${n}" aria-pressed="${ui.per === n}">${n} zile</button>`).join('')}<i></i></nav></div>
    <div class="pgrid">${cell('days', P.days, '', 'zile bifate')}${cell('sets', P.sets, '', 'serii de forță')}${cell('vol', P.vol, 'kg', 'volum ridicat')}${cell('cardio', P.cardio, 'min', 'cardio')}${cell('fight', P.fight, 'min', 'luptă')}</div></section>`;
}
function histCard() {
  const F = { all: 'Toate', done: 'Bifate', miss: 'Ratate', arch: 'Arhivă' };
  const list = [...st.sessions].filter((x) => (x.done || x.missed) && (ui.hf === 'arch' ? x.archived : !x.archived) && (ui.hf !== 'done' || x.done) && (ui.hf !== 'miss' || x.missed))
    .sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 30);
  const detail = (x) => {
    const D = dayFor(st, x.date); const real = {};
    for (const k of ['am', 'pm']) { const T = partTiming(D[k], x, k, (b) => blockMin(b, D)); if (T) T.rows.forEach((r) => { if (r.real != null) real[r.key] = r.real; }); }
    const ton = sessionTonnage(x);
    const rows = blocksOf(D).map((b) => `<li class="${blockDone(b, x) ? 'ok' : ''}"><span>${kindOf(b)}</span><b>${esc(blockTitle(b, D)[0])}</b><em>${real[b.key] != null ? `${real[b.key]}′ / ${blockMin(b, D)}′` : `${blockMin(b, D)}′`}</em></li>`).join('')
      + (ton.sets ? `<li><span>Tonaj</span><b>${ton.kg.toLocaleString('ro-RO')} kg</b><em>${ton.sets} serii</em></li>` : '');
    const cv = ['am', 'pm'].map((k) => x.coach?.[k]).filter(Boolean);
    return `<div class="hd"><ul>${rows}</ul>${cv.map((c) => `<p class="hd-c"><b>${esc(c.verdict)}</b> ${esc(c.headline)}</p>`).join('')}<div class="row mt8"><button class="btn sm" data-a="goDay2" data-v="${x.date}">Deschide ziua</button><button class="btn sm" data-a="archSess" data-v="${x.id}">${x.archived ? 'Scoate din arhivă' : 'Arhivează'}</button><button class="linkbtn danger" data-a="delSess" data-v="${x.id}">Șterge</button></div></div>`;
  };
  return `<section class="card hcard"><div class="ch"><h3 class="ct">Istoric</h3><small>glisează spre stânga ca să arhivezi</small></div>
    <nav class="hf">${Object.entries(F).map(([k, l]) => `<button data-a="hf" data-v="${k}" aria-pressed="${ui.hf === k}">${l}</button>`).join('')}</nav>
    ${list.length ? `<ul class="hist2">${list.map((x, i) => `<li class="${x.missed ? 'miss' : ''} ${ui.hOpen === x.id ? 'open' : ''}" style="--i:${Math.min(i, 8)}" data-sw="${x.id}"><div class="hs-bg">${x.archived ? 'Scoate' : 'Arhivează'}</div><div class="hs-fg"><button class="hs-h" data-a="hOpen" data-v="${x.id}"><span>${fmtDate(x.date)}</span><b>${esc(dayFor(st, x.date).title)}</b><small>${x.missed ? 'ratată' : 'bifată'}</small><i class="chev" aria-hidden="true"></i></button>${ui.hOpen === x.id ? detail(x) : ''}</div></li>`).join('')}</ul>` : `<p class="hint">${ui.hf === 'arch' ? 'Arhiva e goală.' : 'Încă nicio zi aici.'}</p>`}</section>`;
}
function tweenPeriod() {
  main.querySelectorAll('.per [data-tw]').forEach((el) => {
    if (!(el instanceof HTMLElement)) return;
    const to = Number(el.dataset.v); const from = Number(el.dataset.from ?? to); if (from === to || calm()) return;
    const big = el.dataset.tw === 'vol' && to >= 10000; const t0 = performance.now();
    const step = (now) => { const k = Math.min(1, (now - t0) / 650); const e = 1 - Math.pow(1 - k, 3); const v = from + (to - from) * e; el.textContent = big ? (v / 1000).toFixed(1) : String(Math.round(v)); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
function bindSwipe(root) {
  root.querySelectorAll('[data-sw]').forEach((li) => {
    if (!(li instanceof HTMLElement)) return; const fg = li.querySelector('.hs-fg'); if (!(fg instanceof HTMLElement)) return;
    let x0 = 0, y0 = 0, dx = 0, on = false, lock = '';
    li.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; on = true; lock = ''; fg.style.transition = 'none'; }, { passive: true });
    li.addEventListener('touchmove', (e) => {
      if (!on) return; const mx = e.touches[0].clientX - x0; const my = e.touches[0].clientY - y0;
      if (!lock) lock = Math.abs(mx) > Math.abs(my) + 4 ? 'x' : Math.abs(my) > 6 ? 'y' : '';
      if (lock !== 'x') return; dx = Math.min(0, mx); fg.style.transform = `translate3d(${dx}px,0,0)`; li.classList.toggle('arm', dx < -90);
    }, { passive: true });
    li.addEventListener('touchend', () => {
      if (!on) return; on = false; fg.style.transition = 'transform .3s var(--ease)';
      if (dx < -90) {
        fg.style.transform = 'translate3d(-110%,0,0)'; haptic(15);
        setTimeout(() => { const x = st.sessions.find((q) => q.id === li.dataset.sw); if (x) { x.archived = !x.archived; persist(); toast(x.archived ? 'Arhivată.' : 'Scoasă din arhivă.'); } collapseUp(li, () => render()); }, 260);
      } else { fg.style.transform = ''; li.classList.remove('arm'); }
    });
  });
}
function muscleSheet(g) {
  const x = readiness(st).groups[g]; if (!x) return;
  const h = x.hours;
  sheet(`<p class="eyebrow">Harta refacerii</p><h2>${GROUPS[g]}</h2><p class="big">${x.r}% <small>pregătit</small></p>
    <p class="mut">${h <= 0 ? 'Refăcut complet.' : `Mai ${h === 1 ? 'este o oră' : `sunt ${h} ore`} până la refacere totală.`}</p>
    ${x.src.length ? `<h3 class="sec">Ce încă se reface</h3><ul class="levels">${x.src.slice(0, 5).map((c) => `<li><span>${esc(c.src)}</span><b>−${c.left}%</b></li>`).join('')}</ul>` : ''}
    <p class="hint">Estimare: fiecare serie notată adaugă oboseală grupelor folosite, care scade liniar în 1–3 zile, după tipul efortului.</p>`);
}

/* ───────── CHALLENGES (races, 30 days, discipline) ───────── */
const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
const zile = (n) => `${n} ${n === 1 ? 'zi' : 'zile'}`;
const appCtx = { get st() { return st; }, persist: () => persist(), render: () => render(), toast: (m) => toast(m), onRace: (run, dur) => raceToSession(run, dur) };
function viewChallenges() {
  const segs = [['races', 'Curse'], ['days', '30 de zile'], ['disc', 'Disciplină']];
  const body = ui.chSeg === 'days' ? daysSeg() : ui.chSeg === 'disc' ? discSeg() : racesSeg();
  const tdy = today(); const nf = st.disc.nofap.start ? nofapDays(st.disc.nofap, tdy) : 0; const dp = st.disc.dopa.started ? dopaStreak(st.disc.dopa, tdy) : 0;
  const active = CHALLENGES.filter((c) => st.chal[c.id] && daysBetween(st.chal[c.id], tdy) < CHALLENGE_DAYS).length;
  return cineTab('fight', 'Curse · 30 de zile · disciplină', 'Provocări', [['zile No Fap', nf, ''], ['zile disciplină', dp, ''], ['provocări active', active, '']]) + `<nav class="tabs2" role="tablist">${segs.map(([k, l]) => `<button role="tab" data-a="chSeg" data-v="${k}" aria-selected="${ui.chSeg === k}">${l}</button>`).join('')}</nav>${body}`;
}
function racesSeg() {
  const run = st.race; const cur = run ? raceById(run.ev) : null;
  const cards = RACES.map((r) => {
    const pb = r.levels.map((_, j) => bestTime(st, r.id, j)); const top = pb.reduce((b, v, j) => (v !== undefined ? j : b), -1); const on = ui.raceOpen === r.id;
    return `<section class="card"><div class="ch"><h3 class="ct">${esc(r.name.replace(/ Simulation$/, ''))}</h3><small>${top >= 0 ? `${LEVEL_NAMES[top]} ${raceTime(pb[top])}` : ''}</small></div><p class="mut">${esc(r.sub)}</p>
      <button class="btn sm mt8" data-a="raceOpen" data-v="${r.id}">${on ? 'Ascunde' : 'Alege nivelul'}</button>
      ${on ? `<p class="hint mt8">${esc(r.note)}</p><ul class="levels">${r.levels.map((l, i) => { const b = bestTime(st, r.id, i); return `<li><span>${ROMAN[i]} · ${esc(l.name)}</span><b>${b !== undefined ? raceTime(b) : ''}</b><button class="btn sm" data-a="raceGo" data-v="${r.id}" data-i="${i}">Start</button></li>`; }).join('')}</ul>` : ''}</section>`;
  }).join('');
  return `${run && cur ? `<button class="btn gold wide mb12" data-a="raceResume">Continuă: ${esc(cur.name)}</button>` : ''}${cards}<p class="hint">Simulări de antrenament. Oprește-te la durere în piept, amețeală sau accidentare.</p>`;
}
function daysSeg() {
  const t = today();
  return CHALLENGES.map((c) => {
    const start = st.chal[c.id];
    if (!start) return `<section class="card"><h3 class="ct">${esc(c.name)}</h3><p class="mut">${esc(c.sub)}</p><button class="btn sm gold mt8" data-a="chStart" data-v="${c.id}">Pornește</button></section>`;
    const days = challengeDays(st, c, start); const n = days.filter(Boolean).length; const day = Math.min(CHALLENGE_DAYS + 1, daysBetween(start, t) + 1); const over = day > CHALLENGE_DAYS;
    return `<section class="card"><div class="ch"><h3 class="ct">${esc(c.name)}</h3><small>${n}/${CHALLENGE_DAYS}</small></div><p class="mut">${over ? 'Încheiată.' : `Ziua ${day}. ${esc(c.sub)}`}</p>
      <div class="dots30">${days.map((d, i) => `<i class="${d ? 'on' : i + 1 === day ? 'now' : ''}"></i>`).join('')}</div>
      <div class="row mt8">${over ? '' : `<button class="btn sm ${days[day - 1] ? '' : 'gold'}" data-a="chTick" data-v="${c.id}">${st.chalManual?.[c.id]?.[t] ? 'Debifează azi' : days[day - 1] ? 'Bifat azi ✓' : 'Bifează azi'}</button>`}<button class="linkbtn" data-a="chStop" data-v="${c.id}">${over ? 'Închide' : 'Oprește'}</button></div></section>`;
  }).join('');
}
function discSeg() {
  const t = today(); const n = st.disc.nofap; const d = st.disc.dopa;
  let nf;
  if (!n.start) nf = `<section class="card"><h3 class="ct">No Fap</h3><p class="mut">Fără pornografie și fără masturbare. Energia merge în antrenament.</p><button class="btn gold sm mt8" data-a="nfStart">Începe de azi</button></section>`;
  else { const days = nofapDays(n, t); const next = nextMilestone(days); const prevM = [...MILESTONES].reverse().find((m) => m <= days) ?? 0;
    nf = `<section class="card"><div class="ch"><h3 class="ct">No Fap</h3><small>record ${zile(Math.max(n.best, days))}</small></div><p class="big">${zile(days)}</p><p class="mut">Următorul prag: ${zile(next)}.</p><div class="meter"><i style="width:${(((days - prevM) / (next - prevM)) * 100).toFixed(1)}%"></i></div>
      <button class="btn sm ghost mt8" data-a="nfReset">${ui.nfArm && Date.now() - ui.nfArm < 4000 ? 'Apasă din nou ca să confirmi' : 'Am cedat, o iau de la capăt'}</button></section>`; }
  let dp;
  if (!d.started) dp = `<section class="card"><h3 class="ct">Dopamine Discipline</h3><p class="mut">Tai plăcerile ieftine. Ziua contează doar dacă ții toate regulile.</p><ul class="bul">${DOPA_RULES.map((r) => `<li>${esc(r.t)}</li>`).join('')}</ul><button class="btn gold sm mt8" data-a="dpStart">Începe de azi</button></section>`;
  else { const kept = d.days[t] || []; const streak = dopaStreak(d, t); const week = Array.from({ length: 7 }, (_, i) => iso(addDays(parseIso(t), i - 6)));
    dp = `<section class="card"><div class="ch"><h3 class="ct">Dopamine Discipline</h3><small>record ${zile(Math.max(dopaBest(d), streak))}</small></div><p class="big">${zile(streak)}</p>
      ${DOPA_RULES.map((r) => `<label class="item"><input type="checkbox" data-a="dpTick" data-v="${r.id}" ${kept.includes(r.id) ? 'checked' : ''}><span><b>${esc(r.t)}</b></span></label>`).join('')}
      <div class="dc-week">${week.map((k) => `<span class="${dopaClean(d, k) ? 'ok' : (d.days[k] || []).length ? 'part' : ''}"><i></i>${dayShort(k)}</span>`).join('')}</div><button class="linkbtn mt8" data-a="dpStop">Oprește</button></section>`; }
  return nf + dp;
}

/* ───────── PROFILE ───────── */
const plate = (n, html, cls = '') => `<section class="card plate ${cls}" style="--pn:${n}">${html}</section>`;
function viewProfile() {
  const p = st.profile; const s = st.settings; const ph = phase(st);
  const tog = (k, l) => `<label class="tog"><input type="checkbox" data-a="setTog" data-v="${k}" ${s[k] ? 'checked' : ''}><span>${l}</span></label>`;
  const day = Math.max(1, daysBetween(p.start, today()) + 1);
  const where = ph.m2 ? `${ph.info.name}, săptămâna ${ph.week} din ${ph.weeks}` : `ciclul ${ph.cycle}, săptămâna ${ph.week}`;
  return cineTab('operator', `Operator, ${where}`, esc(p.name || 'Sportiv'), [['ani', p.age, ''], ['înălțime', p.height || 0, 'cm'], ['greutate', latestKg(st), 'kg', 1]])
    + plate(2, `<ul class="levels"><li><span>Vârsta</span><b>${p.age} ani</b></li><li><span>Înălțimea</span><b>${p.height ? `${p.height} cm` : '—'}</b></li><li><span>Greutatea</span><b>${latestKg(st)} kg</b></li><li><span>Programul</span><b>${ph.m2 ? esc(M2_PROGRAM.short) : `ciclul ${ph.cycle}, săpt. ${ph.week}`}</b><small>${ph.m2 ? where : `început pe ${fmtDate(p.start)}`}</small></li></ul>
      <button class="btn gold wide mt12" data-a="myData">Datele mele: maxime, 5RM, praguri</button>`, 'prof')
    + `<section class="band"><img src="assets/img/op-ridge.jpg" alt="" loading="lazy" decoding="async"><div><small>În program de</small><b data-count="${day}">${day}</b><span>${day === 1 ? 'zi' : 'zile'}</span></div></section>`
    + cloudCard()
    + plate(3, `<h3 class="ct">Unelte</h3><p class="mut">Cronometru, temporizator, intervale, maximul de lucru (1RM) și discurile pe bară.</p><button class="btn gold wide mt12" data-a="tools">Deschide uneltele</button>`)
    + plate(7, `<h3 class="ct">Sunet și vibrații</h3>${tog('sound', 'Sunete la cronometre')}${tog('vibrate', 'Vibrații (pe iPhone, doar iOS 18 sau mai nou)')}
      <div class="row mt12"><button class="btn grow" data-a="bgAlert">${bgState()}</button></div><p class="hint">Pauza și temporizatorul merg mai departe și cu telefonul blocat. Notificarea te anunță când s-au terminat.</p>`)
    + (ph.m2 ? '' : plate(8, `<h3 class="ct">Ciclul</h3><button class="btn wide" data-a="restartCycle">Repornește ciclul de 16 săptămâni de luni</button>`))
    + `<section class="card"><h3 class="ct">Backup</h3><div class="row"><button class="btn grow" data-a="export">Exportă</button><label class="btn grow">Importă<input type="file" accept="application/json" id="impFile" hidden></label></div>
      <button class="linkbtn danger mt16" data-a="reset">Șterge toate datele</button></section>`;
}

/* ───────── sheets, toast, timers ───────── */
function sheet(html) {
  document.getElementById('overlay').innerHTML = `<div class="scrim" data-a="scrim"><div class="sheet" role="dialog" aria-modal="true"><i class="grab"></i><button class="iconbtn sheet-x" data-a="closeSheet" aria-label="Închide">${I.x}</button>${html}</div></div>`;
}
const closeSheet = () => {
  const sc = document.getElementById('overlay').querySelector('.scrim'); if (!sc) return;
  if (calm()) { sc.remove(); return; }
  sc.classList.add('out'); setTimeout(() => sc.remove(), 240);
};
function confirmSheet(title, body, ok, fn) {
  ui.confirmFn = fn;
  sheet(`<h2>${esc(title)}</h2><p class="mut mt8">${esc(body)}</p><div class="row mt16"><button class="btn" data-a="closeSheet">Renunță</button><button class="btn gold grow" data-a="confirmOk">${esc(ok)}</button></div>`);
}
function pickSheet(remote) {
  const n = remote.data.state?.sessions?.length || 0; const when = new Date(+remote.data.savedAt || Date.parse(remote.updated_at)).toLocaleString('ro-RO', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  sheet(`<h2>Ce date păstrezi?</h2><p class="mut mt8">Codul are deja date HYBRID (${n} zile notate, salvate pe ${esc(when)}). Pe telefon sunt ${st.sessions.length} zile notate.</p>
    <div class="mt16" style="display:grid;gap:8px"><button class="btn gold wide" data-a="cloudKeepRemote">Folosesc datele din cod</button><button class="btn wide" data-a="cloudKeepLocal">Păstrez ce e pe telefon</button></div>`);
}
function myDataSheet() { sheet(`<h2>Datele mele</h2><p class="hint">Completezi doar ce s-a schimbat: fiecare valoare nouă devine punctul de plecare de azi.</p>${dataForm(false)}`); }
function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.classList.add('out'), 2200); setTimeout(() => t.remove(), 2600);
}
const blockOf = (type, kind) => blocksOf(dayFor(st, logDate())).find((b) => b.type === type && (kind == null || b.kind === kind));
const fightPhases = (b) => { if (b.phases) return b.phases; const ph = [{ label: 'Pregătește-te', sec: 10, cls: 'rest' }]; for (let i = 1; i <= b.rounds; i++) {
    const sub = b.kind === 'spar' ? (i <= 2 && b.restrict ? b.restrict[i - 1] : 'Liber, cu combinațiile săptămânii') : i === b.rounds ? 'Liber: alegi tu combinațiile' : b.combos[(i - 1) % b.combos.length]?.c || '';
    ph.push({ label: `Repriza ${i}/${b.rounds}`, sec: b.work, cls: 'work', sub }); if (i < b.rounds) ph.push({ label: 'Pauză', sec: b.rest, cls: 'rest' }); } return ph; };
function recTick(id) { const s = ensureSess(); s.rec ||= { items: {} }; s.rec.items ||= {}; s.rec.items[id] = true; persist(); render(); }
const notFuture = () => { if (logDate() > today()) { toast('Notezi în ziua respectivă.'); return false; } return true; };

/* ───────── the contest program: its state, its results ───────── */
const m2State = () => { const M = st.m2 ||= { date: null, gates: [], shifts: {}, am: {} }; M.gates ||= []; M.shifts ||= {}; M.am ||= {}; return M; };
function saveTest(date, ex, value, src = null) { st.tests = st.tests.filter((q) => !(q.ex === ex && q.date === date)); st.tests.push({ date, ex, value, ...(src ? { src } : {}) }); }
/** Results typed inside a day's blocks become tests while the block is ticked, and stop being tests when it is not. */
function saveResults(s, D) {
  if (!D.m2) return;
  const put = (f, v, on) => {
    const ex = f.save || (f.ev && eventOf(f.ev).test); if (!ex) return;
    const x = v === '' || v == null ? null : f.save ? (typeof v === 'number' ? v : toSec(v)) : readResult(f.ev, f.time && typeof v === 'number' ? showResult(f.ev, v) : v);
    if (on && x != null) saveTest(s.date, ex, x, 'm2'); else st.tests = st.tests.filter((q) => !(q.ex === ex && q.date === s.date && q.src === 'm2'));
  };
  for (const b of blocksOf(D)) {
    if (b.type === 'steps') { const e = s.steps?.[b.kind]; for (const x of b.items) for (const f of x.f || []) if (f.ev) put(f, e?.v?.[f.k], !!e?.done); }
    if (b.type === 'cardio') { const e = s.cardio?.[b.kind]; for (const f of cardioTarget(st, b, D.date).fields || []) if (f.ev || f.save) put(f, e?.[f.k], !!e?.done); }
  }
}
/** Ticks a checklist: what was left empty counts as done at the target, so an ordinary day needs one tap. */
function finishSteps(s, D, b, on) {
  const e = s.steps[b.kind] ||= {}; e.done = on; e.at = on ? Date.now() : undefined; e.min = b.min;
  if (on) { e.items = Object.fromEntries(b.items.map((_, i) => [i, true])); e.v ||= {}; const tg = {}; for (const x of b.items) for (const f of x.f || []) if (f.tg) { tg[f.k] = f.tg; if (e.v[f.k] == null || e.v[f.k] === '') e.v[f.k] = f.tg; } if (Object.keys(tg).length) e.tg = tg; }
  if (on && st.race?.src?.date === s.date && st.race.src.kind === b.kind) st.race = null;
  saveResults(s, D);
}
/** The circuit or the chain, timed station by station: the splits go to the day's log. */
function raceToSession(run, dur) {
  if (!run.src) return; const s = ensureSess(run.src.date); const D = dayFor(st, run.src.date); const b = blocksOf(D).find((x) => x.type === 'steps' && x.kind === run.src.kind); if (!b) return;
  const e = s.steps[b.kind] ||= {}; e.v ||= {}; e.splits = run.splits.map((x) => Math.round(x));
  if (b.run.nine) { const [i, j] = b.run.nine; e.v.circ9 = Math.round(run.splits.slice(i, j + 1).reduce((q, x) => q + x, 0)); e.v.all = Math.round(dur); }
  finishSteps(s, D, b, true);
}

/* ───────── live state: the open session, the rest and the tools survive a locked phone or a reload ───────── */
const LIVE = 'hybrid:live';
const exNames = () => Object.fromEntries(Object.entries(EX).map(([k, v]) => [k, v.name]));
const tl = (() => {
  let raw = null; try { raw = JSON.parse(localStorage.getItem(LIVE) || 'null'); } catch { raw = null; }
  const t = raw?.tl || {};
  if (raw?.session?.date === iso() && !sessionOf(st, raw.session.date)?.parts?.[raw.session.part]) ui.session = raw.session;
  if (raw?.rest && raw.rest.end > Date.now() - 60000) ui.rest = raw.rest;
  return { seg: t.seg || 'sw', sw: t.sw?.acc != null ? t.sw : swFresh(), cd: t.cd?.total ? t.cd : cdFresh(60), iv: t.iv?.work ? t.iv : { work: 40, rest: 20, rounds: 8 }, rm: t.rm || { w: '', r: '' }, pl: t.pl || { kg: '' } };
})();
function saveLive() {
  try { localStorage.setItem(LIVE, JSON.stringify({ session: ui.session, rest: ui.rest, tl })); } catch { /* storage full: timers still run in memory */ }
  syncAlarms();
}
const lastAlarm = {};
function alarm(id, at) {
  if (lastAlarm[id] === at) return; lastAlarm[id] = at;
  const body = id === 'rest' ? 'Pauza s-a terminat. Urmează seria.' : 'Temporizatorul s-a terminat.';
  navigator.serviceWorker?.controller?.postMessage({ type: 'alarm', id, at, title: 'HYBRID', body });
}
function syncAlarms() { alarm('rest', ui.rest?.end ?? null); alarm('cd', tl.cd.end ?? null); }
const restAlarm = syncAlarms; const cdAlarm = syncAlarms;
const bgAsk = () => 'Notification' in window && Notification.permission === 'default';
const bgState = () => (!('Notification' in window) ? 'Notificări: indisponibile aici' : Notification.permission === 'granted' ? 'Notificări în fundal: pornite' : Notification.permission === 'denied' ? 'Notificări: blocate în setări' : 'Pornește notificările în fundal');

/* ───────── the coach: a verdict after every session, on Viada's rules ───────── */
const VERDICT = { Solid: 'ok', 'Gata de urcat': 'up', Frânează: 'warn', Parțial: 'mid' };
function coachBody(c, max = 4) {
  return `<div class="co-h"><span class="co-v ${VERDICT[c.verdict] || ''}">${esc(c.verdict)}</span><small>Antrenorul</small></div><p class="co-t">${esc(c.headline)}</p>
    <ul class="co-l">${c.points.slice(0, max).map((x) => `<li class="${x.k}">${esc(x.t)}</li>`).join('')}</ul><p class="co-n"><b>Mai departe</b> ${esc(c.next)}</p>`;
}
function lastReview() {
  const from = iso(addDays(parseIso(today()), -7));
  const x = [...st.sessions].filter((q) => q.coach && q.date >= from).sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  if (!x) return null;
  const c = x.coach.pm || x.coach.am; return c ? { c, date: x.date } : null;
}
function coachCard() {
  const L = lastReview();
  if (!L) return `<section class="card coach"><div class="co-h"><span class="co-v">Antrenorul</span></div><p class="co-t">După fiecare antrenament îți spun ce a mers, unde frânăm și ce urmează.</p><p class="hint">${onM2() ? 'Pe regulile programului: 1–2 repetări în rezervă, alergarea în ritmul probei, genunchiul hotărăște săriturile.' : 'Pe regulile lui Alex Viada: doza minimă eficientă, 1–2 repetări în rezervă, Zona 2 în care poți vorbi.'}</p></section>`;
  return `<section class="card coach"><p class="co-d">${L.date === today() ? 'Azi' : fmtDate(L.date)}</p>${coachBody(L.c, 2)}${L.c.points.length > 2 ? '<button class="linkbtn mt8" data-a="coachAll">Tot ce a spus</button>' : ''}</section>`;
}

/* ───────── tools ───────── */
const TOOL_SEGS = [['sw', 'Cronometru'], ['cd', 'Temporizator'], ['iv', 'Intervale'], ['rm', '1RM'], ['pl', 'Discuri']];
const mmssMs = (ms) => { const t = Math.floor(ms / 100); const sec = Math.floor(t / 10); return `${mmss(sec)}<small>.${t % 10}</small>`; };
function toolsSheet() {
  sheet(`<h2>Unelte</h2><nav class="tseg">${TOOL_SEGS.map(([k, l]) => `<button data-a="toolSeg" data-v="${k}" aria-pressed="${tl.seg === k}">${l}</button>`).join('')}</nav><div id="toolsBody" class="tools">${toolsBody()}</div>`);
}
function paintTools() {
  const b = document.getElementById('toolsBody'); if (!b) return;
  b.innerHTML = toolsBody();
  document.querySelectorAll('.tseg button').forEach((x) => x.setAttribute('aria-pressed', String(x.getAttribute('data-v') === tl.seg)));
}
const tin = (k, v, ph, unit) => `<label class="in"><input data-tool="${k}" value="${esc(v ?? '')}" placeholder="${ph}" inputmode="decimal" aria-label="${ph}">${unit ? `<em>${unit}</em>` : ''}</label>`;
function toolOut() {
  if (tl.seg === 'rm') {
    const R = oneRm(+numOr(tl.rm.w), +numOr(tl.rm.r));
    return R ? `<div class="t-big"><b>${R.rm}</b><em>kg 1RM</em></div><p class="hint">Maximul de lucru (TM, 90%): <b>${R.tm} kg</b>. Formula Brzycki, din seria curată fără grind, cum cere Viada la calibrare.</p><ul class="levels">${R.table.map((x) => `<li><span>${x.p}%</span><b>${x.kg} kg</b></li>`).join('')}</ul>` : '<p class="hint">Greutatea și repetările unei serii curate (1–12 repetări).</p>';
  }
  if (tl.seg === 'pl') {
    const kg = +numOr(tl.pl.kg); if (!kg) return '<p class="hint">Bară olimpică de 20 kg. Scrie greutatea totală.</p>';
    const P = platesFor(kg);
    return P.side.length ? `<p class="hint">Pe fiecare parte (${P.per} kg):</p><div class="plates">${P.side.map((x) => `<i style="--h:${36 + x * 2.2}px">${x}</i>`).join('')}</div>${P.rest ? `<p class="note warn">Rămân ${P.rest} kg care nu se pot pune cu discurile obișnuite.</p>` : ''}` : '<p class="hint">Doar bara (20 kg).</p>';
  }
  return '';
}
function toolsBody() {
  if (tl.seg === 'sw') {
    const ms = swElapsed(tl.sw);
    return `<div class="t-clock" data-tc="sw">${mmssMs(ms)}</div>
      <div class="row"><button class="btn gold grow" data-a="swGo">${tl.sw.start ? 'Oprește' : ms ? 'Continuă' : 'Pornește'}</button><button class="btn grow" data-a="${tl.sw.start ? 'swLap' : 'swReset'}">${tl.sw.start ? 'Tur' : 'Resetează'}</button></div>
      ${tl.sw.laps.length ? `<ul class="levels mt12">${tl.sw.laps.map((t, i) => `<li><span>Tur ${i + 1}</span><b>${mmss(Math.floor((t - (tl.sw.laps[i - 1] || 0)) / 1000))}</b><small>${mmss(Math.floor(t / 1000))}</small></li>`).reverse().join('')}</ul>` : '<p class="hint">Pentru izometrii, timp sub tensiune sau o rundă. Merge mai departe și cu telefonul blocat.</p>'}`;
  }
  if (tl.seg === 'cd') {
    const left = cdLeft(tl.cd);
    return `<div class="t-clock ${tl.cd.end ? 'run' : ''}" data-tc="cd">${mmss(Math.ceil(left))}</div>
      <div class="chips">${[30, 45, 60, 90, 120, 180, 300].map((x) => `<button data-a="cdSet" data-v="${x}" aria-pressed="${tl.cd.total === x}">${x < 60 ? `${x} s` : x % 60 ? `${Math.floor(x / 60)}:30 min` : `${x / 60} min`}</button>`).join('')}</div>
      <div class="row mt12"><button class="btn" data-a="cdAdd" data-v="-15">−15 s</button><button class="btn gold grow" data-a="cdGo">${tl.cd.end ? 'Pauză' : left < tl.cd.total ? 'Continuă' : 'Pornește'}</button><button class="btn" data-a="cdAdd" data-v="15">+15 s</button></div>
      <button class="linkbtn mt12" data-a="cdReset">Resetează</button>`;
  }
  if (tl.seg === 'iv') {
    const { work, rest, rounds } = tl.iv; const total = 10 + rounds * work + (rounds - 1) * rest;
    return `<div class="chips">${[['EMOM 10', '60/0/10'], ['Tabata', '20/10/8'], ['30/30 × 10', '30/30/10'], ['40/20 × 8', '40/20/8'], ['Reprize 3′/1′', '180/60/5']].map(([l, v]) => `<button data-a="ivPreset" data-v="${v}" aria-pressed="${`${work}/${rest}/${rounds}` === v}">${l}</button>`).join('')}</div>
      <div class="row mt12">${tin('ivWork', work, 'Lucru', 's')}${tin('ivRest', rest, 'Pauză', 's')}${tin('ivRounds', rounds, 'Runde', '×')}</div>
      <p class="hint">${rounds} runde, ${mmss(total)} în total, cu 10 s de pregătire.</p><button class="btn gold wide mt12" data-a="ivGo">Pornește intervalele</button>`;
  }
  if (tl.seg === 'rm') return `<div class="row">${tin('rmW', tl.rm.w, 'Greutate', 'kg')}${tin('rmR', tl.rm.r, 'Repetări', '×')}</div><div id="toolOut" class="mt12">${toolOut()}</div>`;
  return `<div class="row">${tin('plKg', tl.pl.kg, 'Greutate totală', 'kg')}</div><div id="toolOut" class="mt12">${toolOut()}</div>`;
}
function toolInput(el) {
  const v = el.value.trim(); const n = +numOr(v);
  const k = el.dataset.tool;
  if (k === 'rmW') tl.rm.w = v; if (k === 'rmR') tl.rm.r = v; if (k === 'plKg') tl.pl.kg = v;
  if (k === 'ivWork' && n >= 5) tl.iv.work = Math.round(n); if (k === 'ivRest' && n >= 0) tl.iv.rest = Math.round(n); if (k === 'ivRounds' && n >= 1) tl.iv.rounds = Math.min(50, Math.round(n));
  saveLive();
  const out = document.getElementById('toolOut'); if (out) out.innerHTML = toolOut(); else if (k.startsWith('iv')) paintTools();
}
document.addEventListener('input', (e) => { const el = e.target; if (!(el instanceof HTMLInputElement) || !el.dataset.ev) return; const o = (el.closest('.evr, .m2f > div, .sheet') || document).querySelector(`[data-mk="${el.dataset.ev}"]`); if (o) o.textContent = markText(el.dataset.ev, el.value.trim()); });
document.addEventListener('input', (e) => { const el = e.target; if (el instanceof HTMLInputElement && 'gl' in el.dataset) { const o = document.getElementById('glList'); if (o) o.innerHTML = glossaryHtml(el.value); } });
document.addEventListener('input', (e) => { const el = e.target; if (el instanceof HTMLInputElement && el.dataset.tool && !el.dataset.tool.startsWith('iv')) toolInput(el); });
document.addEventListener('input', (e) => { const el = e.target; if ((el instanceof HTMLInputElement || el instanceof HTMLSelectElement) && el.dataset.vm && ui.vm) { ui.vm[el.dataset.vm] = el.value; const o = document.getElementById('vmOut'); if (o) o.innerHTML = vmOut(); } });
function toolTick() {
  const swEl = document.querySelector('[data-tc="sw"]'); if (swEl) swEl.innerHTML = mmssMs(swElapsed(tl.sw));
  const cdEl = document.querySelector('[data-tc="cd"]'); if (cdEl) cdEl.textContent = mmss(Math.ceil(cdLeft(tl.cd)));
  if (tl.cd.end && cdLeft(tl.cd) <= 0) {
    tl.cd = cdFresh(tl.cd.total); saveLive(); beep(1046, 0.35); setTimeout(() => beep(1046, 0.35), 450); setTimeout(() => beep(1318, 0.5), 900); buzz([200, 80, 200, 80, 300]); haptic(30);
    toast('Temporizatorul s-a terminat.'); paintTools();
  }
  const open = !!document.getElementById('toolsBody'); const run = tl.sw.start || tl.cd.end;
  let pill = document.getElementById('toolPill');
  if (!run || open) { pill?.remove(); return; }
  if (!pill) { pill = document.createElement('button'); pill.id = 'toolPill'; pill.className = 'tpill'; pill.dataset.a = 'tools'; document.body.appendChild(pill); }
  pill.innerHTML = `${I.timer}<span>${tl.cd.end ? mmss(Math.ceil(cdLeft(tl.cd))) : mmss(Math.floor(swElapsed(tl.sw) / 1000))}</span>`;
}
setInterval(toolTick, 200);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  if (ui.rest && ui.rest.end <= Date.now() && !document.getElementById('restCard')) { const over = Math.round((Date.now() - ui.rest.end) / 1000); ui.rest = null; saveLive(); if (ui.session) renderSession(); toast(over > 3 ? `Pauza s-a terminat acum ${mmss(over)}.` : 'Pauza s-a terminat.'); beep(880, 0.18); }
  toolTick();
});

/* ───────── actions ───────── */
const A = {
  tab: (el) => {
    ui.wkMon = null; const to = el.dataset.v; if (to === ui.tab) { scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); return; }
    document.documentElement.dataset.dir = pagePos[to] < pagePos[ui.tab] ? 'l' : 'r';
    const go = () => { ui.tab = to; if (to === 'wk') { ui.wkPlay = true; ui.wkFrom = ui.wkSeg; } render(); scrollTo(0, 0); };
    if (document.startViewTransition && !calm()) document.startViewTransition(go); else go();
  },
  openDay: (el) => { ui.tab = 'wk'; ui.wkSeg = 'day'; ui.date = el.dataset.v === today() ? null : el.dataset.v; render(); scrollTo(0, 0); },
  goWorkout: () => { ui.tab = 'wk'; ui.wkSeg = 'day'; ui.date = null; render(); scrollTo(0, 0); },
  wkSeg: (el) => { if (el.dataset.v === ui.wkSeg) return; ui.wkFrom = ui.wkSeg; ui.wkSeg = el.dataset.v; ui.wkPlay = true; haptic(8); render(); const above = document.querySelector('.cine-wk'); const top = above ? above.getBoundingClientRect().bottom + scrollY : 0; if (above && scrollY > top) scrollTo({ top, behavior: calm() ? 'auto' : 'smooth' }); },
  pick: (el) => { const was = curDate(); ui.date = el.dataset.v === today() ? null : el.dataset.v; ui.slide = curDate() > was ? 'l' : curDate() < was ? 'r' : null; render(); ui.slide = null; },
  goDay: (el) => { ui.date = el.dataset.v === today() ? null : el.dataset.v; ui.wkSeg = 'day'; render(); scrollTo(0, 0); },
  toggle: (el) => { const k = el.dataset.v; if (ui.open.has(k)) ui.open.delete(k); else ui.open.add(k); render(); },
  myData: () => myDataSheet(),
  start: () => { if (applyForm(true)) { ui.tab = 'cmd'; render(); toast('Programul e gata.'); } },
  saveData: () => { if (applyForm(false)) { closeSheet(); render(); toast('Salvat.'); } },
  startSess: (el) => {
    const part = el.dataset.v; const s = ensureSess(today()); s.started ||= {}; s.started[part] ||= Date.now(); persist();
    haptic(12);
    expandFrom(el, BG, () => { ui.session = { date: today(), part }; saveLive(); ui.lastCur = null; ui.leaving = null; renderSession(); sessEl.scrollTop = 0; sessEl.classList.remove('opening'); void sessEl.offsetWidth; sessEl.classList.add('opening'); });
  },
  closeSess: () => { ui.session = null; ui.lastCur = null; ui.focusEx = null; saveLive(); render(); },
  focusEx: (el) => { ui.focusEx = el.dataset.v; haptic(8); renderSession(); },
  exHist: (el) => exHistSheet(el.dataset.v),
  step: (el) => {
    if (!notFuture()) return;
    const s = ensureSess(); const D = dayFor(st, s.date); const [kind, id, , i, f] = el.dataset.f.split('.'); const d = Number(el.dataset.d);
    const e = kind === 'lifts' ? liftEntry(s, D, id) : bwEntry(s, id); const x = e.sets[+i];
    const base = x[f] === '' || x[f] == null ? (f === 'w' ? e.plan?.w ?? 0 : kind === 'lifts' ? e.plan.reps : e.per ?? 0) : +x[f];
    x[f] = Math.max(0, Math.round((base + d) * 100) / 100); haptic(6); persist(); renderSession();
  },
  finishPart: () => {
    if (!ui.session) return;
    const { date, part } = ui.session; const s = ensureSess(date); s.ended ||= {}; s.ended[part] ||= Date.now(); const stats = partStats(date, part); s.parts ||= {}; s.parts[part] = true;
    const D = dayFor(st, date); if (['am', 'pm'].every((k) => !D[k].length || partDone(D, s, k))) s.done = true;
    const review = coachReview(st, date, part, { names: exNames(), minOf: (b) => blockMin(b, D) }); if (review) { s.coach ||= {}; s.coach[part] = review; }
    ui.session = null; ui.lastCur = null; ui.rest = null; persist(); alarm('rest', null); render(); doneScreen(stats, review);
  },
  seg: (el) => { if (!notFuture()) return; const s = ensureSess(); const v = el.dataset.v; setPath(s, el.dataset.f, v === 'true' ? true : v === 'false' ? false : +v); persist(); render(); },
  setDone: (el) => {
    if (!notFuture()) return;
    const s = ensureSess(); const D = dayFor(st, s.date); const id = el.dataset.id; const i = +el.dataset.i;
    const e = liftEntry(s, D, id); const x = e.sets[i]; x.done = !x.done;
    if (x.done) x.at = Date.now(); else delete x.at;
    if (x.done) {
      if (x.w === '' || x.w == null) x.w = e.plan.w ?? '';
      if (x.r === '' || x.r == null) x.r = e.plan.reps;
      if (e.plan.calib && +x.w > 0 && +x.r >= 1 && +x.r <= 10) { st.tm = st.tm.filter((q) => !(q.ex === id && q.date === s.date)); st.tm.push({ date: s.date, ex: id, value: tmFromSet(+x.w, +x.r) }); toast(`TM ${EX[id].name}: ${tmFromSet(+x.w, +x.r)} kg`); }
      ui.flash = `${id}:${i}`; haptic(10);
      const slot = slotOf(D, id); const lb = blocksOf(D).find((b) => b.type === 'lifts' && b.list.some((q) => q.id === id));
      const lastOfSs = !slot.ss || slot.id === lb.list.filter((q) => q.ss === slot.ss).at(-1).id;
      const blockFinished = lb.list.every((q) => (q.id === id ? e : s.lifts[q.id])?.sets?.every((y) => y.done));
      if ((lastOfSs || slot.m2) && !blockFinished) { const rest = slot.m2 ? slot.restS : slot.type === 'hyp' ? 90 : lb.rest || 150; ui.rest = { ex: id, date: s.date, end: Date.now() + rest * 1000, total: rest }; }
      else if (blockFinished) ui.rest = null;
      restAlarm();
    } else if (ui.rest?.ex === id) ui.rest = null;
    persist(); render();
  },
  bwDone: (el) => {
    if (!notFuture()) return;
    const s = ensureSess(); const id = el.dataset.id; const i = +el.dataset.i; const e = bwEntry(s, id); const x = e.sets[i];
    x.done = !x.done; if (x.done) x.at = Date.now(); else delete x.at;
    if (x.done) {
      if (x.r === '' || x.r == null) { if (e.mode !== 'train' && i === 0) { x.done = false; toast('Scrie câte repetări ai făcut.'); return; } x.r = e.per; }
      if (e.mode !== 'train' && i === 0) {
        st.tests = st.tests.filter((q) => !(q.ex === id && q.date === s.date)); st.tests.push({ date: s.date, ex: id, value: +x.r, check: e.mode === 'check' });
        const L = bwLevel(st, id, s.date); const per = e.mode === 'check' ? Math.max(1, Math.round(L.level * 0.5)) : bwTarget(st, id, s.date).per ?? Math.max(1, Math.round(L.level * 0.55));
        e.per = per; e.sets.forEach((y, j) => { if (j > 0 && !y.done) y.r = per; });
        toast(e.mode === 'check' && e.level ? `${x.r} față de ținta ${e.level}: ${+x.r >= e.level ? 'nivel atins' : 'ritmul se ajustează'}` : `Maxim ${x.r}. Nivelurile s-au calculat.`);
      }
      ui.flash = `${id}:${i}`; haptic(10);
      if (e.sets.some((y) => !y.done)) { const rest = id === 'pullup' ? 90 : 60; ui.rest = { ex: id, date: s.date, end: Date.now() + rest * 1000, total: rest }; } else if (ui.rest?.ex === id) ui.rest = null;
      restAlarm();
    } else if (ui.rest?.ex === id) ui.rest = null;
    persist(); render();
  },
  restAdd: () => { if (ui.rest) { ui.rest.end += 30000; ui.rest.total += 30; saveLive(); restAlarm(); } },
  restSkip: () => { const el = document.getElementById('restCard'); clearInterval(restTimer); if (el) endRest(el, true); else ui.rest = null; saveLive(); alarm('rest', null); },
  swapOpen: (el) => swapSheet(el.dataset.v),
  progSet: (el) => {
    const v = el.dataset.v; const P = v === 'm2' ? M2_PROGRAM : PROGRAMS[v]; if (!P || v === chosenProgram(st)) return;
    const wait = v === 'm2' && today() < M2_FROM; const keep = PROGRAMS[programOf(st)]?.name || '';
    confirmSheet(P.name, wait ? `Începe luni, ${fmtDate(M2_FROM)}, cu trei zile de teste. Până atunci rămâi pe ${keep}. Ce ai notat rămâne, iar înapoi te întorci de aici.` : `${P.lead} Planul se schimbă de azi; ce ai notat rămâne.`, wait ? 'Aleg programul' : 'Schimbă programul', () => {
      const t = today(); const log = st.progs; const same = log.at(-1)?.from === t ? log.pop() : null; const prev = same ? same.prev : programOf(st);
      if (!same || v !== prev) log.push({ from: t, id: v, prev });
      if (v === 'm2') st.m2 ||= { date: null, gates: [], shifts: {}, am: {} }; else st.settings.program = v;
      persist(); render(); toast(wait ? `Începe pe ${fmtDate(M2_FROM)}.` : `Program: ${P.name}`);
    });
  },
  m2Open: (el) => { ui.tab = 'wk'; ui.wkFrom = 'week'; ui.wkSeg = 'week'; ui.wkMon = mondayOfWeek(+el.dataset.v); render(); scrollTo(0, 0); },
  m2Go: (el) => { ui.wkMon = iso(addDays(parseIso(shownMon()), 7 * +el.dataset.v)); haptic(6); render(); },
  m2Now: () => { ui.wkMon = null; render(); },
  m2Shift: (el) => { const M = m2State(); const mon = shownMon(); const now = shiftsOf(st, mon); const L = [...(now || 'LLLLLLL')]; const i = +el.dataset.v; if (now) L[i] = { L: '1', 1: '2', 2: '3', 3: 'L' }[L[i]]; else L[i] = '1'; M.shifts[mon] = L.join(''); haptic(8); persist(); render(); },
  m2ShiftCopy: () => { const mon = shownMon(); const was = shiftsOf(st, iso(addDays(parseIso(mon), -7))); if (!was) return; m2State().shifts[mon] = was; persist(); render(); },
  m2Date: (el) => {
    const v = el instanceof HTMLInputElement ? el.value : ''; if (!contestOk(v)) { toast('Alege o zi între 8 martie și 4 iulie 2027.'); render(); return; }
    m2State().date = v; persist(); render(); toast(`Planul e așezat pentru ${fmtDate(v)}.`);
  },
  m2Gate: (el) => { const g = +el.dataset.v; const M = m2State(); const t = today(); M.gates = M.gates.filter((x) => x.from !== t); M.gates.push({ from: t, g }); M.gates.sort((a, b) => (a.from < b.from ? -1 : 1)); haptic(10); persist(); render(); },
  m2AmEdit: () => { ui.amEdit = true; render(); },
  m2AmSave: () => {
    const read = (k) => { const v = document.querySelector(`[data-am="${k}"]`)?.value ?? ''; return v.trim() === '' ? null : +numOr(v); };
    const pulse = read('pulse'); const sleep = read('sleep'); const knee = read('knee'); const t = today();
    if (pulse == null && sleep == null && knee == null) { toast('Scrie cel puțin o cifră.'); return; }
    if (pulse != null && !(pulse >= 30 && pulse <= 130)) { toast('Pulsul e în bătăi pe minut, între 30 și 130.'); return; }
    if (sleep != null && !(sleep >= 0 && sleep <= 16)) { toast('Somnul e în ore, de ex. 7,5.'); return; }
    if (knee != null && !(knee >= 0 && knee <= 10)) { toast('Durerea de genunchi e de la 0 la 10.'); return; }
    st.rhr = st.rhr.filter((x) => x.date !== t); if (pulse != null) st.rhr.push({ date: t, bpm: Math.round(pulse) });
    m2State().am[t] = { ...(sleep == null ? {} : { sleep }), ...(knee == null ? {} : { knee: Math.round(knee) }) };
    ui.amEdit = false; haptic(10); persist(); render();
  },
  m2Ev: (el) => sheet(eventSheet(st, el.dataset.v, today())),
  m2EvSave: (el) => {
    const k = el.dataset.v; const v = readResult(k, document.getElementById('m2EvIn')?.value); const e = eventOf(k);
    if (v == null) { toast(e.unit === 'time' ? 'Scrie timpul ca 4:45.' : 'Scrie un rezultat posibil.'); return; }
    saveTest(today(), e.test, v); persist(); closeSheet(); render(); toast(`${e.name}: ${showResult(k, v)}${e.ten ? `, nota ${num1(mark(k, v))}` : ''}`);
  },
  m2Run: (el) => {
    const b = blockOf('steps', el.dataset.v); if (!b?.run) return; if (!notFuture()) return; const date = logDate();
    if (st.race?.src?.date === date && st.race.src.kind === b.kind) { openRace(appCtx); return; }
    const go = () => { st.race = { ...newRun(`m2-${b.kind}-${b.run.name}`, 0, Date.now()), def: { name: b.label, levels: [{ name: b.run.name, segs: b.run.segs }] }, src: { date, kind: b.kind } }; persist(); openRace(appCtx); };
    if (st.race && !(st.race.src && st.race.src.date !== date)) confirmSheet('Ai o cursă începută', 'Dacă pornești alta, cea de acum se pierde.', 'Pornește', go); else go();
  },
  stepItem: (el) => { if (!notFuture()) { render(); return; } const s = ensureSess(); const e = s.steps[el.dataset.k] ||= {}; e.items ||= {}; e.items[el.dataset.v] = !e.items[el.dataset.v]; haptic(8); persist(); el.closest('.m2s')?.classList.toggle('ok', e.items[el.dataset.v]); },
  stepsDone: (el) => {
    if (!notFuture()) return; const s = ensureSess(); const D = dayFor(st, s.date); const b = blockOf('steps', el.dataset.v); if (!b) return; const e = s.steps[b.kind] ||= {};
    if (!e.done) { const F = b.items.flatMap((x) => x.f || []).filter((f) => f.ev); const bad = F.find((f) => { const v = e.v?.[f.k]; return v !== '' && v != null && readResult(f.ev, typeof v === 'number' && f.time ? showResult(f.ev, v) : v) == null; });
      if (bad) { toast(bad.time ? `${bad.label === 'Rezultat' ? 'Timpul' : bad.label}: scrie-l ca 4:45.` : 'Un rezultat nu arată bine: verifică-l.'); return; }
      if (b.test && F.length && !F.some((f) => e.v?.[f.k])) { toast('Scrie cel puțin un rezultat.'); return; } }
    finishSteps(s, D, b, !e.done); if (e.done) haptic(12); persist(); render();
  },
  talkGo: () => { const m = document.querySelector('[data-ttm]')?.value || 'bike'; runPhases('Testul vorbirii', talkTestPhases(m)); },
  vt1Save: () => { const v = +numOr(document.querySelector('[data-vt1]')?.value); if (!v || v < 90 || v > 200) { toast('Scrie pulsul VT1 în bpm.'); return; } st.vt1 = st.vt1.filter((q) => q.date !== today()); st.vt1.push({ date: today(), bpm: v }); persist(); render(); toast(`VT1: ${v} bpm`); },
  goalKgSave: () => { const v = +numOr(document.querySelector('[data-goalkg]')?.value); if (!v || v < 50 || v > 200) { toast('Scrie greutatea țintă în kg.'); return; } st.profile.goalKg = v; persist(); render(); },
  vmOpen: () => vmSheet(),
  vmSave: () => { const v = ui.vm; const ex = EX[v?.ex]; if (!ex) return; const R = viadaMax(+numOr(v.A), +numOr(v.F), ex.inc >= 5 ? 2.5 : ex.inc || 2.5); if (!R?.tm) return; st.tm = st.tm.filter((q) => !(q.ex === v.ex && q.date === today())); st.tm.push({ date: today(), ex: v.ex, value: R.tm }); closeSheet(); persist(); render(); toast(`TM ${ex.name}: ${R.tm} kg`); },

  swapPick: (el) => {
    const orig = el.dataset.id; const to = el.dataset.v; if (!EX[orig] || !EX[to]) return;
    const prevId = st.swaps[orig] || orig;
    if (to === orig) delete st.swaps[orig]; else st.swaps[orig] = to;
    const s = sessionOf(st, logDate());
    if (s?.lifts?.[prevId] && !s.lifts[prevId].sets.some((y) => y.done)) delete s.lifts[prevId];
    if (ui.focusEx === prevId) ui.focusEx = to;
    closeSheet(); persist(); render(); toast(to === orig ? `Înapoi la ${EX[orig].name}` : `${EX[to].name} în loc de ${EX[orig].name}`);
  },
  glossary: () => { sheet(`<h2>Abrevieri și termeni</h2><label class="in mt12"><input data-gl type="search" placeholder="Caută: VT1, RIR, Lower…" autocomplete="off"></label><div id="glList">${glossaryHtml('')}</div>`); },
  sports: () => sheet(`<h2>Ghidul sporturilor</h2><p class="mut mt8">Ce spune Viada despre fiecare sport pentru un atlet hibrid, pe scurt și adaptat ție.</p>${SPORTS.map((x) => `<details class="cue sg"><summary>${esc(x.name)}</summary><p>${esc(x.lead)}</p><ul class="bul mt8">${x.pts.map((q) => `<li>${esc(q)}</li>`).join('')}</ul></details>`).join('')}`),
  deloadYes: () => { const d = deloadSuggest(st); if (!d) return; if (!st.deloads.includes(d.mon)) st.deloads.push(d.mon); persist(); render(); toast('Săptămână ușoară: volumul scade, tehnica rămâne.'); },
  deloadNo: () => { ui.deloadNo = iso(mondayOf(new Date())); render(); },
  deloadUndo: () => { const mon = iso(mondayOf(new Date())); st.deloads = st.deloads.filter((x) => x !== mon); persist(); render(); },
  runTestSave: () => { const v = +numOr(document.querySelector('[data-runkm]')?.value); if (!v || v < 0.8 || v > 5) { toast('Scrie distanța în km.'); return; } st.runTests = st.runTests.filter((q) => q.date !== today()); st.runTests.push({ date: today(), km: v }); persist(); render(); toast(`Prag la alergare: ${runInfo(st).thrPace} min/km`); },
  rampSave: () => { const m = document.querySelector('[data-rampm]')?.value; const w = +numOr(document.querySelector('[data-rampw]')?.value); if (!MACHINES[m] || !w || w < 60 || w > 900) { toast('Alege aparatul și scrie wattajul ultimului minut întreg.'); return; } const v = Math.round(w * 0.78); st.ftp = st.ftp.filter((q) => !(q.machine === m && q.date === today())); st.ftp.push({ date: today(), machine: m, value: v }); persist(); render(); toast(`Prag pe ${MACHINES[m].name}: ${v} W`); },
  eventDone: () => { if (!notFuture()) return; const s = ensureSess(); s.event = { done: !s.event?.done, at: Date.now() }; if (s.event.done) haptic(20); persist(); render(); },
  eventSave: () => { const d = document.querySelector('[data-evd]')?.value; const n = String(document.querySelector('[data-evn]')?.value || '').trim(); if (!d || d <= today()) { toast('Alege o dată din viitor.'); return; } const ty = document.querySelector('[data-evt]')?.value; const type = ['selection', 'endurance', 'other'].includes(ty) ? ty : 'other'; const mn = +document.querySelector('[data-evm]')?.value; st.event = { date: d, name: n || 'Testul', type, min: mn > 10 && mn < 1440 ? mn : EVENT_MIN[type] }; persist(); render(); toast('Săptămâna dinainte devine descărcare.'); },
  eventClear: () => { st.event = null; persist(); render(); },
  cardioDone: (el) => {
    if (!notFuture()) return;
    const s = ensureSess(); const b = blockOf('cardio', el.dataset.v); if (!b) return; const t = cardioTarget(st, b, s.date);
    const e = s.cardio[b.kind] ||= {};
    e.done = !e.done; e.at = e.done ? Date.now() : undefined; e.machine = t.machine; e.level = t.level; e.test = !!t.test; e.min = +e.min || t.min;
    if (t.m2) {
      const miss = e.done && (t.fields || []).find((f) => (f.need && !e[f.k]) || (f.time && e[f.k] && typeof e[f.k] !== 'number' && (f.ev || f.save ? toSec : splitSec)(e[f.k]) == null));
      if (miss) { e.done = false; toast(`${miss.label}: scrie timpul ca ${miss.short ? '24,5 sau 1:14' : '4:45'}.`); return; }
      if (e.done && +e.hrm >= 150 && +e.hrm <= 220) st.profile.hrMax = Math.round(+e.hrm);
      saveResults(s, dayFor(st, s.date));
    } else
    if (e.done && t.test === 'run') {
      const km = +e.km; if (!km || km < 0.8 || km > 5) { e.done = false; toast('Scrie distanța din cele 12 minute, în km (de ex. 1,9).'); return; }
      st.runTests = st.runTests.filter((q) => q.date !== s.date); st.runTests.push({ date: s.date, km });
      const R = runInfo(st, s.date); toast(`Prag la alergare: ${R.thrPace} min/km`);
    } else if (e.done && t.test) {
      const avg = +e.avg; if (!avg) { e.done = false; toast('Scrie wattajul mediu din cele 20 de minute.'); return; }
      st.ftp = st.ftp.filter((q) => !(q.machine === t.machine && q.date === s.date)); st.ftp.push({ date: s.date, machine: t.machine, value: Math.round(avg * 0.95) });
      toast(`Pragul pe ${t.machineName}: ${Math.round(avg * 0.95)} W`);
    }
    if (e.done && +e.vt1 >= 90 && +e.vt1 <= 200) { st.vt1 = st.vt1.filter((q) => q.date !== s.date); st.vt1.push({ date: s.date, bpm: +e.vt1 }); }
    if (e.done) haptic(12);
    persist(); render();
  },
  fightTimer: (el) => { const b = blockOf('fight', el.dataset.v); if (b) runPhases(b.label, fightPhases(b)); },
  fightDone: (el) => { if (!notFuture()) return; const s = ensureSess(); const e = s.fight[el.dataset.v] ||= {}; const b = blockOf('fight', el.dataset.v); e.done = !e.done; e.at = e.done ? Date.now() : undefined; e.min = +e.min || b?.min || 60; if (e.done) haptic(12); persist(); render(); },
  dgStep: (el) => {
    const k = el.dataset.v; const N = guideSteps(k); const d = +el.dataset.d; const cur = ui.dg[k] ?? null;
    const next = d === 0 ? null : Math.min(N, Math.max(1, (cur ?? (d > 0 ? 0 : N + 1)) + d));
    if (next == null) delete ui.dg[k]; else ui.dg[k] = next;
    for (const box of document.querySelectorAll(`[data-dgmap="${k}"]`)) box.innerHTML = guideMap(k, next);
    for (const cap of document.querySelectorAll(`[data-dgcap="${k}"]`)) cap.textContent = guideCaption(k, next);
  },
  drillItem: (el) => { const s = ensureSess(); const e = s.drills[el.dataset.k] ||= {}; e.items ||= {}; e.items[el.dataset.v] = !e.items[el.dataset.v]; persist(); },
  drillPain: (el) => { const s = ensureSess(); const e = s.drills[el.dataset.k] ||= {}; e.pain = !e.pain; persist(); },
  drillDone: (el) => { if (!notFuture()) return; const s = ensureSess(); const e = s.drills[el.dataset.v] ||= {}; e.done = !e.done; e.at = e.done ? Date.now() : undefined; e.level = drillItems(st, el.dataset.v, s.date).p.level; if (e.done) haptic(12); persist(); render(); },
  mobDone: () => { if (!notFuture()) return; const s = ensureSess(); s.mob = s.mob?.done ? { done: false } : { done: true, at: Date.now() }; persist(); render(); },
  recGo: (el) => { const id = el.dataset.v; const R = SUNDAY[id]; if (!R) return; runPhases(R.title, R.moves.flatMap(movePhases).map((p) => ({ ...p, cls: 'easy', fig: figureFor(p.name) })), { onDone: (ok) => { if (ok && id !== 'flow') recTick(id); } }); },
  breath: (el) => {
    const wh = el.dataset.v === 'wh';
    const go = () => runPhases(wh ? 'Wim Hof' : 'Respirație 4-7-8', (wh ? wimHof() : breath478()).map((p) => ({ ...p, cls: 'easy' })), { onDone: (ok) => { if (ok) recTick('breath'); } });
    if (wh) confirmSheet('Wim Hof', 'Doar așezat sau întins. Niciodată în apă, la volan sau în picioare: în apnee poți leșina.', 'Sunt așezat, pornește', go); else go();
  },
  recItem: (el) => { const s = ensureSess(); s.rec ||= { items: {} }; s.rec.items ||= {}; s.rec.items[el.dataset.v] = !s.rec.items[el.dataset.v]; persist(); },
  keepPlan: () => { const s = ensureSess(today()); s.keepPlan = true; persist(); render(); },
  rhrSave: () => { const v = +numOr(document.querySelector('[data-rhr]')?.value); if (!v || v < 30 || v > 130) { toast('Scrie pulsul în bpm.'); return; } st.rhr = st.rhr.filter((x) => x.date !== today()); st.rhr.push({ date: today(), bpm: v }); persist(); render(); if (rhrCheck(st).alert) toast('Puls crescut două dimineți: azi Zona 2 ușoară.'); },
  finish: () => { const s = ensureSess(); s.done = true; ui.rest = null; persist(); render(); toast('Zi bifată. Țintele de data viitoare sunt calculate.'); },
  reopen: () => { const s = sessionOf(st, curDate()); if (s) { s.done = false; s.parts = {}; persist(); render(); } },
  miss: () => confirmSheet('Zi ratată?', 'Planul nu se mută: data viitoare pornești de unde ai rămas.', 'Marchează', () => { const s = ensureSess(); s.missed = true; persist(); render(); }),
  unmiss: () => { const s = sessionOf(st, curDate()); if (s) { s.missed = false; persist(); render(); } },
  saveKg: () => { const v = +numOr(document.getElementById('kgIn')?.value); if (!v || v < 40 || v > 250) { toast('Scrie greutatea în kg.'); return; } st.body = st.body.filter((b) => b.date !== today()); st.body.push({ date: today(), kg: v }); persist(); render(); },
  progSel: () => {},
  exPick: (el) => { if (el instanceof HTMLSelectElement) { ui.exPick = el.value; render(); } },
  muscle: (el, e) => { const svgEl = el.closest('svg'); if (svgEl instanceof SVGSVGElement && e instanceof MouseEvent) ripple(svgEl, e.clientX, e.clientY); haptic(8); setTimeout(() => muscleSheet(el.dataset.v), calm() ? 0 : 160); },
  muscleRow: (el) => muscleSheet(el.dataset.v),
  coachAll: () => { const L = lastReview(); if (L) sheet(`<p class="eyebrow">${L.date === today() ? 'Azi' : fmtDate(L.date)}</p>${coachBody(L.c)}`); },
  tools: (el) => { if (el.dataset.v) tl.seg = el.dataset.v; toolsSheet(); },
  toolSeg: (el) => { tl.seg = el.dataset.v; saveLive(); paintTools(); },
  swGo: () => { tl.sw = swToggle(tl.sw); saveLive(); paintTools(); },
  swLap: () => { if (tl.sw.start) { tl.sw = swLap(tl.sw); saveLive(); paintTools(); } },
  swReset: () => { tl.sw = swFresh(); saveLive(); paintTools(); },
  setClock: () => { tl.sw = swToggle(swFresh()); tl.seg = 'sw'; saveLive(); toolsSheet(); },
  cdSet: (el) => { tl.cd = cdFresh(+el.dataset.v); saveLive(); alarm('cd', null); paintTools(); },
  cdAdd: (el) => { const d = +el.dataset.v; if (tl.cd.end) tl.cd.end += d * 1000; else tl.cd = { ...tl.cd, total: Math.max(5, tl.cd.total + d), left: tl.cd.left == null ? null : Math.max(5, tl.cd.left + d) }; saveLive(); cdAlarm(); paintTools(); },
  cdGo: () => { tl.cd = tl.cd.end ? cdPause(tl.cd) : cdStart(tl.cd); saveLive(); cdAlarm(); paintTools(); },
  cdReset: () => { tl.cd = cdFresh(tl.cd.total); saveLive(); alarm('cd', null); paintTools(); },
  ivPreset: (el) => { const [w, r, n] = el.dataset.v.split('/').map(Number); tl.iv = { work: w, rest: r, rounds: n }; saveLive(); paintTools(); },
  ivGo: () => { const { work, rest, rounds } = tl.iv; closeSheet(); runPhases(`Intervale ${rounds} × ${work}/${rest} s`, intervalPhases(work, rest, rounds)); },
  bgAlert: async () => {
    if (!('Notification' in window)) { toast('Browserul nu are notificări. Pe iPhone: adaugă HYBRID pe ecranul principal.'); return; }
    if (Notification.permission === 'denied') { toast('Notificările sunt blocate în setările telefonului.'); return; }
    const r = await Notification.requestPermission(); toast(r === 'granted' ? 'Te anunț când se termină pauza.' : 'Fără notificări: pauza se vede când revii în aplicație.'); render();
  },
  cnsInfo: () => { const R = readiness(st); sheet(`<p class="eyebrow">Harta refacerii</p><h2>Sistemul nervos</h2><p class="big">${R.cns}% <small>pregătit</small></p>${R.cnsSrc.length ? `<ul class="levels">${R.cnsSrc.map((c) => `<li><span>${esc(c.src)}</span><b>−${c.left}%</b></li>`).join('')}</ul>` : '<p class="mut">Nimic greu în ultimele 48 de ore.</p>'}${R.rhrPenalty ? `<p class="note warn">Pulsul de dimineață e peste media ta: −${R.rhrPenalty}%.</p>` : ''}<p class="hint">Efortul maxim la forță, sprinturile, intervalele anaerobe și sparringul obosesc sistemul nervos 1–2 zile.</p>`); },
  delSess: (el) => confirmSheet('Ștergi ziua?', 'Seriile notate în ziua asta dispar.', 'Șterge', () => { st.sessions = st.sessions.filter((s) => s.id !== el.dataset.v); persist(); render(); }),
  chSeg: (el) => { ui.chSeg = el.dataset.v; render(); },
  per: (el) => {
    const prev = {}; main.querySelectorAll('.per [data-tw]').forEach((b) => { if (b instanceof HTMLElement) prev[b.dataset.tw] = b.dataset.v; });
    ui.per = +el.dataset.v; render();
    main.querySelectorAll('.per [data-tw]').forEach((b) => { if (b instanceof HTMLElement && prev[b.dataset.tw] != null) { b.dataset.from = prev[b.dataset.tw]; } });
    tweenPeriod();
  },
  hf: (el) => { ui.hf = el.dataset.v; ui.hOpen = null; render(); },
  hp: (el) => { if (ui.hp === el.dataset.v) return; ui.hp = el.dataset.v; ui.hpDraw = true; haptic(6); render(); },
  hOpen: (el) => { ui.hOpen = ui.hOpen === el.dataset.v ? null : el.dataset.v; render(); },
  archSess: (el) => { const x = st.sessions.find((q) => q.id === el.dataset.v); if (!x) return; x.archived = !x.archived; ui.hOpen = null; persist(); render(); toast(x.archived ? 'Arhivată.' : 'Scoasă din arhivă.'); },
  goDay2: (el) => { ui.tab = 'wk'; ui.wkSeg = 'day'; ui.date = el.dataset.v === today() ? null : el.dataset.v; render(); scrollTo(0, 0); },
  raceOpen: (el) => { ui.raceOpen = ui.raceOpen === el.dataset.v ? null : el.dataset.v; render(); },
  raceResume: () => openRace(appCtx),
  raceGo: (el) => {
    const id = el.dataset.v; const lvl = +el.dataset.i; const r = raceById(id); if (!r?.levels[lvl]) return;
    const go = () => { st.race = newRun(id, lvl, Date.now()); persist(); openRace(appCtx); };
    if (st.race) confirmSheet('Ai o cursă începută', 'Dacă pornești alta, cea de acum se pierde.', 'Pornește', go); else go();
  },
  chStart: (el) => { st.chal[el.dataset.v] = today(); persist(); render(); },
  chStop: (el) => confirmSheet('Închizi provocarea?', 'Zilele bifate rămân salvate.', 'Închide', () => { delete st.chal[el.dataset.v]; persist(); render(); }),
  chTick: (el) => { const id = el.dataset.v; const t = today(); st.chalManual[id] ||= {}; if (st.chalManual[id][t]) delete st.chalManual[id][t]; else st.chalManual[id][t] = true; persist(); render(); },
  nfStart: () => { st.disc.nofap.start = today(); persist(); render(); },
  nfReset: () => { if (!ui.nfArm || Date.now() - ui.nfArm > 4000) { ui.nfArm = Date.now(); render(); return; } ui.nfArm = 0; const n = st.disc.nofap; n.best = Math.max(n.best, nofapDays(n, today())); n.resets = [...n.resets, today()].slice(-200); n.start = today(); persist(); render(); },
  dpStart: () => { st.disc.dopa.started = today(); persist(); render(); },
  dpTick: (el) => { const d = st.disc.dopa; const t = today(); const k = d.days[t] || []; d.days[t] = k.includes(el.dataset.v) ? k.filter((x) => x !== el.dataset.v) : [...k, el.dataset.v]; persist(); render(); },
  dpStop: () => confirmSheet('Oprești provocarea?', 'Zilele bifate rămân salvate.', 'Oprește', () => { st.disc.dopa.started = null; persist(); render(); }),
  codeCopy: () => { const c = linkCode(); if (!c) return; navigator.clipboard?.writeText(c).then(() => toast('Codul e copiat. Lipește-l în NUTRIX → Plan.'), () => toast(`Codul: ${c}`)); },
  codeOther: () => { ui.codeOther = !ui.codeOther; ui.cloudErr = null; render(); document.getElementById('linkIn')?.focus(); },
  codeUse: async () => {
    const code = normalizeCode(document.getElementById('linkIn')?.value);
    if (!code) { toast('Codul are 16 caractere, de forma XXXX-XXXX-XXXX-XXXX.'); return; }
    ui.cloudBusy = true; ui.cloudErr = null; render();
    try {
      const remote = await pull('hybrid', code); ui.cloudBusy = false;
      if (!remote?.data?.state) { ui.cloudErr = 'Codul nu are date HYBRID. Verifică-l în vechiul HYBRID (tabul Operator sau Profil).'; render(); return; }
      ui.codeOther = false;
      if (!st.profile) { setLinkCode(code); adopt(remote); toast('Datele tale au revenit.'); return; }
      ui.remote = remote; ui.remoteCode = code; pickSheet(remote); return;
    } catch (e) { ui.cloudErr = cloudError(e); }
    ui.cloudBusy = false; render();
  },
  cloudKeepRemote: () => { const r = ui.remote; ui.remote = null; closeSheet(); if (r) { setLinkCode(ui.remoteCode); adopt(r); toast('Am adus datele.'); } },
  cloudKeepLocal: () => { ui.remote = null; closeSheet(); setLinkCode(ui.remoteCode); setSyncInfo({ modified: Date.now() }); pushNow().then(() => toast('Datele de pe telefon sunt salvate sub cod.')).catch(() => {}); },
  cloudSync: () => { syncNow(); render(); },
  setTog: (el) => { const k = el.dataset.v; st.settings[k] = !st.settings[k]; applySettings(); persist(); },
  restartCycle: () => confirmSheet('Repornești ciclul?', 'Săptămâna 1 începe luni. TM-urile, pragurile și nivelurile rămân.', 'Repornește', () => { st.profile.start = iso(addDays(mondayOf(new Date()), 7)); persist(); render(); }),
  export: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(st, null, 1)], { type: 'application/json' })); a.download = `hybrid-backup-${today()}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); },
  reset: () => confirmSheet('Ștergi tot?', 'Toate datele HYBRID dispar de pe telefon. Exportă un backup înainte.', 'Șterge tot', () => { st = blank(); persist(); ui.tab = 'cmd'; ui.session = null; ui.played = false; render(); }),
  confirmOk: () => { const fn = ui.confirmFn; ui.confirmFn = null; closeSheet(); fn?.(); },
  closeSheet: () => closeSheet(),
  scrim: (el, e) => { if (e.target === el) closeSheet(); },
};

document.addEventListener('click', (e) => {
  const t = e.target; if (!(t instanceof Element)) return;
  const el = t.closest('[data-a]'); if (!(el instanceof HTMLElement || el instanceof SVGElement)) return;
  const fn = A[el.dataset.a]; if (!fn) return;
  if (el.tagName === 'INPUT' || el.tagName === 'SELECT') return;
  unlockAudio(); fn(el, e);
});
document.addEventListener('toggle', (e) => {
  const el = e.target;
  if (!(el instanceof HTMLDetailsElement) || !el.dataset.dg) return;
  if (el.open) ui.dgOpen.add(el.dataset.dg); else ui.dgOpen.delete(el.dataset.dg);
}, true);
document.addEventListener('change', (e) => {
  const el = e.target;
  if (!(el instanceof HTMLInputElement) && !(el instanceof HTMLSelectElement)) return;
  if (el.dataset.a && A[el.dataset.a]) {
    if (el.dataset.a === 'progSel') { ui.prog = el.value; render(); return; }
    A[el.dataset.a](el, e); return;
  }
  if (el.dataset.tool) { toolInput(el); return; }
  if (el.id === 'impFile' && el instanceof HTMLInputElement && el.files?.[0]) {
    el.files[0].text().then((txt) => { st = migrate(JSON.parse(txt)); persist(); closeSheet(); render(); toast('Backup importat.'); }).catch(() => toast('Fișierul nu e un backup HYBRID.'));
    return;
  }
  if (!el.dataset.f && el.dataset.ev) return;
  const f = el.dataset.f; if (!f || logDate() > today()) return;
  const s = ensureSess(); const [grp, id] = f.split('.');
  if (grp === 'lifts') liftEntry(s, dayFor(st, s.date), id);
  if (grp === 'bw') bwEntry(s, id);
  const v = el.value.trim();
  setPath(s, f, v === '' ? '' : el.dataset.raw ? v : Number.isFinite(+numOr(v)) ? +numOr(v) : v);
  if (grp === 'steps' || grp === 'cardio') saveResults(s, dayFor(st, s.date));
  persist();
});

document.addEventListener('pointermove', (e) => {
  const c = e.target instanceof Element ? e.target.closest('.card') : null;
  if (!(c instanceof HTMLElement)) return;
  const r = c.getBoundingClientRect();
  c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`);
}, { passive: true });
window.addEventListener('scroll', () => revealCheck(), { passive: true });
render();
syncNow();
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncNow(); else if (syncInfo().modified > syncInfo().pushed) pushNow().catch(() => {}); });
window.addEventListener('online', () => syncNow());
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
