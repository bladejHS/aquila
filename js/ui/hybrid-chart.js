// Strength against endurance, week by week, with magnetic scrubbing: the cursor snaps to the nearest week.
import { haptic, tweenText } from './fx.js';
import { fmtDate } from '../engine/util.js';

const W = 320; const H = 150; const PAD = { l: 6, r: 10, t: 14, b: 22 };
const sign = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(Math.round(v * 10) / 10).toString().replace('.', ',')}%`;

function geometry(pts) {
  const vals = pts.flatMap((p) => [p.s, p.e]).filter((v) => v != null);
  let lo = Math.min(0, ...vals); let hi = Math.max(1, ...vals);
  const pad = (hi - lo) * 0.18; lo -= pad; hi += pad;
  const x = (i) => PAD.l + (pts.length < 2 ? 0.5 : i / (pts.length - 1)) * (W - PAD.l - PAD.r);
  const y = (v) => PAD.t + (1 - (v - lo) / (hi - lo)) * (H - PAD.t - PAD.b);
  return { x, y };
}
/** A smooth curve through the points (Catmull-Rom as cubic Bézier). */
function smooth(p) {
  if (p.length < 2) return '';
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i]; const b = p[i]; const c = p[i + 1]; const e = p[i + 2] || c;
    d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return d;
}
const line = (pts, key, g) => pts.map((p, i) => (p[key] == null ? null : [g.x(i), g.y(p[key])])).filter((v) => v !== null);
const lastOf = (pts, key) => [...pts].reverse().find((p) => p[key] != null)?.[key] ?? null;

export function hybridChart(pts) {
  if (pts.length < 2) return `<p class="empty">Graficul apare după ce ai maxime estimate sau wați la 4×4 în cel puțin două săptămâni. Se completează singur din sesiuni.</p>`;
  const g = geometry(pts);
  const s = line(pts, 's', g); const e = line(pts, 'e', g);
  const sd = smooth(s); const ed = smooth(e);
  const area = s.length > 1 ? `${sd}L${s.at(-1)[0].toFixed(1)} ${H - PAD.b}L${s[0][0].toFixed(1)} ${H - PAD.b}Z` : '';
  const areaE = e.length > 1 ? `${ed}L${e.at(-1)[0].toFixed(1)} ${H - PAD.b}L${e[0][0].toFixed(1)} ${H - PAD.b}Z` : '';
  const ls = lastOf(pts, 's'); const le = lastOf(pts, 'e');
  const last = pts.length - 1;
  return `<div class="hc" data-n="${pts.length}">
    <div class="hc-k s"><b>FORȚĂ</b><span>(MAXIM <em data-hc="s" data-v="${ls ?? 0}">${ls == null ? '—' : sign(ls)}</em>)</span></div>
    <svg class="hc-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Progresia forței și a anduranței">
      <defs><linearGradient id="hcS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C2C5CA" stop-opacity=".16"/><stop offset="1" stop-color="#C2C5CA" stop-opacity="0"/></linearGradient>
      <linearGradient id="hcE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8C8F94" stop-opacity=".12"/><stop offset="1" stop-color="#8C8F94" stop-opacity="0"/></linearGradient></defs>
      ${areaE ? `<path d="${areaE}" fill="url(#hcE)"/>` : ''}${area ? `<path d="${area}" fill="url(#hcS)"/>` : ''}
      ${ed ? `<path class="hc-e ln" pathLength="1" d="${ed}"/>` : ''}${sd ? `<path class="hc-s ln" pathLength="1" d="${sd}"/>` : ''}
      <line class="hc-cur" x1="${g.x(last)}" x2="${g.x(last)}" y1="${PAD.t - 6}" y2="${H - PAD.b}"/>
      ${ls != null ? `<circle class="hc-ds" r="4" cx="${g.x(last)}" cy="${g.y(pts[last].s ?? ls)}"/>` : ''}${le != null ? `<circle class="hc-de" r="4" cx="${g.x(last)}" cy="${g.y(pts[last].e ?? le)}"/>` : ''}
      <rect class="hc-hit" x="0" y="0" width="${W}" height="${H}" fill="transparent"/>
    </svg>
    <div class="hc-k e"><b>ANDURANȚĂ</b><span>(4×4 <em data-hc="e" data-v="${le ?? 0}">${le == null ? '—' : sign(le)}</em>)</span></div>
    <p class="hc-w">${fmtDate(pts[last].date)}</p></div>`;
}

export function bindHybridChart(root, pts) {
  const svg = root.querySelector('.hc-svg'); if (!(svg instanceof SVGSVGElement) || pts.length < 2) return;
  const g = geometry(pts);
  const cur = svg.querySelector('.hc-cur'); const ds = svg.querySelector('.hc-ds'); const de = svg.querySelector('.hc-de');
  const ks = root.querySelector('[data-hc="s"]'); const ke = root.querySelector('[data-hc="e"]'); const wk = root.querySelector('.hc-w');
  let idx = pts.length - 1;
  // carry the last known value forward so the dot never jumps to the axis on a week without a new test
  const held = (key) => { let v = null; return pts.map((p) => (v = p[key] ?? v)); };
  const hs = held('s'); const he = held('e');
  const show = (i) => {
    if (i === idx) return; idx = i; haptic(5);
    const x = String(g.x(i));
    cur?.setAttribute('x1', x); cur?.setAttribute('x2', x);
    if (ds && hs[i] != null) { ds.setAttribute('cx', x); ds.setAttribute('cy', String(g.y(hs[i]))); }
    if (de && he[i] != null) { de.setAttribute('cx', x); de.setAttribute('cy', String(g.y(he[i]))); }
    if (ks instanceof HTMLElement && hs[i] != null) tweenText(ks, hs[i], sign);
    if (ke instanceof HTMLElement && he[i] != null) tweenText(ke, he[i], sign);
    if (wk) wk.textContent = fmtDate(pts[i].date);
  };
  const at = (ev) => {
    const r = svg.getBoundingClientRect();
    const fx = ((ev.clientX - r.left) / r.width) * W;
    const k = (fx - PAD.l) / (W - PAD.l - PAD.r);
    show(Math.max(0, Math.min(pts.length - 1, Math.round(k * (pts.length - 1)))));
  };
  svg.addEventListener('pointerdown', (ev) => { svg.setPointerCapture(ev.pointerId); root.classList.add('scrub'); at(ev); });
  svg.addEventListener('pointermove', (ev) => { if (ev.buttons || ev.pointerType !== 'mouse') at(ev); });
  const end = () => root.classList.remove('scrub');
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
}
