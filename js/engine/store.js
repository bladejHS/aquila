import { iso, mondayOf } from './util.js';

export const KEY = 'aquila:v1';

export const blank = () => ({
  v: 1,
  profile: null, // { name, age, weight, height, hrMax, hrRest, start }
  settings: { sound: true, vibrate: true, lowImpact: false, condMode: 'auto', restMain: 120, restAcc: 90 },
  swaps: {},      // exId -> nume alternativ
  sessions: [],   // vezi engine.js
  tests: [],      // { date, ex, value }
  body: [],       // { date, kg, waist? }
  deload: [],     // indicii săptămânilor marcate ca descărcare
  seen: {},
});

export function load(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(KEY);
    if (!raw) return blank();
    return migrate(JSON.parse(raw));
  } catch { return blank(); }
}

export function migrate(s) {
  const b = blank();
  return { ...b, ...s, settings: { ...b.settings, ...(s.settings || {}) } };
}

export function save(state, storage = globalThis.localStorage) {
  try { storage?.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
}

export function startMonday(state) {
  const s = state.profile?.start ? new Date(state.profile.start + 'T00:00') : new Date();
  return iso(mondayOf(s));
}
