import { EX, DAYS, DAY_KEYS, PLAN, usePlan, CONDITIONING, AMRAP_STATIONS, REPMAX, THRESHOLD_LADDER, QUOTES, TESTS } from './data/program.js';
import { load, save, blank, migrate } from './engine/store.js';
import { iso, uid, esc, fmtDate, fmtTime, fmtPace, parseIso, addDays, mondayOf, hrMaxFromAge, zones, daysBetween, e1rm, brzycki } from './engine/util.js';
import {
  readiness, liftTarget, repTarget, runTarget, thresholdTarget, conditioningPick, engineTarget, norwegianTarget, amrapTarget,
  fmtLoad, sessionPrs, weekIndex, weekStats, isDeload, maxFor, latestBodyweight, bestE1rm,
  isTestWeek, isTestWeekIdx, dayPlan, weeksToTest, benchHistory, benchFmt, benchBetter, hrStatus, hrRanges, vo2Cooper,
  cardioMode, MODES, vo2Rockport, REDS_Q, redsResult, loadStats, bodyStats, liftOrder, plyoTarget, PLYO_LEVELS, volumeTarget,
  rhrCheck, effectiveDay, isRestDay, macroPhase, taperText, macroStartKey, tmLifts, tmInfo, TM_KEY, paceInfo, testDays, RUN_MAX_KG,
} from './engine/engine.js';
import { coachInsights, dayBrief, weeklyReport } from './engine/coach.js';
import { runPhases, runAmrap, runEngine, startRest, stopRest, sound, chime, unlockAudio } from './ui/timer.js';
import { lineChart, barChart, ring } from './ui/charts.js';
import { RACES, LEVEL_NAMES, raceById } from './data/races.js';
import { newRun, bestTime, raceTime, CHALLENGES, CHALLENGE_DAYS, challengeDays, DOPA_RULES, MILESTONES, nofapDays, nextMilestone, dopaClean, dopaStreak, dopaBest, dayShort } from './engine/challenges.js';
import { openRace } from './ui/race.js';
import { SUNDAY, movePhases, breath478, wimHof } from './data/sunday.js';
import { figureFor, zoneLabel } from './ui/figures.js';
import { pickMotivation, CLOSERS } from './data/motivation.js';
import { levelOf, sessionXp, BADGES, earnedBadges } from './engine/xp.js';
import { haptic, setHaptics, cinematicStart, countTo, celebrate, typeIn, parallax, reduced } from './ui/motion.js';
// 2026-12-06: the user's "Athlon" reference: copper on night mountains
const MARK = '<svg class="hmark" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="cuMark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8C894"/><stop offset=".55" stop-color="#EC9C5C"/><stop offset="1" stop-color="#C0723A"/></linearGradient></defs><rect x="2.5" y="2.5" width="43" height="43" rx="12" fill="none" stroke="url(#cuMark)" stroke-width="2.2"/><path d="M15 12.5h5v9.5h8v-9.5h5v23h-5v-9h-8v9h-5z" fill="url(#cuMark)"/></svg>';
const LOGO = `<span class="hlogo">${MARK}<b>HYBRID</b></span>`;

let st = load();
/** The Wim Hof guide waiting for the safety sheet's answer. */
let pendingWh = null;
const ui = { tab: 'azi', day: null, open: new Set(['tests']), condPick: null, prog: 'bench', rep: 'pushup', missReason: 'Oboseală', rq: { sleep: 3, energy: 3, sore: 2, stress: 2, mood: 3, ill: 'no', pain: false } };
const main = document.getElementById('main');
let saveWarned = false;
const persist = () => { if (!save(st) && !saveWarned) { saveWarned = true; toast('Nu pot salva datele (spațiu plin?). Exportă un backup din Setări.'); } };
/** Activates the saved plan; the guide's plan starts its 24-week macrocycle on the Monday it was first opened
    and then picks the week of the current block. */
const planPhase = () => ({ ...macroPhase(st), compressed: !!st.settings.compressed });
function applyPlan() {
  usePlan(st.settings.plan);
  if (st.settings.plan !== PLAN.id) { st.settings.plan = PLAN.id; save(st); }
  if (!PLAN.macro) return;
  if (!st.settings[macroStartKey()]) { st.settings[macroStartKey()] = iso(mondayOf(new Date())); save(st); }
  usePlan(st.settings.plan, false, planPhase());
}
applyPlan();
const today = () => iso();
const todayKey = () => effectiveDay(st, today());
sound.on = st.settings.sound; sound.vib = st.settings.vibrate;

/* ───────── icoane ───────── */
const I = {
  azi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 3L5 14h6l-1 7 8-11h-6z"/></svg>',
  plan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17M8 14h3M8 17h6"/></svg>',
  prog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19h16M6 15l4-4 3 3 5-6"/><path d="M15 8h3v3"/></svg>',
  coach: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M9 12l2 2 4-4" stroke-linecap="round"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  chev: '<svg class="chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5M12 2.5V5"/></svg>',
  bars: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="12" width="3.5" height="8" rx="1"/><rect x="10.25" y="7" width="3.5" height="13" rx="1"/><rect x="16.5" y="10" width="3.5" height="10" rx="1"/></svg>',
  dumb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/></svg>',
  target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 4 5 5.5 5 11a5 5 0 01-10 0c0-2.5 1.2-4 2.5-5.2-.1 2 .8 3.2 2 3.2 0-3.6-.8-6.4.5-9z"/></svg>',
  bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0012 3z"/></svg>',
  steps: '<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="8" cy="7" rx="3" ry="4.5"/><ellipse cx="16" cy="12" rx="3" ry="4.5"/><rect x="5.5" y="12.5" width="5" height="3" rx="1.5"/><rect x="13.5" y="17.5" width="5" height="3" rx="1.5"/></svg>',
  crown: '<svg viewBox="0 0 64 48" fill="currentColor"><circle cx="6" cy="14" r="4"/><circle cx="20" cy="6" r="4"/><circle cx="32" cy="3" r="3.5"/><circle cx="44" cy="6" r="4"/><circle cx="58" cy="14" r="4"/><path d="M8 20l10 6 6-14 8 12 8-12 6 14 10-6-4 20H12z"/><rect x="12" y="42" width="40" height="5" rx="2.5"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 01-10 0zM7 6H4v2a3 3 0 003 3M17 6h3v2a3 3 0 01-3 3M9 21h6M12 14v7"/></svg>',
  sndOn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>',
  sndOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
  chal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
};

/* ───────── sesiuni ───────── */
const findSess = (date, day) => st.sessions.find((s) => s.date === date && s.day === day);
function ensureSess(day) {
  let s = findSess(today(), day);
  if (!s) { s = { id: uid(), date: today(), day, lifts: {}, core: {}, done: false }; st.sessions.push(s); }
  return s;
}
const curDay = () => ui.day || todayKey();
const ctxOpts = (sess) => ({ ready: sess?.readiness ? readiness(sess.readiness, st, sess.date) : null, deload: isDeload(st) });

function setPath(obj, path, val) {
  const ks = path.split('.'); let o = obj;
  for (const k of ks.slice(0, -1)) o = (o[k] ||= {});
  o[ks[ks.length - 1]] = val;
}
const numOr = (v) => (v === '' || v == null ? '' : Number(String(v).replace(',', '.')));

/* ───────── shell ───────── */
function shell(inner) {
  const w = weekIndex(st) + 1; const ph = PLAN.macro ? macroPhase(st) : null;
  const chip = ph ? `Săpt. ${ph.week}/${ph.weeks} · Blocul ${ph.block}${isTestWeek(st) ? ' · test' : ph.deload ? ' · descărcare' : ph.taper ? ' · reducere' : ''}` : `Săptămâna ${w}${isTestWeek(st) ? ' · test' : isDeload(st) ? ' · descărcare' : ''}`;
  return `
  <header class="top">
    <div class="brand">${LOGO}</div>
    <div class="row"><span class="wkchip">${chip}</span><button class="iconbtn" data-a="settings" aria-label="Setări">${I.gear}</button></div>
  </header>
  ${inner}`;
}

function nav() {
  const t = [['azi', 'Azi'], ['plan', 'Plan'], ['chal', 'Provocări'], ['prog', 'Progres'], ['coach', 'Antrenor']];
  document.getElementById('nav').innerHTML = `<div class="in">${t.map(([k, l]) => `<button data-a="tab" data-v="${k}" ${ui.tab === k ? 'aria-current="page"' : ''}>${I[k]}<span>${l}</span></button>`).join('')}</div>`;
  document.getElementById('nav').hidden = !st.profile;
}

