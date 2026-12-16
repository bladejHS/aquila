// Inline timers (2026-12-16, the athlete: "adaugă un timer, dar să fie acolo în exercițiu"). A timer lives inside its
// exercise card: the whole plan as a strip of segments, the current phase, a big clock, what comes next.
// Time is read from the wall clock, so a locked phone or a re-render never loses it; the state is kept in
// localStorage per timer and dropped when the plan behind it changes.
import { fmtTime, esc } from '../engine/util.js';
import { beep, buzz, unlockAudio } from './timer.js';

const KEY = 'hybrid:itimers';
const plans = new Map();
const lastIdx = new Map();
let saved = read();
let wake = null;

function read() { try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; } }
const write = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* full storage: the timer still runs */ } };
const sig = (phases) => phases.map((p) => `${p.label}:${p.sec}`).join('|');
const total = (phases) => phases.reduce((a, p) => a + p.sec, 0);
const elapsedOf = (s) => (!s ? 0 : s.pausedAt != null ? s.pausedAt : (Date.now() - s.t0) / 1000);

function where(phases, el) {
  let acc = 0;
  for (let i = 0; i < phases.length; i++) {
    if (el < acc + phases[i].sec) return { i, left: acc + phases[i].sec - el, into: el - acc, start: acc };
    acc += phases[i].sec;
  }
  return { i: phases.length, left: 0, into: 0, start: acc };
}

function stateOf(key) {
  const plan = plans.get(key); const s = saved[key];
  if (!plan) return null;
  const tot = total(plan.phases);
  const el = Math.min(tot, elapsedOf(s));
  const w = where(plan.phases, el);
  const mode = !s ? 'idle' : w.i >= plan.phases.length ? 'done' : s.pausedAt != null ? 'paused' : 'run';
  return { plan, s, el, tot, w, mode };
}

const ICON = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
  skip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l7 6-7 6M17 6v12"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6l-7 6 7 6M7 6v12"/></svg>',
  reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5"/></svg>',
};

function inner(key) {
  const S = stateOf(key); if (!S) return '';
  const { plan, el, tot, w, mode } = S; const ph = plan.phases;
  const cur = ph[Math.min(w.i, ph.length - 1)]; const nx = ph[w.i + 1];
  const segs = ph.map((p, i) => `<i class="s-${p.cls || 'easy'}${i < w.i ? ' past' : ''}${i === w.i && mode !== 'idle' ? ' now' : ''}" style="flex:${p.sec}"></i>`).join('');
  const clock = mode === 'idle' ? fmtTime(tot) : mode === 'done' ? '0:00' : fmtTime(Math.ceil(w.left));
  const label = mode === 'idle' ? (plan.title || 'Cronometru') : mode === 'done' ? 'Gata' : cur.label;
  const sub = mode === 'idle' ? `${ph.length} ${ph.length === 1 ? 'fază' : 'faze'} · ${fmtTime(tot)} în total` : mode === 'done' ? 'Ai terminat tot planul.' : cur.sub || '';
  const next = mode === 'run' || mode === 'paused' ? (nx ? `Urmează: ${nx.label} · ${fmtTime(nx.sec)}` : 'Ultima fază') : '';
  const fig = (mode === 'run' || mode === 'paused') && cur.fig ? `<div class="it-fig">${cur.fig}</div>` : '';
  const btn = (act, icon, txt, cls = '') => `<button class="it-b ${cls}" data-ita="${act}" data-itk="${esc(key)}" aria-label="${txt}">${icon}<span>${txt}</span></button>`;
  const ctrls = mode === 'idle' ? btn('start', ICON.play, 'Pornește', 'pri')
    : mode === 'run' ? `${btn('back', ICON.back, 'Înapoi')}${btn('pause', ICON.pause, 'Pauză', 'pri')}${btn('skip', ICON.skip, 'Sari')}`
    : mode === 'paused' ? `${btn('reset', ICON.reset, 'De la capăt')}${btn('resume', ICON.play, 'Continuă', 'pri')}${btn('skip', ICON.skip, 'Sari')}`
    : btn('reset', ICON.reset, 'Din nou');
  return `<div class="it-segs" aria-hidden="true">${segs}<b class="it-fill" style="width:${((el / tot) * 100).toFixed(2)}%"></b></div>
    ${fig}<div class="it-main"><div class="it-txt"><span class="it-lbl ${mode === 'run' || mode === 'paused' ? `l-${cur.cls || 'easy'}` : ''}">${esc(label)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</div><b class="it-clock" role="timer">${clock}</b></div>
    ${next ? `<p class="it-next">${esc(next)}</p>` : ''}<div class="it-ctrls">${ctrls}</div>`;
}

