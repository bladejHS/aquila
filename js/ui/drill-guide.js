// The "Cum se face" panel of a drill: a top-down footwork map that plays by itself or goes step by step,
// the key positions as stills, numbered steps and mistakes. Data in js/data/drill-guide.js.
import { DRILL_GUIDE } from '../data/drill-guide.js';
import { figureFrame } from './figures.js';

const STEP_S = 1.1;
// a sole, toes up (wider at the front), so the map shows which way the foot points
const SOLE = 'M0 -11.5C5.4 -11.5 7.4 -6.5 6.6 -1C6 3.5 4.4 7 4 9.5C3.6 11.6 -3.6 11.6 -4 9.5C-4.4 7 -6 3.5 -6.6 -1C-7.4 -6.5 -5.4 -11.5 0 -11.5Z';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const n1 = (v) => (Math.round(v * 10) / 10).toString();

export const hasGuide = (k) => k in DRILL_GUIDE;
export const guideSteps = (k) => DRILL_GUIDE[k]?.map?.items.length || 0;

function base(M) {
  if (M.base === 'ladder') {
    const w = 52; const x0 = 40; const out = [];
    out.push(`<rect x="${x0}" y="38" width="${w * M.squares}" height="54" rx="3" class="dg-lad"/>`);
    for (let i = 1; i < M.squares; i++) out.push(`<path d="M${x0 + w * i} 38V92" class="dg-lad"/>`);
    for (let i = 0; i < M.squares; i++) out.push(`<text x="${x0 + w * i + w / 2}" y="129" class="dg-sq">pătratul ${i + 1}</text>`);
    return out.join('');
  }
  if (M.base === 'line') return '<path d="M150 14V116" class="dg-tape"/><text x="154" y="124" class="dg-lbl">linia</text>';
  if (M.base === 'cones') {
    const xs = [40, 150, 260];
    return xs.map((x) => `<path d="M${x} 40V112" class="dg-dash"/><path d="M${x - 6} 124L${x} 113L${x + 6} 124Z" class="dg-cone"/>`).join('')
      + '<text x="95" y="30" class="dg-lbl" text-anchor="middle">5 m</text><text x="205" y="30" class="dg-lbl" text-anchor="middle">5 m</text>';
  }
  return '';
}

function foot(it, cls) {
  const filled = it.f === 'S';
  return `<g class="${cls}" transform="translate(${it.x} ${it.y}) rotate(${it.r ?? 0})"><path d="${SOLE}" class="${filled ? 'dg-fs' : 'dg-fd'}"/><text y="3.5" transform="rotate(${-(it.r ?? 0)})" class="${filled ? 'dg-ts' : 'dg-td'}">${it.f}</text></g>`;
}

function item(it, i) {
  if (it.seg) {
    const [a, b, y] = it.seg; const s = Math.sign(b - a);
    return `<path d="M${a} ${y}H${b - s * 2}" class="dg-run"/><path d="M${b} ${y}l${-s * 9} -5v10z" class="dg-head"/>`
      + `<text x="${a + (b - a) * 0.35}" y="${y - 5}" class="dg-num">${i + 1}</text>`;
  }
  if (it.dot) return `<circle cx="${it.x}" cy="${it.y}" r="5" class="dg-dot"/><text x="${it.x + (it.x > 200 ? -12 : 12)}" y="${it.y + 4}" class="dg-num">${i + 1}</text>`;
  const side = Math.abs(it.r ?? 0) > 45;
  return `${foot(it, '')}<text x="${side ? it.x - 17 : it.x}" y="${side ? it.y + 4 : it.y - 15}" class="dg-num">${i + 1}</text>`;
}