let lastTab = null;
function render() {
  nav();
  if (!st.profile) { main.innerHTML = onboarding(); return; }
  if (PLAN.macro) usePlan(st.settings.plan, false, planPhase());
  const v = { azi: viewToday, plan: viewPlan, chal: viewChallenges, prog: viewProgress, coach: viewCoach }[ui.tab];
  main.innerHTML = shell(v());
  main.querySelectorAll('.flow').forEach(coverflow);
  if (ui.justSet) { main.querySelector(ui.justSet)?.classList.add('just'); ui.justSet = null; }
  if (lastTab !== ui.tab) {
    const order = ['azi', 'plan', 'chal', 'prog', 'coach'];
    main.style.setProperty('--dx', `${lastTab && order.indexOf(ui.tab) < order.indexOf(lastTab) ? -18 : 18}px`);
    lastTab = ui.tab; main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter');
    if (ui.tab === 'coach' && !ui.typed) { ui.typed = true; typeIn(main.querySelector('.cmsg-t')); }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) countUp();
  }
}
// mișcarea caruselelor din Zenith: cardul din centru drept, cele laterale rotite în perspectivă și estompate
function coverflow(el) {
  const items = [...el.children];
  const upd = () => {
    const c = el.scrollLeft + el.clientWidth / 2;
    for (const li of items) {
      const mid = li.offsetLeft + li.offsetWidth / 2; const k = Math.max(-1, Math.min(1, (mid - c) / (el.clientWidth * 0.8)));
      li.style.transform = `perspective(900px) rotateY(${(-k * 18).toFixed(2)}deg) scale(${(1 - Math.abs(k) * 0.12).toFixed(3)})`;
      li.style.opacity = (1 - Math.abs(k) * 0.55).toFixed(2);
      li.firstElementChild?.classList.toggle('center', Math.abs(k) < 0.25);
    }
  };
  const on = el.querySelector('.on, .today')?.closest('li');
  if (on) el.scrollLeft = on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { el.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true }); upd(); }
}
function countUp() {
  main.querySelectorAll('[data-count]').forEach((el) => {
    const to = +el.dataset.count; if (!to) return; const t0 = performance.now();
    const step = (t) => { const k = Math.min(1, (t - t0) / 700); el.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

/* ───────── onboarding ───────── */
function onboarding() {
  return `<div class="onb">
    <div class="art"><img src="assets/peaks.svg" alt=""></div>
    <div class="wm"><div class="hlogo big">${MARK}<b>HYBRID</b></div><p class="tagline">Antrenează · Performează · Refă-te</p><p>Antrenament hibrid cu progresie automată și un antrenor care citește fiecare serie.</p></div>
    <ul class="feats"><li>${I.azi}<span>Antrenament live: serii, pauze, cronometre</span></li><li>${I.prog}<span>Progres pe grafice, recorduri, teste periodice</span></li><li>${I.coach}<span>Feedback la final de săptămână</span></li></ul>
    <div class="qwrap">${questionnaire('onb')}</div>
  </div>`;
}

/* ───────── AZI ───────── */
function components(D) {
  const c = [];
  if (D.run || D.threshold || D.swim) c.push('run');
  if (D.lifts) c.push('lift');
  if (D.conditioning || D.finisher || D.drills || D.sport) c.push('int');
  if (D.core || D.volume) c.push('core');
  if (D.recovery) c.push('rest');
  if (D.tests) c.push('test');
  return c;
}

function viewToday() {
  const day = curDay(); const D = dayPlan(st, day); const sess = findSess(today(), day);
  const opts = ctxOpts(sess); const tk = todayKey();
  const wk = mondayOf(new Date());
  const dates = DAY_KEYS.map((k, i) => iso(addDays(wk, i)));
  const doneOf = (k) => st.sessions.some((s) => s.day === k && s.done && s.date >= iso(wk));
  const missOf = (k) => !doneOf(k) && st.sessions.some((s) => s.day === k && s.missed && s.date >= iso(wk));
  const comps = components(D);
  const gate = false; // check-in-ul dinainte de antrenament a fost scos (cererea utilizatorului)
  const allParts = sessionParts(D, day, opts);
  const parts = allParts.filter((p) => !p.opt);
  const est = parts.reduce((a, p) => a + p.min, 0);
  const doneParts = parts.filter((p) => p.done(sess)).length;
  const wkDone = DAY_KEYS.filter(doneOf).length;
  const pct = parts.length ? Math.round((doneParts / parts.length) * 100) : 0;
  const sets = D.lifts ? D.lifts.list.reduce((a, x) => a + x.sets, 0) : 0;
  // zile la rând cu antrenament bifat (azi nu rupe seria cât timp ziua nu s-a terminat)
  let streak = 0; for (let i = 1; i < 120; i++) { const d = iso(addDays(new Date(), -i)); if (st.sessions.some((s) => s.date === d && s.done)) streak++; else break; }
  if (st.sessions.some((s) => s.date === today() && s.done)) streak++;
  const dIdx = DAY_KEYS.includes(day) ? DAY_KEYS.indexOf(day) : (new Date().getDay() + 6) % 7; const dDate = parseIso(dates[dIdx]);
  const eyebrow = `${DAYS[day].name} ${dDate.getDate()} ${['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'nov', 'dec'][dDate.getMonth()]} · Săptămâna ${weekIndex(st) + 1}`;
  const status = sess?.done ? ['done', 'Gata'] : sess?.missed ? ['miss', 'Ratată'] : doneParts ? ['live', 'În desfășurare'] : ['new', day === tk ? 'Azi' : 'Neînceput'];
  const words = String(D.title).split(' + ');
  const title = words.map((w, i) => (i === words.length - 1 && words.length > 1 ? `<em>${esc(w)}</em>` : esc(w))).join('<br><span class="tz-plus">+</span> ');
  const C = 2 * Math.PI * 34;
  const zoneTxt = parts.find((p) => p.key === 'run')?.sub.replace(/^Zona 2 · /, '') || '';
  const cells = [[`${est}′`, 'durată'], [String(parts.length), parts.length === 1 ? 'bloc' : 'blocuri'], sets ? [String(sets), 'serii'] : null, zoneTxt ? [zoneTxt.replace(' bpm', ''), 'puls Z2'] : [`${wkDone}/7`, 'zile'] ].filter(Boolean).slice(0, 4);
  const ph = PLAN.macro ? macroPhase(st) : null;
  const dots = DAY_KEYS.map((k, i) => { const dn = doneOf(k), ms = missOf(k);
    return `<button data-a="day" data-v="${k}" aria-pressed="${k === day}" class="${dn ? 'done' : ''} ${ms ? 'missed' : ''} ${k === tk ? 'today' : ''}" aria-label="${DAYS[k].name}${dn ? ', făcută' : ms ? ', ratată' : ''}"><small>${DAYS[k].name.slice(0, 2)}</small><i>${dn ? I.check : parseIso(dates[i]).getDate()}</i></button>`; }).join('');
  const total = parts.reduce((a, p) => a + p.min, 0) || 1;
  return `
  ${reportBanner()}
  ${rhrCard()}
  <section class="tz">
    <div class="tz-eye"><span>${esc(eyebrow)}</span><span class="tz-st ${status[0]}"><i></i>${status[1]}</span></div>
    <div class="tz-card">
      <img class="tz-img peaks" src="assets/peaks.svg" alt="">
      <div class="tz-in">
        <p class="tz-k">${day === tk ? 'Antrenamentul de azi' : `Antrenamentul de ${DAYS[day].name.toLowerCase()}`}</p>
        <h1 class="tz-t">${title}</h1>
        <p class="tz-f">${esc(D.focus || '')}</p>
        <button class="tz-info" data-a="dayInfo" data-v="${day}">${I.target}<span>Exercițiile zilei</span>${I.right}</button>
      </div>
      <div class="tz-ring" aria-label="${pct}% din antrenament făcut"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" class="tr"/><circle cx="40" cy="40" r="34" class="pr" style="stroke-dasharray:${C};stroke-dashoffset:${C * (1 - pct / 100)}" transform="rotate(-90 40 40)"/></svg><b><span data-count="${pct}">${pct}</span>%</b><small>${doneParts}/${parts.length}</small></div>
    </div>
    <div class="tz-cells">${cells.map(([v, l], i) => `<div class="${i === 0 ? 'y' : ''}"><small>${l}</small><b class="num">${esc(v)}</b></div>`).join('')}</div>
    <button class="cta tz-go" data-a="goSession"><span>${sess?.done ? 'Vezi sesiunea' : doneParts ? 'Continuă antrenamentul' : 'Începe antrenamentul'}</span>${I.right}</button>
  </section>
  <section class="tz-week">
    <div class="tz-wh"><span>Săptămâna ${weekIndex(st) + 1}</span><b>${wkDone}/7 zile${streak > 1 ? ` <em>${I.flame}${streak} la rând</em>` : ''}</b></div>
    <div class="wkdots" role="group" aria-label="Alege ziua">${dots}</div>
  </section>
  <p class="tz-brief"><span>Antrenorul</span>${esc(D.tests ? `Săptămâna de test: ${D.focus.toLowerCase()}. Încălzire: ${D.warm}.` : dayBrief(st, day, opts.ready))}</p>
  ${sess?.readiness && !sess.missed ? readinessCard(sess, opts.ready) : ''}
  ${gate ? `<div class="gate"><p>Completează check-in-ul.</p><button class="linkbtn" data-a="skipCheck">Sari peste check-in</button></div>` : `
  <section class="session" id="session">
    <div class="tz-sh"><div><small>Structura sesiunii</small><h2>${parts.length} ${parts.length === 1 ? 'bloc' : 'blocuri'} · ${est} min</h2></div><span>${doneParts}/${parts.length} gata</span></div>
    <div class="tz-bars">${parts.map((p, i) => `<button class="${p.cls} ${p.done(sess) ? 'ok' : ''}" style="flex:${p.min};--i:${i}" data-a="openPart" data-v="${p.key}" aria-label="${esc(p.name)}"><i></i><span>${p.min}′</span></button>`).join('')}</div>
    <ol class="tz-steps">${allParts.map((p, i) => `<li class="${p.cls} ${p.done(sess) ? 'ok' : ''}" style="--i:${i}"><button data-a="openPart" data-v="${p.key}"><span class="tz-n">${p.done(sess) ? I.check : String(i + 1).padStart(2, '0')}</span><div><b>${esc(p.name)}${p.opt ? ' · opțional' : ''}</b><small>${esc(p.sub)}</small></div><em>${p.min}′</em>${I.right}</button></li>`).join('')}</ol>
    ${ph && !D.tests ? `<p class="mut mt8" style="font-size:12.5px">Blocul ${ph.block} · ${esc(ph.info.name)}${ph.taper && !ph.test ? ` · ${taperText(ph)}` : ph.combo ? ' · sesiuni combinate' : ''}</p>` : ''}
  </section>
  ${D.tests ? testsBlock(day, D, sess) : ''}
  ${D.drills ? drillsBlock(sess, D, opts) : ''}
  ${D.sport && D.sportFirst ? sportBlock(sess, D) : ''}
  ${D.liftsFirst && D.finisher ? finBlock(sess, D, opts) : ''}
  ${D.liftsFirst && D.lifts ? liftsBlock(day, sess, opts) : ''}
  ${D.liftsFirst && D.post ? drillsBlock(sess, D, opts, 'post') : ''}
  ${D.run ? runBlock(day, sess, opts) : ''}
  ${D.threshold ? thrBlock(sess, opts) : ''}
  ${!D.liftsFirst && D.lifts ? liftsBlock(day, sess, opts) : ''}
  ${!D.liftsFirst && D.post ? drillsBlock(sess, D, opts, 'post') : ''}
  ${D.conditioning ? condBlock(sess, opts) : ''}
  ${!D.liftsFirst && D.finisher && !D.finLast ? finBlock(sess, D, opts) : ''}
  ${D.volume ? volBlock(day, sess) : ''}
  ${D.core ? coreBlock(day, sess, opts) : ''}
  ${D.finLast && D.finisher ? finBlock(sess, D, opts) : ''}
  ${D.sport && !D.sportFirst ? sportBlock(sess, D) : ''}
  ${D.swim ? swimBlock(sess, D) : ''}
  ${D.recovery ? recBlock(sess, D) : ''}`}
  <div class="finish">${gate ? '' : sess?.done
    ? `<p class="note coach"><b>Sesiune finalizată.</b> ${sess.prs?.length ? `${sess.prs.length} recorduri.` : 'Antrenorul a calculat deja țintele pentru data viitoare.'}</p><button class="btn wide mt12" data-a="reopen" data-id="${sess.id}">Redeschide sesiunea</button>`
    : sess?.missed
      ? `<div class="missed-card"><b>Zi marcată ca ratată</b><p>${esc(sess.missed.reason)}${sess.missed.note ? ` — ${esc(sess.missed.note)}` : ''}. Antrenorul ține cont în feedback-ul săptămânii.</p><button class="btn sm mt12" data-a="unmiss">Anulează</button></div>`
      : `<button class="btn pri wide" data-a="finish">Finalizează sesiunea</button><button class="btn ghost wide mt8" data-a="missDay">Zi ratată</button>`}${gate ? '<button class="btn ghost wide mt8" data-a="missDay">Zi ratată</button>' : ''}</div>
  ${!gate && doneParts && !sess?.done && !sess?.missed ? `<div class="tz-dock"><span class="tz-dr" style="--p:${pct}"><b>${doneParts}/${parts.length}</b></span><div><small>Antrenament în desfășurare</small><b>${parts.find((p) => !p.done(sess)) ? `Urmează: ${esc(parts.find((p) => !p.done(sess)).name)}` : 'Toate blocurile sunt gata'}</b></div>${parts.find((p) => !p.done(sess)) ? `<button class="btn pri sm" data-a="openPart" data-v="${parts.find((p) => !p.done(sess)).key}">Mergi</button>` : `<button class="btn pri sm" data-a="finish">Finalizează</button>`}</div>` : ''}
  ${weekChart()}
  <div class="gsec"><h2>Acces rapid</h2></div>
  <div class="qa">
    <button data-a="dayInfo" data-v="${day}">${I.dumb}<span>Exerciții</span></button>
    <button data-a="tab" data-v="plan">${I.plan}<span>Planul</span></button>
    <button data-a="tab" data-v="prog">${I.prog}<span>Progres</span></button>
    <button data-a="tab" data-v="chal">${I.trophy}<span>Provocări</span></button>
  </div>`;
}

/* Regula pulsului de dimineață (sistemul 2): pulsul se notează aici, iar la 2 dimineți la rând cu ≥ +5 bpm peste media
   pe 7 zile, sesiunea grea de azi devine Zona 2 ușoară și programul se decalează cu 24 h. */
function rhrCard() {
  if (!PLAN.rhrRule) return '';
  const r = rhrCheck(st); const shifted = (st.shifts || []).includes(today());
  if (shifted) return `<div class="ready"><h3>Regula pulsului: azi Zona 2 ușoară</h3><p class="mut" style="font-size:13.5px">Puls de dimineață ${r.today || '—'} bpm azi și ${r.yesterday || '—'} ieri, față de media ta de ${r.base || '—'}. Sesiunea programată vine mâine; restul săptămânii se decalează cu o zi.</p><button class="linkbtn mt8" data-a="rhrUndo">Anulează decalarea</button></div>`;
  const hint = r.base ? `Media ta pe 7 zile: ${r.base} bpm${r.today ? ` · azi ${r.today}${r.today >= r.base + 5 ? ' (crescut)' : ''}` : ''}.` : `Încă ${r.need} ${r.need === 1 ? 'măsurătoare' : 'măsurători'} până la media ta pe 7 zile.`;
  return `<div class="ready"><h3>Puls de dimineață</h3><p class="mut" style="font-size:13px">Măsurat la trezire, înainte să te ridici din pat. ${esc(hint)}</p>
    <div class="row mt8">${field('data-rhr="1"', r.today ?? '', 'Puls', 'bpm', 'numeric')}<button class="btn pri sm" data-a="rhrSave">${r.today ? 'Actualizează' : 'Salvează'}</button></div></div>`;
}

// „Progresul tău”: cât din fiecare zi a săptămânii e bifat (0–100%)
function weekChart() {
  // 2026-12-05: bars instead of a line — one per day, how much of it is ticked; today in yellow
  const mon = mondayOf(new Date()); const tk = todayKey();
  const vals = DAY_KEYS.map((k, i) => {
    const date = iso(addDays(mon, i)); const s = st.sessions.find((x) => x.day === k && x.date >= iso(mon) && x.date <= iso(addDays(mon, 6)));
    if (date > today()) return null; if (!s) return 0; if (s.done) return 100;
    const parts = sessionParts(dayPlan(st, k), k, {}).filter((p) => !p.opt); return parts.length ? Math.round(parts.filter((p) => p.done(s)).length / parts.length * 100) : 0;
  });
  const past = vals.filter((v) => v != null); const avg = past.length ? Math.round(past.reduce((a, v) => a + v, 0) / past.length) : 0;
  const lbl = ['Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ', 'Du'];
  return `<div class="gsec"><h2>Progresul tău</h2><button data-a="tab" data-v="prog">Vezi tot ${I.arrow}</button></div>
  <section class="tz-prog"><div class="tz-ph"><div><small>Săptămâna asta</small><b class="num"><span data-count="${avg}">${avg}</span>%</b></div><p>media zilelor bifate până azi</p></div>
    <div class="tz-pb">${vals.map((v, i) => `<div class="${DAY_KEYS[i] === tk ? 'now' : ''} ${v == null ? 'fut' : ''}" style="--h:${v == null ? 6 : Math.max(6, v)}%;--i:${i}"><i></i><span>${lbl[i]}</span></div>`).join('')}</div></section>`;
}

// blocurile zilei, cu durata estimată, pentru sumarul sesiunii
function sessionParts(D, day, opts) {
  const P = [];
  if (D.tests) P.push({ name: 'Teste', sub: `${D.tests.length} ${D.tests.length === 1 ? 'test' : 'teste'}`, min: 15 * D.tests.length + 10, cls: 'test', key: 'tests', done: (s) => D.tests.every((k) => s?.tests?.[k] || (k === 'cooper' && s?.tests?.rockport)) });
  if (D.drills) P.push({ name: D.drills.label, sub: D.drills.kind === 'agility' ? `Pliometrie nivelul ${plyoTarget(st, opts).level + 1} · picioare proaspete` : D.drills.kind === 'medball' ? '3 × 5 aruncări maximale' : 'Decelerare, Pro Agility, Mirror Sprint', min: D.drills.min, cls: 'int', key: 'drills', done: (s) => !!s?.fin?.done });
  if (D.sport && D.sportFirst) P.push(sportPart(D));
  const liftPart = () => { const sets = D.lifts.list.reduce((a, x) => a + x.sets, 0); return { name: D.lifts.label, sub: `${D.lifts.list.length} exerciții · ${sets} serii`, min: Math.round(sets * 2.4), cls: 'lift', key: 'lifts', done: (s) => D.lifts.list.every((x) => s?.lifts?.[x.id]?.sets?.every((y) => y.done)) }; };
  const postPart = () => ({ name: D.post.label, sub: D.post.kind === 'pap' ? 'Sărituri după Trap Bar, bounds după Hack Squat' : 'Medicine ball rotațional', min: D.post.min, cls: 'int', key: 'post', done: (s) => !!s?.fin2?.done });
  const finPart = () => { const pl = D.finisher.plyo ? plyoTarget(st, opts) : null; return { name: D.finisher.label, sub: pl ? `EMOM ${D.finisher.emom} min · ${pl.name}` : `EMOM ${D.finisher.emom || 10} min`, min: (D.finisher.emom || 10) + 2, cls: 'int', key: 'fin', opt: !!D.finisher.opt, done: (s) => !!s?.fin?.done }; };
  if (D.liftsFirst) { if (D.lifts) P.push(liftPart()); if (D.finisher) P.push(finPart()); if (D.post) P.push(postPart()); }
  if (D.run) { const t = runTarget(st, day, opts); P.push({ name: t.mode === 'run' || D.run.bike ? D.run.label : t.cm.label, sub: `Zona 2 · ${t.z2[0]}–${t.z2[1]} bpm`, min: t.min, cls: 'run', key: 'run', done: (s) => !!s?.run?.done }); }
  if (D.threshold) { const t = thresholdTarget(st, opts); P.push({ name: t.easy ? `${thrName()} → ușor azi` : `${thrName()} ${t.reps} × ${t.min}′`, sub: `${t.cm.label} · ${t.thr[0]}–${t.thr[1]} bpm`, min: t.easy ? 35 : Math.round(22 + t.reps * t.min + ((t.reps - 1) * t.rest) / 60), cls: 'run', key: 'thr', done: (s) => !!s?.thr?.done }); }
  if (!D.liftsFirst) { if (D.lifts) P.push(liftPart()); if (D.post) P.push(postPart()); }
  if (D.conditioning) { const k = ui.condPick || conditioningPick(st); P.push({ name: CONDITIONING[k].name, sub: CONDITIONING[k].sub, min: 25, cls: 'int', key: 'cond', done: (s) => !!s?.cond?.done }); }
  if (D.finisher && !D.liftsFirst && !D.finLast) P.push(finPart());
  if (D.volume) P.push({ name: 'Volum', sub: D.volume.list.map((x) => `${x.total} ${EX[x.id].name}`).join(' · '), min: 40, cls: 'core', key: 'vol', done: (s) => volDone(D, s) });
  if (D.core) P.push({ name: D.core.note ? D.core.label : 'Abdomen', sub: D.core.list.map((x) => EX[x.id].name).join(' + '), min: D.core.emomAlt ? 8 : D.core.list.some((x) => x.emom) ? D.core.list[0].sets + 1 : D.core.list.length > 2 ? 15 : 8, cls: 'core', key: 'core', done: (s) => D.core.list.every((x) => s?.core?.[x.id]?.sets?.every((y) => y.done)) });
  if (D.finisher && D.finLast) P.push(finPart());
  if (D.sport && !D.sportFirst) P.push(sportPart(D));
  if (D.swim) P.push({ name: D.swim.label, sub: 'Zona 2, fără impact', min: D.swim.min, cls: 'run', key: 'swim', opt: true, done: (s) => !!s?.swim?.done });
  if (D.recovery) P.push({ name: D.recLabel || 'Recovery & Mobility', sub: D.recLabel ? D.recovery.map((x) => x.t.split(':')[0].split(' (')[0]).join(' · ') : 'Mobilitate, stretching, respirație', min: D.recMin || 40, cls: 'rest', key: 'rec', done: (s) => Object.values(s?.rec?.items || {}).filter(Boolean).length >= Math.min(3, D.recovery.length) });
  return P;
}

const sportPart = (D) => ({ name: D.sport.label.split(' · ')[0], sub: `${D.sport.min} min · RPE ${D.sport.rpe}${D.sport.gap ? ` · min. ${D.sport.gap} h după sesiunea anterioară` : ''}`, min: D.sport.min, cls: 'int', key: 'sport', done: (s) => !!s?.sport?.done });

/* Agilitate & pliometrie (luni) sau medicine ball (marți), după ghid. Pliometria urmează nivelul din plyoTarget:
   peste 120 kg sau cu dureri recente, fără aterizări (aruncări cu mingea în loc de Box Jumps). */
function drillItems(D, opts, which = 'drills') {
  const heavy = bodyStats(st).kg >= RUN_MAX_KG || (st.profile?.injuries || []).includes('knee');
  const kind = D[which].kind;
  if (kind === 'agil') return [
    { k: 'snap', t: 'Deceleration Snap-Downs', d: `3 × 3 pe fiecare parte, la 45° și 90°: frânezi într-un singur pas${heavy ? ' (peste 120 kg: în 2 pași, controlat)' : ''}.` },
    { k: 'pro', t: 'Pro Agility 5-10-5 & L-Drill', d: `4 × 1 repetare ${heavy ? 'la ~80–85% (peste 120 kg: schimbări de direcție controlate)' : 'maximală'}, pauză 90 s.` },
    { k: 'mirror', t: 'Reactive Mirror Sprint 10 m', d: `4 × 10 s la ${heavy ? '~85%' : '100%'}, reacționezi la partener (sau la semnale aleatorii), pauză 90 s.` },
  ];
  if (kind === 'rot') return [{ k: 'slam', t: 'Rotational Medicine Ball Slams', d: '4 × 5 pe fiecare parte, exploziv din șold, pauză 45–60 s.' }];
  if (kind === 'pap') {
    const p = plyoTarget(st, opts); const jump = p.level >= 1;
    return { items: [
      jump ? { k: 'broad', t: 'Broad Jumps (după Trap Bar)', d: '6 min pauză completă după Trap Bar, apoi 4 × 3 sărituri în lungime maximale, aterizare stabilă.' } : { k: 'broad', t: 'Med Ball Scoop Toss (după Trap Bar)', d: '6 min pauză completă după Trap Bar, apoi 4 × 3 aruncări explozive înainte-sus — aceeași extensie de șold ca la Broad Jump, fără aterizare.' },
      jump ? { k: 'bound', t: 'Single-Leg Lateral Bounds (după Hack Squat)', d: '3 × 4 pe fiecare picior, aterizare ținută 1 s.' } : { k: 'bound', t: 'Lateral Push-off (după Hack Squat)', d: '3 × 4 pe fiecare picior: împingere laterală explozivă pe pas, fără zbor și fără aterizare.' },
    ], plyo: p };
  }
  if (kind === 'medball') return [{ k: 'mb', t: 'Medicine Ball Chest Pass / Slam', d: '3 × 5 repetări maximale, pauză 60 s. Fiecare aruncare cu intenție maximă.' }];
  const p = plyoTarget(st, opts); const jump = p.level >= 1;
  const out = [
    { k: 'feet', t: 'Foot-speed drills', d: '3 × 15 s pe scăriță sau peste linii, contact scurt cu solul, pauză 45 s.' },
    jump ? { k: 'hops', t: 'Sărituri pe un picior cu stabilizare', d: '2 × 6 pe fiecare picior, aterizarea ținută 2 s.' } : { k: 'hops', t: 'Echilibru dinamic pe un picior', d: '2 × 20 s pe fiecare picior: atingi solul în față, lateral și în spate cu piciorul liber. Fără sărituri.' },
    jump ? { k: 'box', t: 'Box Jumps', d: '3 × 4, pauză 90 s. Urci prin săritură, cobori pe pas, nu sari jos.' } : { k: 'box', t: 'Med Ball Scoop Toss', d: '3 × 4 aruncări explozive înainte-sus, pauză 90 s (în locul Box Jumps: aceeași extensie de șold, fără aterizare).' },
  ];
  if (PLAN.id === 'uha' && macroPhase(st).block === 3 && p.level >= 2) out.push({ k: 'bound', t: 'Bounding ușor', d: '2 × 20 m, pași săriți lungi, aterizare liniștită (blocul de putere).' });
  return { items: out, plyo: p };
}
function drillsBlock(sess, D, opts, which = 'drills') {
  const f = sess?.[which === 'post' ? 'fin2' : 'fin'] || {}; const got = f.items || {};
  const r = drillItems(D, opts, which); const items = Array.isArray(r) ? r : r.items; const p = Array.isArray(r) ? null : r.plyo;
  const body = `${p ? `<p class="note">${esc(PLYO_LEVELS[p.level].note)} ${esc(p.note)}</p>` : ''}
    ${items.map((x) => `<div class="rec-item"><div class="toggle"><div><b>${esc(x.t)}</b><p class="mut" style="font-size:13px">${esc(x.d)}</p></div><button class="sw" role="switch" aria-checked="${!!got[x.k]}" data-a="drillItem" data-b="${which}" data-v="${x.k}" aria-label="${esc(x.t)}"></button></div></div>`).join('')}
    ${p ? `<div class="toggle mt8"><span class="mut" style="font-size:13.5px">Am simțit dureri (genunchi, tendoane)</span><button class="sw" role="switch" aria-checked="${!!f.pain}" data-a="finPain" data-b="${which}" aria-label="Dureri la pliometrie"></button></div>` : ''}
    <p class="mut mt8" style="font-size:13px">${{ agil: 'Picioarele proaspete, înaintea forței: frânare curată, calitate maximă, nu oboseală.', pap: 'Contrast PAP: săriturile vin după seria grea, cu pauză completă. Dacă aterizările devin grele, oprește.', rot: 'Exploziv din șolduri, trunchiul transmite forța.' }[D[which].kind] || (p ? 'Doar cu picioarele proaspete, înaintea forței. Calitate, nu oboseală.' : 'Înainte de forță: potențează împinsul greu.')}</p>`;
  const subTxt = p ? `${D[which].min} min · nivelul ${p.level + 1} · ${esc(p.name)}` : D[which].kind === 'medball' ? '3 × 5 maximale' : `${D[which].min} min · ${items.length} ${items.length === 1 ? 'exercițiu' : 'exerciții'}`;
  return blockWrap(which, 'int', D[which].label, subTxt, !!f.done, body);
}

/* Kickboxing (marți seara, sâmbătă dimineața): bifat cu durata și RPE-ul, cu cronometru de reprize. */
function sportBlock(sess, D) {
  const S = D.sport; const r = sess?.sport || {}; const heavy = bodyStats(st).kg >= RUN_MAX_KG;
  const body = `<div class="target"><span class="big num">${S.min}</span><span class="unit">min · RPE ${S.rpe}</span></div>
    <ul class="steps">${S.how.map((h) => `<li class="int"><b>·</b>${esc(h)}</li>`).join('')}</ul>
    ${S.gap ? `<p class="note">Minimum ${S.gap} ore după sesiunea anterioară a zilei.</p>` : ''}
    ${heavy ? `<p class="note warn">Peste ${RUN_MAX_KG} kg: deplasare pe toată talpa, fără țopăit continuu pe vârfuri; sparring-ul rămâne tehnic și controlat.</p>` : ''}
    <div class="grid2 mt12">${field('data-f="sport.min"', r.min ?? S.min, 'Minute', 'min', 'numeric')}<span></span></div>
    ${rpeSeg('sport.rpe', r.rpe)}
    <div class="row mt12"><button class="btn" data-a="sportTimer">${I.play}Reprize ${S.rounds.n} × ${S.rounds.work / 60}′</button><button class="btn ${r.done ? '' : 'pri'}" style="flex:1" data-a="sportDone">${r.done ? 'Bifat ✓' : 'Bifează'}</button></div>`;
  return blockWrap('sport', 'int', S.label, `${S.min} min · RPE ${S.rpe}`, !!r.done, body);
}

/* Înot (opțional): Zona 2 fără impact. */
function swimBlock(sess, D) {
  const S = D.swim; const r = sess?.swim || {};
  const body = `<div class="target"><span class="big num">${S.min}</span><span class="unit">min · opțional · strict sub VT1</span></div>
    <ul class="steps">${S.how.map((h) => `<li class="run"><b>·</b>${esc(h)}</li>`).join('')}</ul>
    <div class="grid2 mt12">${field('data-f="swim.min"', r.min ?? S.min, 'Minute', 'min', 'numeric')}${field('data-f="swim.m"', r.m, 'Distanță', 'm', 'numeric')}</div>
    <div class="row mt12"><button class="btn ${r.done ? '' : 'pri'}" style="flex:1" data-a="swimDone">${r.done ? 'Bifat ✓' : 'Bifează înotul'}</button></div>`;
  return blockWrap('swim', 'run', S.label, `${S.min} min · opțional`, !!r.done, body);
}

function readinessCard(sess, ready) {
  if (sess?.done) return '';
  if (ready) {
    return `<div class="ready"><div class="score">${ring(ready.score, ready.zone)}<div><h3 class="zone-${ready.zone}">Readiness ${ready.score}</h3><p class="mut" style="font-size:14px">${esc(ready.verdict)}</p></div></div>
      ${ready.notes?.length ? `<ul class="bul">${ready.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
      ${ready.rest ? '<button class="btn sm mt12" data-a="missDay">Marchează ziua ca ratată</button>' : ''}
      <button class="linkbtn mt8" data-a="rqReset">Refă check-in-ul</button></div>`;
  }
  const q = ui.rq;
  const segq = (k, label, lo, hi) => `<div class="rq"><span>${label}</span><div class="seg" role="group" aria-label="${label}">${[1, 2, 3, 4, 5].map((v) => `<button data-a="rq" data-k="${k}" data-v="${v}" aria-pressed="${q[k] === v}" title="${v === 1 ? lo : v === 5 ? hi : ''}">${v}</button>`).join('')}</div></div>`;
  return `<div class="ready"><h3>Check-in înainte de antrenament</h3><p class="mut" style="font-size:13.5px">20 de secunde. Antrenorul ajustează volumul după cum arată corpul azi.</p>
    ${segq('sleep', 'Somn', 'prost', 'excelent')}${segq('energy', 'Energie', 'zero', 'maximă')}${segq('sore', 'Febră musc.', 'deloc', 'severă')}${segq('stress', 'Stres', 'calm', 'maxim')}${segq('mood', 'Dispoziție', 'proastă', 'excelentă')}
    <div class="rq"><span>Simptome</span><div class="seg" role="group" aria-label="Simptome de boală">${[['no', 'Nu'], ['above', 'Nas / gât'], ['below', 'Febră / corp']].map(([k, l]) => `<button data-a="rqIll" data-v="${k}" aria-pressed="${(q.ill || 'no') === k}">${l}</button>`).join('')}</div></div>
    <div class="toggle mt8"><span class="mut" style="font-size:13.5px">Dureri articulare (genunchi, tendoane)</span><button class="sw" role="switch" aria-checked="${q.pain}" data-a="rqPain" aria-label="Dureri articulare"></button></div>
    <div class="grid2 mt8">${field('data-rq="rhr"', q.rhr ?? '', 'Puls trezire', 'bpm', 'numeric')}${field('data-rq="hrv"', q.hrv ?? '', 'HRV rMSSD', 'ms', 'numeric')}</div>
    <p class="dim" style="font-size:12px;margin-top:6px">Opționale. Măsurate dimineața, înainte să te ridici din pat. Cu cel puțin 3 măsurători pe săptămână, antrenorul îți învață valorile normale.</p>
    <button class="btn pri wide mt8" data-a="rqSave">Calculează readiness</button></div>`;
}

function blockWrap(key, cls, title, sub, done, body) {
  const open = ui.open.has(key);
  return `<section class="block ${cls} ${done ? 'isdone' : ''}" ${open ? 'open' : ''}>
    <header data-a="toggle" data-v="${key}" role="button" aria-expanded="${open}" tabindex="0"><span class="tag"></span><div class="h"><h3>${title}</h3><p class="sub">${sub}</p></div><span class="state">${done ? 'Făcut' : ''}</span>${I.chev}</header>
    ${open ? `<div class="body">${body}</div>` : ''}</section>`;
}

const field = (attr, val, ph, unit = '', mode = 'decimal', cls = '') => `<label class="field ${cls}"><span class="sr">${ph}</span><input ${attr} value="${esc(val ?? '')}" placeholder="${ph}" inputmode="${mode}" autocomplete="off">${unit ? `<small>${unit}</small>` : ''}</label>`;
function hrField(path, val, range, ph) {
  if (st.profile?.hrMeds) return `<div class="hrf mt8">${field(`data-f="${path}"`, val, ph, 'bpm', 'numeric')}<p class="hrhint">Iei medicație care modifică pulsul: ghidează-te după RPE (Zona 2 ≈ 3–4, prag ≈ 7, 4×4 ≈ 8–9).</p></div>`;
  const s = hrStatus(+val, range);
  const msg = !s ? '' : s.k === 'in' ? 'în zonă ✓' : s.k === 'hi' ? `peste zonă cu ${s.d} bpm — mai încet` : `sub zonă cu ${s.d} bpm — poți apăsa puțin`;
  return `<div class="hrf mt8">${field(`data-f="${path}" data-hr="1"`, val, ph, 'bpm', 'numeric')}<p class="hrhint ${s ? 'hr-' + s.k : ''}">Încadrează-te în <b>${range[0]}–${range[1]} bpm</b>${msg ? ` · ${msg}` : ''}</p></div>`;
}
const segYN = (path, val, sess) => `<div class="seg" role="group"><button data-a="seg" data-f="${path}" data-v="true" aria-pressed="${val === true}">Da</button><button data-a="seg" data-f="${path}" data-v="false" aria-pressed="${val === false}">Nu</button></div>`;
const rpeSeg = (path, val) => `<label class="lbl">Cât de greu a fost (RPE 1–10)</label><div class="seg" role="group" aria-label="RPE">${[4, 5, 6, 7, 8, 9, 10].map((v) => `<button data-a="seg" data-f="${path}" data-v="${v}" aria-pressed="${+val === v}">${v}</button>`).join('')}</div>`;

/* alergare ușoară / lungă */
function runBlock(day, sess, opts) {
  const D = DAYS[day]; const t = runTarget(st, day, opts); const r = sess?.run || {};
  const body = `
    <div class="target"><span class="big num">${t.min}</span><span class="unit">minute</span></div>
    <div class="pills"><span class="pill run">Puls ${t.z2[0]}–${t.z2[1]}</span><span class="pill">Zona 2 · conversațional</span>${t.mode !== 'run' ? `<span class="pill gold">${t.cm.label}</span>` : ''}</div>
    <p class="note coach"><b>Antrenor:</b> ${esc(t.note)}</p>
    ${t.modeNote ? `<p class="note warn">${esc(t.modeNote)}${D.run.bike ? ' Row-ul e o alternativă bună, la același puls.' : ''}${t.cm.auto && t.cm.why.length && !D.run.bike ? ` Decizia antrenorului: ${esc(t.cm.why.join(', '))}.` : ''}${t.cm.back ? ` ${esc(t.cm.back)}` : ''}</p>` : ''}
    ${t.cm.note ? `<p class="note">${esc(t.cm.note)}</p>` : ''}
    ${D.run.gap ? `<p class="note">Sesiunea de seară: la minimum ${D.run.gap} ore după cea de dimineață.</p>` : ''}
    ${t.drift ? `<p class="note warn"><b>Stop la ${t.drift.pct}% derivă:</b> ${esc(t.drift.text)}</p>` : ''}
    ${D.run.cross && t.mode === 'run' ? '<p class="note">Cross-training: azi poți face aceeași Zonă 2 pe bicicletă. Primele 4–5 săptămâni pe un aparat nou sunt pentru tehnică.</p>' : ''}
    ${t.structure ? `<ul class="steps">${t.structure.map((s, i) => `<li class="run"><b>${['Start', 'Bloc', 'Final'][i]}</b>${esc(s)}</li>`).join('')}</ul>` : ''}
    <div class="grid2 mt12">${field('data-f="run.min"', r.min ?? t.min, 'Minute', 'min', 'numeric')}${field('data-f="run.km"', r.km, 'Distanță', 'km')}</div>
    <div class="grid2 mt8">${field('data-f="run.pace"', r.pace, 'Ritm', '/km', 'text')}<span></span></div>
    ${hrField('run.hr', r.hr, t.z2, 'Puls mediu')}
    ${rpeSeg('run.rpe', r.rpe)}
    <div class="row mt12"><button class="btn" data-a="runTimer" data-v="${t.min}">${I.play}Cronometru</button><button class="btn ${r.done ? '' : 'pri'}" style="flex:1" data-a="runDone">${r.done ? 'Bifat ✓' : 'Bifează alergarea'}</button></div>`;
  const title = t.mode === 'run' || D.run.bike ? D.run.label : `${t.cm.label} (${D.run.type === 'long' ? 'lungă, ' : ''}Zona 2)`;
  return blockWrap('run', 'run', title, `${t.min} min · ${D.run.goal}`, r.done, body);
}

/* prag */
const thrName = () => (PLAN.sub_threshold ? 'Sub-prag' : 'Prag');
function thrBlock(sess, opts) {
  const t = thresholdTarget(st, opts); const r = sess?.thr || {};
  const ladder = `<div class="strip" style="height:6px" aria-label="Treapta ${t.level + 1} din ${THRESHOLD_LADDER.length}">${THRESHOLD_LADDER.map((_, i) => `<i class="${i <= t.level ? 'run' : ''}"></i>`).join('')}</div>`;
  const body = t.easy ? `
    <p class="note warn">${esc(t.note)}</p>
    <div class="row mt12"><button class="btn" data-a="runTimer" data-v="35">${I.play}Cronometru 35 min</button><button class="btn pri" style="flex:1" data-a="thrDone" data-easy="1">${r.done ? 'Bifat ✓' : 'Bifează varianta ușoară'}</button></div>` : `
    <div class="target"><span class="big num">${t.reps} × ${t.min}</span><span class="unit">min ${PLAN.sub_threshold ? `la ${PLAN.thrPct || '90–94% din prag'}` : 'la prag'} · ${t.rest} s ușor</span></div>
    <p class="mut mt8" style="font-size:13px">Treapta ${t.level + 1} din ${THRESHOLD_LADDER.length}</p>${ladder}
    <div class="pills"><span class="pill int">Puls ${PLAN.sub_threshold ? 'sub-prag' : 'prag'} ${t.thr[0]}–${t.thr[1]}</span>${t.pace ? `<span class="pill run">Ritm ${fmtPace(t.pace[1])}–${fmtPace(t.pace[0])} /km</span>` : ''}<span class="pill">RPE țintă ${PLAN.thrRpe || (PLAN.sub_threshold ? '6–7' : '7')}</span></div>
    <ul class="steps">
      ${dayPlan(st, curDay()).sprintWarm ? `<li class="run"><b>10 min</b>Alergare ușoară${t.cm.mode === 'run' ? ' + A-skips / B-skips' : ' + mers cu genunchii sus (A-march)'}</li>
      <li class="int"><b>4 ×</b>${t.cm.mode === 'run' ? 'sprint de 40–50 m la 95% din viteză' : 'sprint de 8–10 s pe bicicletă la 95% (fără impact)'}, 90 s pauză completă</li>` : '<li class="run"><b>12 min</b>Încălzire ușoară + drills (genunchi sus, pendulări, 3 accelerări)</li>'}
      <li class="int"><b>${t.reps} × ${t.min}′</b>${t.cm.mode === 'run' || t.cm.mode === 'runwalk' ? (PLAN.sub_threshold ? `Ritm sub-prag (${PLAN.thrPct || '90–94% din ritmul de prag'})` : 'Ritm de prag') : t.cm.mode === 'bike' ? 'Efort sub-prag pe bicicletă (cadență 85–95)' : 'Efort sub-prag pe bandă: înclinare 10–15%, viteză constantă'}: ${PLAN.sub_threshold ? '„controlat”, nu „la limită”, poți spune o propoziție scurtă' : '„confortabil de greu”, poți spune 3–4 cuvinte'}</li>
      <li class="run"><b>${t.rest} s</b>${t.cm.mode === 'run' || t.cm.mode === 'runwalk' ? 'Mers / jogging ușor' : 'Efort foarte ușor'} între repetări</li>
      <li class="run"><b>5–10 min</b>Revenire ușoară</li>
    </ul>
    <p class="note coach"><b>Antrenor:</b> ${esc(t.note)}</p>
    ${dayPlan(st, curDay()).thrNote ? `<p class="note">${esc(dayPlan(st, curDay()).thrNote)}</p>` : ''}
    ${PLAN.macro ? `<p class="note warn"><b>Regula de frânare:</b> dacă RPE-ul sare cu 2 peste țintă sau pulsul derivează cu peste 5% devreme, tai un interval sau te oprești.</p>` : ''}
    ${PLAN.macro && !t.pace5k && t.cm.mode === 'run' ? '<p class="note">Fără ritm de 5K calibrat: lucrezi după puls și RPE. Fă testul VT2 din Plan → Ciclul → Calibrare ca să primești ritmul în min/km.</p>' : ''}
    ${t.cm.mode !== 'run' ? `<p class="note warn">${esc(t.cm.label)}: ${esc(t.cm.how)}</p>` : ''}
    <div class="grid2 mt12">${field('data-f="thr.km"', r.km, 'Distanță', 'km')}${field('data-f="thr.pace"', r.pace, t.cm.mode === 'bike' ? 'Watti' : 'Ritm', t.cm.mode === 'bike' ? 'W' : '/km', 'text')}</div>
    ${hrField('thr.hr', r.hr, t.thr, 'Puls mediu pe repetări')}
    ${rpeSeg('thr.rpe', r.rpe)}
    <div class="grid2"><div><label class="lbl">Split-uri egale?</label>${segYN('thr.even', r.even)}</div><div><label class="lbl">Toate repetările?</label>${segYN('thr.allReps', r.allReps)}</div></div>
    <div class="row mt12"><button class="btn" data-a="thrTimer">${I.play}Cronometru</button><button class="btn ${r.done ? '' : 'pri'}" style="flex:1" data-a="thrDone">${r.done ? 'Bifat ✓' : 'Bifează pragul'}</button></div>`;
  return blockWrap('thr', 'run', t.easy ? `${thrName()} → ușor azi` : t.cm.mode === 'run' ? (PLAN.sub_threshold ? 'Sub-prag (model norvegian)' : 'Threshold Run') : `${thrName()} · ${t.cm.label}`, t.easy ? 'Readiness scăzut' : `${t.reps} × ${t.min} min · treapta ${t.level + 1}`, r.done, body);
}

/* ridicări */
const ACT = { load: '+ greutate', reps: '+ repetări', hold: 'consolidează', reset: 'reset', start: 'start', deload: 'descărcare', ease: 'ușor azi', brake: 'frânare' };
function liftsBlock(day, sess, opts) {
  const D = DAYS[day]; let doneSets = 0, totalSets = 0;
  const exs = liftOrder(st, D.lifts.list).map((slot) => {
    const ex = EX[slot.id]; const entry = sess?.lifts?.[slot.id];
    const t = entry?.plan || liftTarget(st, day, slot, opts);
    const rows = entry ? entry.sets : t.reps.map((r) => ({ w: t.w ?? '', r, done: false }));
    totalSets += rows.length; doneSets += rows.filter((x) => x.done).length;
    const swap = st.swaps[slot.id];
    const unit = ex.kind === 'db' ? 'kg/m' : 'kg';
    return `<div class="ex" id="ex-${slot.id}">
      <div class="exh"><div class="n"><h4>${esc(swap || ex.name)}</h4>
        <p class="tg">${slot.mode === 'max' ? `<b>Forță${slot.pct ? ` ${Math.round(slot.pct * 100)}% TM` : ' maximă'}</b> · ` : slot.mode === 'speed' ? `<b>Viteză${slot.pct ? ` ${Math.round(slot.pct * 1000) / 10}% TM` : ''}</b> · ` : slot.mode === 'heavy' ? '<b>Greu</b> · ' : slot.ss ? '<b>Superset</b> · ' : ''}${swap ? `în loc de ${esc(ex.name)} · ` : ''}<b>${t.reps.length} × ${slot.min === slot.max ? slot.min : `${slot.min}–${slot.max}`}</b> @ <b>${fmtLoad(t.w, slot.id)}</b></p></div>
        <span class="act ${t.action}">${ACT[t.action] || ''}</span></div>
      <p class="note">${esc(t.note)}</p>
      ${slot.rpe && slot.mode && rows.some((x) => x.done && +x.rpe >= slot.rpe + 2) ? `<p class="note warn"><b>Regula de frânare:</b> RPE ${Math.max(...rows.filter((x) => x.done).map((x) => +x.rpe || 0))} e cu 2 peste țintă (${slot.rpe}). Taie 1–2 serii azi.</p>` : ''}
      <div class="sets">${rows.map((x, i) => `<div class="set ${x.done ? 'done' : ''}">
        <span class="si">${i + 1}</span>
        ${field(`data-l="${slot.id}:${i}:w"`, x.w, ex.kind === 'wbw' ? '±' : '—', unit)}
        ${field(`data-l="${slot.id}:${i}:r"`, x.r, '—', 'rep', 'numeric')}
        ${field(`data-l="${slot.id}:${i}:rpe"`, x.rpe, 'RPE', '', 'decimal', 'rpe')}
        <button class="chk ${x.done ? 'on' : ''}" data-a="setDone" data-id="${slot.id}" data-i="${i}" aria-label="Serie ${i + 1} ${x.done ? 'făcută' : 'nefăcută'}">${I.check}</button></div>`).join('')}</div>
      <div class="exmeta"><button class="linkbtn" data-a="cue" data-v="${slot.id}">Execuție</button>${ex.alt ? `<button class="linkbtn" data-a="swap" data-v="${slot.id}">Alternativă</button>` : ''}<button class="linkbtn" data-a="addSet" data-v="${slot.id}">+ serie</button></div>
      ${ui.open.has('cue:' + slot.id) ? `<p class="cue">${esc(ex.cue)}</p>` : ''}
    </div>`;
  }).join('');
  const body = `<p class="mut" style="font-size:13px">Pauză ${D.lifts.rest} s între seriile grele · ${opts.ready?.zone === 'amber' ? '2' : '1–2'} repetări în rezervă, fără cedare. ${D.lifts.gap ? `Sesiunea de seară: la minimum ${D.lifts.gap} ore după cea de dimineață. ` : ''}${PLAN.noDeload ? 'Notează RPE-ul pe fiecare serie: greutatea crește doar când același efort se simte mai ușor.' : 'Bifează seria și pornește pauza automat.'}</p>${D.lifts.cutoff && PLAN.id === 'sys2' ? '<p class="note warn"><b>Pragul de viteză:</b> dacă viteza de execuție scade vizibil sau RPE-ul trece de 8, oprești seriile rămase ale exercițiului.</p>' : ''}${exs}${D.combo ? `<p class="note warn"><b>Săptămânile 19–21:</b> ${esc(D.combo)}</p>` : ''}`;
  return blockWrap('lifts', 'lift', D.lifts.label, `${D.lifts.list.length} exerciții · ${doneSets}/${totalSets} serii`, totalSets && doneSets >= totalSets, body);
}

/* volum pe greutatea corpului (2026-12-07): 200 Push-ups, 60 Pull-ups, 200 Sit-ups în multe serii */
const volSum = (e) => (e?.sets || []).filter((x) => x.done).reduce((a, x) => a + (+x.r || 0), 0);
const volDone = (D, s) => D.volume.list.every((x) => volSum(s?.vol?.[x.id]) >= x.total);
function volEntry(sess, id) {
  sess.vol ||= {};
  if (sess.vol[id]) return sess.vol[id];
  const slot = DAYS[sess.day].volume.list.find((x) => x.id === id);
  const t = volumeTarget(st, id, slot.total);
  return (sess.vol[id] = { size: t.size, sets: Array.from({ length: t.sets }, (_, k) => ({ r: Math.min(t.size, slot.total - k * t.size), done: false })) });
}
function volBlock(day, sess) {
  const D = DAYS[day];
  const exs = D.volume.list.map((slot) => {
    const ex = EX[slot.id]; const t = volumeTarget(st, slot.id, slot.total); const e = sess?.vol?.[slot.id];
    const rows = e ? e.sets : Array.from({ length: t.sets }, (_, k) => ({ r: Math.min(t.size, slot.total - k * t.size), done: false }));
    const got = volSum(e);
    return `<div class="ex">
      <div class="exh"><div class="n"><h4>${ex.name}</h4><p class="tg"><b>${got} / ${slot.total}</b> · ${rows.length} serii × ~${e?.size ?? t.size}</p></div>
        <span class="act ${got >= slot.total ? 'load' : 'reps'}">${got >= slot.total ? 'gata' : 'volum'}</span></div>
      <p class="note">${esc(t.note)}</p>
      <div class="sets">${rows.map((x, i) => `<div class="set core ${x.done ? 'done' : ''}" style="grid-template-columns:26px 1fr 44px">
        <span class="si">${i + 1}</span>${field(`data-v2="${slot.id}:${i}"`, x.r, 'Repetări', 'rep', 'numeric')}
        <button class="chk ${x.done ? 'on' : ''}" data-a="volDone" data-id="${slot.id}" data-i="${i}" aria-label="Serie ${i + 1}">${I.check}</button></div>`).join('')}</div>
      <div class="exmeta"><button class="linkbtn" data-a="cue" data-v="${slot.id}">Execuție</button><button class="linkbtn" data-a="volAdd" data-v="${slot.id}">+ serie</button></div>
      ${ui.open.has('cue:' + slot.id) ? `<p class="cue">${esc(ex.cue)}</p>` : ''}
    </div>`;
  }).join('');
  const done = !!sess && volDone(D, sess);
  return blockWrap('vol', 'core', D.volume.label, D.volume.list.map((x) => `${volSum(sess?.vol?.[x.id])}/${x.total} ${EX[x.id].name}`).join(' · '), done,
    `<p class="mut" style="font-size:13px">Multe serii scurte, fără cedare. Le poți face în circuit (o serie din fiecare, 60–90 s pauză) sau pe rând. Dacă o serie iese mai mică, scrie numărul real: totalul se recalculează, iar „+ serie” adaugă una nouă.</p>${exs}`);
}

/* abdomen & repetări maxime */
function coreBlock(day, sess, opts) {
  const D = DAYS[day]; let all = true;
  const exs = D.core.list.map((slot) => {
    const ex = EX[slot.id]; const hold = ex.kind === 'hold';
    const entry = sess?.core?.[slot.id];
    const t = entry?.plan || repTarget(st, slot.id, slot.sets, { ...opts, slot });
    const rows = entry ? entry.sets : Array.from({ length: slot.sets }, (_, k) => ({ r: t.pyr ? t.pyr[k] : (t.per ?? ''), done: false }));
    if (!rows.every((x) => x.done)) all = false;
    const max = t.weekly || t.pyr ? null : maxFor(st, slot.id).value;
    return `<div class="ex">
      <div class="exh"><div class="n"><h4>${ex.name}</h4><p class="tg">${t.mode === 'test' ? '<b>Test de maxim</b> la prima serie' : t.pyr ? `<b>${t.pyr.join(' · ')} ținute × 10 s</b>${ex.side ? ' · pe fiecare parte' : ''}` : `<b>${slot.sets} × ${t.per}${hold ? ' s' : ''}</b>${max ? ` · maxim ${max}${hold ? ' s' : ''}` : ''}`}</p></div>
        <span class="act ${t.mode === 'test' ? 'test' : 'reps'}">${t.mode === 'test' ? 'test' : t.pyr ? 'McGill' : slot.emom ? 'EMOM' : slot.dens ? 'densitate' : t.fixed ? 'fix' : t.weekly ? 'săptămânal' : 'spre maxim'}</span></div>
      <p class="note">${esc(t.note)}${t.retest ? ' <b style="color:var(--gold2)">Test nou recomandat.</b>' : ''}</p>
      ${slot.emom && t.per ? `<div class="row mt8"><button class="btn sm" data-a="emomPush" data-v="${D.core.emomAlt ? slot.sets * 2 : slot.sets}" data-n="${t.per}" ${D.core.emomAlt ? 'data-alt="1"' : ''}>${I.play}EMOM ${D.core.emomAlt ? slot.sets * 2 : slot.sets} min</button></div>` : ''}
      <div class="sets">${rows.map((x, i) => `<div class="set core ${x.done ? 'done' : ''}" style="grid-template-columns:26px 1fr ${hold ? '44px ' : ''}44px">
        <span class="si">${i + 1}</span>${field(`data-c="${slot.id}:${i}"`, x.r, hold ? 'Secunde' : ex.pyr ? 'Ținute' : 'Repetări', hold ? 's' : ex.pyr ? '×10 s' : 'rep', 'numeric')}
        ${hold ? `<button class="chk" style="color:var(--mut)" data-a="holdTimer" data-v="${slot.id}" data-i="${i}" aria-label="Cronometru plank">${I.play}</button>` : ''}
        <button class="chk ${x.done ? 'on' : ''}" data-a="coreDone" data-id="${slot.id}" data-i="${i}" aria-label="Serie ${i + 1}">${I.check}</button></div>`).join('')}</div>
      <div class="exmeta"><button class="linkbtn" data-a="cue" data-v="${slot.id}">Execuție</button></div>
      ${ui.open.has('cue:' + slot.id) ? `<p class="cue">${esc(ex.cue)}</p>` : ''}
    </div>`;
  }).join('');
  const mc = D.core.list.some((s) => EX[s.id].pyr);
  return blockWrap('core', 'core', D.core.label, mc ? 'Curl-up · Side Plank · Bird Dog — stabilitate pentru spate' : `${D.core.list.map((s) => EX[s.id].name).join(' + ')}${D.core.note ? '' : ' · progresie săptămânală'}`, all && !!sess?.core && Object.keys(sess.core).length,
    `<p class="mut" style="font-size:13px">${D.core.note ? esc(D.core.note) : mc ? 'McGill Big 3: ținute scurte de 8–10 s, respirație normală. Protejează coloana și pregătește core-ul pentru ridicări grele.' : D.core.list.some((x) => x.id === 'situp') ? 'Sit-ups: 45–60 s pauză, ~60% din maxim, retest la 3 săptămâni. Restul: 60–90 s pauză, țintă care crește săptămânal.' : '60–90 s pauză. Ținta crește automat în fiecare săptămână.'}</p>${exs}`);
}

/* condiție (miercuri) */
function condBlock(sess, opts) {
  const rec = conditioningPick(st); const c = sess?.cond || {};
  const pick = c.opt || ui.condPick || rec;
  const choose = Object.values(CONDITIONING).map((o) => `<button class="opt" data-a="condPick" data-v="${o.key}" aria-pressed="${pick === o.key}">
      ${o.key === rec ? '<em>Recomandat</em>' : ''}<b>${o.label} · ${o.name}</b><span>${o.sub}</span></button>`).join('');
  let detail = '';
  if (pick === 'A1') {
    const e = engineTarget(st);
    detail = `<div class="target mt12"><span class="big num">${e.rounds} × 250</span><span class="unit">m ski / row · ${e.rest} s pauză</span></div>
      <p class="note coach"><b>Antrenor:</b> ${esc(e.note)}</p>
      <div class="grid2 mt12">${field('data-f="cond.time"', c.time, 'Timp total', 'mm:ss', 'text')}${field('data-f="cond.split"', c.split, 'Split mediu', '/250', 'text')}</div>
      ${hrField('cond.hr', c.hr, hrRanges(st).nor, 'Puls mediu pe runde')}
      ${rpeSeg('cond.rpe', c.rpe)}<label class="lbl">Split-uri constante (±3 s)?</label>${segYN('cond.even', c.even)}
      <div class="row mt12"><button class="btn" data-a="engTimer" data-r="${e.rounds}" data-s="${e.rest}">${I.play}Cronometru</button><button class="btn ${c.done ? '' : 'pri'}" style="flex:1" data-a="condDone" data-v="A1" data-l="${e.level}">${c.done ? 'Bifat ✓' : 'Bifează'}</button></div>`;
  } else if (pick === 'A2') {
    const n = norwegianTarget(st); const outs = c.outputs || [];
    detail = `<div class="target mt12"><span class="big num">4 × 4</span><span class="unit">min la ${n.nor[0]}–${n.nor[1]} bpm</span></div>
      <ul class="steps"><li class="run"><b>10 min</b>Încălzire progresivă, ultimele 2 min aproape de zonă</li><li class="int"><b>4 min</b>Interval — 85–95% FCmax, greu dar constant (×4)</li><li class="run"><b>3 min</b>Recuperare activă ${n.rec[0]}–${n.rec[1]} bpm (×3)</li><li class="run"><b>5 min</b>Revenire</li></ul>
      <p class="note coach"><b>Antrenor:</b> ${esc(n.note)}${n.target ? ` Țintă output: <b>${n.target}</b>.` : ''}</p>
      <label class="lbl">Aparat</label><select class="in" data-f="cond.mod">${['Ramat', 'Bicicletă', 'SkiErg', 'Bandă înclinată', 'Alergare (deal)'].map((m) => `<option ${(c.mod || defMachine()) === m ? 'selected' : ''}>${m}</option>`).join('')}</select>
      <label class="lbl">Output pe interval (metri, watti sau km/h)</label>
      <div class="grid2" style="grid-template-columns:repeat(4,1fr)">${[0, 1, 2, 3].map((i) => field(`data-f="cond.outputs.${i}"`, outs[i], `#${i + 1}`)).join('')}</div>
      ${hrField('cond.hrLast', c.hrLast, n.nor, 'Puls la finalul intervalului 4')}
      ${hrField('cond.hrRec', c.hrRec, n.rec, 'Puls în recuperarea activă')}
      ${rpeSeg('cond.rpe', c.rpe)}
      <div class="row mt12"><button class="btn" data-a="norTimer">${I.play}Cronometru</button><button class="btn ${c.done ? '' : 'pri'}" style="flex:1" data-a="condDone" data-v="A2">${c.done ? 'Bifat ✓' : 'Bifează'}</button></div>`;
  } else {
    const a = amrapTarget(st); const per = c.per || 10;
    detail = `<div class="target mt12"><span class="big num">10:00</span><span class="unit">AMRAP${a.target ? ` · țintă ${a.target} repetări` : ''}</span></div>
      <ul class="steps">${AMRAP_STATIONS.map((id) => `<li class="int"><b>${per}</b>${EX[id].name}</li>`).join('')}</ul>
      <p class="note coach"><b>Antrenor:</b> ${esc(a.note)}</p>${a.scaling ? `<p class="note warn">${esc(a.scaling)}</p>` : ''}
      <div class="grid3 mt12">${field('data-f="cond.rounds"', c.rounds, 'Runde', 'r', 'numeric')}${field('data-f="cond.reps"', c.reps, 'Rep. extra', 'rep', 'numeric')}${field('data-f="cond.per"', c.per ?? 10, 'Rep/stație', '', 'numeric')}</div>
      ${rpeSeg('cond.rpe', c.rpe)}
      <div class="row mt12"><button class="btn" data-a="amrapTimer">${I.play}Cronometru</button><button class="btn ${c.done ? '' : 'pri'}" style="flex:1" data-a="condDone" data-v="B">${c.done ? 'Bifat ✓' : 'Bifează'}</button></div>`;
  }
  const body = `<div class="opts">${choose}</div>${detail}<p class="mut mt12" style="font-size:13px">După condiție: 2–3 min de liniște, apoi stretching ușor. Provocator, nu maximal.</p>`;
  return blockWrap('cond', 'int', 'Conditioning', `${CONDITIONING[pick].name} · ${CONDITIONING[pick].label}`, c.done, body);
}

/** The EMOM block: the Hybrid365 power finisher, or Viada's plyometrics with the level picked by the engine. */
function finFor(D, opts = {}) {
  const F = D.finisher; if (!F.plyo) return { ...F, emom: F.emom || 10, note: F.note || 'Explozie maximă, nu oboseală: dacă viteza scade, oprește seria. Plyo push-ups se pot face cu mâinile pe bancă.' };
  const p = plyoTarget(st, opts);
  return { ...F, odd: p.odd, even: p.even, level: p.level, note: `${p.note} ${p.note2 || ''}`.trim(), tip: PLYO_LEVELS[p.level].note, name: p.name };
}
function finBlock(sess, D = DAYS.fri, opts = {}) {
  const f = sess?.fin || {}; const F = finFor(D, opts);
  const body = `<div class="target"><span class="big num">EMOM ${F.emom}</span><span class="unit">${F.plyo ? `nivelul ${F.level + 1} din ${PLYO_LEVELS.length} · ${esc(F.name)}` : 'alternant'}</span></div>
    <ul class="steps"><li class="int"><b>Impar</b>${esc(F.odd)}</li><li class="int"><b>Par</b>${esc(F.even)}</li></ul>
    ${F.tip ? `<p class="note">${esc(F.tip)}</p>` : ''}<p class="note coach"><b>Antrenor:</b> ${esc(F.note)}</p>
    ${F.plyo ? `<div class="toggle mt8"><span class="mut" style="font-size:13.5px">Am simțit dureri (genunchi, tendoane)</span><button class="sw" role="switch" aria-checked="${!!f.pain}" data-a="finPain" aria-label="Dureri la pliometrie"></button></div>` : ''}
    ${rpeSeg('fin.rpe', f.rpe)}
    <div class="row mt12"><button class="btn" data-a="emomTimer">${I.play}Cronometru</button><button class="btn ${f.done ? '' : 'pri'}" style="flex:1" data-a="finDone">${f.done ? 'Bifat ✓' : 'Bifează'}</button></div>`;
  return blockWrap('fin', 'int', F.label, F.plyo ? `EMOM ${F.emom} min · ${F.name}` : `EMOM ${F.emom} min · ${F.opt ? 'opțional' : 'putere'}`, f.done, body);
}

/* Sunday (2026-11-29): every item runs as a guided timer, the moves with animated figures; the breathing offers
   4-7-8 or Wim Hof. A finished guide ticks its item. */
function recRow(x, on) {
  const R = SUNDAY[x.id];
  const go = x.id === 'breath'
    ? `<div class="rec-go"><button class="btn" data-a="recBreath" data-v="478">${I.play}4-7-8</button><button class="btn" data-a="recBreath" data-v="wh">${I.play}Wim Hof</button></div>`
    : R ? `<div class="rec-go"><button class="btn" data-a="recGo" data-v="${x.id}">${I.play}Pornește · ${Math.round(R.moves.reduce((a, m) => a + m.sec, 0) / 60)} min</button></div>` : '';
  const list = R && R.moves.some((m) => figureFor(m.name, false))
    ? `<details class="rec-moves"><summary>Exercițiile (${R.moves.length})</summary>${R.moves.map((m) => `<div class="rec-mv">${figureFor(m.name, false) ? `<div class="rec-fig">${figureFor(m.name, false)}</div>` : ''}<div><b>${esc(m.name)}</b><span>${fmtTime(m.sec)}${m.sides ? ' · pe ambele părți' : ''}${zoneLabel(m.name) ? ` · ${esc(zoneLabel(m.name))}` : ''}</span><p>${esc(m.cue)}</p></div></div>`).join('')}</details>`
    : '';
  return `<div class="rec-item"><div class="toggle"><span>${x.t}</span><button class="sw" role="switch" aria-checked="${on}" data-a="recItem" data-v="${x.id}" aria-label="${x.t}"></button></div>${go}${list}</div>`;
}

/** Ticks a Sunday item once its guide ran to the end. */
function recTick(id) {
  const s = ensureSess(curDay()); s.rec ||= { items: {} }; s.rec.items ||= {};
  s.rec.items[id] = true; persist(); render();
}

function recBlock(sess, D = DAYS.sun) {
  const r = sess?.rec || {}; const items = r.items || {};
  const body = `<p class="mut" style="font-size:13.5px">${D.recMin ? `${D.recMin} min` : '30–45 min'}, intensitate mică. Bifează ce ai făcut.</p>
    ${D.recovery.map((x) => recRow(x, !!items[x.id])).join('')}
    <label class="lbl">Cum te simți (1 = epuizat, 5 = odihnit)</label><div class="seg">${[1, 2, 3, 4, 5].map((v) => `<button data-a="seg" data-f="rec.feel" data-v="${v}" aria-pressed="${+r.feel === v}">${v}</button>`).join('')}</div>
    <div class="grid2 mt12">${field('data-f="rec.sleep"', r.sleep, 'Somn azi-noapte', 'ore')}<span></span></div>`;
  return blockWrap('rec', 'rest', D.recLabel || 'Recovery & Mobility', D.recLabel ? `${D.recovery.length} puncte` : 'Mobilitate, stretching, reset', Object.values(items).filter(Boolean).length >= Math.min(3, D.recovery.length), body);
}

/* ───────── PLAN ───────── */
const THUMB = {
  bench: 'g-th0', inclineDb: 'g-th0', lowHighDb: 'g-th0', flatDb: 'g-th0', pecDeck: 'g-th0', hammerPress: 'g-th0', declinePress: 'g-th0', cgBench: 'g-th0', pushup: 'g-th0',
  seatedOhp: 'g-th1', pushPress: 'g-th1', ohp: 'g-th1', biCurl: 'g-th1', altCurl: 'g-th1', bbCurl: 'g-th1',
  latRaise: 'g-th2', dbLat: 'g-th2', facePull: 'g-th2', pullLat: 'g-th2', wPull: 'g-th2', csRow: 'g-th2', pullup: 'g-th2',
  triPush: 'g-th3', triRope: 'g-th3', triOh: 'g-th4', mcCurl: 'g-c1', mcSide: 'g-c1', mcBird: 'g-c1',
};
const thumbFor = (id, cls) => THUMB[id] || { run: 'g-c3', int: 'g-c2', core: 'g-c1', rest: 'g-c1', test: 'g-bench', lift: 'g-c2' }[cls] || 'g-c2';

// rândurile din „Prezentarea antrenamentului”: blocuri și fiecare exercițiu
function overviewRows(D, k) {
  const rows = [];
  for (const p of sessionParts(D, k, {})) {
    if (p.cls === 'lift' && D.lifts) for (const x of D.lifts.list) rows.push({ t: st.swaps[x.id] || EX[x.id].name, s: `${x.sets} serii × ${x.min}–${x.max} rep`, img: thumbFor(x.id, 'lift') });
    else if (p.cls === 'core' && D.core) for (const x of D.core.list) rows.push({ t: EX[x.id].name, s: EX[x.id].pyr ? `${EX[x.id].pyr.join(' · ')} ținute × 10 s` : `${x.emom ? 'EMOM ' : ''}${x.sets} ${x.emom ? 'min' : 'serii'} × ${repTarget(st, x.id, x.sets, { slot: x }).per ?? '—'}${EX[x.id].kind === 'hold' ? ' s' : ' rep'}`, img: thumbFor(x.id, 'core') });
    else rows.push({ t: p.name, s: p.sub, img: thumbFor('', p.cls) });
  }
  return rows;
}

function viewPlan() {
  const tk = todayKey(); const w = weekIndex(st); const mon = mondayOf(new Date());
  const tab = ui.planTab || 'azi';
  const D = dayPlan(st, tk); const parts = sessionParts(D, tk, {});
  const est = parts.reduce((a, p) => a + p.min, 0);
  const nEx = (D.lifts?.list.length || 0) + (D.core?.list.length || 0) + parts.filter((p) => !['lift', 'core'].includes(p.cls)).length;
  const tabs = [['azi', 'Azi'], ['sapt', 'Săptămâna'], ['ciclu', 'Ciclul']];
  let body = '';
  if (tab === 'azi') {
    const rows = overviewRows(D, tk);
    body = `
    <section class="tcard">
      <img src="assets/g-bench.webp" alt="">
      <div class="tcard-in">
        <p class="tlabel">${I.target}<span>Antrenamentul de azi</span></p>
        <h2 class="brush">${esc(D.title)}</h2>
        <p class="tsub">${esc(D.focus)}</p>
        <div class="tmeta"><span>${I.clock}≈ ${est} min</span><span>${I.bars}${nEx} exerciții</span></div>
      </div>
      <i class="tday">${D.n ? `Ziua ${D.n}/7` : 'Regula pulsului'}</i>
      <button class="cta cta-sm" data-a="goAzi" data-v="${tk}">${I.play}<span>Începe</span></button>
    </section>
    <div class="gsec"><h2>Prezentarea antrenamentului</h2></div>
    <ol class="ovl">${rows.map((r, i) => `<li><button data-a="dayInfo" data-v="${tk}"><i>${i + 1}</i><div><b>${esc(r.t)}</b><small>${esc(r.s)}</small></div><img src="assets/${r.img}.webp" alt="" loading="lazy">${I.right}</button></li>`).join('')}</ol>
    <section class="noexc">${I.crown}<p class="brush">Fără scuze.</p><button data-a="tab" data-v="prog">${I.bars}<span>Fii<br>constant</span></button></section>`;
  } else if (tab === 'sapt') {
    const cards = DAY_KEYS.map((k, i) => {
      const Dk = dayPlan(st, k); const date = iso(addDays(mon, i));
      const sx = st.sessions.find((x) => x.day === k && x.date >= iso(mon) && x.date <= iso(addDays(mon, 6)));
      const done = !!sx?.done; const miss = !done && !!sx?.missed;
      const p = sessionParts(Dk, k, {}); const tot = p.reduce((a, q) => a + q.min, 0) || 1;
      return `<li><article class="wk ${k === tk ? 'today on' : ''} ${done ? 'done' : ''}">
        <i class="wk-n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</i><i class="wk-aura" aria-hidden="true"></i>
        <p class="wk-k">${Dk.name} · ${parseIso(date).getDate()}</p>
        <h3 class="brush">${esc(Dk.title)}</h3><p class="wk-s">${esc(Dk.focus)}</p>
        <div class="dc-bar">${p.map((q) => `<i class="${q.cls}" style="flex:${q.min / tot}"></i>`).join('')}</div>
        <p class="wk-t">~${tot} min · ${p.length} ${p.length === 1 ? 'bloc' : 'blocuri'}</p>
        <p class="wk-st">${done ? '<em class="st ok">✓ făcut</em>' : miss ? '<em class="st miss">ratat</em>' : k === tk ? '<em class="st now">azi</em>' : ''}</p>
        <div class="row"><button class="btn sm" data-a="dayInfo" data-v="${k}">Detalii</button><button class="btn sm pri" data-a="goAzi" data-v="${k}">Deschide</button></div>
      </article></li>`;
    }).join('');
    body = `<p class="mut mt12" style="font-size:14px">Glisează prin zilele săptămânii.</p><ol class="wks flow">${cards}</ol>
    <div class="legend"><span><i style="background:var(--run)"></i>Anduranță</span><span><i style="background:var(--lift)"></i>Forță</span><span><i style="background:var(--int)"></i>Intensitate</span><span><i style="background:var(--test)"></i>Abdomen / test</span><span><i style="background:var(--rest)"></i>Recuperare</span></div>`;
  } else {
    if (PLAN.macro) { body = macroPlanBody(mon); return planShell(tabs, tab, body); }
    const cyc = w % 8; const cycNo = Math.floor(w / 8) + 1; const toTest = weeksToTest(st);
    const cycle = Array.from({ length: 8 }, (_, i) => `<li class="${i === 7 ? 'test' : i === 6 ? 'deload' : 'build'} ${i < cyc ? 'past' : i === cyc ? 'now' : ''}"><i></i><span>${i === 7 ? 'Test' : i === 6 ? 'Desc.' : `S${i + 1}`}</span></li>`).join('');
    const wkDone = DAY_KEYS.filter((k) => st.sessions.some((x) => x.day === k && x.done && x.date >= iso(mon) && x.date <= iso(addDays(mon, 6)))).length;
    body = `<section class="cycle mt12">
      <div class="cy-h"><div><p class="eyebrow">Ciclul ${cycNo}</p><h2>Săptămâna ${cyc + 1} din 8</h2></div>${ringSmall(wkDone, 7)}</div>
      <ol class="cy">${cycle}</ol>
      <p class="mut" style="font-size:13px">${isTestWeek(st) ? 'Săptămâna de test: repere noi pentru toate țintele.' : isDeload(st) ? 'Descărcare: volum redus, consolidezi adaptările.' : cyc < 6 ? `Construcție. Descărcarea vine în săptămâna 7, testul în ${toTest === 1 ? 'săptămâna viitoare' : `${toTest} săptămâni`}.` : 'Urmează testul.'}</p>
    </section>
    <div class="frame mt16"><div class="run"><b>3</b><span>alergări: ușoară, prag, lungă</span></div><div class="lift"><b>3</b><span>upper: forță + hipertrofie</span></div><div class="low"><b>1</b><span>lower: performanță</span></div><div class="int"><b>1</b><span>condiție hibridă</span></div></div>
    <h3 class="sec">Cum progresezi</h3>
    <ul class="bul">
      <li><b>Ridicări:</b> întâi repetări, apoi greutate. Când închizi intervalul pe toate seriile, greutatea urcă automat; două sesiuni ratate aduc un reset de −10%.</li>
      <li><b>Alergări ușoare și lungă:</b> +5–10 min pe săptămână până la plafon (45 / 40 / 90 min), apoi ritm mai bun la același puls.</li>
      <li><b>Prag:</b> 4×6 → 5×6 → 6×6 → 5×7 → 4×8 → 5×8 → pauză 75 s → 60 s.</li>
      <li><b>Condiție:</b> Engine Builder câștigă densitate, Norvegianul 4×4 câștigă output la același puls, AMRAP-ul câștigă repetări (+5%).</li>
      <li><b>Abdomen și greutatea corpului:</b> pornești de la 60% din maxim, +1 repetare (sau +5 s) când bifezi tot, test nou la 4 săptămâni.</li>
      <li><b>Ciclu de 8 săptămâni:</b> 6 de construcție, a 7-a descărcare, a 8-a test.</li>
    </ul>
    <p class="dim mt16" style="font-size:12.5px">Bazat pe cadrul Hybrid365 (run-focused). Modificări: Hack Squat în loc de Back Squat, Leg Extension în loc de Walking Lunge, bloc de abdomen, Engine Builder în Opțiunea A, Norvegianul 4×4 în Opțiunea B, circuit Squats / Push-ups / Sit-ups în Opțiunea C.</p>`;
  }
  return planShell(tabs, tab, body);
}
function planShell(tabs, tab, body) {
  return `<section class="ghero ghero-s">
      <img class="ghero-img peaks" src="assets/peaks.svg" alt="">
      <div class="ghero-in"><h1 class="brush big">Planul</h1><p class="tagline">Disciplina îți<br>aduce libertatea.</p></div>
    </section>
    <nav class="utabs" role="tablist">${tabs.map(([k2, l]) => `<button role="tab" data-a="planTab" data-v="${k2}" aria-selected="${tab === k2}">${l}</button>`).join('')}</nav>
    ${body}`;
}

/* Macrociclul planului activ (2026-12-08 Programul Final, 2026-12-09 Sistemul 2): blocuri, TM-uri, ritmuri și regulile documentului. */
function macroPlanBody(mon) {
  const wkDone = DAY_KEYS.filter((k) => st.sessions.some((x) => x.day === k && x.done && x.date >= iso(mon) && x.date <= iso(addDays(mon, 6)))).length;
  const ph = macroPhase(st); const thr = thresholdTarget(st); const pi = paceInfo(st); const z = hrRanges(st); const M = PLAN.macroDef;
  const strip = Array.from({ length: M.weeks }, (_, i) => { const wk = i + 1; const b = M.blocks.find((x) => wk >= x.from && wk <= x.to);
    const cls = wk === M.test ? 'test' : M.deload?.includes(wk) || M.taper?.includes(wk) ? 'deload' : 'build';
    return `<li class="${cls} ${wk < ph.week ? 'past' : wk === ph.week ? 'now' : ''}" title="Săptămâna ${wk} · blocul ${b.n}"><i></i><span>${wk === M.test ? 'T' : wk === b.from ? `B${b.n}` : M.deload?.includes(wk) ? 'D' : ''}</span></li>`; }).join('');
  const tms = tmLifts().map((id) => { const t = tmInfo(st, id); return `<li><span>${EX[id].name}</span><span>${t.tm ? `TM ${t.tm} kg${t.src === 'sets' ? ' (din serii)' : ''} · ${t.rule === 'block' ? `+${t.step} kg la blocul următor dacă RPE-ul scade${t.trend ? ` (acum ${t.trend.early.toFixed(1)} → ${t.trend.late.toFixed(1)})` : ''}` : `${t.streak}/3 spre +${t.step} kg`}` : 'necalibrat'}</span></li>`; }).join('');
  const thrDay = DAY_KEYS.find((k) => DAYS[k].threshold);
  return `<section class="cycle mt12">
      <div class="cy-h"><div><p class="eyebrow">Macrociclul ${ph.cycle} · ${esc(PLAN.name)}</p><h2>Săptămâna ${ph.week} din ${M.weeks} · Blocul ${ph.block}</h2></div>${ringSmall(wkDone, 7)}</div>
      <ol class="cy cy24">${strip}</ol>
      <p class="mut" style="font-size:13px"><b>${esc(ph.info.name)}.</b> ${esc(ph.info.focus)}${ph.taper && !ph.test ? ` <b>Săptămâna asta: ${taperText(ph)}, aceeași intensitate.</b>` : ''}</p>
      <div class="row wrap mt8"><button class="btn sm" data-a="calib">Calibrare</button><button class="btn sm ghost" data-a="macroShift">${daysBetween(iso(mon), st.settings[macroStartKey()]) > 0 ? 'Începe de săptămâna asta' : 'Începe de luni viitoare'}</button></div>
    </section>
    <div class="frame mt16">${PLAN.frame.map(([c, n, t]) => `<div class="${c}"><b>${n}</b><span>${t}</span></div>`).join('')}</div>
    <h3 class="sec">Blocurile</h3>
    <ul class="bul">${M.blocks.map((b) => `<li${b.n === ph.block ? ' style="color:var(--tx)"' : ''}><b>Blocul ${b.n} (săpt. ${b.from}–${b.to}) · ${esc(b.name)}:</b> ${esc(b.focus)}</li>`).join('')}</ul>
    <h3 class="sec">Training Max (TM)</h3>
    <ul class="exlist">${tms}</ul>
    <p class="mut mt8" style="font-size:13px">TM = greutate ÷ (1,0278 − 0,0278 × repetări), dintr-un 3RM/5RM curat. Fără calibrare, HYBRID îl ia din cea mai bună serie curată.</p>
    <h3 class="sec">Repere de anduranță</h3>
    <ul class="exlist">
      <li><span>Zona 2 (sub VT1)</span><span>${z.z2[0]}–${z.z2[1]} bpm${z.vt1 ? ' · din testul vorbirii' : ' · estimat'}</span></li>
      <li><span>Sub-prag${thrDay ? ` (${DAYS[thrDay].name.toLowerCase()})` : ''}</span><span>${thr.thr[0]}–${thr.thr[1]} bpm${pi ? ` · ${fmtPace(pi.sub[1])}–${fmtPace(pi.sub[0])} /km` : ''}</span></li>
      <li><span>Ritm de prag (VT2)</span><span>${pi ? `${fmtPace(pi.pace)} /km${pi.bumps ? ` (−${pi.bumps * 4} s prin promovare)` : ''}` : 'necalibrat'}</span></li>
      <li><span>vVO₂max</span><span>${pi?.vo2 ? `${fmtPace(pi.vo2)} /km` : 'necalibrat'}</span></li>
    </ul>
    <h3 class="sec">Regulile (aplicate automat)</h3>
    <ul class="bul">
      ${PLAN.rules.map(([t, d]) => `<li><b>${esc(t)}:</b> ${esc(d)}</li>`).join('')}
      <li><b>Sub-prag acum:</b> ${thr.reps} × ${thr.min} min, ${thr.rest} s pauză. Scara: ${THRESHOLD_LADDER.map((x) => `${x.reps}×${x.min}${x.rest !== THRESHOLD_LADDER[0].rest ? ` (${x.rest} s)` : ''}`).join(' → ')}.</li>
    </ul>
    <p class="dim mt16" style="font-size:12.5px">${esc(PLAN.source)}</p>`;
}

function dayInfoSheet(k) {
  const D = DAYS[k]; const changed = new Set(['hackSquat', 'legExt', 'pecDeck', 'hammerPress', 'declinePress']);
  let h = `<h2>${D.name}: ${D.title}</h2><p class="mut mt8">${D.focus}</p>`;
  if (D.run) h += `<h3 class="sec">${D.run.label}</h3><p class="mut">${D.run.min}–${D.run.max} min · ${D.run.goal}</p>${D.run.structure ? `<ul class="bul">${D.run.structure.map((s) => `<li>${s}</li>`).join('')}</ul>` : ''}`;
  if (D.threshold) { const t = thresholdTarget(st); h += PLAN.sub_threshold ? `<h3 class="sec">Sub-prag · model norvegian</h3><ul class="bul"><li>Încălzire 12 min + drills</li><li>${t.reps} × ${t.min} min la 90–94% din prag (puls ${t.thr[0]}–${t.thr[1]}), ${t.rest} s ușor între repetări</li><li>Revenire 10 min</li></ul>` : `<h3 class="sec">Threshold Run · 45–55 min</h3><ul class="bul"><li>Încălzire 10–15 min + drills</li><li>4 × 6 min la ritm de prag, 90 s jogging ușor</li><li>Revenire 10 min</li></ul>`; }
  for (const w of ['drills', 'post']) if (D[w]) { const r = drillItems(D, {}, w); h += `<h3 class="sec">${esc(D[w].label)}</h3><ul class="bul">${(Array.isArray(r) ? r : r.items).map((x) => `<li><b>${esc(x.t)}:</b> ${esc(x.d)}</li>`).join('')}</ul>`; }
  if (D.lifts) h += `<h3 class="sec">${D.lifts.label}</h3><ul class="exlist">${D.lifts.list.map((s) => `<li class="${changed.has(s.id) ? 'new' : ''}"><span>${EX[s.id].name}${s.mode === 'max' ? ` · forță${s.pct ? ` ${Math.round(s.pct * 100)}% TM` : ' maximă'}` : s.mode === 'speed' ? ` · viteză${s.pct ? ` ${Math.round(s.pct * 1000) / 10}% TM` : ''}` : s.mode === 'heavy' ? ' · greu, 2 RIR' : s.ss ? ' · superset' : ''}</span><span>${s.sets} × ${s.min === s.max ? s.min : `${s.min}–${s.max}`}</span></li>`).join('')}</ul><p class="mut mt8" style="font-size:13px">Pauză ${D.lifts.rest} s între seriile grele.</p>${D.combo ? `<p class="mut mt8" style="font-size:13px">${esc(D.combo)}</p>` : ''}`;
  if (D.sport) h += `<h3 class="sec">${esc(D.sport.label)}</h3><ul class="bul">${D.sport.how.map((x) => `<li>${esc(x)}</li>`).join('')}<li>${D.sport.min} min, RPE ${D.sport.rpe}${D.sport.gap ? `, la minimum ${D.sport.gap} h de sesiunea anterioară` : ''}.</li></ul>`;
  if (D.swim) h += `<h3 class="sec">${esc(D.swim.label)} · opțional</h3><ul class="bul">${D.swim.how.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  if (D.conditioning) h += `<h3 class="sec">Conditioning</h3><ul class="bul"><li><b>Opțiunea A · Engine Builder:</b> 8 runde × 250 m ski/row, 45 s pauză.</li><li><b>Opțiunea B · Norvegianul 4×4:</b> 4 × 4 min la 85–95% FCmax, 3 min recuperare activă.</li><li><b>Opțiunea C · Hybrid Circuit:</b> AMRAP 10 min — 10 Squats, 10 Push-ups, 10 Sit-ups.</li></ul>`;
  if (D.finisher) { const F = finFor(D); h += `<h3 class="sec">${esc(F.label)}</h3><ul class="bul"><li>EMOM ${F.emom} min alternant: minute impare ${esc(F.odd)}, pare ${esc(F.even)}.</li>${F.plyo ? `<li>${esc(F.note)}</li>` : ''}</ul>`; }
  if (D.volume) h += `<h3 class="sec">${D.volume.label}</h3><ul class="exlist">${D.volume.list.map((x) => { const t = volumeTarget(st, x.id, x.total); return `<li class="new"><span>${EX[x.id].name}</span><span>${x.total} în ${t.sets} × ~${t.size}</span></li>`; }).join('')}</ul>`;
  if (D.core) h += `<h3 class="sec">${D.core.label}</h3>${D.core.note ? `<p class="mut">${esc(D.core.note)}</p>` : ''}<ul class="exlist">${D.core.list.map((s) => { const t = repTarget(st, s.id, s.sets, { slot: s }); return `<li class="${EX[s.id].pyr ? 'new' : ''}"><span>${EX[s.id].name}</span><span>${t.pyr ? `${t.pyr.join('·')} × 10 s` : `${s.sets} × ${t.per ?? '—'}${EX[s.id].kind === 'hold' ? ' s' : ''}`}</span></li>`; }).join('')}</ul>`;
  if (D.recovery) h += `<h3 class="sec">${esc(D.recLabel || 'Rutina')}</h3><ul class="bul">${D.recovery.map((x) => `<li>${x.t}</li>`).join('')}</ul>`;
  h += `<h3 class="sec">Puncte de coaching</h3><ul class="bul">${D.points.map((p) => `<li>${p}</li>`).join('')}</ul>`;
  h += `<h3 class="sec">Progresie</h3><ul class="bul">${D.progression.map((p) => `<li>${p}</li>`).join('')}</ul>`;
  h += `<button class="btn pri wide mt24" data-a="openDay" data-v="${k}">Deschide în Azi</button>`;
  sheet(h);
}

/* ───────── PROGRES ───────── */
function viewProgress() {
  const done = st.sessions.filter((s) => s.done);
  const w = weekIndex(st);
  // săptămâni consecutive cu ≥4 sesiuni
  let streak = 0;
  for (let i = w; i >= 0; i--) { const n = weekStats(st, i).sessions; if (n >= 4) streak++; else if (i !== w) break; }
  const prCount = done.reduce((a, s) => a + (s.prs?.length || 0), 0);
  const cur = weekStats(st, w);

  // heatmap 12 săptămâni
  const mon = mondayOf(new Date());
  const cols = [];
  for (let c = 11; c >= 0; c--) {
    const ws = addDays(mon, -7 * c);
    cols.push(`<div class="col">${DAY_KEYS.map((_, d) => {
      const date = iso(addDays(ws, d));
      if (date > today()) return '<i class="fut"></i>';
      const ss = st.sessions.filter((s) => s.date === date);
      return `<i class="${ss.some((s) => s.done) ? 'f' : ss.length ? 'p' : ''}" title="${fmtDate(date)}"></i>`;
    }).join('')}</div>`);
  }

  // e1RM
  const lifts = [...new Set(done.flatMap((s) => Object.keys(s.lifts || {})))];
  const selL = lifts.includes(ui.prog) ? ui.prog : lifts[0];
  const bw = latestBodyweight(st) || st.profile.weight;
  const e1 = selL ? done.filter((s) => s.lifts?.[selL]).sort((a, b) => (a.date < b.date ? -1 : 1)).map((s) => ({
    x: fmtDate(s.date), y: Math.max(...s.lifts[selL].sets.filter((x) => x.done).map((x) => e1rm(EX[selL].kind === 'wbw' ? bw + (+x.w || 0) : +x.w || 0, +x.r || 0)), 0),
  })).filter((p) => p.y > 0) : [];

  // alergare pe săptămână (ultimele 8)
  const runs = []; for (let i = Math.max(0, w - 7); i <= w; i++) runs.push({ x: `${i + 1}`, y: weekStats(st, i).runMin });

  // repetări maxime
  const repPts = st.tests.filter((t) => t.ex === ui.rep).sort((a, b) => (a.date < b.date ? -1 : 1)).map((t) => ({ x: fmtDate(t.date), y: t.value }));
  const amrap = done.filter((s) => s.cond?.opt === 'B' && s.cond.done).sort((a, b) => (a.date < b.date ? -1 : 1)).map((s) => ({ x: fmtDate(s.date), y: (s.cond.rounds || 0) * (s.cond.per || 10) * (s.cond.n || 4) + (+s.cond.reps || 0) }));
  const thr = done.filter((s) => s.thr?.done && !s.thr.easySwap).sort((a, b) => (a.date < b.date ? -1 : 1)).map((s) => ({ x: fmtDate(s.date), y: (s.thr.level ?? 0) + 1 }));
  const body = [...st.body].sort((a, b) => (a.date < b.date ? -1 : 1)).map((b) => ({ x: fmtDate(b.date), y: b.kg }));

  const hist = [...done].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, ui.histAll ? 999 : 12);
  const wkDone = cur.days.size;
  const allPrs = done.flatMap((s) => (s.prs || []).map((p) => ({ ...p, date: s.date }))).sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
  const loads = []; for (let i = Math.max(0, w - 7); i <= w; i++) loads.push({ x: `${i + 1}`, y: Math.round(loadStats(st, i).total) });
  const bodyNow = latestBodyweight(st); const body0 = st.body.length ? [...st.body].sort((a, b) => (a.date < b.date ? -1 : 1))[0].kg : null;
  return `<section class="pagehead"><h1>Progres</h1><p>Fiecare serie notată devine un punct pe grafic.</p></section>
    ${xpHero()}
    <section class="phero">
      <div class="ph-ring">${ringSmall(wkDone, 7, 120)}<p>zile făcute<br>săptămâna asta</p></div>
      <div class="ph-stats">
        <div><b class="num" data-count="${done.length}">${done.length}</b><span>${done.length === 1 ? "sesiune" : "sesiuni"}</span></div>
        <div><b class="num" data-count="${streak}">${streak}</b><span>săpt. la rând 4+</span></div>
        <div><b class="num" data-count="${prCount}">${prCount}</b><span>recorduri</span></div>
        <div><b class="num">${bodyNow ? `${bodyNow}` : '—'}</b><span>${bodyNow && body0 ? `kg · ${bodyNow - body0 > 0 ? '+' : ''}${(bodyNow - body0).toFixed(1)} de la start` : 'kg'}</span></div>
      </div>
    </section>
    ${allPrs.length ? `<div class="panel"><div class="ph"><h3>Recorduri recente</h3></div><ul class="prfeed">${allPrs.map((p) => `<li><span>${fmtDate(p.date)}</span><b>${esc(p.text)}</b></li>`).join('')}</ul></div>` : ''}
    <div class="panel"><div class="ph"><h3>Încărcare pe săptămână (UA)</h3></div>${barChart(loads, { color: "#F5F5F7", unit: "UA" })}</div>
    <div class="panel"><div class="ph"><h3>Constanță · 12 săptămâni</h3></div><div class="heat">${cols.join('')}</div></div>
    <div class="panel"><div class="ph"><h3>Forță estimată (e1RM)</h3>${lifts.length ? `<select class="in" data-a="progSel" aria-label="Exercițiu">${lifts.map((id) => `<option value="${id}" ${id === selL ? 'selected' : ''}>${EX[id].name}</option>`).join('')}</select>` : ''}</div>${lineChart(e1, { unit: ' kg', color: '#E5E5EA' })}</div>
    <div class="panel"><div class="ph"><h3>Minute de alergare pe săptămâna programului</h3></div>${barChart(runs, { unit: 'min' })}</div>
    <div class="panel"><div class="ph"><h3>Treapta de prag</h3></div>${lineChart(thr, { color: '#64D2FF', step: true })}</div>
    <div class="panel"><div class="ph"><h3>AMRAP 10 min · repetări</h3></div>${lineChart(amrap, { color: '#FF9F0A' })}</div>
    <div class="panel"><div class="ph"><h3>Repetări maxime</h3><select class="in" data-a="repSel" aria-label="Exercițiu">${REPMAX.map((id) => `<option value="${id}" ${id === ui.rep ? 'selected' : ''}>${EX[id].name}</option>`).join('')}</select></div>${lineChart(repPts, { unit: EX[ui.rep].kind === 'hold' ? ' s' : '' })}
      <button class="btn sm mt12" data-a="tests">Fă un test</button></div>
    <div class="panel"><div class="ph"><h3>Greutate corporală</h3><button class="btn sm" data-a="body">Adaugă</button></div>${lineChart(body, { color: '#A3AAB3', unit: ' kg' })}</div>
    ${benchPanel()}
    <div class="panel"><div class="ph"><h3>Istoric</h3></div>${hist.length ? `<ul class="hist">${hist.map((s) => `<li><button data-a="sessInfo" data-v="${s.id}"><span class="dd">${fmtDate(s.date)}</span><span><b>${esc(dayPlan(st, s.day, s.date).title)}</b><small>${summary(s)}</small></span>${s.prs?.length ? `<span class="prtag">${s.prs.length} PR</span>` : '<span></span>'}</button></li>`).join('')}</ul>` : '<p class="empty">Prima sesiune finalizată apare aici.</p>'}${done.length > 12 && !ui.histAll ? `<button class="btn sm mt12" data-a="histAll">Toate cele ${done.length}</button>` : ''}</div>`;
}

function summary(s) {
  const p = [];
  const sets = Object.values(s.lifts || {}).reduce((a, e) => a + e.sets.filter((x) => x.done).length, 0);
  if (s.run?.done) p.push(`${s.run.min} min alergare`);
  if (s.thr?.done) p.push(s.thr.easySwap ? 'prag → ușor' : `${s.thr.reps}×${s.thr.min}′ ${PLAN.sub_threshold ? 'sub-prag' : 'prag'}`);
  if (sets) p.push(`${sets} serii`);
  for (const [id, e] of Object.entries(s.vol || {})) { const n = volSum(e); if (n) p.push(`${n} ${EX[id].name}`); }
  if (s.cond?.done) p.push(CONDITIONING[s.cond.opt].name);
  if (s.fin?.done) p.push(s.fin.items ? (s.fin.plyo != null ? 'agilitate + pliometrie' : 'medicine ball') : s.fin.plyo != null ? 'pliometrie' : 'EMOM');
  if (s.sport?.done) p.push(`kickboxing ${s.sport.min || ''} min`.replace('  ', ' '));
  if (s.swim?.done) p.push(`înot ${s.swim.min || ''} min`.replace('  ', ' '));
  if (s.rec) p.push('recuperare');
  if (s.readiness) p.push(`readiness ${readiness(s.readiness, st, s.date).score}`);
  if (s.srpe && s.dur) p.push(`${s.srpe * s.dur} UA`);
  return p.join(' · ') || 'fără detalii';
}

function sessSheet(id) {
  const s = st.sessions.find((x) => x.id === id); if (!s) return;
  const lifts = Object.entries(s.lifts || {}).map(([k, e]) => `<li><span>${EX[k].name}</span><span>${e.sets.filter((x) => x.done).map((x) => `${esc(x.w)}×${esc(x.r)}`).join(' · ') || '—'}</span></li>`).join('');
  const core = Object.entries(s.core || {}).map(([k, e]) => `<li><span>${EX[k].name}</span><span>${e.sets.filter((x) => x.done).map((x) => esc(x.r)).join(' · ') || '—'}</span></li>`).join('');
  sheet(`<h2>${esc(dayPlan(st, s.day, s.date).title)}</h2><p class="mut mt8">${fmtDate(s.date)} · ${summary(s)}</p>
    ${s.prs?.length ? `<ul class="prlist">${s.prs.map((p) => `<li>${esc(p.text)}</li>`).join('')}</ul>` : ''}
    ${lifts ? `<h3 class="sec">Ridicări</h3><ul class="exlist">${lifts}</ul>` : ''}
    ${core ? `<h3 class="sec">Abdomen</h3><ul class="exlist">${core}</ul>` : ''}
    <div class="row mt24"><button class="btn danger" data-a="delSess" data-v="${s.id}">Șterge sesiunea</button></div>`);
}

/* ───────── ANTRENOR ───────── */
// mesajul motivațional potrivit momentului: terminat, ratat, readiness roșu, revenire, serie bună sau tipul zilei
function motivationFor(tk, Dt, sT) {
  const name = st.profile.name || 'campionule';
  const done = st.sessions.filter((x) => x.done).sort((a, b) => (a.date < b.date ? 1 : -1));
  const seed = ui.motSeed || 0;
  const w = weekIndex(st); let streak = 0;
  for (let i = w - 1; i >= 0; i--) { if (weekStats(st, i).sessions >= 4) streak++; else break; }
  const red = sT && !sT.done && ctxOpts(sT).ready?.zone === 'red';
  const ctx = sT?.done ? 'done' : sT?.missed ? 'missed' : red ? 'red' : !done.length ? 'first'
    : daysBetween(done[0].date, today()) >= 4 ? 'comeback'
    : streak >= 3 && (Math.floor(Date.now() / 86400000) + seed) % 3 === 0 ? 'streak'
    : Dt.tone === 'test' ? 'test' : Dt.tone === 'rest' ? 'rest' : Dt.tone === 'lift' ? 'lift' : Dt.tone === 'run' ? 'run' : 'mix';
  const msg = pickMotivation(ctx, seed).replaceAll('{n}', name).replaceAll('{w}', String(streak));
  return { msg, closer: CLOSERS[(Math.floor(Date.now() / 86400000) + seed) % CLOSERS.length], ctx };
}

function viewCoach() {
  const ins = coachInsights(st);
  const day = (k) => DAYS[k];
  const tg = [];
  const lt = (k, id) => { const slot = day(k).lifts.list.find((s) => s.id === id); const t = liftTarget(st, k, slot); return { n: `${EX[id].name} · ${day(k).name}`, v: t.w == null ? `${t.reps.length}×${slot.min}` : `${t.reps.length}×${t.reps[0]} @ ${fmtLoad(t.w, id)}`, s: t.note }; };
  for (const k of DAY_KEYS) for (const sl of DAYS[k].lifts?.list || []) if (sl.mode) { const x = lt(k, sl.id); if (x) tg.push(x); }
  const thrDay = DAY_KEYS.find((k) => DAYS[k].threshold);
  if (thrDay) { const th = thresholdTarget(st); tg.push({ n: `${thrName()} · ${DAYS[thrDay].name}`, v: `${th.reps}×${th.min}′ / ${th.rest}s`, s: th.note }); }
  for (const k of DAY_KEYS.filter((d) => DAYS[d].run)) { const lr = runTarget(st, k); tg.push({ n: `${DAYS[k].run.label} · ${DAYS[k].name}`, v: `${lr.min} min`, s: lr.note }); }
  const am = amrapTarget(st); if (am.target) tg.push({ n: 'AMRAP Opțiunea C', v: `${am.target} rep`, s: am.note });
  const coreSlots = new Map(); for (const k of DAY_KEYS) for (const x of DAYS[k].core?.list || []) if (!x.fixed && !coreSlots.has(x.id)) coreSlots.set(x.id, x);
  for (const [id, sl] of coreSlots) { const r = repTarget(st, id, sl.sets, { slot: sl }); tg.push({ n: `${EX[id].name}${sl.emom ? ' · EMOM' : sl.dens ? ' · densitate' : ''}`, v: r.mode === 'test' ? 'test' : `${sl.sets}×${r.per}${EX[id].kind === 'hold' ? ' s' : ''}`, s: r.note }); }
  const name = st.profile.name;
  const quote = QUOTES[(new Date().getDate()) % QUOTES.length];
  const wNow = weekIndex(st); const sunday = new Date().getDay() === 0;
  const repW = sunday ? wNow : wNow - 1;
  const older = []; for (let i = repW - 1; i >= Math.max(0, repW - 8); i--) older.push(i);
  // mesajul antrenorului: cea mai importantă observație de azi, spusă direct
  const tk = todayKey(); const Dt = dayPlan(st, tk); const sT = findSess(today(), tk);
  const alert = ins.find((x) => x.tone === 'alert');
  const { msg, closer } = motivationFor(tk, Dt, sT);
  const TIPS = ['Concentrează-te pe repetări controlate și formă corectă. Calitatea bate cantitatea.', 'Alergarea ușoară rămâne ușoară: dacă nu poți vorbi în propoziții, ești prea rapid.',
    'Ultima serie e cea care contează. Lasă 1–2 repetări în rezervă, nu ego-ul să decidă.', 'Bea apă înainte să-ți fie sete. 0,5 l cu o oră înainte de antrenament.',
    'Somnul e cel mai puternic supliment. Țintește 7,5–9 ore în seara asta.', 'Proteine la fiecare masă: 30–40 g ajută recuperarea după fiecare sesiune.',
    'Încălzirea nu e opțională. 10 minute acum te scutesc de săptămâni pierdute.', 'Notează fiecare serie. Ce nu măsori, nu poți îmbunătăți.'];
  const tip = TIPS[Math.floor(Date.now() / 86400000) % TIPS.length];
  const hhmm = new Date().toTimeString().slice(0, 5);
  const nEx = (Dt.lifts?.list.length || 0) + (Dt.core?.list.length || 0);
  const steps = st.chal.steps; const disc = st.disc;
  const plan = [
    { n: 1, ic: I.dumb, t: sT?.done ? 'Antrenamentul de azi e gata ✓' : 'Termină antrenamentul de azi', s: `${Dt.title}${nEx ? ` · ${nEx} exerciții` : ''}`, a: 'goAzi', v: tk, hot: !sT?.done },
    { n: 2, ic: I.steps, t: 'Fă 10.000 de pași', s: steps ? 'Bifează ziua în provocarea de 30 de zile' : 'Rămâi activ toată ziua', a: 'goChal', v: 'days' },
    { n: 3, ic: I.prog, t: 'Păstrează-ți disciplina', s: disc.dopa.started ? `Dopamine Discipline: ${(disc.dopa.days[today()] || []).length}/7 reguli azi` : 'Ține motivația sus', a: 'goChal', v: 'disc' },
  ];
  return `<section class="chero">
      <img class="chero-img" src="assets/g-coach-hero.webp" alt="">
      <div class="chero-in"><span class="chero-logo">${MARK}</span><p class="brush chero-t">Antrenorul</p><p class="tagline">Disciplina îți<br>aduce libertatea.</p></div>
    </section>
    <article class="cmsg">
      <img src="assets/g-avatar.png" alt="">
      <div><p class="cmsg-h"><b>Antrenorul tău</b><span>Azi, ${hhmm}</span></p><p class="cmsg-t" data-msg="${esc(msg)}">${esc(msg)}</p>${alert ? `<p class="cmsg-al">${esc(alert.title)}. ${esc(alert.body)}</p>` : ''}<div class="cmsg-row"><p class="brush cmsg-go">${esc(closer)}</p><button class="linkbtn" data-a="motNext">Alt mesaj</button></div></div>
    </article>
    <article class="ctip">${I.bulb}<div><p class="ctip-h">Sfatul zilei</p><p>${esc(tip)}</p></div></article>
    <div class="gsec"><h2>Planul antrenorului</h2></div>
    <ol class="cplan">${plan.map((x) => `<li><button class="${x.hot ? 'hot' : ''}" data-a="${x.a}" data-v="${x.v}"><span class="cp-ic">${x.ic}<i>${x.n}</i></span><div><b>${esc(x.t)}</b><small>${esc(x.s)}</small></div>${I.right}</button></li>`).join('')}</ol>
    <section class="strong"><img src="assets/g-dumb.webp" alt=""><p class="brush">Mai puternici</p><p class="brush red">împreună.</p>${I.crown}</section>
    ${repW >= 0 ? reportCard(weeklyReport(st, repW), true) : `<div class="panel"><h3>Feedback-ul săptămânii</h3><p class="mut mt8" style="font-size:14px">Duminică seara primești primul raport: ce a mers, ce corectezi și țintele pentru săptămâna următoare.</p></div>`}
    ${ins.length ? '<div class="gsec"><h2>Ce vede antrenorul</h2></div>' : ''}
    ${ins.map((x) => `<article class="ins ${x.tone}"><i></i><div><h3>${esc(x.title)}</h3><p>${esc(x.body)}</p>${x.action ? `<button class="btn sm" data-a="${x.action.do ? x.action.do : 'go'}" data-v="${x.action.go || ''}">${x.action.label}</button>` : ''}</div></article>`).join('')}
    <div class="panel"><h3>Țintele următoare</h3>${tg.map((t) => `<div class="tgt"><b>${esc(t.n)}</b><span>${esc(t.v)}</span><small>${esc(t.s)}</small></div>`).join('')}</div>
    ${older.length ? `<div class="panel"><details class="rules"><summary>Rapoarte anterioare ${I.chev}</summary>${older.map((i) => reportCard(weeklyReport(st, i), false)).join('')}</details></div>` : ''}
    <div class="panel"><div class="ph"><h3>Screening energie</h3><button class="btn sm" data-a="reds">Începe</button></div><p class="mut mt8" style="font-size:13.5px">${(() => { const r = [...st.reds].sort((a, b) => (a.date < b.date ? -1 : 1)).pop(); return r ? `Ultimul: ${r.level}, ${fmtDate(r.date)}. Repetă la 4 săptămâni, mai ales în deficit caloric.` : 'La 4 săptămâni, mai ales în deficit caloric. 8 întrebări, un minut.'; })()}</p></div>
    ${libraryPanel()}
    <div class="panel"><details class="rules"><summary>Cum decide antrenorul ${I.chev}</summary>
      <p><b>Progresie dublă.</b> Fiecare exercițiu are un interval (ex. 6–8). Adaugi repetări până atingi capătul de sus pe toate seriile, apoi greutatea crește cu pasul exercițiului (bară 2,5 kg, picioare 5 kg, gantere 1–2 kg) și repetările revin jos.</p>
      <p><b>Reset inteligent.</b> Două sesiuni la rând sub minimul intervalului înseamnă −10% și reconstrucție. Stagnarea pe 4 sesiuni declanșează o alertă.</p>
      <p><b>Alergare.</b> +5–10 min pe săptămână doar dacă ai rămas în Zona 2. Pragul urcă o treaptă când RPE ≤ 7 și split-urile sunt egale. Norvegianul crește output-ul când ultimul interval a stat în 85–95% FCmax.</p>
      <p><b>Cardio după greutate.</b> La fiecare pas de alergare, impactul e de ~2–3 ori greutatea corpului; la mers, ~1,2. De la 120 kg în sus, antrenorul mută alergările pe bandă înclinată (zilele ușoare) sau bicicletă (prag, 4×4), la aceeași zonă de puls. Sub 120 kg alergi. Dacă ai dureri articulare, schimbă cardio-ul pe bicicletă din Setări.</p>
      <p><b>Încărcare.</b> RPE-ul sesiunii × durata dă încărcarea zilei. Antrenorul o compară cu media ta pe 4 săptămâni și urmărește monotonia (zile prea asemănătoare), nu raportul acut/cronic, care e criticat în literatură.</p>
      <p><b>HRV și puls de dimineață.</b> Contează doar media pe 7 zile față de intervalul tău normal, nu o singură valoare.</p>
      <p><b>Săptămâna de test.</b> La fiecare ${8} săptămâni (după descărcare) faci teste în loc de antrenamente: repetări maxime, Cooper 12 min, forță estimată, circuit, Engine Builder și ritmul aerob la puls fix. Rezultatele se compară cu testul anterior.</p>
      <p><b>Zi ratată.</b> Motivul contează: după boală revii la ~70% volum, la accidentare primești alternative, iar sesiunile-cheie ratate devin prioritate în săptămâna următoare.</p>
      <p><b>Repetări maxime.</b> Antrenezi la ~60% din maxim, +1 repetare (+5 s la plank) când bifezi tot. La 85% din maxim sau după 4 săptămâni, testul nou recalibrează.</p>
    </details></div>`;
}


/* ───────── săptămâna de test ───────── */
function testRow(key, sess) {
    const T = TESTS[key]; const name = T.name || EX[T.ex].name;
    const h = benchHistory(st, key); const last = h[h.length - 1];
    const saved = sess?.tests?.[key];
    const hold = T.kind === 'rep' && EX[T.ex].kind === 'hold';
    let inputs = '';
    if (T.kind === 'rep') inputs = `<div class="grid2">${field(`data-b="${key}:v"`, saved?.value ?? '', hold ? 'Secunde' : 'Repetări', hold ? 's' : 'rep', 'numeric')}<span></span></div>`;
    if (T.kind === 'rm' || T.kind === 'tm') inputs = `<div class="grid2">${field(`data-b="${key}:w"`, saved?.w ?? '', EX[T.ex].kind === 'wbw' ? '± kg' : 'Greutate', 'kg')}${field(`data-b="${key}:r"`, saved?.r ?? '', 'Repetări', 'rep', 'numeric')}</div>`;
    if (T.kind === 'hr') inputs = `<div class="grid2">${field(`data-b="${key}:v"`, saved?.value ?? '', 'Puls', 'bpm', 'numeric')}<span></span></div>`;
    if (T.kind === 'pace') inputs = `<div class="grid2">${field(`data-b="${key}:t"`, saved?.value ? fmtPace(saved.value) : '', 'Ritm mediu', 'min/km', 'text')}${T.hr ? field(`data-b="${key}:hr"`, saved?.hr ?? '', 'Puls mediu', 'bpm', 'numeric') : '<span></span>'}</div>`;
    if (T.kind === 'dist') inputs = `<div class="grid2">${field(`data-b="${key}:v"`, saved?.value ?? '', 'Distanță', 'm', 'numeric')}<span></span></div>`;
    if (T.kind === 'rockport') inputs = `<div class="grid2">${field(`data-b="${key}:t"`, saved?.sec ? fmtTime(saved.sec) : '', 'Timp 1609 m', 'mm:ss', 'text')}${field(`data-b="${key}:hr"`, saved?.hr ?? '', 'Puls la final', 'bpm', 'numeric')}</div>`;
    if (T.kind === 'amrap') inputs = `<div class="grid2">${field(`data-b="${key}:rounds"`, saved?.rounds ?? '', 'Runde', 'r', 'numeric')}${field(`data-b="${key}:reps"`, saved?.reps ?? '', 'Rep. extra', 'rep', 'numeric')}</div>`;
    if (T.kind === 'time') inputs = `<div class="grid2">${field(`data-b="${key}:t"`, saved ? fmtTime(saved.value) : '', 'Timp total', 'mm:ss', 'text')}<span></span></div>`;
    if (T.kind === 'z2') inputs = `<div class="grid2">${field(`data-b="${key}:v"`, saved?.value ?? '', 'Distanță', 'km')}<span></span></div>${hrField('test.z2hr', sess?.test?.z2hr, hrRanges(st).z2, 'Puls mediu')}`;
    const timer = ['dist', 'amrap', 'time', 'z2'].includes(T.kind) || hold ? `<button class="btn sm" data-a="benchTimer" data-v="${key}">${I.play}Cronometru</button>` : '';
    return `<div class="ex">
      <div class="exh"><div class="n"><h4>${esc(name)}</h4><p class="tg">${last ? `Ultimul test: <b>${benchFmt(key, last.value)}</b> · ${fmtDate(last.date)}` : 'Primul test'}</p></div>${saved ? '<span class="act load">salvat</span>' : '<span class="act test">test</span>'}</div>
      <p class="note">${esc(T.how)}</p>
      <div class="mt8">${inputs}</div>
      <div class="row mt8">${timer}<button class="btn sm ${saved ? '' : 'pri'}" data-a="saveBench" data-v="${key}">${saved ? 'Actualizează' : 'Salvează rezultatul'}</button></div>
    </div>`;
}
function testsBlock(day, D, sess) {
  const low = cardioMode(st).level === 2;
  const keys = D.tests.map((k) => (k === 'cooper' && low ? 'rockport' : k));
  const rows = keys.map((key) => testRow(key, sess)).join('');
  const all = keys.every((k) => sess?.tests?.[k]);
  return blockWrap('tests', 'test', 'Teste', `${keys.length} ${D.tests.length === 1 ? 'test' : 'teste'} · încălzire: ${D.warm}`, all, `<p class="note coach"><b>Săptămâna de test.</b> Odihnit, încălzit complet, formă curată. Rezultatele se compară cu testul anterior și recalibrează țintele.</p>${rows}`);
}

function saveBench(key) {
  const T = TESTS[key]; const s = ensureSess(curDay()); s.tests ||= {};
  const g = (k) => readRow(`[data-b="${key}:${k}"]`);
  let rec;
  if (T.kind === 'rep' || T.kind === 'dist' || T.kind === 'z2') { const v = +numOr(g('v')); if (!v) { toast('Scrie rezultatul.'); return; } rec = { value: v }; }
  if (T.kind === 'rm') {
    const w = +numOr(g('w')), r = +numOr(g('r')); if (!r || (!w && EX[T.ex].kind !== 'wbw')) { toast('Scrie greutatea și repetările.'); return; }
    const bw = latestBodyweight(st) || st.profile.weight; const load = EX[T.ex].kind === 'wbw' ? bw + w : w;
    rec = { value: Math.round(load * (1 + Math.min(r, 12) / 30) * 10) / 10, w, r };
  }
  if (T.kind === 'tm') {
    const w = +numOr(g('w')), r = +numOr(g('r'));
    if (!w || !r) { toast('Scrie greutatea și repetările.'); return; }
    if (r > 10) { toast('Pentru TM folosește un 3RM–5RM (cel mult 10 repetări).'); return; }
    rec = { value: Math.round(brzycki(w, r) * 2) / 2, w, r };
  }
  if (T.kind === 'hr') { const v = +numOr(g('v')); if (!v || v < 80 || v > 220) { toast('Scrie pulsul în bpm.'); return; } rec = { value: v }; }
  if (T.kind === 'pace') {
    const m = String(g('t') || '').split(':'); const sec = m.length === 2 ? +m[0] * 60 + +m[1] : 0; const hr = T.hr ? +numOr(g('hr')) : 0;
    if (!sec && !hr) { toast(T.hr ? 'Scrie ritmul (mm:ss pe km) sau pulsul mediu.' : 'Scrie ritmul ca mm:ss pe km.'); return; }
    if (hr) { st.bench = st.bench.filter((b) => !(b.key === T.hr && b.date === today())); st.bench.push({ date: today(), key: T.hr, value: hr }); }
    if (!sec) { s.tests ||= {}; s.tests[key] = { value: null, hr }; persist(); render(); refreshCalib(); toast(`Puls de prag ${hr} bpm salvat.`); return; }
    rec = { value: sec, hr: hr || undefined };
  }
  if (T.kind === 'amrap') { const rounds = +numOr(g('rounds')) || 0, reps = +numOr(g('reps')) || 0; if (!rounds && !reps) { toast('Scrie rundele.'); return; } rec = { value: rounds * 10 * AMRAP_STATIONS.length + reps, rounds, reps }; }
  if (T.kind === 'rockport') {
    const m = String(g('t') || '').split(':'); const sec = m.length === 2 ? +m[0] * 60 + +m[1] : 0; const hr = +numOr(g('hr'));
    if (!sec || !hr) { toast('Scrie timpul (mm:ss) și pulsul de la final.'); return; }
    rec = { value: vo2Rockport(st, sec, hr), sec, hr };
  }
  if (T.kind === 'time') { const m = String(g('t') || '').split(':'); const v = m.length === 2 ? +m[0] * 60 + +m[1] : 0; if (!v) { toast('Scrie timpul ca mm:ss.'); return; } rec = { value: v }; }
  const prevH = benchHistory(st, key).filter((x) => x.date < today()); const prev = prevH[prevH.length - 1];
  // un singur rezultat pe zi și test
  if (T.kind === 'rep') { st.tests = st.tests.filter((t) => !(t.ex === key && t.date === today())); st.tests.push({ date: today(), ex: key, value: rec.value }); }
  else { st.bench = st.bench.filter((b) => !(b.key === key && b.date === today())); st.bench.push({ date: today(), key, ...rec }); }
  const firstToday = !s.tests[key];
  s.tests[key] = rec; persist(); render(); refreshCalib();
  if (firstToday) award(40, 'Test salvat');
  const msg = prev ? (rec.value === prev.value ? 'egal cu testul anterior' : benchBetter(key, rec.value, prev.value) ? `mai bine decât ${benchFmt(key, prev.value)} ✓` : `sub ${benchFmt(key, prev.value)}`) : 'primul reper salvat';
  toast(`${T.name || EX[T.ex].name}: ${benchFmt(key, rec.value)} — ${msg}`);
}

/* Calibrarea inițială din ghid: TM-uri (Brzycki), maximele la flotări și abdomene, VT1, VT2 și vVO₂max. */
function calibSheet() {
  ui.calibOpen = true;
  const s = findSess(today(), curDay());
  sheet(`<h2>Calibrare</h2><p class="mut mt8">Ghidul nu testează maxime „de concurs”, ci o zi obișnuită de antrenament, ca procentele să fie sustenabile. Fă testele de-a lungul unei săptămâni, odihnit și încălzit; poți salva doar ce ai făcut.</p>${bodyStats(st).kg >= RUN_MAX_KG ? `<p class="note warn">Peste ${RUN_MAX_KG} kg: testele de alergare le faci pe bicicletă și notezi doar pulsul.</p>` : ''}
    ${(PLAN.calib || []).map((k) => testRow(k, s)).join('')}`);
}
const refreshCalib = () => { if (ui.calibOpen && document.querySelector('.sheet')) calibSheet(); };

function benchTimer(key) {
  const T = TESTS[key];
  if (T.kind === 'dist' || T.kind === 'z2') runPhases(T.name, [{ label: 'Pregătește-te', sec: 10, cls: 'rest' }, { label: T.kind === 'z2' ? 'Zona 2, limita de sus' : 'Cât mai mult', sec: T.sec, cls: T.kind === 'z2' ? 'easy' : 'work', sub: T.kind === 'z2' ? `Puls ${hrRanges(st).z2[1] - 4}–${hrRanges(st).z2[1]} bpm, constant.` : 'Ritm constant primele 8 min, apoi tot ce ai.' }]);
  if (T.kind === 'amrap') runAmrap('Test · Hybrid Circuit', 600, AMRAP_STATIONS.map((id) => `10 ${EX[id].name}`).join(' · '), {
    onDone: (rounds, complete) => { if (!complete) return; const el = document.querySelector(`[data-b="${key}:rounds"]`); if (el) el.value = rounds; },
  });
  if (T.kind === 'time') runEngine('Test · Engine Builder', 8, 45, {
    onDone: (splits, complete) => { if (!complete) return; const total = splits.reduce((a, b) => a + b, 0) + (splits.length - 1) * 45; const el = document.querySelector(`[data-b="${key}:t"]`); if (el) el.value = fmtTime(total); },
  });
  if (T.kind === 'rep') runPhases('Test · Plank', [{ label: 'Pregătește-te', sec: 5, cls: 'rest' }, { label: 'Ține', sec: 600, cls: 'gold', sub: 'Apasă „Sari” când cedezi — timpul se completează singur.' }], {
    onDone: (_, sec) => { const el = document.querySelector(`[data-b="${key}:v"]`); if (el) el.value = Math.max(0, Math.round(sec - 5)); },
  });
}

function benchPanel() {
  const keys = Object.keys(TESTS).filter((k) => benchHistory(st, k).length);
  const rows = keys.map((k) => {
    const h = benchHistory(st, k); const last = h[h.length - 1]; const prev = h[h.length - 2];
    const T = TESTS[k]; const name = T.name || EX[T.ex].name;
    const cls = prev ? (last.value === prev.value ? '' : benchBetter(k, last.value, prev.value) ? 'up' : 'down') : '';
    return `<div class="tgt"><b>${esc(name)}</b><span class="${cls}">${benchFmt(k, last.value)}</span><small>${fmtDate(last.date)}${prev ? ` · anterior ${benchFmt(k, prev.value)}` : ''}</small></div>`;
  }).join('');
  const nx = weeksToTest(st);
  return `<div class="panel"><div class="ph"><h3>Teste de referință</h3></div>${rows || '<p class="empty">Primele repere apar după săptămâna de test.</p>'}
    <p class="mut mt12" style="font-size:13px">${isTestWeek(st) ? 'Săptămâna asta e de test.' : `Următoarea săptămână de test: ${nx === 1 ? 'săptămâna viitoare' : `peste ${nx} săptămâni`}.`}</p></div>`;
}

/* ───────── feedback săptămânal ───────── */
function reportCard(r, main) {
  const z = r.score >= 75 ? 'green' : r.score >= 50 ? 'amber' : 'red';
  const list = (title, arr, cls) => arr.length ? `<h4 class="rh ${cls}">${title}</h4><ul class="bul">${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const tests = r.tests.length ? `<h4 class="rh">Rezultatele testelor</h4>${r.tests.map((t) => `<div class="tgt"><b>${esc(TESTS[t.key].name || EX[TESTS[t.key].ex].name)}</b><span class="${t.better === true ? 'up' : t.better === false && !t.same ? 'down' : ''}">${esc(t.now)}</span><small>${t.before ? `anterior ${esc(t.before)}` : 'primul reper'}</small></div>`).join('')}` : '';
  return `<article class="report ${main ? 'main' : ''}">
    <div class="score">${ring(r.score, z)}<div><p class="rlabel">Feedback · săptămâna ${r.w + 1}${r.test ? ' · test' : ''}</p><h3>${r.grade}</h3><p class="mut" style="font-size:13px">${fmtDate(r.from)} – ${fmtDate(r.to)} · ${r.done}/7 zile${r.runMin ? ` · ${r.runMin} min alergare` : ''}${r.readyAvg != null ? ` · readiness ${r.readyAvg}` : ''}</p></div></div>
    ${r.load?.total ? `<p class="mut mt8" style="font-size:13px">Încărcare ${Math.round(r.load.total)} UA${r.load.base ? ` (media ta ~${Math.round(r.load.base)})` : ''}${r.load.monotony ? ` · monotonie ${r.load.monotony.toFixed(1)}` : ''}</p>` : ''}
    ${list('Ce a mers', r.good, 'ok')}${list('De corectat', r.fix, 'warn')}${tests}${list('Săptămâna viitoare', r.next, '')}
  </article>`;
}

function reportBanner() {
  const d = new Date().getDay(); const w = weekIndex(st);
  const rw = d === 0 ? w : d === 1 ? w - 1 : null;
  if (rw == null || rw < 0 || st.seen['rep' + rw]) return '';
  return `<button class="banner" data-a="readReport" data-v="${rw}"><span>Feedback-ul săptămânii ${rw + 1} e gata</span><b>Citește</b></button>`;
}

function missSheet() {
  const reasons = ['Oboseală', 'Lipsă de timp', 'Boală', 'Accidentare', 'Altceva'];
  sheet(`<h2>Zi ratată</h2><p class="mut mt8">${esc(dayPlan(st, curDay()).name)}: ${esc(dayPlan(st, curDay()).title)}. Spune-i antrenorului de ce — ajustează feedback-ul și revenirea.</p>
    <label class="lbl">Motiv</label><div class="opts">${reasons.map((r) => `<button class="opt" data-a="missReason" data-v="${r}" aria-pressed="${ui.missReason === r}"><b>${r}</b></button>`).join('')}</div>
    <label class="lbl" for="missNote">Notă (opțional)</label><textarea class="in" id="missNote" maxlength="200"></textarea>
    <button class="btn pri wide mt16" data-a="missSave">Marchează ziua ca ratată</button>`);
}


/* ───────── profilul complet (chestionar) ───────── */
const PARQ = [
  ['heart', 'Ți-a spus vreodată un medic că ai o problemă cardiacă sau tensiune arterială mare?'],
  ['chest', 'Simți durere în piept în repaus, în activitățile zilnice sau la efort?'],
  ['dizzy', 'Ți-ai pierdut echilibrul din cauza amețelii sau ai leșinat în ultimele 12 luni?'],
  ['chronic', 'Ai o altă afecțiune cronică diagnosticată (ex. diabet, astm)?'],
  ['meds', 'Iei medicamente prescrise pentru o afecțiune cronică?'],
  ['joint', 'Ai o problemă osoasă, articulară sau de țesut moale care se poate agrava prin efort?'],
  ['super', 'Ți-a spus un medic să faci efort doar sub supraveghere medicală?'],
];
const INJ = [['knee', 'Genunchi'], ['ankle', 'Gleznă / Ahile'], ['hip', 'Șold'], ['back', 'Spate jos'], ['shoulder', 'Umăr'], ['elbow', 'Cot / încheietură']];
const EQ = [['tread', 'Bandă cu înclinare'], ['bike', 'Bicicletă'], ['row', 'Ramat'], ['ski', 'SkiErg'], ['gym', 'Sală completă'], ['bar', 'Bară de tracțiuni']];

function qDefaults() {
  return { sex: 'm', start: today(), parq: {}, hrMeds: false, injuries: [], goal: 'cut', liftExp: '1-3', runNow: 'none', equipment: ['tread', 'bike', 'row', 'gym', 'bar'], lowPref: 'alt', sleepH: 7, deficit: true, hrvDevice: false };
}
function collectQ() {
  ui.q ||= qDefaults();
  document.querySelectorAll('[data-q]').forEach((el) => {
    const k = el.dataset.q; const v = el.value.trim();
    ui.q[k] = ['name', 'start'].includes(k) ? v : (v === '' ? null : +numOr(v));
  });
}
function qValidate() {
  const q = ui.q; const step = ui.qStep || 0;
  if (step === 0 || ui.qSaveAll) {
    if (!q.name) return 'Scrie cum te strigă antrenorul.';
    if (!q.age || q.age < 14 || q.age > 90) return 'Vârsta trebuie să fie între 14 și 90.';
    if (!q.weight || q.weight < 35 || q.weight > 300) return 'Scrie greutatea în kg.';
    if (!q.height || q.height < 130 || q.height > 230) return 'Scrie înălțimea în cm — antrenorul o folosește la alegerea cardio-ului.';
  }
  return null;
}
function questionnaire(mode) {
  ui.q ||= qDefaults(); ui.qMode = mode;
  const q = ui.q; const step = ui.qStep || 0;
  const seg = (k, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button data-a="qSet" data-k="${k}" data-v="${v}" aria-pressed="${String(q[k]) === String(v)}">${l}</button>`).join('')}</div>`;
  const chips = (k, opts) => `<div class="chips">${opts.map(([v, l]) => `<button data-a="qTog" data-k="${k}" data-v="${v}" aria-pressed="${(q[k] || []).includes(v)}">${l}</button>`).join('')}</div>`;
  const inp = (k, label, unit = '', mode2 = 'numeric', type = 'text') => `<div><label class="lbl">${label}</label><label class="field"><input data-q="${k}" type="${type}" value="${esc(q[k] ?? '')}" inputmode="${mode2}" autocomplete="off" ${k === 'name' ? 'style="text-align:left"' : ''}>${unit ? `<small>${unit}</small>` : ''}</label></div>`;
  const dots = `<div class="qdots" aria-label="Pasul ${step + 1} din 3">${[0, 1, 2].map((i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>`;
  let body = '';
  if (step === 0) body = `<h2>Despre tine</h2><p class="mut mt8">Datele de bază din care antrenorul calculează zonele de puls, impactul și testele.</p>
    ${inp('name', 'Cum te strigă antrenorul', '', 'text')}
    <label class="lbl">Sex (pentru formulele de VO₂max și screening)</label>${seg('sex', [['m', 'Bărbat'], ['f', 'Femeie']])}
    <div class="grid3">${inp('age', 'Vârstă', 'ani')}${inp('height', 'Înălțime', 'cm')}${inp('weight', 'Greutate', 'kg', 'decimal')}</div>
    <div class="grid2">${inp('waist', 'Talie (opțional)', 'cm', 'decimal')}${mode === 'onb' ? inp('start', 'Prima zi de program', '', 'text', 'date') : '<span></span>'}</div>`;
  if (step === 1) body = `<h2>Sănătate și istoric</h2><p class="mut mt8">Întrebările de siguranță PAR-Q+ (ACSM). Un „da” nu te oprește, dar antrenorul îți cere acordul medicului înainte de efort maxim.</p>
    ${PARQ.map(([k, t]) => `<div class="pq"><p>${t}</p><div class="seg" role="group"><button data-a="qParq" data-k="${k}" data-v="false" aria-pressed="${q.parq?.[k] === false}">Nu</button><button data-a="qParq" data-k="${k}" data-v="true" aria-pressed="${q.parq?.[k] === true}">Da</button></div></div>`).join('')}
    <div class="pq"><p>Iei medicamente care modifică pulsul (ex. beta-blocante)?</p>${seg('hrMeds', [['false', 'Nu'], ['true', 'Da']])}</div>
    <label class="lbl">Dureri sau accidentări (actuale sau din ultimii 2 ani)</label>${chips('injuries', INJ)}
    <div class="grid2">${inp('hrRest', 'Puls în repaus (opțional)', 'bpm')}${inp('hrMax', 'FCmax măsurat (opțional)', 'bpm')}</div>
    <p class="dim" style="font-size:12px;margin-top:6px">Fără FCmax măsurat, antrenorul folosește formula Tanaka (208 − 0,7 × vârsta).</p>`;
  if (step === 2) body = `<h2>Antrenament și stil de viață</h2><p class="mut mt8">Ce ai la dispoziție și ce urmărești.</p>
    <label class="lbl">Obiectivul principal</label>${seg('goal', [['cut', 'Slăbire + forță'], ['hybrid', 'Hibrid'], ['run', 'Alergare'], ['muscle', 'Masă']])}
    <label class="lbl">Experiență la sală</label>${seg('liftExp', [['<1', 'Sub 1 an'], ['1-3', '1–3 ani'], ['3+', 'Peste 3']])}
    <label class="lbl">Alergi în prezent?</label>${seg('runNow', [['none', 'Deloc'], ['some', 'Ocazional'], ['regular', 'Regulat']])}
    <label class="lbl">Echipament disponibil</label>${chips('equipment', EQ)}
    <label class="lbl">Cardio cu impact redus preferat</label>${seg('lowPref', [['incline', 'Bandă'], ['bike', 'Bicicletă'], ['alt', 'Alternează']])}
    <div class="grid2">${inp('sleepH', 'Somn pe noapte', 'ore', 'decimal')}<span></span></div>
    <div class="pq"><p>Ești în deficit caloric (slăbești intenționat)?</p>${seg('deficit', [['false', 'Nu'], ['true', 'Da']])}</div>
    <div class="pq"><p>Poți măsura HRV dimineața (ceas, inel sau centură)?</p>${seg('hrvDevice', [['false', 'Nu'], ['true', 'Da']])}</div>
    <p class="dim mt16" style="font-size:12.5px">HYBRID e un instrument de coaching sportiv, nu un dispozitiv medical: nu pune diagnostice și nu tratează afecțiuni. Datele rămân doar pe acest dispozitiv.</p>`;
  const nav = `<div class="row mt24">${step > 0 ? '<button class="btn" data-a="qBack">Înapoi</button>' : ''}${step < 2 ? '<button class="btn pri" style="flex:1" data-a="qNext">Continuă</button>' : `<button class="btn pri" style="flex:1" data-a="qSave">${mode === 'onb' ? 'Începe programul' : 'Salvează profilul'}</button>`}</div>`;
  return `<div class="q">${dots}${body}${nav}</div>`;
}
function qRender() { if (ui.qMode === 'sheet') profileSheet(); else render(); }
function profileSheet() { sheet(questionnaire('sheet')); }
function saveProfile() {
  const first = !st.profile; const q = ui.q;
  st.profile = { ...(st.profile || {}), ...q, v2: true, start: q.start || st.profile?.start || today() };
  if (first && q.weight) st.body.push({ date: today(), kg: q.weight });
  persist(); ui.qStep = 0;
  if (first) { ui.tab = 'azi'; render(); scrollTo(0, 0); } else { closeSheet(); render(); toast('Profil salvat. Antrenorul a recalculat deciziile.'); }
}
function defMachine() {
  const m = cardioMode(st, { hard: true }).mode;
  return m === 'bike' ? 'Bicicletă' : m === 'incline' ? 'Bandă înclinată' : (st.profile?.equipment || []).includes('row') || !(st.profile?.equipment || []).length ? 'Ramat' : 'Bicicletă';
}

/* ───────── efortul sesiunii (sRPE) ───────── */
function estDuration(s) {
  let m = 0;
  if (s.run?.done) m += +s.run.min || 0;
  if (s.thr?.done) m += s.thr.totalMin || 45;
  m += Object.values(s.lifts || {}).reduce((a, e) => a + e.sets.filter((x) => x.done).length * 2.5, 0);
  m += Object.values(s.core || {}).reduce((a, e) => a + e.sets.filter((x) => x.done).length * 1.5, 0);
  if (s.cond?.done) m += 25; if (s.fin?.done) m += 12; if (s.rec) m += 35;
  if (s.sport?.done) m += +s.sport.min || 60; if (s.swim?.done) m += +s.swim.min || 30;
  if (s.tests) m += Object.keys(s.tests).length * 12;
  return Math.max(10, Math.round(m / 5) * 5);
}
function effortSheet(s) {
  const lab = ['', 'Foarte, foarte ușor', 'Ușor', 'Moderat', 'Puțin greu', 'Greu', '', 'Foarte greu', '', '', 'Maximal'];
  sheet(`<h2>Cât de greu a fost per total?</h2><p class="mut mt8">Scala CR-10, la 10–30 min după sesiune. Efortul × durata = încărcarea zilei (metoda sRPE, Foster 2001).</p>
    <div class="rpegrid mt12">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => `<button data-a="effort" data-v="${v}" aria-pressed="${ui.srpe === v}"><b>${v}</b><span>${lab[v]}</span></button>`).join('')}</div>
    <div class="grid2 mt12"><div><label class="lbl" for="effDur">Durata totală</label><label class="field"><input id="effDur" inputmode="numeric" value="${s.dur || estDuration(s)}"><small>min</small></label></div><span></span></div>
    <button class="btn pri wide mt24" data-a="effortSave">Finalizează sesiunea</button>`);
}

/* ───────── screening energie ───────── */
function redsSheet() {
  const sex = st.profile?.sex === 'f' ? 'f' : 'm';
  sheet(`<h2>Screening energie (REDs)</h2><p class="mut mt8">Deficitul energetic relativ apare când mănânci prea puțin pentru cât te antrenezi. Semnalele se suprapun cu supraantrenamentul. Ultimele 4 săptămâni:</p>
    ${REDS_Q.map((q) => `<div class="pq"><p>${q.t || q[sex]}</p><div class="seg" role="group"><button data-a="redsAns" data-k="${q.id}" data-v="false" aria-pressed="${ui.reds[q.id] === false}">Nu</button><button data-a="redsAns" data-k="${q.id}" data-v="true" aria-pressed="${ui.reds[q.id] === true}">Da</button></div></div>`).join('')}
    <button class="btn pri wide mt24" data-a="redsSave">Vezi rezultatul</button>
    <p class="dim mt12" style="font-size:12.5px">Instrument de semnalare, nu diagnostic. Inspirat din IOC REDs CAT2 (2023); diagnosticul aparține medicului.</p>`);
}

/* ───────── biblioteca antrenorului ───────── */
const LIB = {
  'Cărți de referință': [
    ['NSCA — Essentials of Strength Training and Conditioning, ed. 4 (Haff & Triplett, 2016)', 'progresie, încălzire, testare, periodizare'],
    ['NSCA — Essentials of Sport Science (French & Torres Ronda, 2022)', 'monitorizarea sportivului, readiness, management de date'],
    ['ACSM — Guidelines for Exercise Testing and Prescription, ed. 11 (2021)', 'PAR-Q+, zone de efort, obezitate și cardio cu impact redus'],
    ['The Muscle & Strength Pyramid: Training, ed. 2 (Helms, Valdez, Morgan, 2019)', 'progresie dublă, RPE/RIR, descărcare'],
    ['Scientific Principles of Hypertrophy Training (Israetel, Hoffmann, Smith, 2021)', 'volum, stagnare, recuperare'],
    ['80/20 Running (Fitzgerald, 2014)', 'majoritatea volumului de cardio la intensitate mică'],
  ],
  'Studii aplicate în decizii': [
    ['Foster et al., 2001, J Strength Cond Res', 'încărcarea sesiunii = RPE × minute (sRPE)'],
    ['Foster, 1998, Med Sci Sports Exerc', 'monotonie și strain: zile la fel de grele cresc riscul de îmbolnăvire'],
    ['Lolli et al., 2019; Impellizzeri et al., 2020, BJSM', 'critica ACWR — de aceea HYBRID compară cu media ta, nu cu un raport'],
    ['Plews et al., 2013, Sports Med; Buchheit, 2014, Front Physiol', 'HRV: media pe 7 zile față de intervalul tău normal, min. 3 măsurători/săpt.'],
    ['Zourdos et al., 2016, J Strength Cond Res', 'RPE bazat pe repetări în rezervă'],
    ['Schoenfeld, Ogborn, Krieger, 2017, J Sports Sci', 'mai mult volum săptămânal → mai multă hipertrofie, până la un punct'],
    ['Bell et al., 2023, Sports Med Open', 'consens Delphi despre descărcare (deload)'],
    ['Helgerud et al., 2007, Med Sci Sports Exerc', 'Norvegianul 4×4 crește VO₂max'],
    ['Seiler, 2010, Int J Sports Physiol Perform', 'distribuția intensității la sportivii de anduranță'],
    ['Wilson et al., 2012, J Strength Cond Res; Schumann et al., 2022, Sports Med', 'antrenamentul concurent: interferența e mică, mai mare la alergare decât la bicicletă'],
    ['Mountjoy et al., 2023, BJSM (consens IOC REDs)', 'deficitul energetic relativ — semnalare și trimitere la medic'],
    ['Helms et al., 2014, J Int Soc Sports Nutr', 'slăbire de 0,5–1%/săpt. ca să păstrezi masa musculară'],
    ['Morton et al., 2018, BJSM', 'proteine: ~1,6 g/kg/zi, până la ~2,2 g/kg'],
    ['Tanaka et al., 2001, J Am Coll Cardiol', 'FCmax = 208 − 0,7 × vârsta'],
    ['Kline et al., 1987, Med Sci Sports Exerc; Cooper, 1968, JAMA', 'testele Rockport (mers) și Cooper (12 min)'],
    ['Watson et al., 2015, Sleep (AASM)', 'minimum 7 ore de somn pe noapte'],
    ['Maughan et al., 2018, BJSM (consens IOC suplimente)', 'suplimente cu dovezi și riscul de contaminare'],
  ],
};
function libraryPanel() {
  return `<div class="panel"><details class="rules"><summary>Biblioteca antrenorului ${I.chev}</summary>
    ${Object.entries(LIB).map(([h, items]) => `<h4 class="rh">${h}</h4>${items.map(([t, d]) => `<div class="src"><b>${esc(t)}</b><span>${esc(d)}</span></div>`).join('')}`).join('')}
  </details></div>
  <div class="panel"><details class="rules"><summary>Suplimente și anti-doping ${I.chev}</summary>
    <p>Suplimentele pot fi contaminate cu substanțe interzise. Dacă participi la competiții, alege doar produse certificate pe lot și verifică lotul înainte să-l folosești.</p>
    <div class="links"><a href="https://www.informed-sport.com/" target="_blank" rel="noopener">Informed Sport</a><a href="https://www.koelnerliste.com/" target="_blank" rel="noopener">Kölner Liste</a><a href="https://www.nsfsport.com/" target="_blank" rel="noopener">NSF Certified for Sport</a><a href="https://www.globaldro.com/" target="_blank" rel="noopener">Global DRO (medicamente)</a></div>
    <p class="mt12">Global DRO verifică doar medicamente, nu suplimente.</p>
  </details></div>
  <div class="panel"><details class="rules"><summary>Ce nu face antrenorul ${I.chev}</summary>
    <p>HYBRID ajustează volumul și intensitatea în cadrul programului tău. Nu pune diagnostice, nu interpretează analize medicale și nu tratează afecțiuni: când apar semnale (PAR-Q+, boală, screening energie), te trimite la medic.</p>
    <p>Datele de sănătate rămân doar pe acest dispozitiv; nu sunt trimise nicăieri. Poți exporta sau șterge totul oricând din Setări.</p>
  </details></div>`;
}


/* ───────── PROVOCĂRI ───────── */
const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
const hm = (min) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}`);
const zile = (n) => `${n} ${n === 1 ? 'zi' : 'zile'}`;
const appCtx = { get st() { return st; }, persist: () => persist(), render: () => render(), toast: (m) => toast(m), onRace: (lvl) => award(150 + 30 * lvl, 'Cursă terminată') };

function viewChallenges() {
  const seg = ui.chSeg || 'races';
  const segs = [['races', 'Curse'], ['days', '30 de zile'], ['disc', 'Disciplină']];
  const body = seg === 'days' ? daysSeg() : seg === 'disc' ? discSeg() : racesSeg();
  return `<section class="ghero ghero-s">
      <img class="ghero-img" src="assets/g-c1.webp" alt="">
      <div class="ghero-in"><h1 class="brush big">Provocări</h1><p class="tagline">Curse, 30 de zile,<br>disciplină.</p></div>
    </section>
    <nav class="utabs" role="tablist">${segs.map(([k, l]) => `<button role="tab" data-a="chSeg" data-v="${k}" aria-selected="${seg === k}">${l}</button>`).join('')}</nav>
    ${body}`;
}

function racesSeg() {
  const run = st.race; const cur = run ? raceById(run.ev) : null;
  let pbs = 0, high = -1;
  for (const r of RACES) r.levels.forEach((_, j) => { if (bestTime(st, r.id, j) !== undefined) { pbs++; high = Math.max(high, j); } });
  const open = RACES.find((r) => r.id === ui.raceOpen);
  const cards = RACES.map((r, i) => {
    const pb = r.levels.map((_, j) => bestTime(st, r.id, j));
    const top = pb.reduce((b, v, j) => (v !== undefined ? j : b), -1);
    const on = ui.raceOpen === r.id;
    return `<li><article class="rc ${on ? 'on' : ''}" style="--i:${i}">
      <i class="rc-n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</i>
      <i class="rc-aura" aria-hidden="true"></i>
      <div class="rc-orb" aria-hidden="true"><i class="rc-ring"></i><i class="rc-ring two"></i>${I.trophy}</div>
      <p class="rc-k">Misiunea ${String(i + 1).padStart(2, '0')}</p>
      <h3>${esc(r.name.replace(/ Simulation$/, ''))}</h3><p class="rc-s">${esc(r.sub)}</p>
      <div class="rc-lad" aria-label="Niveluri cu record: ${pb.filter((v) => v !== undefined).length} din 5">${pb.map((v, j) => `<i class="${v !== undefined ? 'on' : ''}" style="--j:${j}">${ROMAN[j]}</i>`).join('')}</div>
      <p class="rc-pb">${top >= 0 ? `<b>${LEVEL_NAMES[top]}</b> ${raceTime(pb[top])}` : 'Niciun record încă'}</p>
      <button class="btn sm ${on ? '' : 'pri'}" data-a="raceOpen" data-v="${r.id}">${on ? 'Ascunde nivelurile' : 'Alege nivelul'}</button>
    </article></li>`;
  }).join('');
  const levels = open ? `<section class="panel"><h3>${esc(open.name)}</h3><p class="mut mt8" style="font-size:13.5px">${esc(open.note)}</p>
    <ol class="lvs">${open.levels.map((l, i) => { const pb = bestTime(st, open.id, i); return `<li class="${pb !== undefined ? 'done' : ''}"><i>${ROMAN[i]}</i><div><b>${LEVEL_NAMES[i]} · ${esc(l.name)}</b><span>Cam ${hm(l.est)}${pb !== undefined ? ` · recordul tău ${raceTime(pb)}` : ''}</span></div><button class="btn sm" data-a="raceGo" data-v="${open.id}" data-i="${i}">Start</button></li>`; }).join('')}</ol></section>` : '';
  const done = [...st.races].slice(-6).reverse();
  return `<div class="kpis kpi3"><div class="kpi"><b class="num">${st.races.length}</b><span>curse terminate</span></div><div class="kpi"><b class="num">${pbs}</b><span>recorduri din ${RACES.length * 5}</span></div><div class="kpi"><b>${high >= 0 ? ROMAN[high] : '–'}</b><span>${high >= 0 ? LEVEL_NAMES[high] : 'nivel atins'}</span></div></div>
    ${run && cur ? `<button class="banner mt12" data-a="raceResume"><span>${esc(cur.name)} · ${esc(cur.levels[run.lvl].name)} e în desfășurare</span><b>Continuă</b></button>` : ''}
    <h3 class="sec">Alege misiunea</h3><p class="mut" style="font-size:13.5px">Glisează prin curse. Alege nivelul care te provoacă, nu pe cel mai mare.</p>
    <ol class="rcs flow">${cards}</ol>
    ${levels}
    ${done.length ? `<div class="panel"><h3>Terminate</h3><ul class="hist">${done.map((e) => `<li><button><span class="dd">${fmtDate(e.date)}</span><span><b>${esc(e.name)}</b><small>${raceTime(e.dur)}</small></span><span></span></button></li>`).join('')}</ul></div>` : ''}
    <p class="dim mt16" style="font-size:12.5px">Simulări de antrenament, fără legătură cu organizatorii acestor curse. Oprește-te dacă simți durere în piept, amețeală sau o accidentare.</p>`;
}

function daysSeg() {
  const t = today();
  return `<p class="mut" style="font-size:13.5px">Unele se bifează singure din ce notezi în HYBRID; la celelalte bifezi tu ziua.</p>` + CHALLENGES.map((c) => {
    const start = st.chal[c.id];
    const img = { plan: 'g-c1', core: 'g-c2', mob: 'g-c1', steps: 'g-c3', cold: 'g-hero', breath: 'g-train' }[c.id] || 'g-c2';
    if (!start) return `<article class="chc"><img src="assets/${img}.webp" alt=""><div><h3 class="brush">${esc(c.name)}</h3><p>${esc(c.sub)}</p><button class="btn sm pri mt12" data-a="chStart" data-v="${c.id}">Pornește</button></div></article>`;
    const days = challengeDays(st, c, start); const n = days.filter(Boolean).length;
    const day = Math.min(CHALLENGE_DAYS + 1, daysBetween(start, t) + 1); const over = day > CHALLENGE_DAYS;
    const todayHit = days[day - 1]; const manualToday = !!st.chalManual?.[c.id]?.[t];
    return `<article class="chc on ${n === CHALLENGE_DAYS ? 'won' : ''}"><img src="assets/${img}.webp" alt=""><div>
      <h3 class="brush">${esc(c.name)}</h3><p>${over ? 'Provocare încheiată.' : `Ziua ${day}. ${esc(c.sub)}`}</p>
      <div class="chbar"><i style="width:${Math.round(n / CHALLENGE_DAYS * 100)}%"></i></div><p class="chmeta"><b>${Math.round(n / CHALLENGE_DAYS * 100)}%</b><span>${over ? 'gata' : `${CHALLENGE_DAYS - day + 1} zile rămase`}</span></p>
      <div class="ch-grid" aria-hidden="true">${days.map((d, i) => `<i class="${d ? 'on' : i + 1 === day ? 'now' : ''}"></i>`).join('')}</div>
      <div class="row mt12">${!over ? `<button class="btn sm ${todayHit ? '' : 'pri'}" data-a="chTick" data-v="${c.id}">${manualToday ? 'Debifează azi' : todayHit ? 'Bifat azi ✓' : 'Bifează azi'}</button>` : ''}<button class="linkbtn" data-a="chStop" data-v="${c.id}">${over ? 'Închide' : 'Oprește'}</button></div></div></article>`;
  }).join('');
}

function discSeg() {
  const t = today(); const n = st.disc.nofap; const d = st.disc.dopa;
  let nf;
  if (!n.start) nf = `<div class="panel"><h3>No Fap</h3><p class="mut mt8" style="font-size:14px">Fără pornografie și fără masturbare. Numeri zilele, iar energia o pui în antrenament.</p><button class="btn pri sm mt12" data-a="nfStart">Începe de azi</button></div>`;
  else {
    const days = nofapDays(n, t); const next = nextMilestone(days); const prev = [...MILESTONES].reverse().find((m) => m <= days) ?? 0; const best = Math.max(n.best, days);
    nf = `<div class="panel won"><div class="ph"><h3>No Fap</h3><span class="pill">record ${zile(best)}</span></div>
      <div class="bigcount">${zile(days)}</div><p class="mut" style="font-size:13.5px">Următorul prag: ${zile(next)}, mai ai ${zile(next - days)}.</p>
      <div class="pbar"><i style="width:${(((days - prev) / (next - prev)) * 100).toFixed(1)}%"></i></div>
      <details class="rules"><summary>Când vine impulsul ${I.chev}</summary><ul class="bul"><li>Te ridici și ieși din cameră; nu negocia cu el.</li><li>20 de flotări sau 2 minute de mers alert, pe loc.</li><li>Duș rece, 1 minut.</li><li>Telefonul în altă cameră, mai ales seara în pat.</li></ul></details>
      <button class="btn sm ghost" data-a="nfReset">${ui.nfArm && Date.now() - ui.nfArm < 4000 ? 'Apasă din nou ca să confirmi' : 'Am cedat, o iau de la capăt'}</button>
      ${n.resets.length ? `<p class="dim mt8" style="font-size:12.5px">Reluat de ${n.resets.length} ori. Contează că te ridici.</p>` : ''}</div>`;
  }
  let dp;
  if (!d.started) dp = `<div class="panel"><h3>Dopamine Discipline</h3><p class="mut mt8" style="font-size:14px">Tai plăcerile ieftine ca munca grea să redevină satisfăcătoare. În fiecare zi bifezi regulile ținute; ziua contează doar dacă le ții pe toate.</p><ul class="bul">${DOPA_RULES.map((r) => `<li>${esc(r.t)}</li>`).join('')}</ul><button class="btn pri sm mt12" data-a="dpStart">Începe de azi</button></div>`;
  else {
    const kept = d.days[t] || []; const streak = dopaStreak(d, t);
    const week = Array.from({ length: 7 }, (_, i) => iso(addDays(parseIso(t), i - 6)));
    dp = `<div class="panel ${dopaClean(d, t) ? 'won' : ''}"><div class="ph"><h3>Dopamine Discipline</h3><span class="pill">record ${zile(Math.max(dopaBest(d), streak))}</span></div>
      <div class="bigcount">${zile(streak)}</div><p class="mut" style="font-size:13.5px">Azi: ${kept.length} din ${DOPA_RULES.length} reguli${dopaClean(d, t) ? '. Zi curată.' : '.'}</p>
      <div class="rules-list">${DOPA_RULES.map((r) => `<button data-a="dpTick" data-v="${r.id}" aria-pressed="${kept.includes(r.id)}"><i>${kept.includes(r.id) ? I.check : ''}</i>${esc(r.t)}</button>`).join('')}</div>
      <div class="dc-week">${week.map((k) => `<span class="${dopaClean(d, k) ? 'ok' : (d.days[k] || []).length ? 'part' : ''}"><i></i>${dayShort(k)}</span>`).join('')}</div>
      <button class="linkbtn mt12" data-a="dpStop">Oprește provocarea</button></div>`;
  }
  return `<p class="mut" style="font-size:13.5px">Disciplina e un mușchi. Îl antrenezi zilnic, ca pe restul.</p>${nf}${dp}`;
}

function confirmSheet(title, body, ok, fn) {
  ui.confirmFn = fn;
  sheet(`<h2>${esc(title)}</h2><p class="mut mt12">${esc(body)}</p><div class="row mt24"><button class="btn" data-a="closeSheet2">Renunță</button><button class="btn pri" style="flex:1" data-a="confirmOk">${esc(ok)}</button></div>`);
}

function xpHero() {
  const L = levelOf(st.xp || 0); const got = BADGES.filter((b) => st.badges[b.id]).length;
  return `<section class="xphero"><div class="xp-crown">${I.crown}</div><div class="xp-in"><p class="tagline">Nivelul ${L.level}</p><p class="brush xp-title">${L.title}</p>
      <div class="xpbar big"><i style="--w:${Math.min(100, L.into / L.need * 100)}%"></i></div><p class="xp-num"><b class="num" data-count="${st.xp || 0}">${(st.xp || 0).toLocaleString('ro-RO')}</b> / ${L.to.toLocaleString('ro-RO')} XP</p></div></section>
    <div class="gsec"><h2>Realizări · ${got}/${BADGES.length}</h2></div>
    <div class="badges">${BADGES.map((b) => `<div class="bdg ${st.badges[b.id] ? 'on' : ''}" title="${esc(b.desc)}"><div class="badge ${st.badges[b.id] ? 'on' : ''}">${badgeIcon(b)}</div><b>${esc(b.name)}</b><small>${st.badges[b.id] ? fmtDate(st.badges[b.id]) : esc(b.desc)}</small></div>`).join('')}</div>`;
}

function ringSmall(n, of, size = 64) {
  const r = 26, c = 2 * Math.PI * r;
  return `<svg class="ring-s" width="${size}" height="${size}" viewBox="0 0 64 64" aria-label="${n} din ${of}"><circle cx="32" cy="32" r="${r}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="5"/><circle class="rp" cx="32" cy="32" r="${r}" fill="none" stroke="var(--acc)" stroke-width="5" stroke-linecap="round" style="stroke-dasharray:${c};stroke-dashoffset:${c * (1 - n / of)};--c:${c}" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle">${n}/${of}</text></svg>`;
}

/* ───────── sheets ───────── */
function sheet(html) {
  const o = document.getElementById('overlay');
  o.innerHTML = `<div class="scrim" data-a="closeSheet"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div><button class="sheet-x" data-a="closeSheet2" aria-label="Închide fereastra"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>${html}</div></div>`;
}
const closeSheet = () => {
  ui.calibOpen = false;
  document.getElementById('overlay').querySelector('.scrim')?.remove();
  if (ui.pendingXp) { const x = ui.pendingXp; ui.pendingXp = 0; award(x, 'Sesiune', true); render(); }
};

function settingsSheet() {
  const p = st.profile; const s = st.settings;
  const z = zones(p.hrMax || hrMaxFromAge(p.age), p.hrRest);
  const sw = (k, label, sub) => `<div class="toggle"><div><b>${label}</b>${sub ? `<p class="mut" style="font-size:13px">${sub}</p>` : ''}</div><button class="sw" role="switch" aria-checked="${!!s[k]}" data-a="setTog" data-v="${k}" aria-label="${label}"></button></div>`;
  sheet(`<h2>Setări</h2>
    <h3 class="sec">Profil</h3>
    <p class="mut" style="font-size:14px">${esc(p.name)} · ${p.age} ani · ${p.height || '—'} cm · ${Math.round(bodyStats(st).kg)} kg${bodyStats(st).bmi ? ` · IMC ${bodyStats(st).bmi.toFixed(1)}` : ''}</p>
    <button class="btn sm mt8" data-a="profile">${p.v2 ? 'Editează profilul complet' : 'Completează profilul'}</button>
    <label class="lbl">Start program</label><input class="in" type="date" data-p="start" value="${p.start}">
    <p class="mut mt8" style="font-size:13px">Zona 2: ${z.z2[0]}–${z.z2[1]} bpm · Prag: ${z.thr[0]}–${z.thr[1]} · Norvegian: ${z.nor[0]}–${z.nor[1]}</p>
    <h3 class="sec">Antrenament</h3>
    <label class="lbl">Cardio (alergările din program)</label><div class="seg seg-wrap">${[['auto', 'Antrenorul'], ['run', 'Alergare'], ['runwalk', 'Alerg.-mers'], ['incline', 'Bandă'], ['bike', 'Bicicletă']].map(([k, l]) => `<button data-a="cardioSet" data-v="${k}" aria-pressed="${(s.cardio || 'auto') === k}">${l}</button>`).join('')}</div>
    <p class="mut mt8" style="font-size:13px">Acum: ${esc(cardioMode(st).label)}${(s.cardio || 'auto') === 'auto' && cardioMode(st).why.length ? ` (${esc(cardioMode(st).why.join(', '))})` : ''}.</p>
    <label class="lbl">Condiția de miercuri</label><div class="seg">${[['auto', 'Auto'], ['A1', 'Engine'], ['A2', '4×4'], ['B', 'Circuit']].map(([k, l]) => `<button data-a="condMode" data-v="${k}" aria-pressed="${s.condMode === k}">${l}</button>`).join('')}</div>
    <div class="grid2"><div><label class="lbl">Pauză exerciții principale (s)</label><input class="in" data-s="restMain" inputmode="numeric" value="${s.restMain}"></div><div><label class="lbl">Pauză accesorii (s)</label><input class="in" data-s="restAcc" inputmode="numeric" value="${s.restAcc}"></div></div>
    ${PLAN.compressible ? sw('compressed', 'Varianta comprimată (5 zile)', '3 serii de Hack Squat și 3 de Hamstring Curl se mută luni, după blocul de viteză; vinerea devine zi liberă.') : ''}
    ${sw('sound', 'Sunete la cronometre')}${sw('vibrate', 'Vibrații')}${sw('motNotes', 'Mesaje motivaționale ca notificare')}
    <h3 class="sec">Săptămâna de test</h3>
    <p class="mut" style="font-size:13.5px">${PLAN.macro ? `Automat în săptămâna ${PLAN.macroDef.test} a macrociclului.` : 'Automat la fiecare 8 săptămâni.'} ${isTestWeek(st) ? 'Săptămâna asta e de test.' : `Următoarea: ${weeksToTest(st) === 1 ? 'săptămâna viitoare' : `peste ${weeksToTest(st)} săptămâni`}.`}</p>
    <div class="row wrap mt8">${isTestWeek(st) ? '<button class="btn sm" data-a="testOff">Anulează testul săptămâna asta</button>' : '<button class="btn sm" data-a="testOn">Fă săptămâna asta de test</button>'}</div>
    <h3 class="sec">Date</h3>
    <div class="row wrap"><button class="btn sm" data-a="export">Exportă backup</button><button class="btn sm" data-a="csv">Export CSV</button><label class="btn sm">Importă<input type="file" accept="application/json" data-a="import" hidden></label><button class="btn sm danger" data-a="reset">Șterge tot</button></div>
    <p class="dim mt16" style="font-size:12.5px">HYBRID rulează offline. Datele stau doar în acest browser — exportă un backup periodic. Instrument de coaching sportiv, nu dispozitiv medical.</p>`);
}

function testsSheet() {
  sheet(`<h2>Teste de repetări maxime</h2><p class="mut mt8">Fă-le odihnit, la începutul unei sesiuni ușoare. O singură serie, formă curată — repetările urâte nu se numără.</p>
    <div class="tests mt12">${REPMAX.map((id) => {
      const m = maxFor(st, id); const hold = EX[id].kind === 'hold';
      return `<div class="trow"><div class="n"><b>${EX[id].name}</b><span>${m.value ? `maxim ${m.value}${hold ? ' s' : ''}${m.testDate ? ` · ${fmtDate(m.testDate)}` : ''}` : 'netestat'}</span></div>
        <span class="dim" style="font-size:12px">${hold ? 'secunde' : 'repetări'}</span>${field(`data-t="${id}"`, '', 'Nou', '', 'numeric')}<button class="chk" data-a="saveTest" data-v="${id}" aria-label="Salvează ${EX[id].name}">${I.check}</button></div>`;
    }).join('')}</div>`);
}

function bodySheet() {
  sheet(`<h2>Greutate corporală</h2><p class="mut mt8">Dimineața, după toaletă, înainte de masă. Antrenorul folosește media pe 7 zile.</p>
    <div class="grid2 mt12">${field('id="bkg"', '', 'Kilograme', 'kg')}${field('id="bwaist"', '', 'Talie (opțional)', 'cm')}</div>
    <button class="btn pri wide mt12" data-a="saveBody">Salvează</button>`);
}

function finishSheet(s, gained) {
  const next = [];
  const D = dayPlan(st, s.day, s.date);
  if (D.lifts) for (const slot of D.lifts.list.slice(0, 3)) { const t = liftTarget(st, s.day, slot); next.push(`${EX[slot.id].name}: ${t.reps.length}×${t.reps[0]} @ ${fmtLoad(t.w, slot.id)}`); }
  if (D.run) next.push(`Alergare: ${runTarget(st, s.day).min} min`);
  if (D.threshold) { const t = thresholdTarget(st); next.push(`Prag: ${t.reps} × ${t.min} min`); }
  sheet(`<h2>Sesiune finalizată</h2><p class="mut mt8">${summary(s)}</p>
    <p class="finmot">${esc(pickMotivation('done', s.date.length + (s.prs?.length || 0)).replaceAll('{n}', st.profile.name || 'campionule'))}</p>
    ${s.prs?.length ? `<h3 class="sec">Recorduri</h3><ul class="prlist">${s.prs.map((p) => `<li>${esc(p.text)}</li>`).join('')}</ul>` : ''}
    ${gained ? xpBlock(gained) : ''}
    <h3 class="sec">Data viitoare</h3><ul class="bul">${next.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
    <button class="btn pri wide mt24" data-a="closeSheet2">Gata</button>`);
  if (gained) {
    const before = (st.xp || 0); const L = levelOf(before + gained.total);
    countTo(document.querySelector('.xpg b'), gained.total, 900);
    countTo(document.querySelector('.xpl b'), before + gained.total, 1100, before);
    requestAnimationFrame(() => { const bar = document.querySelector('.xpbar i'); if (bar) bar.style.width = `${Math.min(100, L.into / L.need * 100)}%`; });
  }
}

function xpBlock(g) {
  const L0 = levelOf(st.xp || 0);
  return `<section class="xpbox"><p class="xpg">+<b>0</b> XP</p>
    <ul class="xpparts">${g.parts.map((p) => `<li><span>${esc(p[0])}</span><b>+${p[1]}</b></li>`).join('')}</ul>
    <p class="xpl">Nivelul ${L0.level} · ${L0.title} · <b>${(st.xp || 0).toLocaleString('ro-RO')}</b> XP</p>
    <div class="xpbar"><i style="width:${Math.min(100, L0.into / L0.need * 100)}%"></i></div></section>`;
}

// XP, nivel nou și realizări (o singură dată fiecare)
function award(amt, why, silent = false) {
  if (!amt) return;
  const before = levelOf(st.xp || 0);
  st.xp = (st.xp || 0) + amt;
  st.xpLog.push({ date: today(), amt, why }); if (st.xpLog.length > 400) st.xpLog.splice(0, st.xpLog.length - 400);
  const after = levelOf(st.xp);
  if (after.level > before.level) celebrate({ kind: 'level', level: after.level, title: after.title, icon: I.crown });
  else if (!silent) toast(`+${amt} XP · ${why}`);
  checkBadges(); persist();
}
function checkBadges() {
  for (let k = 0; k < 3; k++) {
    const fresh = earnedBadges(st).filter((id) => !st.badges[id]);
    if (!fresh.length) return;
    for (const id of fresh) {
      st.badges[id] = today(); const b = BADGES.find((x) => x.id === id);
      const before = levelOf(st.xp || 0); st.xp = (st.xp || 0) + 100; st.xpLog.push({ date: today(), amt: 100, why: b.name });
      celebrate({ kind: 'badge', title: b.name, desc: b.desc, xp: 100, icon: badgeIcon(b) });
      const after = levelOf(st.xp); if (after.level > before.level) celebrate({ kind: 'level', level: after.level, title: after.title, icon: I.crown });
    }
  }
}
const badgeIcon = (b) => ({ dumb: I.dumb, bars: I.bars, flame: I.flame, trophy: I.trophy, crown: I.crown, flag: I.chal, shield: I.coach, target: I.target }[b.icon] || I.trophy);

// notificare motivațională în aplicație: prima deschidere a zilei, apoi „uneori” (≥3 h distanță, 40%), maximum 3 pe zi
function maybeMotivate(force = false) {
  if (!st.profile || st.settings.motNotes === false || st.race) return;
  if (document.querySelector('.scrim, .timer, .cele, .mnote')) return;
  const m = (st.motNote ||= { date: '', count: 0, last: 0 });
  if (m.date !== today()) { m.date = today(); m.count = 0; }
  const first = m.count === 0;
  if (!force && (m.count >= 3 || (!first && (Date.now() - m.last < 3 * 3600e3 || Math.random() > 0.4)))) return;
  m.count++; m.last = Date.now(); persist();
  const tk = todayKey(); const sT = findSess(today(), tk);
  ui.motSeed = (ui.motSeed || 0) + (first ? 0 : 1);
  const { msg } = motivationFor(tk, dayPlan(st, tk), sT);
  const el = document.createElement('div'); el.className = 'mnote'; el.setAttribute('role', 'status');
  el.innerHTML = `<button class="mnote-in" data-n="go"><img src="assets/g-avatar.png" alt=""><span><b>Antrenorul tău</b><em>${esc(msg)}</em></span></button><button class="mnote-x" data-n="x" aria-label="Închide notificarea">×</button>`;
  document.body.appendChild(el);
  chime(); haptic(15);
  let t = setTimeout(() => close(), 7000);
  function close() { clearTimeout(t); el.classList.add('out'); setTimeout(() => el.remove(), reduced() ? 0 : 260); }
  el.addEventListener('click', (e) => {
    const n = e.target.closest('[data-n]')?.dataset.n; if (!n) return;
    close(); if (n === 'go') { ui.tab = 'coach'; ui.typed = false; render(); scrollTo(0, 0); }
  });
}

function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2400);
}

/* ───────── acțiuni ───────── */
function liftEntry(sess, id) {
  if (sess.lifts[id]) return sess.lifts[id];
  const slot = DAYS[sess.day].lifts.list.find((s) => s.id === id);
  const t = liftTarget(st, sess.day, slot, ctxOpts(sess));
  return (sess.lifts[id] = { plan: t, swap: st.swaps[id] || null, sets: t.reps.map((r) => ({ w: t.w ?? '', r, done: false })) });
}
function coreEntry(sess, id) {
  if (sess.core[id]) return sess.core[id];
  const slot = DAYS[sess.day].core.list.find((s) => s.id === id);
  const t = repTarget(st, id, slot.sets, { ...ctxOpts(sess), slot });
  return (sess.core[id] = { t: t.per, test: t.mode === 'test', plan: t, reduced: ctxOpts(sess).ready?.zone === 'red', sets: Array.from({ length: slot.sets }, (_, k) => ({ r: t.pyr ? t.pyr[k] : (t.per ?? ''), done: false })) });
}
const readRow = (sel) => document.querySelector(sel)?.value;
function download(blob, name) {
  const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = name; a.style.display = 'none';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 4000);
}
function keepRq() { for (const k of ['rhr', 'hrv']) { const v = readRow(`[data-rq="${k}"]`); if (v != null) ui.rq[k] = v === '' ? undefined : +numOr(v) || undefined; } }

function finishSession() {
  const sess = ensureSess(curDay());
  // calibrare din prima sesiune grea: seria cea mai bună devine TM-ul salvat (Brzycki), ca să nu se mai miște singur
  for (const [id, e] of Object.entries(sess.lifts || {})) {
    if (!TM_KEY[id] || e.swap || e.plan?.tm !== null || st.bench.some((b) => b.key === TM_KEY[id])) continue;
    const best = e.sets.filter((x) => x.done && +x.r <= 10 && !(+x.rpe >= 10)).map((x) => ({ w: +x.w, r: +x.r, v: brzycki(+x.w, +x.r) })).sort((a, b) => b.v - a.v)[0];
    if (best?.v) st.bench.push({ date: sess.date, key: TM_KEY[id], value: Math.round(best.v * 2) / 2, w: best.w, r: best.r });
  }
  // test de maxim din prima serie
  for (const [id, e] of Object.entries(sess.core || {})) {
    if (e.test) { const v = Math.max(0, ...e.sets.filter((x) => x.done).map((x) => +x.r || 0)); if (v) st.tests.push({ date: sess.date, ex: id, value: v }); e.test = false; }
  }
  sess.prs = sessionPrs(st, sess);
  sess.done = true; sess.finishedAt = Date.now();
  let gained = null;
  if (!sess.xpAwarded) { gained = sessionXp(sess); sess.xpAwarded = gained.total; }
  stopRest(); haptic(40); persist(); render(); finishSheet(sess, gained);
  if (gained) ui.pendingXp = gained.total; // XP-ul și celebrările vin după ce închizi foaia de final
}

const actions = {
  tab: (el) => { ui.tab = el.dataset.v; closeSheet(); render(); scrollTo(0, 0); },
  day: (el) => { ui.day = el.dataset.v; render(); },
  settings: () => settingsSheet(),
  toggle: (el) => { const k = el.dataset.v; ui.open.has(k) ? ui.open.delete(k) : ui.open.add(k); render(); },
  cue: (el) => { const k = 'cue:' + el.dataset.v; ui.open.has(k) ? ui.open.delete(k) : ui.open.add(k); render(); },
  swap: (el) => {
    const id = el.dataset.v; const alts = [null, ...(EX[id].alt || [])];
    const i = alts.indexOf(st.swaps[id] ?? null); const nx = alts[(i + 1) % alts.length];
    if (nx) st.swaps[id] = nx; else delete st.swaps[id];
    persist(); render();
  },
  addSet: (el) => { const s = ensureSess(curDay()); const e = liftEntry(s, el.dataset.v); const l = e.sets[e.sets.length - 1]; e.sets.push({ w: l?.w ?? '', r: l?.r ?? '', done: false }); persist(); render(); },
  setDone: (el) => {
    const s = ensureSess(curDay()); const id = el.dataset.id; const i = +el.dataset.i; const e = liftEntry(s, id);
    const x = e.sets[i];
    x.w = numOr(readRow(`[data-l="${id}:${i}:w"]`) ?? x.w); x.r = numOr(readRow(`[data-l="${id}:${i}:r"]`) ?? x.r);
    const rpe = readRow(`[data-l="${id}:${i}:rpe"]`); if (rpe) x.rpe = numOr(rpe);
    x.done = !x.done;
    if (x.done) { haptic(12); ui.justSet = `[data-a="setDone"][data-id="${id}"][data-i="${i}"]`; }
    persist(); render();
    if (x.done) { const main = EX[id].main; startRest(main ? st.settings.restMain : st.settings.restAcc, EX[id].name); }
  },
  volDone: (el) => {
    const s = ensureSess(curDay()); const id = el.dataset.id; const i = +el.dataset.i; const e = volEntry(s, id);
    e.sets[i].r = numOr(readRow(`[data-v2="${id}:${i}"]`) ?? e.sets[i].r); e.sets[i].done = !e.sets[i].done;
    if (e.sets[i].done) { haptic(12); ui.justSet = `[data-a="volDone"][data-id="${id}"][data-i="${i}"]`; }
    persist(); render();
    if (e.sets[i].done) startRest(id === 'pullup' ? 90 : 60, EX[id].name);
  },
  volAdd: (el) => { const s = ensureSess(curDay()); const e = volEntry(s, el.dataset.v); e.sets.push({ r: e.size, done: false }); persist(); render(); },
  coreDone: (el) => {
    const s = ensureSess(curDay()); const id = el.dataset.id; const i = +el.dataset.i; const e = coreEntry(s, id);
    e.sets[i].r = numOr(readRow(`[data-c="${id}:${i}"]`) ?? e.sets[i].r); e.sets[i].done = !e.sets[i].done;
    if (e.sets[i].done) { haptic(12); ui.justSet = `[data-a="coreDone"][data-id="${id}"][data-i="${i}"]`; }
    // după testul din seria 1, seriile 2–3 primesc 60% din rezultat
    const slot = DAYS[s.day].core?.list.find((x) => x.id === id) || {};
    if (e.test && i === 0 && e.sets[0].done && +e.sets[0].r > 0) {
      const hold = EX[id].kind === 'hold'; const f = slot.emom ? 0.45 : 0.6;
      const per = Math.max(hold ? 15 : 3, Math.round((+e.sets[0].r * f) / (hold ? 5 : 1)) * (hold ? 5 : 1));
      e.t = per; for (let k = 1; k < e.sets.length; k++) if (!e.sets[k].done) e.sets[k].r = per;
    }
    persist(); render();
    if (e.sets[i].done && !slot.emom) startRest(slot.rest || (id === 'situp' ? 50 : 75), EX[id].name);
  },
  holdTimer: (el) => {
    const id = el.dataset.v; const i = +el.dataset.i; const sec = +readRow(`[data-c="${id}:${i}"]`) || 30;
    runPhases('Plank', [{ label: 'Pregătește-te', sec: 5, cls: 'rest' }, { label: 'Plank', sec, cls: 'gold', sub: 'Fesierii strânși, coastele jos, respiră.' }], {
      onDone: (ok) => { if (!ok) return; const s = ensureSess(curDay()); const e = coreEntry(s, id); e.sets[i].r = sec; e.sets[i].done = true; persist(); render(); },
    });
  },
  rq: (el) => { keepRq(); ui.rq[el.dataset.k] = +el.dataset.v; render(); },
  rqPain: () => { keepRq(); ui.rq.pain = !ui.rq.pain; render(); },
  rqIll: (el) => { keepRq(); ui.rq.ill = el.dataset.v; render(); },
  rqSave: () => {
    for (const k of ['rhr', 'hrv']) { const v = +numOr(readRow(`[data-rq="${k}"]`)); ui.rq[k] = v || undefined; }
    const s = ensureSess(curDay()); s.readiness = { ...ui.rq };
    // replanifică exercițiile încă neîncepute cu noul readiness
    for (const k of ['lifts', 'core']) for (const [id, e] of Object.entries(s[k] || {})) if (!e.sets.some((x) => x.done)) delete s[k][id];
    persist(); const r = readiness(s.readiness, st, s.date); toast(`Readiness ${r.score} — antrenamentul e gata.`);
    const D = dayPlan(st, s.day); ui.open.add(D.tests ? 'tests' : D.run ? 'run' : D.threshold ? 'thr' : D.lifts ? 'lifts' : 'rec');
    render(); requestAnimationFrame(() => document.getElementById('session')?.scrollIntoView({ behavior: 'smooth', block: 'start' })); },
  skipCheck: () => { ui.skipCheck ||= {}; ui.skipCheck[today() + curDay()] = true; render(); requestAnimationFrame(() => document.getElementById('session')?.scrollIntoView({ behavior: 'smooth', block: 'start' })); },
  rqReset: () => { const s = findSess(today(), curDay()); if (s) { delete s.readiness; persist(); } render(); },
  seg: (el) => {
    const s = ensureSess(curDay()); const v = el.dataset.v;
    setPath(s, el.dataset.f, v === 'true' ? true : v === 'false' ? false : +v); persist(); render();
  },
  runTimer: (el) => {
    const min = +el.dataset.v; const day = curDay();
    const ph = DAYS[day].run?.type === 'long'
      ? [{ label: 'Încălzire', sec: 600, cls: 'easy' }, { label: 'Ritm constant · Zona 2', sec: Math.max(5, min - 15) * 60, cls: 'easy', sub: 'Conversațional. Nu urmări viteza.' }, { label: 'Revenire', sec: 300, cls: 'easy' }]
      : [{ label: 'Zona 2', sec: min * 60, cls: 'easy', sub: cardioMode(st).how || 'Ritm conversațional, respirație pe nas cât poți.' }];
    runPhases(cardioMode(st).label, ph, { onDone: (ok, sec) => { const m = Math.round(sec / 60); if (!m) return; const s = ensureSess(day); s.run ||= {}; if (ok || m > (+s.run.min || 0)) s.run.min = m; persist(); render(); } });
  },
  runDone: () => {
    const s = ensureSess(curDay()); const t = runTarget(st, s.day, ctxOpts(s));
    const o = ctxOpts(s); s.run ||= {}; s.run.min = numOr(readRow('[data-f="run.min"]')) || t.min; s.run.reduced = !!(o.deload || o.ready?.zone === 'red');
    s.run.done = !s.run.done; persist(); render();
  },
  thrTimer: () => {
    const s = findSess(today(), curDay()); const t = thresholdTarget(st, ctxOpts(s));
    const ph = [{ label: 'Încălzire + drills', sec: 720, cls: 'easy' }];
    for (let i = 0; i < t.reps; i++) {
      ph.push({ label: `Prag ${i + 1}/${t.reps}`, sec: t.min * 60, cls: 'work', sub: `Puls ${t.thr[0]}–${t.thr[1]}. Controlat, egal.` });
      if (i < t.reps - 1) ph.push({ label: 'Jogging ușor', sec: t.rest, cls: 'rest' });
    }
    ph.push({ label: 'Revenire', sec: 600, cls: 'easy' });
    runPhases('Threshold Run', ph);
  },
  thrDone: (el) => {
    const s = ensureSess(curDay()); const t = thresholdTarget(st, ctxOpts(s));
    const o = ctxOpts(s); s.thr ||= {}; Object.assign(s.thr, { level: t.level, reps: t.reps, min: t.min, rest: t.rest, easySwap: !!el.dataset.easy || !!t.easy, reduced: !!o.deload });
    s.thr.totalMin = s.thr.easySwap ? 35 : Math.round(22 + t.reps * t.min + ((t.reps - 1) * t.rest) / 60);
    s.thr.done = !s.thr.done; persist(); render();
  },
  condPick: (el) => { ui.condPick = el.dataset.v; const s = findSess(today(), curDay()); if (s?.cond && !s.cond.done) s.cond.opt = el.dataset.v; persist(); render(); },
  engTimer: (el) => {
    runEngine('Engine Builder', +el.dataset.r, +el.dataset.s, {
      onDone: (splits) => {
        if (!splits.length) return; const s = ensureSess(curDay()); s.cond ||= {}; s.cond.opt = 'A1';
        const total = splits.reduce((a, b) => a + b, 0) + (splits.length - 1) * +el.dataset.s;
        s.cond.time = fmtTime(total); s.cond.timeSec = total; s.cond.splits = splits;
        s.cond.split = fmtTime(splits.reduce((a, b) => a + b, 0) / splits.length);
        s.cond.even = Math.max(...splits) - Math.min(...splits) <= 6; persist(); render();
      },
    });
  },
  norTimer: () => {
    const n = norwegianTarget(st); const ph = [{ label: 'Încălzire', sec: 600, cls: 'easy' }];
    for (let i = 0; i < 4; i++) { ph.push({ label: `Interval ${i + 1}/4`, sec: 240, cls: 'work', sub: `${n.nor[0]}–${n.nor[1]} bpm. Greu, dar constant.` }); if (i < 3) ph.push({ label: 'Recuperare activă', sec: 180, cls: 'rest', sub: `Mișcare ușoară, ${n.rec[0]}–${n.rec[1]} bpm.` }); }
    ph.push({ label: 'Revenire', sec: 300, cls: 'easy' });
    runPhases('Norvegianul 4×4', ph);
  },
  amrapTimer: () => {
    const s0 = findSess(today(), curDay()); const per = s0?.cond?.per || 10;
    runAmrap('Hybrid Circuit', 600, AMRAP_STATIONS.map((id) => `${per} ${EX[id].name}`).join(' · '), {
      onDone: (rounds, complete) => { if (!complete) return; const s = ensureSess(curDay()); s.cond ||= {}; s.cond.opt = 'B'; s.cond.rounds = rounds; persist(); render(); },
    });
  },
  condDone: (el) => {
    const s = ensureSess(curDay()); s.cond ||= {}; s.cond.opt = el.dataset.v;
    if (el.dataset.v === 'A1') { s.cond.level = +el.dataset.l; const tv = String(s.cond.time || '').trim(); const m = tv.split(':'); if (m.length === 2) s.cond.timeSec = +m[0] * 60 + +m[1]; else if (/^\d+$/.test(tv)) s.cond.timeSec = +tv; }
    if (el.dataset.v === 'B') { s.cond.n = AMRAP_STATIONS.length; s.cond.per = +s.cond.per || 10; s.cond.rounds = +s.cond.rounds || 0; s.cond.reps = +s.cond.reps || 0; }
    s.cond.done = !s.cond.done; persist(); render();
  },
  emomTimer: () => {
    const D = dayPlan(st, curDay()); const F = finFor(D, ctxOpts(findSess(today(), curDay()))); const ph = [{ label: 'Pregătește-te', sec: 10, cls: 'rest' }];
    for (let i = 1; i <= F.emom; i++) ph.push({ label: `Minutul ${i}`, sec: 60, cls: i % 2 ? 'work' : 'gold', sub: i % 2 ? F.odd : F.even });
    runPhases(F.label, ph, { onDone: (ok) => { if (ok) { const s = ensureSess(curDay()); s.fin = { ...(s.fin || {}), done: true }; persist(); render(); } } });
  },
  finDone: () => { const s = ensureSess(curDay()); s.fin ||= {}; const D = dayPlan(st, curDay()); if (D.finisher?.plyo && !s.fin.done) s.fin.plyo = finFor(D, ctxOpts(s)).level; s.fin.done = !s.fin.done; persist(); render(); },
  finPain: (el) => { const s = ensureSess(curDay()); const key = el?.dataset?.b === 'post' ? 'fin2' : 'fin'; s[key] ||= {}; s[key].pain = !s[key].pain; persist(); render(); },
  drillItem: (el) => {
    const s = ensureSess(curDay()); const D = dayPlan(st, s.day); const which = el.dataset.b || 'drills'; const key = which === 'post' ? 'fin2' : 'fin';
    const f = (s[key] ||= {}); f.items ||= {};
    f.items[el.dataset.v] = !f.items[el.dataset.v];
    const r = drillItems(D, ctxOpts(s), which); const items = Array.isArray(r) ? r : r.items;
    f.done = items.every((x) => f.items[x.k]);
    if (!Array.isArray(r)) f.plyo = r.plyo.level;
    if (f.items[el.dataset.v]) haptic(12);
    persist(); render();
  },
  sportDone: () => { const s = ensureSess(curDay()); const D = dayPlan(st, s.day); s.sport ||= {}; s.sport.min = +numOr(readRow('[data-f="sport.min"]')) || D.sport.min; s.sport.kind = D.sport.kind; s.sport.done = !s.sport.done; persist(); render(); },
  sportTimer: () => {
    const D = dayPlan(st, curDay()); const R = D.sport.rounds; const ph = [{ label: 'Pregătește-te', sec: 10, cls: 'rest' }];
    for (let i = 1; i <= R.n; i++) { ph.push({ label: `Repriza ${i}/${R.n}`, sec: R.work, cls: 'work', sub: `RPE ${D.sport.rpe}. Tehnică și deplasare.` }); if (i < R.n) ph.push({ label: 'Pauză', sec: R.rest, cls: 'rest' }); }
    runPhases(D.sport.label, ph);
  },
  swimDone: () => { const s = ensureSess(curDay()); const D = dayPlan(st, s.day); s.swim ||= {}; s.swim.min = +numOr(readRow('[data-f="swim.min"]')) || D.swim.min; s.swim.done = !s.swim.done; persist(); render(); },
  emomPush: (el) => {
    const n = +el.dataset.v; const per = +el.dataset.n; const alt = el.dataset.alt ? DAYS[curDay()].core.emomAlt : null; const ph = [{ label: 'Pregătește-te', sec: 10, cls: 'rest' }];
    for (let i = 1; i <= n; i++) ph.push({ label: `Minutul ${i}/${n}`, sec: 60, cls: i % 2 ? 'work' : 'gold', sub: alt && !(i % 2) ? `${alt}, apoi pauză până la minutul următor.` : `${per} flotări${alt ? ' explozive' : ''}, apoi pauză până la minutul următor.` });
    runPhases(alt ? 'EMOM rezistență musculară' : 'Finisher flotări', ph, { onDone: (ok) => {
      if (!ok) return; const s = ensureSess(curDay());
      const ids = alt ? DAYS[s.day].core.list.map((x) => x.id) : ['pushup'];
      for (const id of ids) { const e = coreEntry(s, id); for (const x of e.sets) { if (!x.done) { x.r = x.r || (id === 'pushup' ? per : e.t); x.done = true; } } }
      persist(); render();
    } });
  },
  calib: () => calibSheet(),
  macroShift: () => {
    const mon = iso(mondayOf(new Date()));
    const key = macroStartKey();
    st.settings[key] = daysBetween(mon, st.settings[key]) > 0 ? mon : iso(addDays(mondayOf(new Date()), 7));
    persist(); render(); toast(st.settings[key] === mon ? 'Macrociclul începe săptămâna asta.' : 'Macrociclul începe luni; săptămâna asta e de calibrare.');
  },
  recGo: (el) => {
    const id = el.dataset.v; const R = SUNDAY[id]; if (!R) return;
    const phases = R.moves.flatMap(movePhases).map((p) => ({ ...p, cls: 'easy', fig: figureFor(p.name) }));
    runPhases(R.title, phases, { onDone: (complete) => { if (complete) recTick(id); } });
  },
  recBreath: (el) => {
    const wh = el.dataset.v === 'wh';
    const go = () => runPhases(wh ? 'Wim Hof' : 'Respirație 4-7-8', (wh ? wimHof() : breath478()).map((p) => ({ ...p, cls: 'easy' })), { onDone: (complete) => { if (complete) recTick('breath'); } });
    if (!wh) { go(); return; }
    // Wim Hof's safety rule, every time: never in water, driving or standing
    sheet(`<h3>Wim Hof</h3><p class="mut">Doar așezat sau întins. Niciodată în apă, la volan sau în picioare: în apnee poți leșina. Dacă amețești, revii la respirație normală.</p><div class="row mt12"><button class="btn pri" style="flex:1" data-a="whGo">Sunt așezat, pornește</button></div>`);
    pendingWh = go;
  },
  whGo: () => { closeSheet(); pendingWh?.(); pendingWh = null; },
  recItem: (el) => { const s = ensureSess(curDay()); s.rec ||= { items: {} }; s.rec.items ||= {}; s.rec.items[el.dataset.v] = !s.rec.items[el.dataset.v]; persist(); render(); },
  finish: () => {
    const s = findSess(today(), curDay());
    if (!s || (!Object.keys(s.lifts || {}).length && !s.run && !s.thr && !s.cond && !s.fin && !s.rec && !s.sport && !s.swim && !Object.keys(s.core || {}).length && !Object.keys(s.tests || {}).length)) { toast('Notează cel puțin un bloc înainte să finalizezi.'); return; }
    effortSheet(s);
  },
  effort: (el) => { ui.srpe = +el.dataset.v; effortSheet(findSess(today(), curDay())); },
  effortSave: () => {
    const s = findSess(today(), curDay()); if (!ui.srpe) { toast('Alege cât de greu a fost.'); return; }
    s.srpe = ui.srpe; s.dur = +numOr(readRow('#effDur')) || estDuration(s); ui.srpe = null; finishSession();
  },
  reopen: (el) => { const s = st.sessions.find((x) => x.id === el.dataset.id); if (s) { s.done = false; s.prs = []; persist(); render(); } },
  dayInfo: (el) => dayInfoSheet(el.dataset.v),
  goChal: (el) => { ui.chSeg = el.dataset.v; ui.tab = 'chal'; render(); scrollTo(0, 0); },
  motNext: () => {
    ui.motSeed = (ui.motSeed || 0) + 1; render();
    typeIn(document.querySelector('.cmsg-t'), 450);
  },
  openPart: (el) => {
    const k = el.dataset.v; if (!k) return; ui.open.add(k); render();
    requestAnimationFrame(() => { const b = document.querySelector(`[data-a="toggle"][data-v="${k}"]`)?.closest('.block'); b?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); b?.classList.add('flash'); setTimeout(() => b?.classList.remove('flash'), 900); });
  },
  goSession: () => {
    // open the first block not done yet and take me there
    const D = dayPlan(st, curDay()); const sess = findSess(today(), curDay()); const next = sessionParts(D, curDay(), ctxOpts(sess)).find((p) => !p.done(sess));
    if (next && !sess?.done) { ui.open.add(next.key); render(); }
    const el = (next && document.querySelector(`[data-a="toggle"][data-v="${next.key}"]`)?.closest('.block')) || document.querySelector('#session') || document.querySelector('.finish');
    cinematicStart('Să începem', () => el?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }));
  },
  planTab: (el) => { ui.planTab = el.dataset.v; render(); },
  goAzi: (el) => { ui.day = el.dataset.v || null; ui.tab = 'azi'; render(); scrollTo(0, 0); },
  chSeg: (el) => { ui.chSeg = el.dataset.v; render(); },
  raceOpen: (el) => { ui.raceOpen = ui.raceOpen === el.dataset.v ? null : el.dataset.v; render(); },
  raceResume: () => openRace(appCtx),
  raceGo: (el) => {
    const id = el.dataset.v; const lvl = +el.dataset.i; const r = raceById(id); const name = r?.levels[lvl]?.name; if (!name) return;
    const go = () => { closeSheet(); st.race = newRun(id, lvl, Date.now()); persist(); openRace(appCtx); };
    const gate = () => (lvl >= 3 ? confirmSheet(`${name}: distanță reală de concurs`, 'Nivelurile Pro și Elită cer luni de pregătire specifică. Pornește doar dacă ai făcut deja, în ultimele săptămâni, sesiuni de cel puțin trei sferturi din distanța asta, fără dureri. Planifică apă, mâncare și o zi liberă după.', 'Am pregătirea, pornesc', go) : go());
    if (st.race) confirmSheet('Ai o cursă începută', 'Dacă pornești alta, cea de acum se pierde.', 'Pornește', gate); else gate();
  },
  confirmOk: () => { const fn = ui.confirmFn; ui.confirmFn = null; closeSheet(); fn?.(); },
  chStart: (el) => { st.chal[el.dataset.v] = today(); persist(); render(); },
  chStop: (el) => confirmSheet('Închizi provocarea?', 'Zilele bifate rămân salvate în istoric.', 'Închide', () => { delete st.chal[el.dataset.v]; persist(); render(); }),
  chTick: (el) => {
    const id = el.dataset.v; st.chalManual[id] ||= {}; const t = today();
    if (st.chalManual[id][t]) delete st.chalManual[id][t]; else { st.chalManual[id][t] = true; haptic(12); if (!st.chalManual[id]['xp' + t]) { st.chalManual[id]['xp' + t] = true; award(10, 'Zi de provocare'); } }
    persist(); render();
  },
  nfStart: () => { st.disc.nofap.start = today(); persist(); render(); },
  nfReset: () => {
    if (!ui.nfArm || Date.now() - ui.nfArm > 4000) { ui.nfArm = Date.now(); render(); return; }
    ui.nfArm = 0; const n = st.disc.nofap; n.best = Math.max(n.best, nofapDays(n, today())); n.resets = [...n.resets, today()].slice(-200); n.start = today(); persist(); render(); toast('Ziua 0. Mergi mai departe.');
  },
  dpStart: () => { st.disc.dopa.started = today(); persist(); render(); },
  dpTick: (el) => { const d = st.disc.dopa; const t = today(); const k = d.days[t] || []; d.days[t] = k.includes(el.dataset.v) ? k.filter((x) => x !== el.dataset.v) : [...k, el.dataset.v]; persist(); render(); if (dopaClean(d, t)) toast('Zi curată.'); },
  dpStop: () => confirmSheet('Oprești provocarea?', 'Zilele bifate rămân salvate; o poți reporni oricând.', 'Oprește', () => { st.disc.dopa.started = null; persist(); render(); }),
  missDay: () => missSheet(),
  missReason: (el) => { ui.missReason = el.dataset.v; missSheet(); },
  missSave: () => {
    const s = ensureSess(curDay()); s.missed = { reason: ui.missReason, note: (readRow('#missNote') || '').trim().slice(0, 200), at: Date.now() };
    stopRest(); persist(); closeSheet(); render(); toast('Zi marcată ca ratată.');
  },
  unmiss: () => { const s = findSess(today(), curDay()); if (s) { delete s.missed; persist(); } render(); },
  readReport: (el) => { st.seen['rep' + el.dataset.v] = true; persist(); ui.tab = 'coach'; render(); scrollTo(0, 0); },
  testOn: () => { const w = weekIndex(st); st.testSkip = st.testSkip.filter((x) => x !== w); if (!isTestWeekIdx(st, w)) st.testWeeks.push(w); persist(); settingsSheet(); render(); toast('Săptămâna asta e de test.'); },
  testOff: () => { const w = weekIndex(st); st.testWeeks = st.testWeeks.filter((x) => x !== w); if (isTestWeekIdx(st, w)) st.testSkip.push(w); persist(); settingsSheet(); render(); toast('Revii la antrenamentele obișnuite.'); },
  saveBench: (el) => saveBench(el.dataset.v),
  benchTimer: (el) => benchTimer(el.dataset.v),
  histAll: () => { ui.histAll = true; render(); },
  openDay: (el) => { ui.day = el.dataset.v; ui.tab = 'azi'; closeSheet(); render(); scrollTo(0, 0); },
  sessInfo: (el) => sessSheet(el.dataset.v),
  delSess: (el) => { st.sessions = st.sessions.filter((s) => s.id !== el.dataset.v); persist(); closeSheet(); render(); toast('Sesiune ștearsă.'); },
  closeSheet: (el, e) => { if (e.target === el) closeSheet(); },
  closeSheet2: () => closeSheet(),
  go: (el) => { if (el.dataset.v === 'tests') testsSheet(); if (el.dataset.v === 'body') bodySheet(); },
  tests: () => testsSheet(),
  body: () => bodySheet(),
  deload: () => { const w = weekIndex(st); if (!st.deload.includes(w)) st.deload.push(w); persist(); render(); toast('Descărcare activată pentru săptămâna asta.'); },
  undeload: () => { const w = weekIndex(st); st.deload = st.deload.filter((x) => x !== w); persist(); render(); },
  saveTest: (el) => {
    const id = el.dataset.v; const v = +numOr(readRow(`[data-t="${id}"]`));
    if (!v) { toast('Scrie rezultatul testului.'); return; }
    st.tests.push({ date: today(), ex: id, value: v }); persist(); testsSheet(); render(); toast(`${EX[id].name}: ${v} salvat.`); award(40, 'Test salvat', true);
  },
  saveBody: () => {
    const kg = +numOr(readRow('#bkg')); if (!kg) { toast('Scrie greutatea.'); return; }
    st.body = st.body.filter((b) => b.date !== today()); st.body.push({ date: today(), kg, waist: +numOr(readRow('#bwaist')) || undefined });
    persist(); closeSheet(); render(); toast('Greutate salvată.');
  },
  rhrSave: () => {
    const bpm = Math.round(+numOr(readRow('[data-rhr]')));
    if (!(bpm >= 30 && bpm <= 120)) { toast('Scrie pulsul de dimineață în bpm (30–120).'); return; }
    const d = today(); st.rhr = (st.rhr || []).filter((x) => x.date !== d); st.rhr.push({ date: d, bpm });
    const r = rhrCheck(st, d); const planned = todayKey();
    const busy = st.sessions.some((x) => x.date === d && x.done);
    if (r.alert && !busy && planned !== 'z2' && !isRestDay(dayPlan(st, planned))) {
      st.shifts = [...(st.shifts || []), d]; ui.day = null;
      toast(`Puls ${bpm} bpm, a doua zi peste media ta (${r.base}). Azi 35 min Zona 2 ușoară; ${DAYS[planned].name.toLowerCase()} se mută pe mâine.`);
    } else toast(r.alert ? `Puls ${bpm} bpm salvat, peste media ta (${r.base}).` : `Puls ${bpm} bpm salvat.`);
    persist(); render();
  },
  rhrUndo: () => { st.shifts = (st.shifts || []).filter((x) => x !== today()); ui.day = null; persist(); render(); toast('Decalarea a fost anulată.'); },
  setTog: (el) => { const k = el.dataset.v; st.settings[k] = !st.settings[k]; sound.on = st.settings.sound; sound.vib = st.settings.vibrate; persist(); settingsSheet(); render(); },
  condMode: (el) => { st.settings.condMode = el.dataset.v; ui.condPick = null; persist(); settingsSheet(); render(); },
  export: () => {
    const blob = new Blob([JSON.stringify(st, null, 1)], { type: 'application/json' });
    download(blob, `aquila-backup-${today()}.json`);
  },
  reset: () => {
    if (!confirmReset()) return;
    st = blank(); applyPlan(); sound.on = st.settings.sound; sound.vib = st.settings.vibrate; persist(); closeSheet(); ui.tab = 'azi'; render();
  },
  qSet: (el) => { collectQ(); ui.q[el.dataset.k] = el.dataset.v === 'true' ? true : el.dataset.v === 'false' ? false : el.dataset.v; qRender(); },
  qTog: (el) => { collectQ(); const k = el.dataset.k; const a = new Set(ui.q[k] || []); a.has(el.dataset.v) ? a.delete(el.dataset.v) : a.add(el.dataset.v); ui.q[k] = [...a]; qRender(); },
  qParq: (el) => { collectQ(); ui.q.parq = { ...(ui.q.parq || {}), [el.dataset.k]: el.dataset.v === 'true' }; qRender(); },
  qNext: () => { collectQ(); const err = qValidate(); if (err) { toast(err); return; } ui.qStep = Math.min(2, (ui.qStep || 0) + 1); qRender(); document.querySelector('.qwrap, .sheet')?.scrollIntoView?.({ block: 'start' }); },
  qBack: () => { collectQ(); ui.qStep = Math.max(0, (ui.qStep || 0) - 1); qRender(); },
  qSave: () => { collectQ(); const err = qValidate(); if (err) { toast(err); return; } saveProfile(); },
  profile: () => { ui.qMode = 'sheet'; ui.qStep = 0; ui.q = JSON.parse(JSON.stringify(st.profile || {})); profileSheet(); },
  cardioSet: (el) => { st.settings.cardio = el.dataset.v; persist(); settingsSheet(); render(); },
  reds: () => { ui.reds = {}; redsSheet(); },
  redsAns: (el) => { ui.reds[el.dataset.k] = el.dataset.v === 'true'; redsSheet(); },
  redsSave: () => {
    if (REDS_Q.some((q) => ui.reds[q.id] == null)) { toast('Răspunde la toate întrebările.'); return; }
    const r = redsResult(ui.reds); st.reds.push({ date: today(), score: r.score, level: r.level }); persist(); render();
    sheet(`<h2>Screening: ${r.level}</h2><p class="mt12">${esc(r.text)}</p><p class="dim mt16" style="font-size:12.5px">Instrument de semnalare inspirat din IOC REDs CAT2 (2023). Nu înlocuiește evaluarea medicală.</p><button class="btn pri wide mt24" data-a="closeSheet2">Am înțeles</button>`);
  },
  csv: () => {
    const rows = [['data', 'zi', 'finalizata', 'ratata', 'motiv', 'readiness', 'rpe_sesiune', 'durata_min', 'incarcare_UA', 'alergare_min', 'puls_alergare', 'serii', 'tonaj_kg', 'pr']];
    for (const s of [...st.sessions].sort((a, b) => (a.date < b.date ? -1 : 1))) {
      const sets = Object.values(s.lifts || {}).flatMap((e) => e.sets.filter((x) => x.done));
      rows.push([s.date, s.day, s.done ? 1 : 0, s.missed ? 1 : 0, s.missed?.reason || '', s.readiness ? readiness(s.readiness, st, s.date).score : '', s.srpe || '', s.dur || '', s.srpe && s.dur ? s.srpe * s.dur : '', s.run?.done ? s.run.min : '', s.run?.hr || '', sets.length, sets.reduce((a, x) => a + Math.max(0, +x.w || 0) * (+x.r || 0), 0), (s.prs || []).map((p) => p.text).join(' | ')]);
    }
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    download(new Blob(['\ufeff' + csv], { type: 'text/csv' }), `aquila-sesiuni-${today()}.csv`);
  },
};

