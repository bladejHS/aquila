import { iso, mondayOf } from './util.js';

export const KEY = 'aquila:v1';

export const blank = () => ({
  v: 1,
  profile: null, // { name, age, weight, height, hrMax, hrRest, start }
  settings: { sound: true, vibrate: true, motNotes: true, lowImpact: false, condMode: 'auto', restMain: 120, restAcc: 90, restAuto: true, plan: 'strict', introOn: true, introStart: 0, introDur: 25 },
  swaps: {},      // exId -> nume alternativ
  sessions: [],   // vezi engine.js
  tests: [],      // { date, ex, value }
  body: [],       // { date, kg, waist? }
  deload: [],     // indicii săptămânilor marcate ca descărcare
  deloadSkip: [], // descărcări automate (săptămâna 7 din bloc) anulate
  setAdj: {},     // 'zi:exercițiu' → serii adăugate/scoase de antrenor în blocul curent (RP)
  setBlock: null, // blocul de 8 săptămâni în care s-au adunat seriile din setAdj
  testWeeks: [],  // săptămâni de test adăugate manual
  testSkip: [],   // săptămâni de test automate anulate
  bench: [],      // rezultate din săptămâna de test: { date, key, value, w?, r? }
  reds: [],       // screening energie: { date, score, level }
  xp: 0,          // experiență totală
  xpLog: [],      // { date, amt, why }
  badges: {},     // realizări deblocate: id -> data
  comp: null,     // concursul: { date, targets: { pushup: 70, ..., run1000: secunde | null } }
  race: null,     // cursa în desfășurare
  races: [],      // curse terminate: { date, ev, lvl, name, dur, splits }
  chal: {},       // provocări de 30 de zile pornite: id -> data de start
  chalManual: {}, // zile bifate manual: id -> { data: true }
  disc: { nofap: { start: null, best: 0, resets: [] }, dopa: { started: null, days: {} } },
  seen: {},
});

export function load(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(KEY);
    if (!raw) return blank();
    return migrate(JSON.parse(raw));
  } catch {
    try { storage?.setItem(KEY + ':corupt-' + Date.now(), storage.getItem(KEY)); } catch { /* */ }
    return blank();
  }
}

export function migrate(s) {
  const b = blank();
  const arr = (v) => (Array.isArray(v) ? v : []);
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);
  const sessions = arr(s.sessions).filter((x) => obj(x) && typeof x.date === 'string' && typeof x.day === 'string')
    .map((x) => ({ ...x, lifts: obj(x.lifts) || {}, core: obj(x.core) || {} }));
  return {
    ...b, ...s, profile: obj(s.profile), settings: { ...b.settings, ...(obj(s.settings) || {}), ...(['h365', 'books'].includes(obj(s.settings)?.plan) || !obj(s.settings)?.plan ? { plan: 'strict' } : {}) }, swaps: obj(s.swaps) || {}, comp: obj(s.comp),
    sessions, tests: arr(s.tests), body: arr(s.body), deload: arr(s.deload), deloadSkip: arr(s.deloadSkip), setAdj: obj(s.setAdj) || {}, setBlock: s.setBlock ?? null, testWeeks: arr(s.testWeeks), testSkip: arr(s.testSkip), bench: arr(s.bench), reds: arr(s.reds), xp: +s.xp || 0, xpLog: arr(s.xpLog), badges: obj(s.badges) || {}, races: arr(s.races), race: obj(s.race), chal: obj(s.chal) || {}, chalManual: obj(s.chalManual) || {}, disc: { nofap: { start: null, best: 0, resets: [], ...(obj(s.disc)?.nofap || {}) }, dopa: { started: null, days: {}, ...(obj(s.disc)?.dopa || {}) } }, seen: obj(s.seen) || {},
  };
}

export function save(state, storage = globalThis.localStorage) {
  try { storage?.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
}

export function startMonday(state) {
  const s = state.profile?.start ? new Date(state.profile.start + 'T00:00') : new Date();
  return iso(mondayOf(s));
}