/** The map: n = null plays the steps by themselves; n = 1..N shows the first n, the n-th lit. */
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function guideMap(k, n = null) {
  const M = DRILL_GUIDE[k]?.map; if (!M) return '';
  if (n == null && still()) n = M.items.length;
  const N = M.items.length; const parts = [base(M)];
  if (M.cone) parts.push(`<path d="M${M.cone[0] - 6} ${M.cone[1] + 10}L${M.cone[0]} ${M.cone[1] - 2}L${M.cone[0] + 6} ${M.cone[1] + 10}Z" class="dg-cone"/>`);
  if (M.arc) parts.push(`<path d="M${M.arc[0]} ${M.arc[1] - 16}Q150 ${M.arc[1] - 70} ${300 - M.arc[0]} ${M.arc[1] - 16}" class="dg-dash"/>`);
  for (const l of M.labels ?? []) parts.push(`<text x="${l.x}" y="${l.y}" class="dg-lbl" text-anchor="${l.a || 'start'}">${esc(l.t)}</text>`);
  for (const s of M.start ?? []) parts.push(`<g opacity=".28">${foot(s, '')}</g>`);
  const T = (N + 1.6) * STEP_S;
  M.items.forEach((it, i) => {
    if (n == null) {
      const t = (x) => Math.min(1, Math.max(0, x)).toFixed(4);
      const a = (i * STEP_S) / T; const b = ((i + 1) * STEP_S) / T; const e = ((N + 1.2) * STEP_S) / T;
      parts.push(`<g opacity="0"><animate attributeName="opacity" values="0;0;1;1;.42;.42;0" keyTimes="0;${t(a - 0.002)};${t(a)};${t(b - 0.002)};${t(b)};${t(e)};1" dur="${n1(T)}s" repeatCount="indefinite"/>${item(it, i)}</g>`);
    } else if (i < n) parts.push(`<g class="${i === n - 1 ? 'dg-now' : 'dg-was'}">${item(it, i)}</g>`);
  });
  return `<svg viewBox="0 0 300 130" class="dg-svg" role="img" aria-label="Pașii văzuți de sus">${parts.join('')}</svg>`;
}

export function guideCaption(k, n) {
  const M = DRILL_GUIDE[k]?.map; if (!M) return '';
  if (n == null && still()) n = M.items.length;
  if (n == null) return `Se redă singur, ${M.items.length} pași. Apasă › ca să mergi pas cu pas.`;
  const i = Math.min(M.items.length, Math.max(1, n));
  return `Pasul ${i} din ${M.items.length}: ${M.items[i - 1].c}.`;
}

/** The whole panel; `n` is the step chosen with the arrows, `open` keeps it open across renders. */
export function guideHtml(k, name, n = null, open = false) {
  const G = DRILL_GUIDE[k]; if (!G) return '';
  const fig = `drill:${k}`;
  const map = G.map ? `<figure class="dg-map"><div class="dg-box" data-dgmap="${k}">${guideMap(k, n)}</div>
      <figcaption class="dg-cap" data-dgcap="${k}" aria-live="polite">${esc(guideCaption(k, n))}</figcaption>
      <div class="dg-ctl"><button class="btn sm" data-a="dgStep" data-v="${k}" data-d="-1" aria-label="Pasul anterior">‹</button><button class="btn sm grow" data-a="dgStep" data-v="${k}" data-d="0">Redă singur</button><button class="btn sm" data-a="dgStep" data-v="${k}" data-d="1" aria-label="Pasul următor">›</button></div>
      <p class="hint">Văzut de sus. <b>S</b> plin = piciorul stâng, <b>D</b> contur = piciorul drept. ${esc(G.map.dir)}</p></figure>` : '';
  const frames = (G.frames || []).map((c, i) => `<li><div class="dg-fr" aria-hidden="true">${figureFrame(fig, i)}</div><span><b>${i + 1}</b> ${esc(c)}</span></li>`).join('');
  return `<details class="dg" data-dg="${k}" ${open ? 'open' : ''}><summary>Cum se face, pas cu pas</summary>
    <p class="dg-need"><b>Ai nevoie de:</b> ${esc(G.need)}</p>
    ${map}
    ${frames ? `<h5 class="dg-h">Pozițiile, în ordine</h5><ol class="dg-frames">${frames}</ol>` : ''}
    <h5 class="dg-h">Cum faci ${esc(name.toLowerCase())}</h5><ol class="dg-steps">${G.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
    <h5 class="dg-h">Greșeli de evitat</h5><ul class="bul">${G.mistakes.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></details>`;
}
