// HYBRID storage. A new key: the rebuilt app starts from zero (the athlete's choice, 2026-12-12).
export const KEY = 'hybrid:v2';

export const blank = () => ({
  v: 2,
  profile: null, // { name, age, height, weight, hrMax, hrRest, start (Monday, iso) }
  settings: { sound: true, vibrate: true },
  sessions: [], // { id, date, day, lifts, bw, cardio, fight, drills, rec, done, missed, easy }
  tests: [], // bodyweight maxes: { date, ex, value }
  tm: [], // training maxes of the former program, kept as history: { date, ex, value }
  rm: [], // estimated 1RM from a calibration set: { date, ex, value }
  prs: [], // perceived recovery status before training, 0–10: { date, v }
  ftp: [], // machine threshold in watts: { date, machine, value }
  vt1: [], // VT1 heart rate from the talk test: { date, bpm }
  body: [], // { date, kg }
  rhr: [], // morning heart rate: { date, bpm }
  hrv: [], // morning heart rate variability from a watch, optional: { date, ms }
  runTests: [], // the 12-minute run test: { date, km }
  swaps: {}, // movement key: { programmed lift id: chosen alternative id }
  deloads: [], // Mondays of the light weeks the athlete accepted early
  event: null, // the tests: { date, name, type, min, fmt: max|1m|2m, targets: { pushup, situp, pullup } }; the last 14 days are the taper
  heat: null, // heat acclimatization: { start }; 14 days of shorter sessions
  bench: [], // benchmark sessions: { date, machine, watts, hr, rpe, all, verdict }
  chal: {}, chalManual: {},
  disc: { nofap: { start: null, best: 0, resets: [] }, dopa: { started: null, days: {} } },
  race: null, races: [],
});

const arr = (v) => (Array.isArray(v) ? v : []);
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);

// the former training max was 96% of the estimated max: the first estimate starts from it until new sets are logged
const rmOf = (o) => {
  const rm = arr(o.rm).filter((x) => obj(x) && typeof x.ex === 'string' && +x.value > 0);
  if (rm.length) return rm;
  return arr(o.tm).filter((x) => obj(x) && typeof x.ex === 'string' && +x.value > 0).map((x) => ({ date: x.date, ex: x.ex, value: Math.round((+x.value / 0.96) * 2) / 2 }));
};

export function migrate(s) {
  const b = blank();
  const o = obj(s) || {};
  const sessions = arr(o.sessions).filter((x) => obj(x) && typeof x.date === 'string' && typeof x.day === 'string');
  const disc = obj(o.disc) || {};
  return {
    ...b,
    profile: obj(o.profile),
    settings: { ...b.settings, ...(obj(o.settings) || {}) },
    sessions, tests: arr(o.tests), tm: arr(o.tm), rm: rmOf(o), prs: arr(o.prs).filter((x) => obj(x) && typeof x.date === 'string' && Number.isFinite(+x.v)), ftp: arr(o.ftp), vt1: arr(o.vt1), body: arr(o.body), rhr: arr(o.rhr),
    hrv: arr(o.hrv), runTests: arr(o.runTests), swaps: obj(o.swaps) || {}, deloads: arr(o.deloads).filter((x) => typeof x === 'string'),
    event: obj(o.event) && typeof o.event.date === 'string' ? o.event : null,
    heat: obj(o.heat) && typeof o.heat.start === 'string' ? o.heat : null, bench: arr(o.bench),
    chal: obj(o.chal) || {}, chalManual: obj(o.chalManual) || {},
    disc: { nofap: { ...b.disc.nofap, ...(obj(disc.nofap) || {}) }, dopa: { ...b.disc.dopa, ...(obj(disc.dopa) || {}) } },
    race: obj(o.race), races: arr(o.races),
  };
}

export function load(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(KEY);
    return raw ? migrate(JSON.parse(raw)) : blank();
  } catch {
    return blank();
  }
}

export function save(state, storage = globalThis.localStorage) {
  try { storage?.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
}