// Ștergerea completă cere tastarea cuvântului, fără dialog nativ blocant.
let resetArmed = 0;
function confirmReset() {
  if (Date.now() - resetArmed < 4000) return true;
  resetArmed = Date.now(); toast('Apasă din nou „Șterge tot” în 4 secunde pentru confirmare.'); return false;
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]');
  if (!el || el.tagName === 'SELECT' || el.type === 'file') return;
  // iOS nu scoate mereu focusul din câmp la atingerea unui buton: forțăm „change” înainte de acțiune
  const ae = document.activeElement; if (ae && ae !== el && /^(INPUT|TEXTAREA)$/.test(ae.tagName) && !el.contains(ae)) ae.blur();
  const fn = actions[el.dataset.a];
  if (fn) fn(el, e);
});
document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('header[data-a="toggle"]')) { e.preventDefault(); actions.toggle(e.target); }
});

document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.a === 'progSel') { ui.prog = t.value; render(); return; }
  if (t.dataset.a === 'repSel') { ui.rep = t.value; render(); return; }
  if (t.dataset.a === 'import') {
    const f = t.files[0]; if (!f) return;
    f.text().then((txt) => { try { const d = JSON.parse(txt); if (!d.v || !Array.isArray(d.sessions)) throw new Error(); st = migrate(d); applyPlan(); sound.on = st.settings.sound; sound.vib = st.settings.vibrate; persist(); closeSheet(); render(); toast('Backup importat.'); } catch { toast('Fișierul nu e un backup HYBRID valid.'); } });
    return;
  }
  if (t.dataset.l) {
    const [id, i, k] = t.dataset.l.split(':'); const s = ensureSess(curDay()); const e2 = liftEntry(s, id);
    e2.sets[+i][k] = numOr(t.value);
    // greutatea scrisă la o serie se propagă la seriile următoare încă nefăcute
    if (k === 'w') for (let j = +i + 1; j < e2.sets.length; j++) if (!e2.sets[j].done) { e2.sets[j].w = numOr(t.value); const inp = document.querySelector(`[data-l="${id}:${j}:w"]`); if (inp) inp.value = t.value; }
    persist(); return;
  }
  if (t.dataset.v2) {
    const [id, i] = t.dataset.v2.split(':'); const s = ensureSess(curDay()); volEntry(s, id).sets[+i].r = numOr(t.value); persist(); return;
  }
  if (t.dataset.c) {
    const [id, i] = t.dataset.c.split(':'); const s = ensureSess(curDay()); const e2 = coreEntry(s, id);
    e2.sets[+i].r = numOr(t.value); persist(); return;
  }
  if (t.dataset.f) {
    const s = ensureSess(curDay()); const path = t.dataset.f;
    const v = /pace|time|split|mod/.test(path) ? t.value : numOr(t.value);
    if (path.startsWith('cond.outputs.')) { s.cond ||= {}; s.cond.outputs ||= []; s.cond.outputs[+path.split('.')[2]] = v; }
    else setPath(s, path, v);
    if (path.startsWith('cond.') && !s.cond.opt) s.cond.opt = ui.condPick || conditioningPick(st);
    persist(); if (t.dataset.hr) render(); return;
  }
  if (t.dataset.p) {
    const k = t.dataset.p; st.profile[k] = ['name', 'start'].includes(k) ? t.value : numOr(t.value) || null; persist(); render(); return;
  }
  if (t.dataset.s) { const v = +numOr(t.value); if (Number.isFinite(v) && t.value !== '') st.settings[t.dataset.s] = v; persist(); }
});

