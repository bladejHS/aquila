// Cronometre: overlay pe faze (prag, 4×4, EMOM, încălzire), AMRAP cu numărător, Engine Builder cu split-uri, și pauza dintre serii.
import { fmtTime, esc } from '../engine/util.js';

let audio;
let wake;
export const sound = { on: true, vib: true };

function ctx() { audio ||= new (window.AudioContext || window.webkitAudioContext)(); return audio; }
// Safari pornește AudioContext-ul doar dintr-o atingere: îl deblocăm la fiecare start de cronometru și la revenirea în aplicație.
export function unlockAudio() { try { const a = ctx(); if (a.state !== 'running') a.resume(); } catch { /* fără audio */ } }
document.addEventListener('visibilitychange', () => { if (!document.hidden && audio && audio.state !== 'running') audio.resume().catch(() => {}); });
// actualizează doar textul ceasului și bara, fără să refacă butoanele (atingerile nu se mai pierd)
const setClock = (el, sec) => { const c = el.querySelector('.clock'); if (c) c.textContent = fmtTime(sec); };
// sunet scurt de notificare: trei note de clopoțel, cristaline, ~0,6 s (sintetizat, fără fișier audio)
export function chime() {
  if (!sound.on) return false;
  try {
    const a = ctx(); if (a.state !== 'running') return false;
    const t0 = a.currentTime + 0.02; const out = a.createGain(); out.gain.value = 0.22; out.connect(a.destination);
    [[1318.5, 0], [1046.5, 0.11], [1568, 0.22]].forEach(([f, d]) => {
      for (const [mul, lvl, type] of [[1, 1, 'sine'], [2, 0.18, 'sine'], [3, 0.06, 'triangle']]) {
        const o = a.createOscillator(); const g = a.createGain(); o.type = type; o.frequency.value = f * mul;
        const t = t0 + d; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(lvl, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
        o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.5);
      }
    });
    return true;
  } catch { return false; }
}
export function beep(freq = 880, dur = 0.12, gain = 0.25) {
  if (!sound.on) return;
  try {
    const a = ctx(); const o = a.createOscillator(); const g = a.createGain();
    o.frequency.value = freq; o.type = 'sine'; g.gain.value = gain;
    o.connect(g); g.connect(a.destination);
    const t = a.currentTime; g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t); o.stop(t + dur + 0.02);
  } catch { /* fără audio */ }
}
export const buzz = (p) => { if (sound.vib && navigator.vibrate) navigator.vibrate(p); };
async function lock() { try { wake = await navigator.wakeLock?.request('screen'); } catch { /* opțional */ } }
function unlock() { try { wake?.release(); } catch { /* */ } wake = null; }

const host = () => document.getElementById('overlay');

