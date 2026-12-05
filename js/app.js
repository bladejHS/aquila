import { EX, DAYS, DAY_KEYS, PLANS, usePlan, dayKeyOf, CONDITIONING, AMRAP_STATIONS, REPMAX, THRESHOLD_LADDER, QUOTES, TESTS, TEST_DAYS, COMP_EVENTS } from './data/program.js';
import { load, save, blank, migrate } from './engine/store.js';
import { iso, uid, esc, fmtDate, fmtTime, parseIso, addDays, mondayOf, hrMaxFromAge, zones, daysBetween, e1rm } from './engine/util.js';
import {
  readiness, liftTarget, repTarget, runTarget, thresholdTarget, conditioningPick, engineTarget, norwegianTarget, amrapTarget,
  fmtLoad, sessionPrs, weekIndex, weekStats, isDeload, maxFor, latestBodyweight, bestE1rm,
  isTestWeek, isTestWeekIdx, dayPlan, weeksToTest, benchHistory, benchFmt, benchBetter, hrStatus, hrRanges, vo2Cooper,
  cardioMode, MODES, vo2Rockport, REDS_Q, redsResult, loadStats, bodyStats,
  phaseOf, rirTarget, restFor, adjustSets, reentry, intensityDist, relStrength, blockReport, BLOCK, aerobicEff, cardioCycle, compInfo, prepList, specSession, compProgress, drill, runGate, eventTarget,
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
// 2026-12-05: renamed HYBRID, black and yellow (the user's reference: hybrid-training app screens)
const MARK = '<svg class="hmark" viewBox="0 0 48 48" aria-hidden="true"><rect x="2.5" y="2.5" width="43" height="43" rx="10" fill="none" stroke="#FFC81E" stroke-width="3"/><path d="M14 12h6v9.5h8V12h6v24h-6v-9h-8v9h-6z" fill="#FFC81E"/></svg>';
const LOGO = `<span class="hlogo">${MARK}<b>HYBRID</b></span>`;

let st = load();
usePlan(st.settings.plan);
/** The Wim Hof guide waiting for the safety sheet's answer. */
let pendingWh = null;
const ui = { tab: 'azi', day: null, open: new Set(['tests']), condPick: null, prog: 'bench', rep: 'pushup', missReason: 'Oboseală', rq: { sleep: 3, energy: 3, sore: 2, stress: 2, mood: 3, ill: 'no', pain: false } };
const main = document.getElementById('main');
let saveWarned = false;
const persist = () => { if (!save(st) && !saveWarned) { saveWarned = true; toast('Nu pot salva datele (spațiu plin?). Exportă un backup din Setări.'); } };
const today = () => iso();
const todayKey = () => dayKeyOf(new Date());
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
const ctxOpts = (sess) => { const date = sess?.date || today(); return { ready: sess?.readiness ? readiness(sess.readiness, st, sess.date) : null, deload: isDeload(st, date), reentry: reentry(st, date), date }; };

function setPath(obj, path, val) {
  const ks = path.split('.'); let o = obj;
  for (const k of ks.slice(0, -1)) o = (o[k] ||= {});
  o[ks[ks.length - 1]] = val;
}
const numOr = (v) => (v === '' || v == null ? '' : Number(String(v).replace(',', '.')));

/* ───────── shell ───────── */
function shell(inner) {
  const w = weekIndex(st) + 1;
  return `
  <header class="top">
    <div class="brand">${LOGO}</div>
    <div class="row"><span class="wkchip">Săptămâna ${w}${isTestWeek(st) ? ' · test' : isDeload(st) ? ' · descărcare' : ` · ${phaseOf(st).name.toLowerCase()}`}</span><button class="iconbtn" data-a="settings" aria-label="Setări">${I.gear}</button></div>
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
  usePlan(st.settings.plan, compInfo(st)?.week);
  nav();
  if (!st.profile) { main.innerHTML = onboarding(); return; }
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
    <div class="art"><img src="assets/g-hero.webp" alt="Sportiv mascat, cu cagulă neagră"></div>
    <div class="wm"><div class="hlogo big">${MARK}<b>HYBRID</b></div><p class="tagline">Fără scuze. Doar progres.</p><p>Antrenament hibrid cu progresie automată și un antrenor care citește fiecare serie.</p></div>
    <ul class="feats"><li>${I.azi}<span>Antrenament live: serii, pauze, cronometre</span></li><li>${I.prog}<span>Progres pe grafice, recorduri, teste periodice</span></li><li>${I.coach}<span>Feedback la final de săptămână</span></li></ul>
    <div class="qwrap">${questionnaire('onb')}</div>
  </div>`;
}

/* ───────── AZI ───────── */
function components(D) {
  const c = [];
  if (D.run || D.threshold) c.push('run');
  if (D.lifts) c.push('lift');
  if (D.conditioning || D.finisher) c.push('int');
  if (D.core) c.push('core');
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
  const parts = sessionParts(D, day, opts);
  const est = parts.reduce((a, p) => a + p.min, 0);
  const doneParts = parts.filter((p) => p.done(sess)).length;
  const wkDone = DAY_KEYS.filter(doneOf).length;
  const pct = parts.length ? Math.round((doneParts / parts.length) * 100) : 0;
  const sets = D.lifts ? D.lifts.list.reduce((a, x) => a + x.sets, 0) : 0;
  // zile la rând cu antrenament bifat (azi nu rupe seria cât timp ziua nu s-a terminat)
  let streak = 0; for (let i = 1; i < 120; i++) { const d = iso(addDays(new Date(), -i)); if (st.sessions.some((s) => s.date === d && s.done)) streak++; else break; }
  if (st.sessions.some((s) => s.date === today() && s.done)) streak++;
  const dIdx = DAY_KEYS.indexOf(day); const dDate = parseIso(dates[dIdx]);
  const eyebrow = `${DAYS[day].name} ${dDate.getDate()} ${['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'nov', 'dec'][dDate.getMonth()]} · Săptămâna ${weekIndex(st) + 1}`;
  const status = sess?.done ? ['done', 'Gata'] : sess?.missed ? ['miss', 'Ratată'] : doneParts ? ['live', 'În desfășurare'] : ['new', day === tk ? 'Azi' : 'Neînceput'];
  const words = String(D.title).split(' + ');
  const title = words.map((w, i) => (i === words.length - 1 && words.length > 1 ? `<em>${esc(w)}</em>` : esc(w))).join('<br><span class="tz-plus">+</span> ');
  const C = 2 * Math.PI * 34;
  const zoneTxt = parts.find((p) => p.key === 'run')?.sub.replace(/^Zona 2 · /, '') || '';
  const cells = [[`${est}′`, 'durată'], [String(parts.length), parts.length === 1 ? 'bloc' : 'blocuri'], sets ? [String(sets), 'serii'] : null, zoneTxt ? [zoneTxt.replace(' bpm', ''), 'puls Z2'] : [`${wkDone}/7`, 'zile'] ].filter(Boolean).slice(0, 4);
  const dots = DAY_KEYS.map((k, i) => { const dn = doneOf(k), ms = missOf(k);
    return `<button data-a="day" data-v="${k}" aria-pressed="${k === day}" class="${dn ? 'done' : ''} ${ms ? 'missed' : ''} ${k === tk ? 'today' : ''}" aria-label="${DAYS[k].name}${dn ? ', făcută' : ms ? ', ratată' : ''}"><small>${DAYS[k].name.slice(0, 2)}</small><i>${dn ? I.check : parseIso(dates[i]).getDate()}</i></button>`; }).join('');
  const total = parts.reduce((a, p) => a + p.min, 0) || 1;
  return `
  ${reportBanner()}
  <section class="tz">
    <div class="tz-eye"><span>${esc(eyebrow)}</span><span class="tz-st ${status[0]}"><i></i>${status[1]}</span></div>
    <div class="tz-card">
      <img class="tz-img" src="assets/g-hero.webp" alt="">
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
    <ol class="tz-steps">${parts.map((p, i) => `<li class="${p.cls} ${p.done(sess) ? 'ok' : ''}" style="--i:${i}"><button data-a="openPart" data-v="${p.key}"><span class="tz-n">${p.done(sess) ? I.check : String(i + 1).padStart(2, '0')}</span><div><b>${esc(p.name)}</b><small>${esc(p.sub)}</small></div><em>${p.min}′</em>${I.right}</button></li>`).join('')}</ol>
  </section>
  ${D.tests ? testsBlock(day, D, sess) : ''}
  ${drillsOf(D, opts, true).map((d) => drillBlock(sess, d)).join('')}
  ${prepList(st, D, opts.date).length ? coreBlock(day, sess, opts, 'prep') : ''}
  ${D.liftsFirst && D.lifts ? liftsBlock(day, sess, opts) + afterLifts(day, D, sess, opts) : ''}
  ${D.run && !chipperDay(D, opts) ? runBlock(day, sess, opts) : ''}
  ${D.threshold ? (specSession(st, opts.date) ? specBlock(sess, specSession(st, opts.date)) : thrBlock(sess, opts)) : ''}
  ${!D.liftsFirst && D.lifts ? liftsBlock(day, sess, opts) + afterLifts(day, D, sess, opts) : ''}
  ${D.conditioning ? condBlock(sess, opts) : ''}
  ${D.finisher ? finBlock(sess) : ''}
  ${drillsOf(D, opts, false).map((d) => drillBlock(sess, d)).join('')}
  ${D.core ? coreBlock(day, sess, opts) : ''}
  ${tendonOn(D, day) ? tendonBlock(sess) : ''}
  ${D.recovery ? recBlock(sess) : ''}`}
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

// „Progresul tău”: cât din fiecare zi a săptămânii e bifat (0–100%)
function weekChart() {
  // 2026-12-05: bars instead of a line — one per day, how much of it is ticked; today in yellow
  const mon = mondayOf(new Date()); const tk = todayKey();
  const vals = DAY_KEYS.map((k, i) => {
    const date = iso(addDays(mon, i)); const s = st.sessions.find((x) => x.day === k && x.date >= iso(mon) && x.date <= iso(addDays(mon, 6)));
    if (date > today()) return null; if (!s) return 0; if (s.done) return 100;
    const parts = sessionParts(dayPlan(st, k), k, {}); return parts.length ? Math.round(parts.filter((p) => p.done(s)).length / parts.length * 100) : 0;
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
  const pl = prepList(st, D, opts.date);
  if (D.tests) P.push({ name: 'Teste', sub: `${D.tests.length} ${D.tests.length === 1 ? 'test' : 'teste'}`, min: D.tests.includes('lthr') ? 55 : 15 * D.tests.length + 10, cls: 'test', key: 'tests', done: (s) => D.tests.every((k) => s?.tests?.[k] || (k === 'cooper' && s?.tests?.rockport)) });
  for (const d of drillsOf(D, opts, true)) P.push({ name: d.title, sub: d.sub || '', min: d.min, cls: 'int', key: 'dr-' + d.key, done: (s) => !!s?.drill?.[d.key]?.done });
  if (pl.length) P.push({ name: 'Probele concursului', sub: pl.map((x) => EX[x.id].name.replace(/ \(.*\)$/, '')).join(' · '), min: 4 + pl.reduce((a, x) => a + x.sets, 0) * 2, cls: 'core', key: 'prep', done: (s) => pl.every((x) => s?.core?.[x.id]?.sets?.every((y) => y.done)) });
  if (D.run && !chipperDay(D, opts)) { const t = runTarget(st, day, opts); P.push({ name: t.mode === 'run' ? D.run.label : t.cm.label, sub: `Zona 2 · ${t.z2[0]}–${t.z2[1]} bpm`, min: t.min, cls: 'run', key: 'run', done: (s) => !!s?.run?.done }); }
  const sp = D.threshold ? specSession(st, opts.date) : null;
  if (sp) P.push({ name: sp.title, sub: 'Pregătire specifică pentru concurs', min: sp.min, cls: 'int', key: 'spec', done: (s) => !!s?.spec?.done });
  if (D.threshold && !sp) { const t = thresholdTarget(st, opts); P.push({ name: t.easy ? 'Prag → ușor azi' : `Prag ${t.reps} × ${t.min}′`, sub: `${t.cm.label} · ${t.thr[0]}–${t.thr[1]} bpm`, min: t.easy ? 35 : Math.round(22 + t.reps * t.min + ((t.reps - 1) * t.rest) / 60), cls: 'run', key: 'thr', done: (s) => !!s?.thr?.done }); }
  if (D.lifts) { const sets = D.lifts.list.reduce((a, x) => a + x.sets, 0); P.push({ name: D.lifts.label, sub: `${D.lifts.list.length} exerciții · ${sets} serii`, min: Math.round(sets * 2.4), cls: 'lift', key: 'lifts', done: (s) => D.lifts.list.every((x) => s?.lifts?.[x.id]?.sets?.every((y) => y.done)) }); }
  if (D.pushFin) P.push({ name: 'Finisher brațe', sub: `Push-ups · ${D.pushFin.sets} serii`, min: 6, cls: 'core', key: 'pfin', done: (s) => !!s?.core?.pushup?.sets?.every((y) => y.done) });
  if (D.conditioning) { const k = ui.condPick || conditioningPick(st); P.push({ name: CONDITIONING[k].name, sub: CONDITIONING[k].sub, min: 25, cls: 'int', key: 'cond', done: (s) => !!s?.cond?.done }); }
  if (D.finisher) P.push({ name: D.finisher.label, sub: 'EMOM 10 min', min: 12, cls: 'int', key: 'fin', done: (s) => !!s?.fin?.done });
  for (const d of drillsOf(D, opts, false)) P.push({ name: d.title, sub: d.sub || '', min: d.min, cls: 'int', key: 'dr-' + d.key, done: (s) => !!s?.drill?.[d.key]?.done });
  if (tendonOn(D, day)) P.push({ name: 'Protocol tendon (genunchi)', sub: '5 × 4 contracții de 3 s', min: 10, cls: 'core', key: 'tendon', done: (s) => !!s?.tendon?.done });
  if (D.core) P.push({ name: 'Abdomen', sub: D.core.list.map((x) => EX[x.id].name).join(' + '), min: 8, cls: 'core', key: 'core', done: (s) => D.core.list.every((x) => s?.core?.[x.id]?.sets?.every((y) => y.done)) });
  if (D.recovery) P.push({ name: 'Recovery & Mobility', sub: 'Mobilitate, stretching, respirație', min: 40, cls: 'rest', key: 'rec', done: (s) => Object.values(s?.rec?.items || {}).filter(Boolean).length >= 3 });
  if (D.liftsFirst) { const i = P.findIndex((p) => p.key === 'lifts'); const j = P.findIndex((p) => ['run', 'thr', 'spec'].includes(p.key)); if (i > j && j > -1) P.splice(j, 0, P.splice(i, 1)[0]); }
  for (const key of ['pfin']) { const i = P.findIndex((p) => p.key === key); const j = P.findIndex((p) => p.key === 'lifts'); if (i > -1 && j > -1) P.splice(j + 1, 0, P.splice(i, 1)[0]); }
  return P;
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
    ${t.modeNote ? `<p class="note warn">${esc(t.modeNote)}${t.cm.auto && t.cm.why.length ? ` Decizia antrenorului: ${esc(t.cm.why.join(', '))}.` : ''}${t.cm.back ? ` ${esc(t.cm.back)}` : ''}</p>` : ''}
    ${t.cm.note ? `<p class="note">${esc(t.cm.note)}</p>` : ''}
    ${t.structure ? `<ul class="steps">${t.structure.map((s, i) => `<li class="run"><b>${['Start', 'Bloc', 'Final'][i]}</b>${esc(s)}</li>`).join('')}</ul>` : ''}
    <div class="grid2 mt12">${field('data-f="run.min"', r.min ?? t.min, 'Minute', 'min', 'numeric')}${field('data-f="run.km"', r.km, 'Distanță', 'km')}</div>
    <div class="grid2 mt8">${field('data-f="run.pace"', r.pace, 'Ritm', '/km', 'text')}<span></span></div>
    ${hrField('run.hr', r.hr, t.z2, 'Puls mediu')}
    ${rpeSeg('run.rpe', r.rpe)}
    <div class="row mt12"><button class="btn" data-a="runTimer" data-v="${t.min}">${I.play}Cronometru</button><button class="btn ${r.done ? '' : 'pri'}" style="flex:1" data-a="runDone">${r.done ? 'Bifat ✓' : 'Bifează alergarea'}</button></div>`;
  const title = t.mode === 'run' ? D.run.label : `${t.cm.label} (${D.run.type === 'long' ? 'lungă, ' : ''}Zona 2)`;
  return blockWrap('run', 'run', title, `${t.min} min · ${D.run.goal}`, r.done, body);
}

/* prag */
function thrBlock(sess, opts) {
  const t = thresholdTarget(st, opts); const r = sess?.thr || {};
  const ladder = `<div class="strip" style="height:6px" aria-label="Treapta ${t.level + 1} din ${THRESHOLD_LADDER.length}">${THRESHOLD_LADDER.map((_, i) => `<i class="${i <= t.level ? 'run' : ''}"></i>`).join('')}</div>`;
  const body = t.easy ? `
    <p class="note warn">${esc(t.note)}</p>
    <div class="row mt12"><button class="btn" data-a="runTimer" data-v="35">${I.play}Cronometru 35 min</button><button class="btn pri" style="flex:1" data-a="thrDone" data-easy="1">${r.done ? 'Bifat ✓' : 'Bifează varianta ușoară'}</button></div>` : `
    <div class="target"><span class="big num">${t.reps} × ${t.min}</span><span class="unit">min la prag · ${t.rest} s ușor</span></div>
    <p class="mut mt8" style="font-size:13px">Treapta ${t.level + 1} din ${THRESHOLD_LADDER.length}</p>${ladder}
    <div class="pills"><span class="pill int">Puls prag ${t.thr[0]}–${t.thr[1]}</span><span class="pill">RPE țintă 7</span></div>
    <ul class="steps">
      <li class="run"><b>12 min</b>Încălzire ușoară + drills (genunchi sus, pendulări, 3 accelerări)</li>
      <li class="int"><b>${t.reps} × ${t.min}′</b>${t.cm.mode === 'run' || t.cm.mode === 'runwalk' ? 'Ritm de prag' : t.cm.mode === 'bike' ? 'Efort de prag pe bicicletă (cadență 85–95)' : 'Efort de prag pe bandă: înclinare 12–15%, viteză constantă'}: „confortabil de greu”, poți spune 3–4 cuvinte</li>
      <li class="run"><b>${t.rest} s</b>${t.cm.mode === 'run' || t.cm.mode === 'runwalk' ? 'Jogging ușor' : 'Efort foarte ușor'} între repetări</li>
      <li class="run"><b>10 min</b>Revenire ușoară</li>
    </ul>
    <p class="note coach"><b>Antrenor:</b> ${esc(t.note)}</p>
    ${t.cm.mode !== 'run' ? `<p class="note warn">${esc(t.cm.label)}: ${esc(t.cm.how)}</p>` : ''}
    <div class="grid2 mt12">${field('data-f="thr.km"', r.km, 'Distanță', 'km')}${field('data-f="thr.pace"', r.pace, t.cm.mode === 'bike' ? 'Watti' : 'Ritm', t.cm.mode === 'bike' ? 'W' : '/km', 'text')}</div>
    ${hrField('thr.hr', r.hr, t.thr, 'Puls mediu pe repetări')}
    ${rpeSeg('thr.rpe', r.rpe)}
    <div class="grid2"><div><label class="lbl">Split-uri egale?</label>${segYN('thr.even', r.even)}</div><div><label class="lbl">Toate repetările?</label>${segYN('thr.allReps', r.allReps)}</div></div>
    <div class="row mt12"><button class="btn" data-a="thrTimer">${I.play}Cronometru</button><button class="btn ${r.done ? '' : 'pri'}" style="flex:1" data-a="thrDone">${r.done ? 'Bifat ✓' : 'Bifează pragul'}</button></div>`;
  return blockWrap('thr', 'run', t.easy ? 'Prag → ușor azi' : t.cm.mode === 'run' ? 'Threshold Run' : `Prag · ${t.cm.label}`, t.easy ? 'Readiness scăzut' : `${t.reps} × ${t.min} min · treapta ${t.level + 1}`, r.done, body);
}

/* ridicări */
const ACT = { load: '+ greutate', reps: '+ repetări', hold: 'consolidează', reset: 'reset', start: 'start', deload: 'descărcare', ease: 'ușor azi' };
function liftsBlock(day, sess, opts) {
  const D = DAYS[day]; let doneSets = 0, totalSets = 0;
  const exs = D.lifts.list.map((slot) => {
    const ex = EX[slot.id]; const entry = sess?.lifts?.[slot.id];
    const t = entry?.plan || liftTarget(st, day, slot, opts);
    const rows = entry ? entry.sets : t.reps.map((r) => ({ w: t.w ?? '', r, done: false }));
    totalSets += rows.length; doneSets += rows.filter((x) => x.done).length;
    const swap = st.swaps[slot.id];
    const unit = ex.kind === 'db' ? 'kg/m' : 'kg';
    return `<div class="ex" id="ex-${slot.id}">
      <div class="exh"><div class="n"><h4>${esc(swap || ex.name)}</h4>
        <p class="tg">${swap ? `în loc de ${esc(ex.name)} · ` : ''}<b>${t.reps.length} × ${slot.min}–${slot.max}</b> @ <b>${fmtLoad(t.w, slot.id)}</b>${t.rir != null ? ` · RPE ${10 - t.rir}` : ''}${t.rest ? ` · pauză ${t.rest >= 120 ? `${t.rest / 60} min` : `${t.rest} s`}` : ''}</p></div>
        <span class="act ${t.action}">${ACT[t.action] || ''}</span></div>
      <p class="note">${esc(t.note)}${t.added ? ` <b class="addset">+${t.added} ${t.added === 1 ? 'serie' : 'serii'}</b> față de program: te recuperezi bine (volumul crește în bloc până la plafonul sesiunii).` : ''}${t.removed ? ` <b>−1 serie</b>: performanța a scăzut, recuperare la limită.` : ''}</p>
      ${t.warm ? `<p class="warmset">Încălzire: ${t.warm.join(' · ')} ${ex.kind === 'db' ? 'kg/m' : 'kg'}, apoi seriile de lucru.</p>` : ''}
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
  const ph = phaseOf(st, opts.date);
  const body = `<p class="mut" style="font-size:13px">${ph.key === 'deload' ? 'Descărcare: ~60% din serii, −10% greutate, RPE 6.' : `Săptămâna ${ph.bw} din bloc · <b>${ph.name}</b>. RPE-ul țintă e lângă fiecare exercițiu: fără eșec la exercițiile principale.`} Pauza pornește singură după fiecare serie, cu durata potrivită exercițiului.</p>
    <details class="wu"><summary>Încălzirea (8 min)</summary><ul class="bul"><li>5 min cardio ușor, pulsul urcă treptat</li><li>${day === 'thu' ? 'Balansări de picior 10/parte · glute bridge 10 · monster walk 10 pași' : 'Rotații de umeri · band pull-apart 15 · flotări ușoare 8'}</li><li>Serii de apropiere la primul exercițiu (afișate mai jos)</li><li>Fără stretching static înainte: îl lași pentru final.</li></ul></details>${exs}`;
  return blockWrap('lifts', 'lift', D.lifts.label, `${D.lifts.list.length} exerciții · ${doneSets}/${totalSets} serii`, totalSets && doneSets >= totalSets, body);
}

/* abdomen & repetări maxime */
function coreBlock(day, sess, opts, fin = false) {
  const D = DAYS[day]; let all = true;
  const prep = fin === 'prep';
  const list = prep ? prepList(st, D, opts.date) : fin ? [D.pushFin] : D.core.list;
  const exs = list.map((slot) => {
    const ex = EX[slot.id]; const hold = ex.kind === 'hold';
    const entry = sess?.core?.[slot.id];
    const t = entry?.plan || slot.t || repTarget(st, slot.id, slot.sets, opts);
    const rows = entry ? entry.sets : Array.from({ length: slot.sets }, (_, k) => ({ r: t.rows ? t.rows[k] : t.pyr ? t.pyr[k] : (t.per ?? ''), done: false }));
    if (!rows.every((x) => x.done)) all = false;
    const max = t.weekly || t.pyr ? null : maxFor(st, slot.id).value;
    return `<div class="ex">
      <div class="exh"><div class="n"><h4>${ex.name}</h4><p class="tg">${t.mode === 'test' ? '<b>Test de maxim</b> la prima serie' : t.rows ? `<b>${t.rows.map((x, k) => (k === 0 && t.role === 'max' ? `MAX (${x})` : x)).join(' · ')}${hold ? ' s' : ''}</b>` : t.pyr ? `<b>${t.pyr.join(' · ')} ținute × 10 s</b>${ex.side ? ' · pe fiecare parte' : ''}` : `<b>${slot.sets} × ${t.per}${hold ? ' s' : ''}</b>${max ? ` · maxim ${max}${hold ? ' s' : ''}` : ''}`}</p></div>
        <span class="act ${t.mode === 'test' ? 'test' : 'reps'}">${t.mode === 'test' ? 'test' : t.role ? { max: 'maxim', vol: 'volum', lad: 'serii scurte', light: 'ușor' }[t.role] : t.pyr ? 'McGill' : t.weekly ? 'săptămânal' : 'spre maxim'}</span></div>
      <p class="note">${esc(t.note)}${t.retest ? ' <b style="color:var(--gold2)">Test nou recomandat.</b>' : ''}</p>
      <div class="sets">${rows.map((x, i) => `<div class="set core ${x.done ? 'done' : ''}" style="grid-template-columns:26px 1fr ${hold ? '44px ' : ''}44px">
        <span class="si">${i + 1}</span>${field(`data-c="${slot.id}:${i}"`, x.r, hold ? 'Secunde' : ex.pyr ? 'Ținute' : 'Repetări', hold ? 's' : ex.pyr ? '×10 s' : 'rep', 'numeric')}
        ${hold ? `<button class="chk" style="color:var(--mut)" data-a="holdTimer" data-v="${slot.id}" data-i="${i}" aria-label="Cronometru plank">${I.play}</button>` : ''}
        <button class="chk ${x.done ? 'on' : ''}" data-a="coreDone" data-id="${slot.id}" data-i="${i}" aria-label="Serie ${i + 1}">${I.check}</button></div>`).join('')}</div>
      <div class="exmeta"><button class="linkbtn" data-a="cue" data-v="${slot.id}">Execuție</button></div>
      ${ui.open.has('cue:' + slot.id) ? `<p class="cue">${esc(fin ? FIN_CUE : ex.cue)}</p>` : ''}
    </div>`;
  }).join('');
  if (prep) { const ci = compInfo(st, opts.date); return blockWrap('prep', 'core', 'Probele concursului', `${list.length} probe · ${ci.name.toLowerCase()} · concurs în ${ci.daysTo} zile`, all && list.every((s) => sess?.core?.[s.id]),
    `<p class="mut" style="font-size:13px">Primele în sesiune, proaspăt. <b>MAX</b> = o serie fără pauză, ca la concurs: dacă te oprești, seria s-a terminat; recordul ridică automat toate țintele. ${ci.phase === 'taper' ? '<b>Tapering:</b> jumătate din serii, aceeași calitate.' : 'Seriile de volum nu merg până la epuizare (NSCA).'} La tracțiuni și dips, dacă nu reușești o repetare, negativă de 3–5 s.</p>${exs}`); }
  if (fin) return blockWrap('pfin', 'core', 'Finisher brațe · Push-ups', `${D.pushFin.sets} serii spre maxim · după ridicări`, all && !!sess?.core?.pushup,
    `<p class="mut" style="font-size:13px">Pentru brațe: mâinile la lățimea umerilor, coatele lipite de corp, ca tricepsul să ducă greul. 60 s pauză. Pornești de la ~60% din maxim și urci cu o repetare când bifezi toate seriile curat. Te oprești la prima repetare urâtă.</p>${exs}`);
  const mc = D.core.list.some((s) => EX[s.id].pyr);
  return blockWrap('core', 'core', D.core.label, mc ? 'Curl-up · Side Plank · Bird Dog — stabilitate pentru spate' : `${D.core.list.map((s) => EX[s.id].name).join(' + ')} · progresie săptămânală`, all && !!sess?.core && Object.keys(sess.core).length,
    `<p class="mut" style="font-size:13px">${mc ? 'McGill Big 3: ținute scurte de 8–10 s, respirație normală. Protejează coloana și pregătește core-ul pentru ridicări grele.' : D.core.list.some((x) => x.id === 'situp') ? 'Sit-ups: 45–60 s pauză, ~60% din maxim, retest la 3 săptămâni. Restul: 60–90 s pauză, țintă care crește săptămânal.' : '60–90 s pauză. Ținta crește automat în fiecare săptămână.'}</p>${exs}`);
}

/* protocolul pentru tendonul rotulian (NSCA Essentials): doar cu genunchi sensibili, în zilele de forță */
const tendonOn = (D, day) => !D.tests && (st.profile?.injuries || []).includes('knee') && ['mon', 'thu', 'fri'].includes(day) && !!D.lifts;
function tendonBlock(sess) {
  const t = sess?.tendon || {}; const n = t.n || 0;
  const body = `<div class="target"><span class="big num">5 × 4</span><span class="unit">contracții de 3 s · 2 min pauză</span></div>
    <p class="note coach"><b>De ce:</b> tendonul se adaptează mai încet decât mușchiul și are nevoie de încărcări mari și lente. Dacă forța crește mai repede decât tendonul, apar tendinitele. Încărcarea izometrică grea îl întărește și calmează durerea.</p>
    <ul class="steps"><li class="core"><b>Poziția</b>Wall sit sau Spanish squat (bandă după genunchi), unghi fără durere, de obicei 60–70°</li><li class="core"><b>Efortul</b>~90% din cât poți, durerea ≤ 3/10 în timpul exercițiului</li><li class="core"><b>Când</b>După forță sau separat, 3 zile pe săptămână</li></ul>
    <div class="row wrap mt12">${[1, 2, 3, 4, 5].map((i) => `<button class="btn sm ${n >= i ? 'pri' : ''}" data-a="tendonSet" data-v="${i}">Seria ${i}</button>`).join('')}</div>
    <div class="row mt12"><button class="btn" data-a="tendonTimer">${I.play}Cronometru</button><button class="btn ${t.done ? '' : 'pri'}" style="flex:1" data-a="tendonDone">${t.done ? 'Bifat ✓' : 'Bifează protocolul'}</button></div>`;
  return blockWrap('tendon', 'core', 'Protocol tendon · genunchi', `${n}/5 serii · izometric greu`, t.done, body);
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

function finBlock(sess) {
  const f = sess?.fin || {}; const F = DAYS.fri.finisher;
  const body = `<div class="target"><span class="big num">EMOM 10</span><span class="unit">alternant</span></div>
    <ul class="steps"><li class="int"><b>Impar</b>${F.odd}</li><li class="int"><b>Par</b>${F.even}</li></ul>
    <p class="note">Explozie maximă, nu oboseală: dacă viteza scade, oprește seria. Plyo push-ups se pot face cu mâinile pe bancă.</p>
    ${rpeSeg('fin.rpe', f.rpe)}
    <div class="row mt12"><button class="btn" data-a="emomTimer">${I.play}Cronometru</button><button class="btn ${f.done ? '' : 'pri'}" style="flex:1" data-a="finDone">${f.done ? 'Bifat ✓' : 'Bifează'}</button></div>`;
  return blockWrap('fin', 'int', F.label, 'EMOM 10 min · putere', f.done, body);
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

function recBlock(sess) {
  const r = sess?.rec || {}; const items = r.items || {};
  const body = `<p class="mut" style="font-size:13.5px">30–45 min, intensitate mică. Bifează ce ai făcut.</p>
    ${DAYS.sun.recovery.map((x) => recRow(x, !!items[x.id])).join('')}
    <label class="lbl">Cum te simți (1 = epuizat, 5 = odihnit)</label><div class="seg">${[1, 2, 3, 4, 5].map((v) => `<button data-a="seg" data-f="rec.feel" data-v="${v}" aria-pressed="${+r.feel === v}">${v}</button>`).join('')}</div>
    <div class="grid2 mt12">${field('data-f="rec.sleep"', r.sleep, 'Somn azi-noapte', 'ore')}<span></span></div>`;
  return blockWrap('rec', 'rest', 'Recovery & Mobility', 'Mobilitate, stretching, reset', Object.values(items).filter(Boolean).length >= 3, body);
}

/* ───────── PLAN ───────── */
const THUMB = {
  bench: 'g-th0', inclineDb: 'g-th0', lowHighDb: 'g-th0', flatDb: 'g-th0', pecDeck: 'g-th0', hammerPress: 'g-th0', declinePress: 'g-th0', cgBench: 'g-th0', pushup: 'g-th0',
  seatedOhp: 'g-th1', pushPress: 'g-th1', biCurl: 'g-th1', altCurl: 'g-th1', bbCurl: 'g-th1',
  latRaise: 'g-th2', dbLat: 'g-th2', facePull: 'g-th2', pullLat: 'g-th2', wPull: 'g-th2', csRow: 'g-th2', pullup: 'g-th2',
  triPush: 'g-th3', triRope: 'g-th3', triOh: 'g-th4', mcCurl: 'g-c1', mcSide: 'g-c1', mcBird: 'g-c1',
};
const thumbFor = (id, cls) => THUMB[id] || { run: 'g-c3', int: 'g-c2', core: 'g-c1', rest: 'g-c1', test: 'g-bench', lift: 'g-c2' }[cls] || 'g-c2';

// rândurile din „Prezentarea antrenamentului”: blocuri și fiecare exercițiu
function overviewRows(D, k) {
  const rows = [];
  for (const p of sessionParts(D, k, {})) {
    if (p.cls === 'lift' && D.lifts) for (const x of D.lifts.list) rows.push({ t: st.swaps[x.id] || EX[x.id].name, s: `${x.sets} serii × ${x.min}–${x.max} rep`, img: thumbFor(x.id, 'lift') });
    else if (p.key === 'pfin') rows.push({ t: 'Push-ups (finisher brațe)', s: `${D.pushFin.sets} serii × ${repTarget(st, 'pushup', D.pushFin.sets).per ?? 'test'} rep`, img: thumbFor('pushup', 'core') });
    else if (p.cls === 'core' && D.core) for (const x of D.core.list) rows.push({ t: EX[x.id].name, s: EX[x.id].pyr ? `${EX[x.id].pyr.join(' · ')} ținute × 10 s` : `${x.sets} serii × ${repTarget(st, x.id, x.sets).per ?? '—'}${EX[x.id].kind === 'hold' ? ' s' : ' rep'}`, img: thumbFor(x.id, 'core') });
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
      <i class="tday">Ziua ${D.n}/7</i>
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
    const cyc = w % 8; const cycNo = Math.floor(w / 8) + 1; const toTest = weeksToTest(st);
    const cycle = Array.from({ length: 8 }, (_, i) => `<li class="${i === 7 ? 'test' : i === 6 ? 'deload' : 'build'} ${i < cyc ? 'past' : i === cyc ? 'now' : ''}"><i></i><span>${i === 7 ? 'Test' : i === 6 ? 'Desc.' : `S${i + 1}`}</span><small class="cyp">${i === 7 ? '' : i === 6 ? '' : i < 4 ? 'Hiper' : 'Forță'}</small></li>`).join('');
    const wkDone = DAY_KEYS.filter((k) => st.sessions.some((x) => x.day === k && x.done && x.date >= iso(mon) && x.date <= iso(addDays(mon, 6)))).length;
    body = `<section class="cycle mt12">
      <div class="cy-h"><div><p class="eyebrow">Ciclul ${cycNo}</p><h2>Săptămâna ${cyc + 1} din 8</h2></div>${ringSmall(wkDone, 7)}</div>
      <ol class="cy">${cycle}</ol>
      <p class="mut" style="font-size:13px">${isTestWeek(st) ? 'Săptămâna de test: repere noi pentru toate țintele.' : isDeload(st) ? 'Descărcare: volum redus, consolidezi adaptările.' : cyc < 4 ? `Hipertrofie (S1–S4): seriile cresc când te recuperezi, efortul urcă de la RPE 7 la 8. Apoi forță (S5–S6), descărcare automată în S7, test în ${toTest === 1 ? 'săptămâna viitoare' : `${toTest} săptămâni`}.` : cyc < 6 ? 'Forță (S5–S6): aceleași serii, mai aproape de limită la exercițiile principale, pauze de 3 min. Descărcarea vine automat în S7.' : 'Urmează testul.'}</p>
    </section>
    ${compCard()}
    ${cardioCycleCard()}
    <div class="planpick mt16"><small>Planul activ</small><b>${esc(PLANS[st.settings.plan || 'h365'].name)}</b><span>${esc(PLANS[st.settings.plan || 'h365'].sub)}</span><button class="btn sm" data-a="settings">Schimbă planul</button></div>
    <div class="frame mt16">${PLANS[st.settings.plan || 'h365'].frame.map(([c, n, t]) => `<div class="${c}"><b>${n}</b><span>${t}</span></div>`).join('')}</div>
    <h3 class="sec">Cum progresezi</h3>
    <ul class="bul">
      <li><b>Ridicări:</b> întâi repetări, apoi greutate. Când închizi intervalul pe toate seriile, greutatea urcă automat; două sesiuni ratate aduc un reset de −10%.</li>
      <li><b>Alergări ușoare și lungă:</b> +5–10 min pe săptămână până la plafon (${DAY_KEYS.filter((k) => DAYS[k].run).map((k) => DAYS[k].run.max).join(' / ')} min; −20% în săptămânile de forță), apoi ritm mai bun la același puls.</li>
      <li><b>Prag:</b> 4×6 → 5×6 → 6×6 → 5×7 → 4×8 → 5×8 → pauză 75 s → 60 s.</li>
      ${DAY_KEYS.some((k) => DAYS[k].conditioning) ? '<li><b>Condiție:</b> Engine Builder câștigă densitate, Norvegianul 4×4 câștigă output la același puls, AMRAP-ul câștigă repetări (+5%).</li>' : ''}
      <li><b>Abdomen și greutatea corpului:</b> pornești de la 60% din maxim, +1 repetare (sau +5 s) când bifezi tot, test nou la 4 săptămâni.</li>
      ${DAY_KEYS.some((k) => DAYS[k].pushFin) ? `<li><b>Finisher brațe:</b> push-ups la finalul fiecărei zile de upper, ${DAY_KEYS.filter((k) => DAYS[k].pushFin).length} zile × ${DAY_KEYS.map((k) => DAYS[k].pushFin?.sets).find(Boolean) || 3} serii pe săptămână, aceeași progresie spre maxim.</li>` : ''}
      ${compInfo(st) ? `<li><b>Concursul:</b> probele primele în sesiune, de 2–3× pe săptămână: o serie maximă fără pauză (ca la concurs) + volum la ~60%; recordul ridică automat toate țintele. Cu 8 săptămâni înainte: volumul de forță −35%, repetiția zilei 1, circuitul zilei 2, intervale la ritmul probelor. Simulare cu 3 săptămâni înainte, tapering în ultimele ~10 zile.</li>` : ''}
      <li><b>Ciclu de 8 săptămâni:</b> S1–S4 hipertrofie, S5–S6 forță, S7 descărcare automată, S8 test.</li>
    </ul>
    ${PLANS[st.settings.plan || 'h365'].about ? `<p class="dim mt16" style="font-size:12.5px">${esc(PLANS[st.settings.plan || 'h365'].about)}</p>` : (st.settings.plan || 'h365') === 'h365' ? '<p class="dim mt16" style="font-size:12.5px">Bazat pe cadrul Hybrid365 (run-focused). Modificări: Hack Squat în loc de Back Squat, Leg Extension în loc de Walking Lunge, bloc de abdomen, Engine Builder în Opțiunea A, Norvegianul 4×4 în Opțiunea B, circuit Squats / Push-ups / Sit-ups în Opțiunea C.</p>' : '<p class="dim mt16" style="font-size:12.5px">Construit din RP Hypertrophy, Bompa &amp; Haff, NSCA Essentials și Magness. Două zile grele grupate, la 72 de ore distanță: luni picioare grele + prag, joi picioare de volum + VO2. Între ele, partea superioară grea și Zona 2 (marți) și o zi ușoară cu accelerări (miercuri). Vineri putere și volum upper, cu picioarele odihnite pentru lunga de sâmbătă. Fiecare mușchi de 2× pe săptămână, compuși la 5–10 repetări, ~80% din cardio ușor, volumul de alergare crește cu cel mult ~10% pe săptămână.</p>'}`;
  }
  return `<section class="ghero ghero-s">
      <img class="ghero-img" src="assets/g-train.webp" alt="">
      <div class="ghero-in"><h1 class="brush big">Planul</h1><p class="tagline">Disciplina îți<br>aduce libertatea.</p></div>
    </section>
    <nav class="utabs" role="tablist">${tabs.map(([k2, l]) => `<button role="tab" data-a="planTab" data-v="${k2}" aria-selected="${tab === k2}">${l}</button>`).join('')}</nav>
    ${body}`;
}

function afterLifts(day, D, sess, opts) {
  let h = '';
  if (D.pushFin) h += coreBlock(day, sess, opts, true);
  return h;
}
const EARLY = ['sprint', 'jump', 'rope', 'chipper'];
/** Blocurile specifice ale zilei: `early` = cele care se fac proaspăt, la început (viteză, sărituri, funie, circuitul). */
function drillsOf(D, opts, early) { return (D.drills || []).filter((k) => EARLY.includes(k) === early).map((k) => drill(st, k, opts.date)).filter(Boolean); }
const chipperDay = (D, opts) => (D.drills || []).includes('chipper') && !!drill(st, 'chipper', opts.date);
function drillBlock(sess, d) {
  const r = sess?.drill?.[d.key] || {};
  const body = `<p class="tg" style="font-size:15px"><b>${esc(d.sub || '')}</b></p><p class="note">${esc(d.note)}</p>
    ${d.key === 'chipper' ? `<div class="grid2 mt8">${field(`data-dt="${d.key}"`, r.time ? fmtTime(r.time) : '', 'Timp total', 'mm:ss', 'text')}<span></span></div>` : ''}
    <div class="row mt12">${d.key === 'rounds' || d.key === 'rounds1' ? `<button class="btn" data-a="roundsTimer" data-v="${d.title.match(/\d+/)[0]}">${I.play}Cronometru</button>` : ''}<button class="btn ${r.done ? '' : 'pri'}" style="flex:1" data-a="drillDone" data-v="${d.key}">${r.done ? 'Bifat ✓' : 'Bifează'}</button></div>`;
  return blockWrap('dr-' + d.key, 'int', d.title, d.sub || '', r.done, body);
}
function specBlock(sess, sp) {
  const r = sess?.spec || {};
  const body = `<ul class="steps">${sp.steps.map(([c, n, t]) => `<li class="${c}"><b>${esc(n)}</b>${esc(t)}</li>`).join('')}</ul>
    <p class="note">${esc(sp.note)}</p>${rpeSeg('spec.rpe', r.rpe)}
    <div class="row mt12"><button class="btn ${r.done ? '' : 'pri'}" style="flex:1" data-a="specDone" data-v="${sp.key}">${r.done ? 'Bifat ✓' : 'Bifează'}</button></div>`;
  return blockWrap('spec', 'int', sp.title, 'Pregătire specifică pentru concurs', r.done, body);
}

/* concursul: ținta pe probe, progresul, faza */
const fmtComp = (e, v) => (v == null ? '—' : e.unit === 'time' ? (TESTS[e.key].dec ? `${String(Math.round(v * 10) / 10).replace('.', ',')} s` : fmtTime(v)) : e.unit === 'cm' ? `${v} cm` : e.unit === 'lvl' ? `nivelul ${v}/5` : `${v}${e.unit === 's' ? ' s' : ''}`);
const STATUS = { ok: ['Atins', 'ok'], drum: ['Pe drum', 'ok'], ambitios: ['Ambițios', 'warn'], greu: ['Foarte greu', 'bad'] };
function compCard() {
  const ci = compInfo(st);
  if (!ci) return `<section class="cc mt12"><div class="cc-h"><div><small>Concursul</small><b>Nicio țintă setată</b></div></div>
    <p class="mut mt8" style="font-size:13.5px">Setează data, țintele și maximele tale de acum. APEX se transformă singur în pregătire pentru cele două zile de probe.</p>
    <button class="btn pri mt12" data-a="compOpen">Setează concursul</button></section>`;
  const rows = compProgress(st); const g = runGate(st);
  const row = (r) => `<li class="${r.done ? 'now' : ''}"><span class="cc-w">${esc(r.name)}</span><div><p>Acum: <b>${fmtComp(r, r.best)}</b> · țintă: <b>${r.target == null ? 'cel mai bun timp' : (r.unit === 'time' ? 'sub ' : '') + fmtComp(r, r.target)}</b>${r.need ? ` · nevoie: +${String(r.need).replace('.', ',')}${r.unit === 's' ? ' s' : r.unit === 'cm' ? ' cm' : ''}/săpt.` : ''}${r.status ? ` <em class="cc-st ${STATUS[r.status][1]}">${STATUS[r.status][0]}</em>` : ''}</p>${r.pct != null ? `<i class="cc-bar"><em style="width:${r.pct}%"></em></i>` : ''}</div></li>`;
  const hard = rows.filter((r) => r.status === 'greu').map((r) => r.name.toLowerCase());
  return `<section class="cc mt12"><div class="cc-h"><div><small>Concursul · ${fmtDate(ci.date)}</small><b>${ci.daysTo === 0 ? 'Azi' : `În ${ci.daysTo} zile`} · ${ci.name}</b></div></div>
    <h4 class="cc-d">Ziua 1 · probe separate</h4><ol class="cc-l comp">${rows.filter((r) => r.day === 1).map(row).join('')}</ol>
    <h4 class="cc-d">Ziua 2 · circuit legat</h4><ol class="cc-l comp">${rows.filter((r) => r.day === 2).map(row).join('')}</ol>
    ${g.now ? '' : `<p class="note coach mt8"><b>Alergarea și săriturile:</b> ești peste 120 kg, deci 1000 m, 50 m, săritura de pe loc, săriturile peste bancă și funia se pregătesc deocamdată fără impact. La ~${String(g.perWeek).replace('.', ',')} kg pe săptămână treci sub 120 kg pe la ${fmtDate(g.date)}${g.date > addIsoDays(ci.date, -42) ? ': <b>prea aproape de concurs</b> pentru pregătirea specifică a alergării și a săriturilor. Slăbitul e acum cel mai important antrenament pentru aceste probe.' : ', cu timp suficient pentru pregătirea specifică.'}</p>`}
    ${hard.length ? `<p class="note mt8">Foarte greu până la dată: ${esc(hard.join(', '))}. Estimarea e orientativă (cât crește de obicei o probă pe săptămână); la tracțiuni, dips și atârnat, fiecare kilogram pierdut ajută direct.</p>` : ''}
    <p class="dim mt8" style="font-size:12.5px">${ci.phase === 'gen' ? 'Faza generală: probele primele, de 2–3× pe săptămână; forța completă. Cu 8 săptămâni înainte începe faza specifică.' : ci.phase === 'spec' ? 'Faza specifică: volumul de forță −35%, luni repetiția zilei 1, sâmbăta circuitul zilei 2 (o săptămână da, una nu), miercuri intervale la ritmul probelor. Simularea completă e cu 3 săptămâni înainte.' : 'Tapering: volumul la jumătate, intensitatea rămâne. Somn, mâncare, nimic nou.'}</p>
    <button class="btn sm mt8" data-a="compOpen">Modifică</button></section>`;
}
const addIsoDays = (d, n) => { const x = parseIso(d); x.setDate(x.getDate() + n); return iso(x); };
function compSheet() {
  const c = st.comp || {}; const tg = c.targets || {};
  const val = (e) => { const v = tg[e.key] ?? e.def; return v == null ? '' : e.unit === 'time' ? fmtComp(e, v).replace(' s', '') : v; };
  const now = (e) => { const r = compProgress({ ...st, comp: { date: '2999-01-01' } }).find((x) => x.key === e.key); return r?.best ?? ''; };
  const editable = COMP_EVENTS.filter((e) => e.unit !== 'lvl');
  sheet(`<h2>Concursul</h2><p class="mut mt8" style="font-size:14px">Data, ținta și (opțional) maximul tău de acum pentru fiecare probă. La probele pe timp: gol = „cel mai bun timp”, sau ținta în mm:ss (la 50 m în secunde).</p>
    <label class="lbl">Data concursului (ziua 1)</label><input class="in" type="date" data-comp="date" value="${esc(c.date || '2027-04-15')}">
    ${[1, 2].map((d) => `<h3 class="sec">Ziua ${d}</h3>${editable.filter((e) => e.day === d).map((e) => {
      const u = e.unit === 'time' ? (TESTS[e.key].dec ? 's' : 'mm:ss') : e.unit === 's' ? 's' : e.unit === 'cm' ? 'cm' : 'rep';
      const canMax = e.unit !== 'time' && e.key !== 'chipper';
      return `<label class="lbl">${esc(e.name)}</label><div class="grid2">${field(`data-comp="${e.key}"`, val(e), 'Ținta', u, e.unit === 'time' ? 'text' : 'numeric')}${canMax ? field(`data-cmax="${e.key}"`, now(e) || '', 'Acum', u, 'numeric') : '<span></span>'}</div>`;
    }).join('')}`).join('')}
    <div class="row mt24">${st.comp ? '<button class="btn" data-a="compDel">Șterge</button>' : ''}<button class="btn pri" style="flex:1" data-a="compSave">Salvează</button></div>`);
}
const parseTime = (v, dec) => { const s = String(v || '').trim().replace(',', '.'); if (!s) return null; if (s.includes(':')) { const [m, x] = s.split(':'); const t = +m * 60 + +x; return t > 0 ? t : null; } const t = +s; return t > 0 ? (dec ? Math.round(t * 100) / 100 : t) : null; };

const FIN_CUE = 'Mâinile la lățimea umerilor, degetele înainte, coatele lipite de corp la coborâre. Corp rigid, pieptul atinge solul, brațele se întind complet sus. Dacă nu mai poți curat, continuă cu genunchii pe sol.';

/* progresia pe cardio în ciclul de 8 săptămâni (engine.cardioCycle) */
function cardioCycleCard() {
  const rows = cardioCycle(st);
  const peak = Math.max(1, ...rows.map((r) => (r.z2 || 0) + (r.thrMin || 0)));
  return `<section class="cc mt16">
    <div class="cc-h"><div><small>Progresia pe cardio</small><b>Ciclul de 8 săptămâni</b></div></div>
    <ol class="cc-l">${rows.map((r) => {
      const tot = (r.z2 || 0) + (r.thrMin || 0);
      const what = r.test ? r.note : r.past && !r.done ? 'Fără antrenamente notate.' : [r.z2 != null ? `Zona 2: <b>${r.z2} min</b>${r.long ? ` (lunga ${r.long})` : ''}` : '', r.thr ? `Prag <b>${r.thr}</b>` : '', r.cond ? `Condiție: ${esc(r.cond)}` : ''].filter(Boolean).join(' · ') || (r.past ? 'Fără cardio notat.' : '');
      return `<li class="${r.phase} ${r.now ? 'now' : ''} ${r.past ? 'past' : ''}"><span class="cc-w">S${r.bw}<small>${r.test ? 'Test' : r.phase === 'deload' ? 'Desc.' : r.phase === 'str' ? 'Forță' : 'Hiper'}</small></span>
        <div><p>${what}</p>${r.test ? '' : `<i class="cc-bar"><em style="width:${Math.round(tot / peak * 100)}%"></em></i>`}<small class="cc-s">${r.past ? (r.done ? 'făcut' : 'trecut') : r.now ? 'săptămâna asta' : 'proiectat'}</small></div></li>`;
    }).join('')}</ol>
    <p class="dim" style="font-size:12.5px">Săptămânile trecute arată ce ai făcut; cele care urmează sunt proiectate cu regulile antrenorului, dacă bifezi curat: +5 min pe săptămână la alergările ușoare și +10 la lungă până la plafon, creșterea totală de cel mult ~10% pe săptămână, plafon −20% în săptămânile de forță, −30% în descărcare, pragul urcă o treaptă pe săptămână reușită. Ce faci efectiv ajustează proiecția.</p>
  </section>`;
}

function dayInfoSheet(k) {
  const D = DAYS[k]; const changed = new Set(['hackSquat', 'legExt', 'pecDeck', 'hammerPress', 'declinePress']);
  let h = `<h2>${D.name}: ${D.title}</h2><p class="mut mt8">${D.focus}</p>`;
  if (D.run) h += `<h3 class="sec">${D.run.label}</h3><p class="mut">${D.run.min}–${D.run.max} min · ${D.run.goal}</p>${D.run.structure ? `<ul class="bul">${D.run.structure.map((s) => `<li>${s}</li>`).join('')}</ul>` : ''}`;
  if (D.threshold) h += `<h3 class="sec">Threshold Run · 45–55 min</h3><ul class="bul"><li>Încălzire 10–15 min + drills</li><li>4 × 6 min la ritm de prag, 90 s jogging ușor</li><li>Revenire 10 min</li></ul>`;
  if (D.lifts) h += `<h3 class="sec">${D.lifts.label}</h3><ul class="exlist">${D.lifts.list.map((s) => `<li class="${changed.has(s.id) ? 'new' : ''}"><span>${EX[s.id].name}</span><span>${s.sets} × ${s.min}–${s.max}</span></li>`).join('')}</ul><p class="mut mt8" style="font-size:13px">Pauză ${D.lifts.rest} s între serii.</p>`;
  if (D.pushFin) h += `<h3 class="sec">Finisher brațe</h3><ul class="exlist"><li><span>Push-ups (coatele lipite, accent pe triceps)</span><span>${D.pushFin.sets} × ${repTarget(st, 'pushup', D.pushFin.sets).per ?? 'test'}</span></li></ul>`;
  if (D.conditioning) h += `<h3 class="sec">Conditioning</h3><ul class="bul"><li><b>Opțiunea A · Engine Builder:</b> 8 runde × 250 m ski/row, 45 s pauză.</li><li><b>Opțiunea B · Norvegianul 4×4:</b> 4 × 4 min la 85–95% FCmax, 3 min recuperare activă.</li><li><b>Opțiunea C · Hybrid Circuit:</b> AMRAP 10 min — 10 Squats, 10 Push-ups, 10 Sit-ups.</li></ul>`;
  if (D.finisher) h += `<h3 class="sec">Power Finisher</h3><ul class="bul"><li>EMOM 10 min alternant: minute impare ${D.finisher.odd}, pare ${D.finisher.even}.</li></ul>`;
  if (D.core) h += `<h3 class="sec">${D.core.label}</h3><ul class="exlist">${D.core.list.map((s) => { const t = repTarget(st, s.id, s.sets); return `<li class="${EX[s.id].pyr ? 'new' : ''}"><span>${EX[s.id].name}</span><span>${t.pyr ? `${t.pyr.join('·')} × 10 s` : `${s.sets} × ${t.per ?? '—'}${EX[s.id].kind === 'hold' ? ' s' : ''}`}</span></li>`; }).join('')}</ul>`;
  if (D.recovery) h += `<h3 class="sec">Rutina</h3><ul class="bul">${D.recovery.map((x) => `<li>${x.t}</li>`).join('')}</ul>`;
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
    ${(() => { const kg = latestBodyweight(st) || st.profile.weight; const rows = ['bench', 'hackSquat', 'rdl', 'declinePress'].map((id) => { const b = bestE1rm(st, id); return b ? `<div class="tgt"><b>${esc(EX[id].name)}</b><span>${relStrength(b, kg)}</span><small>e1RM ${Math.round(b)} kg · la ${Math.round(kg)} kg corp</small></div>` : ''; }).join(''); return rows ? `<div class="panel"><div class="ph"><h3>Forță relativă</h3></div>${rows}<p class="mut mt8" style="font-size:13px">e1RM × greutate<sup>−0,67</sup> (alometric, Bompa): arată dacă devii mai puternic raportat la corp, chiar când slăbești.</p></div>` : ''; })()}
    <div class="panel"><div class="ph"><h3>Forță estimată (e1RM)</h3>${lifts.length ? `<select class="in" data-a="progSel" aria-label="Exercițiu">${lifts.map((id) => `<option value="${id}" ${id === selL ? 'selected' : ''}>${EX[id].name}</option>`).join('')}</select>` : ''}</div>${lineChart(e1, { unit: ' kg', color: '#E5E5EA' })}</div>
    <div class="panel"><div class="ph"><h3>Minute de alergare pe săptămâna programului</h3></div>${barChart(runs, { unit: 'min' })}
      ${(() => { const d = intensityDist(st); return `<div class="dist mt12"><i style="width:${d.pct ?? 0}%"></i></div><p class="mut mt8" style="font-size:13px">${d.pct == null ? 'Distribuția intensității apare după primele sesiuni de cardio.' : `Ultimele 4 săptămâni: <b>${d.pct}% ușor</b> (${d.easy} min) · ${d.hard} min greu. Ținta e ~80% ușor, ca să rămână energie pentru hipertrofie și forță.`}</p>`; })()}</div>
    ${(() => { const m = cardioMode(st).mode; const pts = aerobicEff(st, m); const all = aerobicEff(st); const first = pts[0], last = pts[pts.length - 1];
      return `<div class="panel"><div class="ph"><h3>Eficiență aerobă · ${esc(MODES[m].label.toLowerCase())}</h3></div>${pts.length >= 2 ? lineChart(pts.map((x) => ({ x: fmtDate(x.date), y: x.v })), { unit: ' km/h', color: '#64D2FF' }) : `<p class="empty">${all.length ? 'Încă un punct și apare graficul.' : 'Notează distanța și pulsul mediu la alergările ușoare.'}</p>`}
        <p class="mut mt8" style="font-size:13px">Viteza ta echivalentă la mijlocul Zonei 2 (km/h × puls țintă ÷ puls mediu), doar pe ${esc(MODES[m].label.toLowerCase())}. Dacă urcă, mergi mai repede la același puls: motorul aerob crește.${first && last && pts.length >= 2 ? ` De la ${first.v} la ${last.v} km/h (${last.v >= first.v ? '+' : ''}${Math.round(((last.v - first.v) / first.v) * 100)}%).` : ''}</p></div>`; })()}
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
  if (s.thr?.done) p.push(s.thr.easySwap ? 'prag → ușor' : `${s.thr.reps}×${s.thr.min}′ prag`);
  if (sets) p.push(`${sets} serii`);
  if (s.cond?.done) p.push(CONDITIONING[s.cond.opt].name);
  if (s.fin?.done) p.push('EMOM');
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
  const lt = (k0, id) => { const k = DAY_KEYS.find((x) => day(x).lifts?.list.some((s) => s.id === id)); if (!k) return null; const slot = day(k).lifts.list.find((s) => s.id === id); const t = liftTarget(st, k, slot); return { n: `${EX[id].name} · ${day(k).name}`, v: t.w == null ? `${t.reps.length}×${slot.min}` : `${t.reps.length}×${t.reps[0]} @ ${fmtLoad(t.w, id)}`, s: t.note }; };
  tg.push(...[lt(0, 'bench'), lt(0, 'hackSquat'), lt(0, 'rdl'), lt(0, 'wPull'), lt(0, 'pushPress')].filter(Boolean));
  const th = thresholdTarget(st); tg.push({ n: 'Prag · Marți', v: `${th.reps}×${th.min}′ / ${th.rest}s`, s: th.note });
  const lr = runTarget(st, 'sat'); tg.push({ n: 'Alergare lungă · Sâmbătă', v: `${lr.min} min`, s: lr.note });
  const am = amrapTarget(st); if (am.target) tg.push({ n: 'AMRAP Opțiunea C', v: `${am.target} rep`, s: am.note });
  for (const [id, ns] of [['situp', 4], ['hlr', 2], ['plank', 2]]) { const r = repTarget(st, id, ns); tg.push({ n: EX[id].name, v: r.mode === 'test' ? 'test' : `${ns}×${r.per}${EX[id].kind === 'hold' ? ' s' : ''}`, s: r.note }); }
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
    ${(() => { const b = phaseOf(st).block; return [blockReport(st, b), b > 0 ? blockReport(st, b - 1) : null].filter((B, k) => B && (k === 0 || B.done)).map((B, k) => `<div class="panel"><div class="ph"><h3>${k ? 'Blocul anterior' : 'Blocul curent'} · ${B.block + 1}</h3><span class="mut" style="font-size:13px">${fmtDate(B.start)} – ${fmtDate(B.end)}</span></div>
      <div class="kv3"><div><small>Sesiuni</small><b class="num">${B.done}/${B.planned}</b></div><div><small>Cardio ușor</small><b class="num">${B.easyPct == null ? '—' : B.easyPct + '%'}</b></div><div><small>Greutate</small><b class="num">${B.kg == null ? '—' : (B.kg > 0 ? '+' : '') + B.kg + ' kg'}</b></div></div>
      ${Object.entries(B.lifts).map(([id, v]) => `<div class="tgt"><b>${esc(EX[id].name)}</b><span class="${v.pct >= 0 ? 'up' : 'down'}">${v.pct >= 0 ? '+' : ''}${v.pct}%</span><small>e1RM ${v.a} → ${v.b} kg</small></div>`).join('')}
      <p class="mt12" style="font-size:14px">${esc(B.verdict)}</p></div>`).join(''); })()}
    ${ins.length ? '<div class="gsec"><h2>Ce vede antrenorul</h2></div>' : ''}
    ${ins.map((x) => `<article class="ins ${x.tone}"><i></i><div><h3>${esc(x.title)}</h3><p>${esc(x.body)}</p>${x.action ? `<button class="btn sm" data-a="${x.action.do ? x.action.do : 'go'}" data-v="${x.action.go || ''}">${x.action.label}</button>` : ''}</div></article>`).join('')}
    <div class="panel"><h3>Țintele următoare</h3>${tg.map((t) => `<div class="tgt"><b>${esc(t.n)}</b><span>${esc(t.v)}</span><small>${esc(t.s)}</small></div>`).join('')}</div>
    ${older.length ? `<div class="panel"><details class="rules"><summary>Rapoarte anterioare ${I.chev}</summary>${older.map((i) => reportCard(weeklyReport(st, i), false)).join('')}</details></div>` : ''}
    <div class="panel"><div class="ph"><h3>Screening energie</h3><button class="btn sm" data-a="reds">Începe</button></div><p class="mut mt8" style="font-size:13.5px">${(() => { const r = [...st.reds].sort((a, b) => (a.date < b.date ? -1 : 1)).pop(); return r ? `Ultimul: ${r.level}, ${fmtDate(r.date)}. Repetă la 4 săptămâni, mai ales în deficit caloric.` : 'La 4 săptămâni, mai ales în deficit caloric. 8 întrebări, un minut.'; })()}</p></div>
    ${libraryPanel()}
    <div class="panel"><details class="rules"><summary>Cum decide antrenorul ${I.chev}</summary>
      <p><b>Programul tău, regulile din cărți.</b> Exercițiile, seriile și repetările rămân cele din programul tău. Antrenorul reglează restul: efortul țintă, seriile în plus, pauzele, descărcarea, testele și doza de cardio.</p>
      <p><b>Blocul de 8 săptămâni.</b> S1–S4 hipertrofie (RPE 7 → 8 la exercițiile principale), S5–S6 forță (RPE 8–9, începătorii rămân la RPE 8), S7 descărcare automată (~60% din serii, −10% greutate), S8 test. Fără eșec la exercițiile mari.</p>
      <p><b>Seriile cresc când te recuperezi.</b> Dacă forța estimată a crescut față de sesiunea anterioară și n-ai avut serii la RPE 10, exercițiul primește +1 serie data viitoare (max +2 pe bloc). Plafon: ~25 de serii pe sesiune și ~10 pe grupă, peste care seriile în plus aduc mai mult oboseală decât creștere. La bloc nou, volumul repornește de la cel din program.</p>
      <p><b>Cardio.</b> Duratele din Hybrid365, cu progresie doar dacă ai rămas în Zona 2. În săptămânile de forță (S5–S6) plafonul alergărilor ușoare și lungi scade cu ~20% (Bompa), ca forța să crească fără interferență. ~80% din cardio rămâne ușor (Magness).</p>
      <p><b>Pauze.</b> 2,5 min la exercițiile principale în hipertrofie, 3 min în forță, 90 s la accesorii, 60 s la izolări. Încălzirea are serii de apropiere calculate (40%, 60%, 80%).</p>
      <p><b>Supraîncărcare.</b> Forța în scădere la mai multe sesiuni la rând, efortul 9–10 repetat și zilele ratate din oboseală declanșează propunerea de descărcare imediată. După o pauză de peste 10 zile, prima săptămână e automat mai ușoară.</p>
      <p><b>Zone din testul de prag.</b> Sâmbăta din săptămâna de test faci 30 de minute la efort constant maxim. Pulsul mediu din ultimele 20 de minute devine pragul tău, iar zonele se recalculează: ușor 81–89% din prag, prag 95–100%.</p>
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
function testsBlock(day, D, sess) {
  const low = cardioMode(st).level === 2;
  const keys = D.tests.map((k) => (k === 'cooper' && low ? 'rockport' : k)).filter((k) => !(low && TESTS[k].impact));
  if (!keys.length) return blockWrap('tests', 'test', 'Teste', 'Probele de alergare', false, '<p class="note coach">Probele cu impact (alergare, sărituri) se testează după ce treci sub 120 kg — regula ta. Azi: 30 min ușor în Zona 2.</p>');
  const rows = keys.map((key) => {
    const T = TESTS[key]; const name = T.name || EX[T.ex].name;
    const h = benchHistory(st, key); const last = h[h.length - 1];
    const saved = sess?.tests?.[key];
    const hold = T.kind === 'rep' && EX[T.ex].kind === 'hold';
    let inputs = '';
    if (T.kind === 'rep') inputs = `<div class="grid2">${field(`data-b="${key}:v"`, saved?.value ?? '', hold ? 'Secunde' : 'Repetări', hold ? 's' : 'rep', 'numeric')}<span></span></div>`;
    if (T.kind === 'rm') inputs = `<div class="grid2">${field(`data-b="${key}:w"`, saved?.w ?? '', EX[T.ex].kind === 'wbw' ? '± kg' : 'Greutate', 'kg')}${field(`data-b="${key}:r"`, saved?.r ?? '', 'Repetări', 'rep', 'numeric')}</div>`;
    if (T.kind === 'dist') inputs = `<div class="grid2">${field(`data-b="${key}:v"`, saved?.value ?? '', 'Distanță', 'm', 'numeric')}<span></span></div>`;
    if (T.kind === 'len') inputs = `<div class="grid2">${field(`data-b="${key}:v"`, saved?.value ?? '', 'Cea mai bună', 'cm', 'numeric')}<span></span></div>`;
    if (T.kind === 'rockport') inputs = `<div class="grid2">${field(`data-b="${key}:t"`, saved?.sec ? fmtTime(saved.sec) : '', 'Timp 1609 m', 'mm:ss', 'text')}${field(`data-b="${key}:hr"`, saved?.hr ?? '', 'Puls la final', 'bpm', 'numeric')}</div>`;
    if (T.kind === 'amrap') inputs = `<div class="grid2">${field(`data-b="${key}:rounds"`, saved?.rounds ?? '', 'Runde', 'r', 'numeric')}${field(`data-b="${key}:reps"`, saved?.reps ?? '', 'Rep. extra', 'rep', 'numeric')}</div>`;
    if (T.kind === 'time') inputs = `<div class="grid2">${field(`data-b="${key}:t"`, saved ? (T.dec ? String(saved.value).replace('.', ',') : fmtTime(saved.value)) : '', T.dec ? 'Timp' : 'Timp total', T.dec ? 's' : 'mm:ss', 'text')}<span></span></div>`;
    if (T.kind === 'lthr') inputs = `<div class="grid2">${field(`data-b="${key}:v"`, saved?.value ?? '', 'Puls ult. 20′', 'bpm', 'numeric')}<span></span></div>`;
    if (T.kind === 'z2') inputs = `<div class="grid2">${field(`data-b="${key}:v"`, saved?.value ?? '', 'Distanță', 'km')}<span></span></div>${hrField('test.z2hr', sess?.test?.z2hr, hrRanges(st).z2, 'Puls mediu')}`;
    const timer = ['dist', 'amrap', 'time', 'z2', 'lthr'].includes(T.kind) || hold ? `<button class="btn sm" data-a="benchTimer" data-v="${key}">${I.play}Cronometru</button>` : '';
    return `<div class="ex">
      <div class="exh"><div class="n"><h4>${esc(name)}</h4><p class="tg">${last ? `Ultimul test: <b>${benchFmt(key, last.value)}</b> · ${fmtDate(last.date)}` : 'Primul test'}</p></div>${saved ? '<span class="act load">salvat</span>' : '<span class="act test">test</span>'}</div>
      <p class="note">${esc(T.how)}</p>
      <div class="mt8">${inputs}</div>
      <div class="row mt8">${timer}<button class="btn sm ${saved ? '' : 'pri'}" data-a="saveBench" data-v="${key}">${saved ? 'Actualizează' : 'Salvează rezultatul'}</button></div>
    </div>`;
  }).join('');
  const all = keys.every((k) => sess?.tests?.[k]);
  return blockWrap('tests', 'test', 'Teste', `${keys.length} ${D.tests.length === 1 ? 'test' : 'teste'} · încălzire: ${D.warm}`, all, `<p class="note coach"><b>Săptămâna de test.</b> Odihnit, încălzit complet, formă curată. Rezultatele se compară cu testul anterior și recalibrează țintele.</p>${rows}`);
}

function saveBench(key) {
  const T = TESTS[key]; const s = ensureSess(curDay()); s.tests ||= {};
  const g = (k) => readRow(`[data-b="${key}:${k}"]`);
  let rec;
  if (T.kind === 'lthr') { const v = +numOr(g('v')); if (!v || v < 90 || v > 220) { toast('Scrie pulsul mediu din ultimele 20 de minute.'); return; } rec = { value: Math.round(v) }; st.profile.lthr = Math.round(v); st.profile.lthrDate = today(); }
  if (T.kind === 'rep' || T.kind === 'dist' || T.kind === 'z2' || T.kind === 'len') { const v = +numOr(g('v')); if (!v) { toast('Scrie rezultatul.'); return; } rec = { value: v }; }
  if (T.kind === 'rm') {
    const w = +numOr(g('w')), r = +numOr(g('r')); if (!r || (!w && EX[T.ex].kind !== 'wbw')) { toast('Scrie greutatea și repetările.'); return; }
    const bw = latestBodyweight(st) || st.profile.weight; const load = EX[T.ex].kind === 'wbw' ? bw + w : w;
    rec = { value: Math.round(load * (1 + Math.min(r, 12) / 30) * 10) / 10, w, r };
  }
  if (T.kind === 'amrap') { const rounds = +numOr(g('rounds')) || 0, reps = +numOr(g('reps')) || 0; if (!rounds && !reps) { toast('Scrie rundele.'); return; } rec = { value: rounds * 10 * AMRAP_STATIONS.length + reps, rounds, reps }; }
  if (T.kind === 'rockport') {
    const m = String(g('t') || '').split(':'); const sec = m.length === 2 ? +m[0] * 60 + +m[1] : 0; const hr = +numOr(g('hr'));
    if (!sec || !hr) { toast('Scrie timpul (mm:ss) și pulsul de la final.'); return; }
    rec = { value: vo2Rockport(st, sec, hr), sec, hr };
  }
  if (T.kind === 'time') { const v = parseTime(g('t'), T.dec); if (!v) { toast(T.dec ? 'Scrie timpul în secunde (ex. 7,8).' : 'Scrie timpul ca mm:ss.'); return; } rec = { value: v }; }
  const prevH = benchHistory(st, key).filter((x) => x.date < today()); const prev = prevH[prevH.length - 1];
  // un singur rezultat pe zi și test
  if (T.kind === 'rep') { st.tests = st.tests.filter((t) => !(t.ex === key && t.date === today())); st.tests.push({ date: today(), ex: key, value: rec.value }); }
  else { st.bench = st.bench.filter((b) => !(b.key === key && b.date === today())); st.bench.push({ date: today(), key, ...rec }); }
  const firstToday = !s.tests[key];
  s.tests[key] = rec; persist(); render();
  if (firstToday) award(40, 'Test salvat');
  const msg = prev ? (rec.value === prev.value ? 'egal cu testul anterior' : benchBetter(key, rec.value, prev.value) ? `mai bine decât ${benchFmt(key, prev.value)} ✓` : `sub ${benchFmt(key, prev.value)}`) : 'primul reper salvat';
  toast(`${T.name || EX[T.ex].name}: ${benchFmt(key, rec.value)} — ${msg}`);
}

function benchTimer(key) {
  const T = TESTS[key];
  if (T.kind === 'dist' || T.kind === 'z2') runPhases(T.name, [{ label: 'Pregătește-te', sec: 10, cls: 'rest' }, { label: T.kind === 'z2' ? 'Zona 2, limita de sus' : 'Cât mai mult', sec: T.sec, cls: T.kind === 'z2' ? 'easy' : 'work', sub: T.kind === 'z2' ? `Puls ${hrRanges(st).z2[1] - 4}–${hrRanges(st).z2[1]} bpm, constant.` : 'Ritm constant primele 8 min, apoi tot ce ai.' }]);
  if (T.kind === 'lthr') runPhases(T.name, [{ label: 'Încălzire progresivă', sec: 900, cls: 'easy' }, { label: 'Test · primele 10 min', sec: 600, cls: 'work', sub: 'Efort constant, cât poți ține 30 de minute.' }, { label: 'Test · ultimele 20 min', sec: 1200, cls: 'work', sub: 'Reține pulsul mediu din aceste 20 de minute.' }, { label: 'Revenire', sec: 600, cls: 'easy' }]);
  if (T.kind === 'amrap') runAmrap('Test · Hybrid Circuit', 600, AMRAP_STATIONS.map((id) => `10 ${EX[id].name}`).join(' · '), {
    onDone: (rounds, complete) => { if (!complete) return; const el = document.querySelector(`[data-b="${key}:rounds"]`); if (el) el.value = rounds; },
  });
  if (T.kind === 'time' && key !== 'engine') return runPhases(`Test · ${T.name}`, [{ label: 'Pregătește-te', sec: 10, cls: 'rest' }, { label: 'Start', sec: 1800, cls: 'work', sub: 'Apasă „Sari” la final: timpul se completează singur.' }], {
    onDone: (_, sec) => { const el = document.querySelector(`[data-b="${key}:t"]`); const v = Math.max(0, sec - 10); if (el) el.value = T.dec ? String(Math.round(v * 10) / 10).replace('.', ',') : fmtTime(Math.round(v)); },
  });
  if (T.kind === 'time') runEngine('Test · Engine Builder', 8, 45, {
    onDone: (splits, complete) => { if (!complete) return; const total = splits.reduce((a, b) => a + b, 0) + (splits.length - 1) * 45; const el = document.querySelector(`[data-b="${key}:t"]`); if (el) el.value = fmtTime(total); },
  });
  if (T.kind === 'rep') runPhases(`Test · ${EX[T.ex].name}`, [{ label: 'Pregătește-te', sec: 5, cls: 'rest' }, { label: 'Ține', sec: 600, cls: 'gold', sub: 'Apasă „Sari” când cedezi — timpul se completează singur.' }], {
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
  'Cărțile tale, citite integral și aplicate': [
    ['Scientific Principles of Hypertrophy Training (RP)', 'volumul pornește de la minim și crește doar cu recuperare; RIR care coboară în bloc; descărcare; plafon pe sesiune; exerciții fixe pe bloc, schimbate doar când stagnează sau dor'],
    ['Periodization (Bompa & Haff)', 'bloc de acumulare → intensificare → descărcare → test; testele în săptămâna ușoară; forța relativă alometrică; zonele din pragul testat; dezantrenarea'],
    ['Essentials of Strength Training and Conditioning (NSCA)', 'pauze după obiectiv; fără eșec la compuși; tendonul se adaptează mai încet (protocol izometric); semnele de supraîncărcare; revenirea după pauză; ordinea progresiei la cardio: frecvență → durată → intensitate'],
    ['The Science of Running (Magness)', '~80% din cardio ușor; pragul crește prin timp la prag; forța grea face alergătorul mai economic'],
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
  document.getElementById('overlay').querySelector('.scrim')?.remove();
  if (ui.pendingXp) { const x = ui.pendingXp; ui.pendingXp = 0; award(x, 'Sesiune', true); render(); }
};

function settingsSheet() {
  const p = st.profile; const s = st.settings;
  const z = zones(p.hrMax || hrMaxFromAge(p.age), p.hrRest, p.lthr);
  const sw = (k, label, sub) => `<div class="toggle"><div><b>${label}</b>${sub ? `<p class="mut" style="font-size:13px">${sub}</p>` : ''}</div><button class="sw" role="switch" aria-checked="${!!s[k]}" data-a="setTog" data-v="${k}" aria-label="${label}"></button></div>`;
  sheet(`<h2>Setări</h2>
    <h3 class="sec">Profil</h3>
    <p class="mut" style="font-size:14px">${esc(p.name)} · ${p.age} ani · ${p.height || '—'} cm · ${Math.round(bodyStats(st).kg)} kg${bodyStats(st).bmi ? ` · IMC ${bodyStats(st).bmi.toFixed(1)}` : ''}</p>
    <button class="btn sm mt8" data-a="profile">${p.v2 ? 'Editează profilul complet' : 'Completează profilul'}</button>
    <label class="lbl">Start program</label><input class="in" type="date" data-p="start" value="${p.start}">
    <p class="mut mt8" style="font-size:13px">Zona 2: ${z.z2[0]}–${z.z2[1]} bpm · Prag: ${z.thr[0]}–${z.thr[1]} · Norvegian: ${z.nor[0]}–${z.nor[1]}${p.lthr ? ` · din testul de prag (${p.lthr} bpm, ${fmtDate(p.lthrDate || today())})` : ' · estimate (fă testul de prag din săptămâna de test)'}</p>
    <h3 class="sec">Planul de antrenament</h3>
    <div class="plans">${Object.values(PLANS).filter((P) => !P.hidden).map((P) => `<button class="opt" data-a="planSet" data-v="${P.id}" aria-pressed="${(s.plan || 'h365') === P.id}"><b>${esc(P.name)}</b><span>${esc(P.sub)}</span></button>`).join('')}</div>
    <p class="mut mt8" style="font-size:13px">Antrenorul aplică aceleași reguli pe ambele planuri (blocul de 8 săptămâni, RPE, serii, pauze, descărcare, teste). Istoricul rămâne; greutățile pentru exercițiile comune se estimează din ce ai ridicat deja.</p>
    <h3 class="sec">Antrenament</h3>
    <label class="lbl">Cardio (alergările din program)</label><div class="seg seg-wrap">${[['auto', 'Antrenorul'], ['run', 'Alergare'], ['runwalk', 'Alerg.-mers'], ['incline', 'Bandă'], ['bike', 'Bicicletă']].map(([k, l]) => `<button data-a="cardioSet" data-v="${k}" aria-pressed="${(s.cardio || 'auto') === k}">${l}</button>`).join('')}</div>
    <p class="mut mt8" style="font-size:13px">Acum: ${esc(cardioMode(st).label)}${(s.cardio || 'auto') === 'auto' && cardioMode(st).why.length ? ` (${esc(cardioMode(st).why.join(', '))})` : ''}.</p>
    <label class="lbl">Condiția de miercuri</label><div class="seg">${[['auto', 'Auto'], ['A1', 'Engine'], ['A2', '4×4'], ['B', 'Circuit']].map(([k, l]) => `<button data-a="condMode" data-v="${k}" aria-pressed="${s.condMode === k}">${l}</button>`).join('')}</div>
    ${sw('restAuto', 'Pauze automate după exercițiu', '2,5–3 min la principale, 90 s accesorii, 60 s izolări (NSCA)')}
    <div class="grid2"><div><label class="lbl">Pauză exerciții principale (s)</label><input class="in" data-s="restMain" inputmode="numeric" value="${s.restMain}"></div><div><label class="lbl">Pauză accesorii (s)</label><input class="in" data-s="restAcc" inputmode="numeric" value="${s.restAcc}"></div></div>
    ${sw('sound', 'Sunete la cronometre')}${sw('vibrate', 'Vibrații')}${sw('motNotes', 'Mesaje motivaționale ca notificare')}
    <h3 class="sec">Săptămâna de test</h3>
    <p class="mut" style="font-size:13.5px">Automat la fiecare 8 săptămâni. ${isTestWeek(st) ? 'Săptămâna asta e de test.' : `Următoarea: ${weeksToTest(st) === 1 ? 'săptămâna viitoare' : `peste ${weeksToTest(st)} săptămâni`}.`}</p>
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
    ${s.setAdj?.length ? `<h3 class="sec">Antrenorul ajustează volumul</h3><ul class="bul">${s.setAdj.map((a) => `<li><b>${esc(EX[a.id].name)}</b>: ${a.d > 0 ? '+1 serie data viitoare (forța a crescut, efort sub control)' : '−1 serie (performanța a scăzut)'}</li>`).join('')}</ul>` : ''}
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
  const D = DAYS[sess.day]; const slot = [...prepList(st, D, sess.date), ...(D.core?.list || []), ...(D.pushFin ? [D.pushFin] : [])].find((s) => s.id === id);
  const t = slot.t || repTarget(st, id, slot.sets, ctxOpts(sess));
  return (sess.core[id] = { t: t.per ?? null, test: t.mode === 'test', plan: t, reduced: ctxOpts(sess).ready?.zone === 'red', sets: Array.from({ length: slot.sets }, (_, k) => ({ r: t.rows ? t.rows[k] : t.pyr ? t.pyr[k] : (t.per ?? ''), done: false })) });
}
const readRow = (sel) => document.querySelector(sel)?.value;
function download(blob, name) {
  const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = name; a.style.display = 'none';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 4000);
}
function keepRq() { for (const k of ['rhr', 'hrv']) { const v = readRow(`[data-rq="${k}"]`); if (v != null) ui.rq[k] = v === '' ? undefined : +numOr(v) || undefined; } }

function finishSession() {
  const sess = ensureSess(curDay());
  // test de maxim din prima serie
  for (const [id, e] of Object.entries(sess.core || {})) {
    if (e.test) { const v = Math.max(0, ...e.sets.filter((x) => x.done).map((x) => +x.r || 0)); if (v) st.tests.push({ date: sess.date, ex: id, value: v }); e.test = false; }
  }
  sess.prs = sessionPrs(st, sess);
  sess.setAdj = adjustSets(st, sess);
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
    if (x.done) startRest(restFor(st, id, s.date), EX[id].name);
  },
  coreDone: (el) => {
    const s = ensureSess(curDay()); const id = el.dataset.id; const i = +el.dataset.i; const e = coreEntry(s, id);
    e.sets[i].r = numOr(readRow(`[data-c="${id}:${i}"]`) ?? e.sets[i].r); e.sets[i].done = !e.sets[i].done;
    if (e.sets[i].done) { haptic(12); ui.justSet = `[data-a="coreDone"][data-id="${id}"][data-i="${i}"]`; }
    // după testul din seria 1, seriile 2–3 primesc 60% din rezultat
    if (e.test && i === 0 && e.sets[0].done && +e.sets[0].r > 0) {
      const hold = EX[id].kind === 'hold'; const per = Math.max(hold ? 15 : 3, Math.round((+e.sets[0].r * 0.6) / (hold ? 5 : 1)) * (hold ? 5 : 1));
      e.t = per; for (let k = 1; k < e.sets.length; k++) if (!e.sets[k].done) e.sets[k].r = per;
    }
    persist(); render();
    if (e.sets[i].done) startRest(id === 'situp' ? 50 : id === 'pushup' ? 60 : EX[id].kind === 'hold' ? 90 : 75, EX[id].name);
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
    const o = ctxOpts(s); s.run ||= {}; s.run.min = numOr(readRow('[data-f="run.min"]')) || t.min; s.run.reduced = !!(o.deload || o.ready?.zone === 'red'); s.run.mode = t.mode;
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
    const F = DAYS.fri.finisher; const ph = [{ label: 'Pregătește-te', sec: 10, cls: 'rest' }];
    for (let i = 1; i <= 10; i++) ph.push({ label: `Minutul ${i}`, sec: 60, cls: i % 2 ? 'work' : 'gold', sub: i % 2 ? F.odd : F.even });
    runPhases('Power Finisher', ph, { onDone: (ok) => { if (ok) { const s = ensureSess(curDay()); s.fin = { ...(s.fin || {}), done: true }; persist(); render(); } } });
  },
  specDone: () => { const s = ensureSess(curDay()); s.spec ||= {}; s.spec.done = !s.spec.done; s.spec.key = document.querySelector('[data-a="specDone"]')?.dataset.v; persist(); render(); },
  drillDone: (el) => { const s = ensureSess(curDay()); const k = el.dataset.v; s.drill ||= {}; const r = (s.drill[k] ||= {}); if (k === 'chipper') { const v = parseTime(readRow(`[data-dt="${k}"]`)); if (v) r.time = v; } r.done = !r.done; persist(); render(); if (r.done) toast(k === 'rope' ? 'Funia: bifat. La 2 sesiuni urci un nivel.' : 'Bifat.'); },
  roundsTimer: (el) => { const n = +el.dataset.v || 3; const ph = [{ label: 'Pregătește-te', sec: 10, cls: 'rest' }]; for (let i = 1; i <= n; i++) { ph.push({ label: `Runda ${i} din ${n}`, sec: 180, cls: 'work', sub: 'Gardă sus, picioarele în mișcare, ritm constant.' }); if (i < n) ph.push({ label: 'Pauză', sec: 60, cls: 'rest' }); } runPhases('Runde', ph); },
  compOpen: () => compSheet(),
  compDel: () => confirmSheet('Ștergi concursul?', 'Planul revine la APEX de bază. Rezultatele testelor rămân.', 'Șterge', () => { st.comp = null; persist(); closeSheet(); render(); toast('Concursul a fost șters.'); }),
  compSave: () => {
    const date = readRow('[data-comp="date"]'); if (!date || date < today()) { toast('Alege o dată din viitor.'); return; }
    const targets = {};
    for (const e of COMP_EVENTS) { if (e.unit === 'lvl') { targets[e.key] = e.def; continue; } const raw = readRow(`[data-comp="${e.key}"]`); targets[e.key] = e.unit === 'time' ? parseTime(raw, TESTS[e.key].dec) : (+numOr(raw) || null); }
    // maximele de acum: devin teste de azi, ca țintele de antrenament să pornească de la ele
    for (const e of COMP_EVENTS) {
      const v = +numOr(readRow(`[data-cmax="${e.key}"]`) ?? ''); if (!v || !TESTS[e.key]) continue;
      const cur = compProgress({ ...st, comp: { date: '2999-01-01' } }).find((x) => x.key === e.key)?.best;
      if (cur === v) continue;
      if (TESTS[e.key].kind === 'rep') { st.tests = st.tests.filter((x) => !(x.ex === e.key && x.date === today())); st.tests.push({ date: today(), ex: e.key, value: v }); }
      else { st.bench = st.bench.filter((x) => !(x.key === e.key && x.date === today())); st.bench.push({ date: today(), key: e.key, value: v }); }
    }
    st.comp = { date, targets }; persist(); closeSheet(); render(); toast(`Concurs setat: ${fmtDate(date)}. Planul s-a adaptat.`);
  },
  finDone: () => { const s = ensureSess(curDay()); s.fin ||= {}; s.fin.done = !s.fin.done; persist(); render(); },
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
    if (!s || (!Object.keys(s.lifts || {}).length && !s.run && !s.thr && !s.cond && !s.fin && !s.rec && !Object.keys(s.core || {}).length && !Object.keys(s.tests || {}).length)) { toast('Notează cel puțin un bloc înainte să finalizezi.'); return; }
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
  deload: () => { const w = weekIndex(st); if (!st.deload.includes(w)) st.deload.push(w); st.deloadSkip = st.deloadSkip.filter((x) => x !== w); persist(); render(); toast('Descărcare activată pentru săptămâna asta.'); },
  undeload: () => { const w = weekIndex(st); st.deload = st.deload.filter((x) => x !== w); if (!st.deloadSkip.includes(w)) st.deloadSkip.push(w); persist(); render(); },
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
  setTog: (el) => { const k = el.dataset.v; st.settings[k] = !st.settings[k]; sound.on = st.settings.sound; sound.vib = st.settings.vibrate; persist(); settingsSheet(); render(); },
  condMode: (el) => { st.settings.condMode = el.dataset.v; ui.condPick = null; persist(); settingsSheet(); render(); },
  export: () => {
    const blob = new Blob([JSON.stringify(st, null, 1)], { type: 'application/json' });
    download(blob, `aquila-backup-${today()}.json`);
  },
  reset: () => {
    if (!confirmReset()) return;
    st = blank(); usePlan(st.settings.plan); sound.on = st.settings.sound; sound.vib = st.settings.vibrate; persist(); closeSheet(); ui.tab = 'azi'; render();
  },
  qSet: (el) => { collectQ(); ui.q[el.dataset.k] = el.dataset.v === 'true' ? true : el.dataset.v === 'false' ? false : el.dataset.v; qRender(); },
  qTog: (el) => { collectQ(); const k = el.dataset.k; const a = new Set(ui.q[k] || []); a.has(el.dataset.v) ? a.delete(el.dataset.v) : a.add(el.dataset.v); ui.q[k] = [...a]; qRender(); },
  qParq: (el) => { collectQ(); ui.q.parq = { ...(ui.q.parq || {}), [el.dataset.k]: el.dataset.v === 'true' }; qRender(); },
  qNext: () => { collectQ(); const err = qValidate(); if (err) { toast(err); return; } ui.qStep = Math.min(2, (ui.qStep || 0) + 1); qRender(); document.querySelector('.qwrap, .sheet')?.scrollIntoView?.({ block: 'start' }); },
  qBack: () => { collectQ(); ui.qStep = Math.max(0, (ui.qStep || 0) - 1); qRender(); },
  qSave: () => { collectQ(); const err = qValidate(); if (err) { toast(err); return; } saveProfile(); },
  profile: () => { ui.qMode = 'sheet'; ui.qStep = 0; ui.q = JSON.parse(JSON.stringify(st.profile || {})); profileSheet(); },
  tendonSet: (el) => { const s = ensureSess(curDay()); s.tendon ||= {}; const v = +el.dataset.v; s.tendon.n = s.tendon.n === v ? v - 1 : v; if (s.tendon.n >= 5) s.tendon.done = true; persist(); render(); if (s.tendon.n === v && v < 5) startRest(120, 'Protocol tendon'); },
  tendonDone: () => { const s = ensureSess(curDay()); s.tendon ||= {}; s.tendon.done = !s.tendon.done; if (s.tendon.done) s.tendon.n = 5; persist(); render(); },
  tendonTimer: () => { const ph = []; for (let set = 1; set <= 5; set++) { for (let r = 1; r <= 4; r++) { ph.push({ label: `Seria ${set} · contracția ${r}`, sec: 3, cls: 'work', sub: '~90% din efort, fără durere peste 3/10' }); if (r < 4) ph.push({ label: 'Relaxează', sec: 3, cls: 'rest' }); } if (set < 5) ph.push({ label: 'Pauză', sec: 120, cls: 'rest' }); } runPhases('Protocol tendon', ph, { onDone: () => { const s = ensureSess(curDay()); s.tendon = { n: 5, done: true }; persist(); render(); } }); },
  planSet: (el) => { st.settings.plan = el.dataset.v; usePlan(st.settings.plan); persist(); settingsSheet(); render(); toast(`Plan activ: ${PLANS[st.settings.plan].name}`); },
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
    f.text().then((txt) => { try { const d = JSON.parse(txt); if (!d.v || !Array.isArray(d.sessions)) throw new Error(); st = migrate(d); usePlan(st.settings.plan); sound.on = st.settings.sound; sound.vib = st.settings.vibrate; persist(); closeSheet(); render(); toast('Backup importat.'); } catch { toast('Fișierul nu e un backup HYBRID valid.'); } });
    return;
  }
  if (t.dataset.l) {
    const [id, i, k] = t.dataset.l.split(':'); const s = ensureSess(curDay()); const e2 = liftEntry(s, id);
    e2.sets[+i][k] = numOr(t.value);
    // greutatea scrisă la o serie se propagă la seriile următoare încă nefăcute
    if (k === 'w') for (let j = +i + 1; j < e2.sets.length; j++) if (!e2.sets[j].done) { e2.sets[j].w = numOr(t.value); const inp = document.querySelector(`[data-l="${id}:${j}:w"]`); if (inp) inp.value = t.value; }
    persist(); return;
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
ui.open.add(DAYS[todayKey()].run ? 'run' : DAYS[todayKey()].threshold ? 'thr' : DAYS[todayKey()].lifts ? 'lifts' : 'rec');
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
