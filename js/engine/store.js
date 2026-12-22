// HYBRID storage. A new key: the rebuilt app starts from zero (the athlete's choice, 2026-12-12).
export const KEY = 'hybrid:v2';

export const blank = () => ({
  v: 2,
  profile: null, // { name, age, height, weight, hrMax, hrRest, start (Monday, iso) }
  settings: { sound: true, vibrate: true },
  sessions: [], // { id, date, day, lifts, bw, cardio, fight, drills, steps, rec, done, missed, easy }
  tests: [], // bodyweight maxes: { date, ex, value }
  tm: [], // training max: { date, ex, value }
  ftp: [], // machine threshold in watts: { date, machine, value }
  vt1: [], // VT1 heart rate from the talk test: { date, bpm }
  body: [], // { date, kg }
  rhr: [], // morning heart rate: { date, bpm }
  hrv: [], // morning heart rate variability from a watch, optional: { date, ms }
  runTests: [], // the 12-minute run test: { date, km }
  progs: [], // program changes: { from: date, id, prev }; the days before a change keep their own plan
  m2: null, // the contest program: { date, gates: [{ from, g }], shifts: { monday: 'LLLLLLL' }, am: { date: { sleep, knee } } }
  swaps: {}, // movement key: { programmed lift id: chosen alternative id }
  deloads: [], // Mondays of the light weeks the athlete accepted early
  event: null, // a test or selection: { date, name }; the week before it is a taper
  heat: null, // heat acclimatization: { start }; 14 days of shorter sessions
  bench: [], // benchmark sessions: { date, machine, watts, hr, rpe, all, verdict }
  chal: {}, chalManual: {},
  disc: { nofap: { start: null, best: 0, resets: [] }, dopa: { started: null, days: {} } },
  race: null, races: [],
});

const arr = (v) => (Array.isArray(v) ? v : []);
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);

export function migrate(s) {
  const b = blank();
  const o = obj(s) || {};
  const sessions = arr(o.sessions).filter((x) => obj(x) && typeof x.date === 'string' && typeof x.day === 'string');
  const disc = obj(o.disc) || {};
  return {
    ...b,
    profile: obj(o.profile),
    settings: { ...b.settings, ...(obj(o.settings) || {}) },
    sessions, tests: arr(o.tests), tm: arr(o.tm), ftp: arr(o.ftp), vt1: arr(o.vt1), body: arr(o.body), rhr: arr(o.rhr),
    hrv: arr(o.hrv), runTests: arr(o.runTests), swaps: obj(o.swaps) || {},
    progs: arr(o.progs).filter((x) => obj(x) && typeof x.from === 'string' && typeof x.id === 'string'), m2: obj(o.m2), deloads: arr(o.deloads).filter((x) => typeof x === 'string'),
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