/** The markup for a timer inside a card; `phases` = [{ label, sec, cls: work|rest|easy, sub?, fig? }]. */
export function itimer(key, phases, opts = {}) {
  if (!phases?.length) return '';
  plans.set(key, { phases, title: opts.title });
  const s = saved[key];
  if (s && s.sig !== sig(phases)) { delete saved[key]; write(); }
  const S = stateOf(key);
  lastIdx.set(key, S.w.i);
  return `<div class="itimer ${S.mode}" data-it="${esc(key)}">${inner(key)}</div>`;
}

function paint(key, full) {
  const S = stateOf(key); if (!S) return;
  for (const el of document.querySelectorAll(`.itimer[data-it="${CSS.escape(key)}"]`)) {
    el.className = `itimer ${S.mode}`;
    if (full) { el.innerHTML = inner(key); continue; }
    const c = el.querySelector('.it-clock'); if (c) c.textContent = S.mode === 'done' ? '0:00' : fmtTime(Math.ceil(S.w.left));
    const f = el.querySelector('.it-fill'); if (f) f.style.width = `${((S.el / S.tot) * 100).toFixed(2)}%`;
  }
}

function act(kind, key) {
  const plan = plans.get(key); if (!plan) return;
  const s = saved[key]; const now = Date.now();
  unlockAudio();
  if (kind === 'start') { saved[key] = { sig: sig(plan.phases), t0: now, pausedAt: null }; beep(1046, 0.25); buzz(60); }
  else if (kind === 'pause' && s) s.pausedAt = elapsedOf(s);
  else if (kind === 'resume' && s) { s.t0 = now - s.pausedAt * 1000; s.pausedAt = null; }
  else if (kind === 'reset') delete saved[key];
  else if ((kind === 'skip' || kind === 'back') && s) {
    const el = elapsedOf(s); const w = where(plan.phases, el);
    let to;
    if (kind === 'skip') to = Math.min(total(plan.phases), w.start + plan.phases[Math.min(w.i, plan.phases.length - 1)].sec);
    else to = w.into > 3 || w.i === 0 ? w.start : where(plan.phases, Math.max(0, w.start - 0.01)).start;
    if (s.pausedAt != null) s.pausedAt = to; else s.t0 = now - to * 1000;
  }
  write();
  lastIdx.set(key, stateOf(key).w.i);
  paint(key, true);
  keepAwake();
}

async function keepAwake() {
  const running = Object.keys(saved).some((k) => stateOf(k)?.mode === 'run');
  try {
    if (running && !wake && navigator.wakeLock) wake = await navigator.wakeLock.request('screen');
    if (!running && wake) { await wake.release(); wake = null; }
  } catch { wake = null; }
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-ita]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  act(b.dataset.ita, b.dataset.itk);
}, true);

let lastSec = new Map();
setInterval(() => {
  for (const key of Object.keys(saved)) {
    const S = stateOf(key); if (!S || S.mode !== 'run' && S.mode !== 'done') continue;
    const prev = lastIdx.get(key);
    if (prev !== S.w.i) {
      lastIdx.set(key, S.w.i);
      if (S.mode === 'done') { beep(1318, 0.5); buzz([300, 100, 300, 100, 300]); }
      else { const p = S.plan.phases[S.w.i]; beep(p.cls === 'work' ? 1046 : 660, 0.35); buzz([200, 80, 200]); }
      paint(key, true); keepAwake(); continue;
    }
    if (S.mode !== 'run') continue;
    const sec = Math.ceil(S.w.left);
    if (sec !== lastSec.get(key) && sec <= 3 && sec > 0) beep(740, 0.1);
    lastSec.set(key, sec);
    paint(key, false);
  }
}, 250);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { keepAwake(); for (const k of Object.keys(saved)) paint(k, true); } });
