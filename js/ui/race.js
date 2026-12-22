// Playerul de cursă: un pas pe rând, ceasul cursei, split-uri. Închis, cursa continuă (timestamp-uri) și o reiei din Provocări.
// A run can carry its own stations (`def`): the contest program's circuit and chain use the same screen.
import { raceById, LEVEL_NAMES } from '../data/races.js';
import { advance, back, bestTime, elapsed, pause, resume, segElapsed, raceTime } from '../engine/challenges.js';
import { esc, iso } from '../engine/util.js';
import { beep, buzz } from './timer.js';

let cur = null;

export function openRace(app) {
  const run = app.st.race; if (!run) return;
  const r = run.def || raceById(run.ev); const level = r?.levels[run.lvl];
  if (!level) { app.st.race = null; app.persist(); return; }
  close();
  const el = document.createElement('div'); el.className = 'timer race'; el.setAttribute('role', 'dialog');
  document.getElementById('overlay').appendChild(el);
  const me = { el, run, r, level, result: null, t: 0, confirmQuit: 0 };
  cur = me;

  const finish = () => {
    clearInterval(me.t);
    const dur = run.splits.reduce((s, x) => s + x, 0);
    const pb = bestTime(app.st, run.ev, run.lvl);
    const bestRun = app.st.races.filter((e) => e.ev === run.ev && e.lvl === run.lvl).sort((a, b) => a.dur - b.dur)[0];
    app.st.races.push({ date: iso(), ev: run.ev, lvl: run.lvl, name: `${r.name}: ${level.name}`, dur, splits: [...run.splits] });
    app.st.race = null; app.onRace?.(run, dur); app.persist();
    me.result = { dur, pb, splits: [...run.splits], best: bestRun?.splits };
    beep(1318, 0.6); buzz([300, 120, 300]);
    draw(); app.render();
  };
  const step = (sec) => {
    advance(run, Date.now(), sec);
    if (run.i >= level.segs.length) return finish();
    app.persist(); beep(1046, 0.35); buzz(250); draw();
  };
  // pașii cronometrați care s-au terminat cât aplicația a fost închisă
  for (;;) {
    const s = level.segs[run.i]?.sec;
    if (!s || segElapsed(run, Date.now()) < s) break;
    advance(run, Date.now(), s);
    if (run.i >= level.segs.length) { finish(); break; }
  }

  function draw() {
    const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    if (me.result) {
      const { dur, pb, splits, best } = me.result;
      const rows = splits.map((s, i) => {
        const p = best?.[i]; const d = p ? s - p : 0;
        return `<li><b>${esc(level.segs[i].name)}</b><span>${raceTime(s)}${p ? ` <em class="${d <= 0 ? 'faster' : 'slower'}">${d <= 0 ? '−' : '+'}${raceTime(Math.abs(d))}</em>` : ''}</span></li>`;
      }).join('');
      el.innerHTML = `<div class="tt"><h3>${esc(r.name)} · ${esc(level.name)}</h3><button class="iconbtn" data-r="close" aria-label="Închide">${X}</button></div>
        <div class="race-done"><h1>Finish.</h1><p class="lead">${raceTime(dur)}${pb === undefined ? ' — primul tău timp la acest nivel.' : dur < pb ? ` — record nou. Înainte: ${raceTime(pb)}.` : `. Recordul rămâne ${raceTime(pb)}.`}</p>
        <ul class="splits">${rows}</ul><button class="btn pri wide mt16" data-r="close">Închide</button></div>`;
      return;
    }
    const seg = level.segs[run.i]; const next = level.segs[run.i + 1];
    const paused = run.pausedAt !== null; const now = Date.now();
    const left = seg.sec ? Math.max(0, seg.sec - segElapsed(run, now)) : segElapsed(run, now);
    el.innerHTML = `<div class="tt"><h3>${esc(r.name)} · ${esc(level.name)}</h3><button class="iconbtn" data-r="close" aria-label="Închide (cursa continuă)">${X}</button></div>
      <div class="mid">
        <div class="bar"><i style="width:${((run.i / level.segs.length) * 100).toFixed(1)}%"></i></div>
        <p class="sub">Pasul ${run.i + 1} din ${level.segs.length} · timp total <b id="ra-t">${raceTime(elapsed(run, now))}</b></p>
        <div class="phase ${seg.rest ? 'rest' : paused ? 'gold' : 'work'}">${esc(seg.name)}</div>
        ${seg.detail ? `<div class="sub">${esc(seg.detail)}</div>` : ''}
        <div class="clock" id="ra-s">${raceTime(Math.ceil(left))}</div>
        ${seg.alt ? `<div class="sub">${esc(seg.alt)}</div>` : ''}
        <div class="next">${next ? `Urmează: ${esc(next.name)}${next.detail ? `, ${esc(next.detail)}` : ''}` : 'Ultimul pas'}</div>
        ${seg.sec ? '' : '<button class="big-tap" data-r="next">Gata</button>'}
      </div>
      <div class="ctrls"><button class="btn" data-r="back">Înapoi</button><button class="btn pri" data-r="pause">${paused ? 'Continuă' : 'Pauză'}</button><button class="btn danger" data-r="quit">${me.confirmQuit && Date.now() - me.confirmQuit < 4000 ? 'Sigur?' : 'Abandon'}</button></div>`;
  }
  const tick = () => {
    if (me.result) return;
    const seg = level.segs[run.i]; const now = Date.now(); const s = segElapsed(run, now);
    const t = document.getElementById('ra-t'); if (t) t.textContent = raceTime(elapsed(run, now));
    const c = document.getElementById('ra-s'); if (c) c.textContent = raceTime(Math.ceil(seg.sec ? Math.max(0, seg.sec - s) : s));
    if (seg.sec && run.pausedAt === null) {
      const left = seg.sec - s;
      if (left <= 3 && left > 0 && Math.ceil(left) !== me.lastBeep) { me.lastBeep = Math.ceil(left); beep(740, 0.1); }
      if (s >= seg.sec) step(seg.sec);
    }
  };
  el.addEventListener('click', (e) => {
    const a = e.target.closest('[data-r]')?.dataset.r; if (!a) return;
    const now = Date.now();
    if (a === 'close') { close(); app.render(); }
    if (a === 'next') step();
    if (a === 'pause') { if (run.pausedAt === null) pause(run, now); else resume(run, now); app.persist(); draw(); }
    if (a === 'back') { back(run, now, !!level.segs[run.i - 1]?.sec); app.persist(); draw(); }
    if (a === 'quit') {
      if (me.confirmQuit && now - me.confirmQuit < 4000) { app.st.race = null; app.persist(); close(); app.render(); app.toast('Cursă abandonată. Timpul nu s-a salvat.'); }
      else { me.confirmQuit = now; draw(); }
    }
  });
  if (!me.result) { draw(); me.t = setInterval(tick, 250); }
}

export function close() {
  if (!cur) return;
  clearInterval(cur.t); cur.el.remove(); cur = null;
}
export { LEVEL_NAMES };