/* ───── overlay pe faze ───── */
// phases: [{ label, sec, cls: 'work'|'rest'|'easy'|'gold', sub, fig?: svg html (Sunday moves), breath?: 'in'|'hold'|'out'|'wh'|'hold-empty' }]
export function runPhases(title, phases, { onDone, onTick } = {}) {
  unlockAudio();
  let i = 0; let left = phases[0].sec; let paused = false; let last = Date.now(); let raf;
  const total = phases.reduce((a, p) => a + p.sec, 0);
  let elapsed = 0;
  lock();
  const el = document.createElement('div');
  el.className = 'timer'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', title);
  host().appendChild(el);
  const draw = () => {
    const p = phases[i]; const nx = phases[i + 1];
    el.innerHTML = `
      <div class="tt"><h3>${esc(title)}</h3><button class="iconbtn" data-x="close" aria-label="Închide">${X}</button></div>
      <div class="mid">
        ${p.fig ? `<div class="tfig">${p.fig}</div>` : ''}${p.breath ? `<div class="bcirc ${p.breath}" style="--s:${p.sec}s" aria-hidden="true"><i></i></div>` : ''}
        <div class="phase ${p.cls || ''}">${esc(p.label)}</div>
        <div class="clock" aria-live="off">${fmtTime(left)}</div>
        ${p.sub ? `<div class="sub">${esc(p.sub)}</div>` : ''}
        <div class="bar"><i style="width:${(elapsed / total) * 100}%"></i></div>
        <div class="next">${nx ? `Urmează: ${esc(nx.label)} · ${fmtTime(nx.sec)}` : 'Ultima fază'}</div>
      </div>
      <div class="ctrls">
        <button class="btn" data-x="back">Înapoi</button>
        <button class="btn pri" data-x="pause">${paused ? 'Continuă' : 'Pauză'}</button>
        <button class="btn" data-x="skip">Sari</button>
      </div>`;
  };
  const next = () => {
    i++;
    if (i >= phases.length) { finish(true); return; }
    left = phases[i].sec; beep(phases[i].cls === 'work' ? 1046 : 660, 0.35); buzz([200, 80, 200]);
  };
  const tick = () => {
    const now = Date.now(); const dt = (now - last) / 1000; last = now;
    if (!paused) {
      const before = Math.ceil(left);
      left -= dt; elapsed += dt;
      const after = Math.ceil(left);
      if (after !== before && after <= 3 && after > 0) beep(740, 0.1);
      const pi = i;
      // timpul trecut peste finalul fazei (ex. telefon blocat) se mută în fazele următoare
      while (left <= 0 && i < phases.length) { const over = -left; next(); if (i < phases.length) left -= over; }
      onTick?.(i, left);
      if (i < phases.length) {
        if (i !== pi) draw();
        else { setClock(el, left); const b = el.querySelector('.bar i'); if (b) b.style.width = `${(elapsed / total) * 100}%`; }
      }
    }
    if (i < phases.length) raf = setTimeout(tick, 250);
  };
  const finish = (complete) => {
    clearTimeout(raf); unlock(); el.remove();
    if (complete) { beep(1318, 0.5); buzz([300, 100, 300, 100, 300]); }
    onDone?.(complete, elapsed);
  };
  el.addEventListener('click', (e) => {
    const x = e.target.closest('[data-x]')?.dataset.x;
    if (x === 'close') finish(false);
    if (x === 'pause') { paused = !paused; draw(); }
    if (x === 'skip') { elapsed += Math.max(0, left); next(); if (i < phases.length) draw(); }
    if (x === 'back') { if (i > 0) { i--; left = phases[i].sec; } else left = phases[0].sec; draw(); }
  });
  draw(); raf = setTimeout(tick, 250);
}

/* ───── AMRAP: cronometru descrescător + numărător de runde ───── */
export function runAmrap(title, sec, stationsText, { onDone } = {}) {
  unlockAudio();
  let left = sec; let rounds = 0; let last = Date.now(); let paused = false; let raf;
  lock();
  const el = document.createElement('div'); el.className = 'timer'; host().appendChild(el);
  const draw = () => {
    el.innerHTML = `
      <div class="tt"><h3>${esc(title)}</h3><button class="iconbtn" data-x="close" aria-label="Închide">${X}</button></div>
      <div class="mid">
        <div class="phase work">AMRAP</div>
        <div class="clock">${fmtTime(left)}</div>
        <div class="sub">${esc(stationsText)}</div>
        <div class="counter">${rounds} ${rounds === 1 ? 'rundă' : 'runde'}</div>
        <button class="big-tap" data-x="round">+ Rundă completă</button>
      </div>
      <div class="ctrls"><button class="btn" data-x="minus">− Rundă</button><button class="btn pri" data-x="pause">${paused ? 'Continuă' : 'Pauză'}</button><button class="btn" data-x="end">Termină</button></div>`;
  };
  const tick = () => {
    const now = Date.now(); const dt = (now - last) / 1000; last = now;
    if (!paused) {
      const b = Math.ceil(left); left -= dt; const a = Math.ceil(left);
      if (a !== b && (a === 60 || a === 30)) beep(660, 0.2);
      if (a !== b && a <= 3 && a > 0) beep(740, 0.1);
      if (left <= 0) { end(true); return; }
      setClock(el, left);
    }
    raf = setTimeout(tick, 250);
  };
  const end = (complete) => { clearTimeout(raf); unlock(); el.remove(); if (complete) { beep(1318, 0.6); buzz([300, 100, 300]); } onDone?.(rounds, complete); };
  el.addEventListener('click', (e) => {
    const x = e.target.closest('[data-x]')?.dataset.x;
    if (x === 'round') { rounds++; beep(990, 0.08); buzz(40); draw(); }
    if (x === 'minus') { rounds = Math.max(0, rounds - 1); draw(); }
    if (x === 'pause') { paused = !paused; draw(); }
    if (x === 'end' || x === 'close') end(x === 'end');
  });
  draw(); raf = setTimeout(tick, 250);
}

