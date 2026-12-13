// A hand-drawn front and back silhouette. Each muscle group glows champagne by how much fatigue it still carries.
const E = (cx, cy, rx, ry, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`;
const P = (d) => `<path d="${d}"/>`;
const pair = (f) => f(1) + f(-1);
const mx = (x, s) => (s > 0 ? x : 100 - x);

const BASE_FRONT = [E(50, 15, 8.5, 10.5), P('M46 24h8v7h-8z'), P('M38 92Q50 98 62 92L63 102Q50 108 37 102Z'), E(17, 112, 3.5, 4), E(83, 112, 3.5, 4), E(41, 153, 4.6, 4), E(59, 153, 4.6, 4), E(40, 203, 5.5, 3), E(60, 203, 5.5, 3)];
const BASE_BACK = [E(50, 15, 8.5, 10.5), P('M46 24h8v7h-8z'), P('M40 72Q50 78 60 72L61 90Q50 94 39 90Z'), E(17, 112, 3.5, 4), E(83, 112, 3.5, 4), E(41, 152, 4.6, 4), E(59, 152, 4.6, 4), E(40, 203, 5.5, 3), E(60, 203, 5.5, 3)];

const ZONES_FRONT = {
  shoulders: pair((s) => E(mx(30, s), 38, 8, 7)),
  chest: pair((s) => P(`M${mx(49, s)} 34L${mx(49, s)} 55Q${mx(41, s)} 59 ${mx(35, s)} 53Q${mx(33, s)} 44 ${mx(38, s)} 37Q${mx(43, s)} 33 ${mx(49, s)} 34Z`)),
  arms: pair((s) => E(mx(26, s), 58, 4.8, 11, 10 * s) + E(mx(21, s), 88, 4, 13, 12 * s)),
  core: P('M40 58Q50 61 60 58L60 90Q50 95 40 90Z'),
  quads: pair((s) => P(`M${mx(38, s)} 102Q${mx(33, s)} 120 ${mx(36, s)} 145Q${mx(41, s)} 149 ${mx(47, s)} 145Q${mx(50, s)} 124 ${mx(49, s)} 104Z`)),
  calves: pair((s) => E(mx(40, s), 177, 4.6, 19)),
};
const ZONES_BACK = {
  shoulders: pair((s) => E(mx(30, s), 38, 8, 7)),
  back: P('M42 28Q50 26 58 28L64 36Q66 52 60 70Q50 76 40 70Q34 52 36 36Z'),
  arms: pair((s) => E(mx(26, s), 58, 5, 11, 10 * s) + E(mx(21, s), 88, 4, 13, 12 * s)),
  glutes: pair((s) => E(mx(43, s), 100, 8, 8.5)),
  hams: pair((s) => P(`M${mx(37, s)} 110Q${mx(34, s)} 128 ${mx(37, s)} 146Q${mx(42, s)} 149 ${mx(47, s)} 146Q${mx(49, s)} 128 ${mx(48, s)} 110Z`)),
  calves: pair((s) => E(mx(40, s), 173, 5.5, 16)),
};
const ABS = '<path class="abs-lines" d="M50 60V91M41 68H59M41 76H59M41 84H59"/>';

function figure(zones, base, groups, label, extra = '') {
  const parts = Object.entries(zones).map(([g, shape]) => {
    const r = groups[g]?.r ?? 100;
    const a = r >= 100 ? 0 : Math.min(0.95, 0.18 + ((100 - r) / 100) ** 0.8 * 0.85);
    return `<g class="mz${r < 90 ? ' hot' : ''}" data-a="muscle" data-v="${g}" role="button" aria-label="${g}"><g class="mz-b">${shape}</g><g class="mz-o" style="opacity:${a.toFixed(2)}">${shape}</g></g>`;
  }).join('');
  return `<figure class="body"><svg viewBox="0 0 100 210" aria-label="${label}"><defs><linearGradient id="mzg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D8C3A0"/><stop offset="1" stop-color="#8F8676"/></linearGradient></defs><g class="mz-base">${base.join('')}</g>${parts}${extra}</svg><figcaption>${label}</figcaption></figure>`;
}

export const bodyFront = (groups) => figure(ZONES_FRONT, BASE_FRONT, groups, 'Față', ABS);
export const bodyBack = (groups) => figure(ZONES_BACK, BASE_BACK, groups, 'Spate');
