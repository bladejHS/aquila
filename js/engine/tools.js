// Gym tools: the training max from a clean set (Brzycki, as in Viada's calibration), plates per side,
// and timers that live on timestamps, so they keep counting while the phone is locked.

export const brzycki = (w, r) => (w > 0 && r >= 1 && r <= 12 ? w / (1.0278 - 0.0278 * r) : null);

export function oneRm(w, r) {
  const rm = brzycki(w, r); if (!rm) return null;
  const round = (x) => Math.round(x * 2) / 2;
  return { rm: round(rm), tm: round(rm * 0.9), table: [95, 90, 85, 80, 75, 70].map((p) => ({ p, kg: round(rm * p / 100) })) };
}

export const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];

/** Plates for one side of the bar, biggest first. `rest` is what cannot be loaded with these plates. */
export function platesFor(total, bar = 20, plates = PLATES) {
  if (!(total > bar)) return { side: [], rest: Math.max(0, +(total - bar).toFixed(2)), per: 0 };
  let left = Math.round(((total - bar) / 2) * 100) / 100; const side = [];
  for (const p of plates) while (left + 1e-9 >= p) { side.push(p); left = Math.round((left - p) * 100) / 100; }
  return { side, rest: left * 2, per: (total - bar) / 2 };
}

/* Stopwatch: { start: ms|null, acc: ms, laps: ms[] }. Countdown: { end: ms|null, total: s, left: s|null }. */
export const swFresh = () => ({ start: null, acc: 0, laps: [] });
export const swElapsed = (sw, now = Date.now()) => sw.acc + (sw.start ? now - sw.start : 0);
export const swToggle = (sw, now = Date.now()) => (sw.start ? { ...sw, start: null, acc: sw.acc + now - sw.start } : { ...sw, start: now });
export const swLap = (sw, now = Date.now()) => ({ ...sw, laps: [...sw.laps, swElapsed(sw, now)] });

export const cdFresh = (total = 60) => ({ end: null, total, left: null });
export const cdLeft = (cd, now = Date.now()) => (cd.end ? Math.max(0, (cd.end - now) / 1000) : cd.left ?? cd.total);
export const cdStart = (cd, now = Date.now()) => ({ ...cd, end: now + cdLeft(cd, now) * 1000, left: null });
export const cdPause = (cd, now = Date.now()) => ({ ...cd, end: null, left: cdLeft(cd, now) });

/** Work/rest rounds for the interval timer, in the overlay's phase format. */
export function intervalPhases(work, rest, rounds, prep = 10) {
  const out = [{ label: 'Pregătește-te', sec: prep, cls: 'rest' }];
  for (let i = 1; i <= rounds; i++) {
    out.push({ label: `Lucru ${i}/${rounds}`, sec: work, cls: 'work' });
    if (rest > 0 && i < rounds) out.push({ label: 'Pauză', sec: rest, cls: 'rest' });
  }
  return out;
}

/**
 * Viada's training-max protocol: A = a weight near 75% you could do ~6 times with 2 in reserve, B = 10% of A,
 * C = half of B, D = A + B for 5 reps, E = D + C for as many reps as possible (F). The true max G is the mean
 * of Epley and Brzycki on E × F; the training max is 96% of it.
 */
export function viadaMax(A, F, step = 2.5) {
  if (!(A > 0)) return null;
  const r = (x) => Math.round(x / step) * step;
  const B = A * 0.1; const C = B / 2; const D = r(A + B); const E = r(A + B + C);
  const out = { A, B: Math.round(B * 10) / 10, C: Math.round(C * 10) / 10, D, E, F: null, G: null, tm: null };
  if (!(F >= 1 && F <= 15)) return out;
  const epley = E * (1 + 0.0333 * F); const brz = E * (36 / (37 - F));
  const G = (epley + brz) / 2;
  return { ...out, F, epley: Math.round(epley * 10) / 10, brz: Math.round(brz * 10) / 10, G: Math.round(G * 10) / 10, tm: r(G * 0.96) };
}