/* ───── Engine Builder: lucru cronometrat (tap la 250 m) + pauză automată ───── */
export function runEngine(title, rounds, rest, { onDone } = {}) {
  unlockAudio();
  let r = 0; let phase = 'work'; let t0 = Date.now(); let left = rest; let last = Date.now(); let raf;
  const splits = [];
  lock();
  const el = document.createElement('div'); el.className = 'timer'; host().appendChild(el);
  const draw = () => {
    const work = phase === 'work';
    const shown = work ? (Date.now() - t0) / 1000 : left;
    el.innerHTML = `
      <div class="tt"><h3>${esc(title)}</h3><button class="iconbtn" data-x="close" aria-label="Închide">${X}</button></div>
      <div class="mid">
        <div class="phase ${work ? 'work' : 'rest'}">${work ? `Runda ${r + 1}/${rounds} · 250 m` : 'Pauză'}</div>
        <div class="clock">${fmtTime(shown)}</div>
        <div class="sub">${splits.length ? `Split-uri: ${splits.map((s) => fmtTime(s)).join('  ')}` : 'Apasă când termini cei 250 m.'}</div>
        ${work ? '<button class="big-tap" data-x="split">Gata 250 m</button>' : `<div class="next">Următoarea rundă pornește automat</div>`}
      </div>
      <div class="ctrls"><span></span><button class="btn" data-x="end">Termină</button><span></span></div>`;
  };
  const tick = () => {
    const now = Date.now(); const dt = (now - last) / 1000; last = now;
    let changed = false;
    if (phase === 'rest') {
      const b = Math.ceil(left); left -= dt; const a = Math.ceil(left);
      if (a !== b && a <= 3 && a > 0) beep(740, 0.1);
      if (left <= 0) { phase = 'work'; t0 = Date.now(); beep(1046, 0.35); buzz([200, 80, 200]); changed = true; }
    }
    if (changed) draw(); else setClock(el, phase === 'work' ? (Date.now() - t0) / 1000 : left);
    raf = setTimeout(tick, 200);
  };
  const end = (complete) => { clearTimeout(raf); unlock(); el.remove(); onDone?.(splits, complete); };
  el.addEventListener('click', (e) => {
    const x = e.target.closest('[data-x]')?.dataset.x;
    if (x === 'split') {
      splits.push(Math.round((Date.now() - t0) / 1000)); r++; beep(990, 0.1); buzz(60);
      if (r >= rounds) { beep(1318, 0.6); end(true); return; }
      phase = 'rest'; left = rest; draw();
    }
    if (x === 'end') end(splits.length > 0);
    if (x === 'close') end(false);
  });
  draw(); raf = setTimeout(tick, 200);
}

/* ───── pauza dintre serii ───── */
let restT; let restLeft = 0; let restLabel = ''; let restTotal = 1;
export function startRest(sec, label = 'Pauză') {
  unlockAudio();
  restLeft = sec; restTotal = sec; restLabel = label; clearInterval(restT);
  drawRest();
  let last = Date.now();
  restT = setInterval(() => {
    const now = Date.now(); const b = Math.ceil(restLeft); restLeft -= (now - last) / 1000; last = now; const a = Math.ceil(restLeft);
    if (a !== b && a <= 3 && a > 0) beep(740, 0.08);
    if (restLeft <= 0) { beep(1046, 0.35); buzz([200, 80, 200]); stopRest(); return; }
    drawRest();
  }, 250);
}
export function stopRest() { clearInterval(restT); document.querySelector('.restbar')?.remove(); }
function drawRest() {
  let el = document.querySelector('.restbar');
  if (!el) {
    el = document.createElement('div'); el.className = 'restbar'; el.setAttribute('role', 'timer');
    el.addEventListener('click', (e) => {
      const x = e.target.closest('[data-r]')?.dataset.r;
      if (x === 'add') { restLeft += 15; restTotal = Math.max(restTotal, restLeft); }
      if (x === 'skip') stopRest();
    });
    document.body.appendChild(el);
    el.innerHTML = '<svg class="rring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="rr" cx="22" cy="22" r="19" transform="rotate(-90 22 22)"/></svg><div><span></span><div class="num"></div></div><button data-r="add">+15 s</button><button data-r="skip">Gata</button>';
  }
  // doar textul se schimbă; butoanele rămân aceleași, ca atingerile să nu se piardă
  el.querySelector('span').textContent = restLabel;
  el.querySelector('.num').textContent = fmtTime(restLeft);
  const c = 2 * Math.PI * 19; const rr = el.querySelector('.rr'); rr.style.strokeDasharray = c; rr.style.strokeDashoffset = c * (1 - Math.max(0, restLeft) / restTotal);
}

const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