// fără zoom: blocăm pinch și dublu-tap (iOS ignoră user-scalable=no)
document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
document.addEventListener('gesturechange', (e) => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', (e) => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
let lastTouch = 0;
document.addEventListener('touchend', (e) => { const n = Date.now(); if (n - lastTouch < 300 && !e.target.closest('input, textarea, select')) e.preventDefault(); lastTouch = n; }, { passive: false });

/* ───────── pornire ───────── */
{ const D0 = dayPlan(st, todayKey()); ui.open.add(D0.tests ? 'tests' : D0.drills ? 'drills' : D0.sport && D0.sportFirst ? 'sport' : D0.run ? 'run' : D0.threshold ? 'thr' : D0.lifts ? 'lifts' : 'rec'); }
render();
// deschiderea: cu melodie (atingere obligatorie pentru sunet) sau fără
// deschiderea: fără muzică; ștergem și melodia salvată anterior pe dispozitiv
try { indexedDB.deleteDatabase('aquila-media'); } catch { /* */ }
setTimeout(() => document.querySelector('.splash')?.classList.add('out'), 1400);
setHaptics(st.settings.vibrate !== false); parallax();
// prima notificare vine după prima atingere (Safari permite sunetul doar după o atingere); fără atingere, după 10 s, fără sunet
{ let fired = false; const go = (d) => { if (fired) return; fired = true; setTimeout(() => maybeMotivate(), d); };
  addEventListener('pointerdown', () => { unlockAudio(); go(1200); }, { once: true, capture: true }); setTimeout(() => go(0), 10000); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(() => maybeMotivate(), 900); });
if (st.profile && !st.xpInit) { // prima pornire cu XP: punctaj pentru ce era deja făcut, realizările vechi fără ceremonie
  st.xpInit = true; for (const x of st.sessions) if (x.done && !x.xpAwarded) { x.xpAwarded = sessionXp(x).total; st.xp = (st.xp || 0) + x.xpAwarded; }
  for (const id of earnedBadges(st)) st.badges[id] ||= today(); persist();
}
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
