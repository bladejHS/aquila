// Grafice SVG minimale: linie (progres) și bare (volum săptămânal).
const W = 320, H = 140, P = { l: 30, r: 34, t: 12, b: 22 };

const scale = (vals) => {
  let lo = Math.min(...vals), hi = Math.max(...vals);
  if (lo === hi) { lo -= 1; hi += 1; }
  const pad = (hi - lo) * 0.12; return [lo - pad, hi + pad];
};

export function lineChart(pts, { color = '#64D2FF', unit = '', step = false } = {}) {
  if (pts.length < 2) return `<p class="empty">${pts.length ? `Un singur punct: ${Math.round(pts[0].y * 10) / 10}${unit}. Mai notează o sesiune și apare graficul.` : 'Încă nu există date. Notează sesiuni și graficul apare aici.'}</p>`;
  const ys = pts.map((p) => p.y); const [lo, hi] = scale(ys);
  const x = (i) => P.l + (i / (pts.length - 1)) * (W - P.l - P.r);
  const y = (v) => P.t + (1 - (v - lo) / (hi - lo)) * (H - P.t - P.b);
  let d = '';
  pts.forEach((p, i) => {
    if (!i) d += `M${x(i)} ${y(p.y)}`;
    else d += step ? `H${x(i)}V${y(p.y)}` : `L${x(i)} ${y(p.y)}`;
  });
  const area = `${d}L${x(pts.length - 1)} ${H - P.b}L${x(0)} ${H - P.b}Z`;
  const last = pts[pts.length - 1];
  const fmt = (v) => (Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 10) / 10);
  const id = 'g' + Math.random().toString(36).slice(2, 7);
  const grid = [lo + (hi - lo) * 0.15, lo + (hi - lo) * 0.85];
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafic, ultima valoare ${fmt(last.y)}${unit}">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".28"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
    ${grid.map((g) => `<line x1="${P.l}" x2="${W - P.r}" y1="${y(g)}" y2="${y(g)}" stroke="#2A2A2E" stroke-dasharray="2 4"/><text x="${P.l - 6}" y="${y(g) + 4}" text-anchor="end">${fmt(g)}</text>`).join('')}
    <path d="${area}" fill="url(#${id})"/>
    <path d="${d}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
    ${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.y)}" r="${i === pts.length - 1 ? 4 : 2.2}" fill="${i === pts.length - 1 ? color : '#0E0E10'}" stroke="${color}" stroke-width="1.5"/>`).join('')}
    <text class="lbl-last" x="${x(pts.length - 1) + 6}" y="${y(last.y) + 5}" fill="${color}" style="fill:${color}">${fmt(last.y)}</text>
    <text x="${P.l}" y="${H - 6}">${pts[0].x}</text><text x="${W - P.r}" y="${H - 6}" text-anchor="end">${last.x}</text>
  </svg>`;
}

export function barChart(pts, { color = '#64D2FF', unit = '' } = {}) {
  if (!pts.some((p) => p.y > 0)) return '<p class="empty">Încă nu există date pentru perioada asta.</p>';
  const hi = Math.max(...pts.map((p) => p.y)) * 1.15;
  const bw = (W - P.l - 8) / pts.length;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Volum pe săptămâni">
    ${pts.map((p, i) => {
      const h = (p.y / hi) * (H - P.t - P.b); const x = P.l + i * bw + 3; const y = H - P.b - h;
      const lastBar = i === pts.length - 1;
      return `<rect x="${x}" y="${y}" width="${bw - 6}" height="${Math.max(h, 1)}" rx="3" fill="${color}" opacity="${lastBar ? 1 : 0.45}"/>
        ${p.y ? `<text x="${x + (bw - 6) / 2}" y="${y - 4}" text-anchor="middle">${Math.round(p.y)}</text>` : ''}
        <text x="${x + (bw - 6) / 2}" y="${H - 6}" text-anchor="middle">${p.x}</text>`;
    }).join('')}
    <text x="${P.l - 6}" y="${P.t + 8}" text-anchor="end">${unit}</text>
  </svg>`;
}

export function ring(score, zone) {
  const r = 26, c = 2 * Math.PI * r, col = { green: '#30D158', amber: '#FFD60A', red: '#FF453A' }[zone];
  return `<svg class="ring" viewBox="0 0 64 64" aria-label="Readiness ${score} din 100"><circle cx="32" cy="32" r="${r}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="6"/>
    <circle class="rp" cx="32" cy="32" r="${r}" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" style="stroke-dasharray:${c};stroke-dashoffset:${c * (1 - score / 100)};--c:${c}" transform="rotate(-90 32 32)"/>
    <text x="32" y="39" text-anchor="middle">${score}</text></svg>`;
}
