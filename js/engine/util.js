export const pad = (n) => String(n).padStart(2, '0');
export const iso = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const daysBetween = (a, b) => Math.round((parseIso(b) - parseIso(a)) / 86400000);
export const mondayOf = (d) => addDays(d, -((d.getDay() + 6) % 7));
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const roundTo = (v, step) => Math.round(v / step) * step;
export const fmtKg = (w) => (w == null || Number.isNaN(w) ? '—' : `${w > 0 && w % 1 ? w.toFixed(1) : +w.toFixed(2)}`);
export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

// e1RM (Epley); pentru repetări > 12 estimarea devine slabă, o plafonăm
export const e1rm = (w, r) => (w > 0 && r > 0 ? w * (1 + Math.min(r, 12) / 30) : 0);

// FCmax: Tanaka (208 − 0.7 × vârsta)
export const hrMaxFromAge = (age) => Math.round(208 - 0.7 * age);
export const zones = (hrMax, hrRest, lthr) => {
  // Din testul de prag (Friel, prin Bompa): ușor 81–89% din LTHR, prag 95–100%. Fără test: Karvonen sau % din FCmax.
  if (lthr) return { src: 'lthr', z2: [Math.round(lthr * 0.81), Math.round(lthr * 0.89)], thr: [Math.round(lthr * 0.95), Math.round(lthr)], nor: [Math.round(hrMax * 0.85), Math.round(hrMax * 0.95)], norRec: [Math.round(hrMax * 0.6), Math.round(hrMax * 0.7)] };
  const z = (lo, hi) => hrRest
    ? [Math.round(hrRest + (hrMax - hrRest) * lo), Math.round(hrRest + (hrMax - hrRest) * hi)]
    : [Math.round(hrMax * lo), Math.round(hrMax * hi)];
  return {
    z2: hrRest ? z(0.6, 0.7) : z(0.6, 0.7),
    thr: hrRest ? z(0.8, 0.88) : z(0.84, 0.9),
    nor: [Math.round(hrMax * 0.85), Math.round(hrMax * 0.95)],
    norRec: [Math.round(hrMax * 0.6), Math.round(hrMax * 0.7)],
  };
};

export const fmtTime = (sec) => {
  sec = Math.max(0, Math.round(sec));
  const m = Math.floor(sec / 60), s = sec % 60;
  return `${m}:${pad(s)}`;
};
export const RO_MONTHS = ['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'nov', 'dec'];
export const fmtDate = (s) => { const d = parseIso(s); return `${d.getDate()} ${RO_MONTHS[d.getMonth()]}`; };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
