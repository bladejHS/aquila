// Motorul de progresie AQUILA — aplică regulile Hybrid365 sesiune cu sesiune.
import { EX, DAYS, DAY_KEYS, TEST_DAYS, COMP_TEST_DAYS, COMP_EVENTS, TESTS, THRESHOLD_LADDER, ENGINE_LADDER, AMRAP_STATIONS, CORE_WEEKLY, CONDITIONING } from '../data/program.js';
import { roundTo, e1rm, clamp, daysBetween, iso, parseIso, mondayOf, zones, hrMaxFromAge } from './util.js';
import { startMonday } from './store.js';

/* ───────── utilitare istoric ───────── */
const doneSessions = (st) => st.sessions.filter((s) => s.done).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

export function weekIndex(st, date = iso()) {
  return Math.max(0, Math.floor(daysBetween(startMonday(st), iso(mondayOf(parseIso(date)))) / 7));
}
// Descărcarea: automat în săptămâna 7 a fiecărui bloc de 8 (după 6 săptămâni de acumulare, RP/Bompa), sau pornită de antrenor/manual.
export const isDeloadIdx = (st, w) => {
  if (st.deload.includes(w)) return true;
  const C = compWeeks(st);
  if (C && w >= C.wc - 1 && w <= C.wc) return !isTestWeekIdx(st, w); // tapering (Bompa, Mujika): ultimele ~10 zile, volum −40–60%, intensitate păstrată
  if (C && w >= C.sim - 1 && w < C.wc - 1) return false;              // fără descărcare automată chiar înainte de simulare și după ea
  return (w + 2) % 8 === 0 && !(st.deloadSkip || []).includes(w) && !isTestWeekIdx(st, w);
};
export const isDeload = (st, date = iso()) => isDeloadIdx(st, weekIndex(st, date));

/* ───────── săptămâna de test: automat la fiecare a 8-a săptămână, sau pornită manual ───────── */
export const TEST_EVERY = 8;
export const isTestWeekIdx = (st, w) => {
  if (st.testWeeks.includes(w)) return true;
  const C = compWeeks(st);
  if (C && w === C.sim && !st.testSkip.includes(w)) return true;   // simularea concursului: toate probele, cu 3 săptămâni înainte
  if (C && w > C.sim - 2 && w <= C.wc) return false;               // fără alt test în ultima lună
  return (w + 1) % TEST_EVERY === 0 && !st.testSkip.includes(w);
};
export const isTestWeek = (st, date = iso()) => isTestWeekIdx(st, weekIndex(st, date));
export const dayPlan = (st, day, date = iso()) => (isTestWeek(st, date) && (compInfo(st, date) ? COMP_TEST_DAYS : TEST_DAYS)[day]) || DAYS[day];

/* ───────── concursul (2026-12-05) ─────────
   Periodizarea spre concurs (Bompa & Haff, NSCA):
   • generală (> 8 săptămâni): săptămâna COMP_WEEKS.gen — probele primele, de 2–3× pe săptămână, forța completă;
   • specifică (ultimele 8 săptămâni): COMP_WEEKS.spec — volumul general −35%, probele în ordinea zilei 1, intervale la ritmul
     probelor, circuitul zilei 2 scalat la două săptămâni, runde pentru sparring;
   • simularea: săptămâna de test cu 3 săptămâni înainte (ziua 1, circuitul zilei 2, forța-rezistență);
   • tapering: ultimele ~10 zile, volum −40–60%, intensitate păstrată.
   Regula sportivului de 120 kg: alergarea și săriturile cu impact încep sub 120 kg; până atunci, ergometre și putere fără impact. */
function compWeeks(st) {
  const c = st.comp; if (!c?.date) return null;
  const wc = weekIndex(st, c.date); return { wc, sim: wc - 3 };
}
export function compInfo(st, date = iso()) {
  const c = st.comp; if (!c?.date) return null;
  const daysTo = daysBetween(date, c.date);
  if (daysTo < 0) return null;
  const weeksTo = Math.ceil(daysTo / 7);
  const phase = daysTo <= 10 ? 'taper' : weeksTo <= 8 ? 'spec' : 'gen';
  const name = { gen: 'Pregătire generală', spec: 'Pregătire specifică', taper: 'Tapering' }[phase];
  return { date: c.date, daysTo, weeksTo, phase, week: phase === 'gen' ? 'gen' : 'spec', name, targets: { ...Object.fromEntries(COMP_EVENTS.map((e) => [e.key, e.def])), ...(c.targets || {}) } };
}
const canRun = (st) => cardioMode(st).level < 2;
const bestOf = (st, key) => { const h = benchHistory(st, key); if (!h.length) return null; return h.reduce((a, b) => (benchBetter(key, b.value, a.value) ? b : a)).value; };
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

/** Ținta unei probe după rol, din maximul curent (test sau cea mai bună serie din antrenament). */
export function eventTarget(st, id, role, opts = {}) {
  const ex = EX[id]; const hold = ex.kind === 'hold'; const unit = hold ? ' s' : ' rep';
  const max = maxFor(st, id).value; const taper = compInfo(st, opts.date)?.phase === 'taper';
  const r = (f, min = 1) => Math.max(min, hold ? Math.round((max * f) / 5) * 5 : Math.round(max * f));
  let rows; let note;
  if (!max) { rows = ['', '', '']; return { mode: 'test', role, rows, sets: 3, note: `Seria 1: maximul tău${hold ? ' (cât ții)' : ''}, fără pauză. Restul seriilor se calculează din el.` }; }
  if (role === 'max') { rows = [max, r(0.5), r(0.5)]; note = `Seria 1: maximă, FĂRĂ PAUZĂ, ca la concurs (recordul tău: ${max}${unit}). Dacă te oprești, seria s-a terminat. Apoi 2 serii ușoare.`; }
  else if (role === 'vol') { const per = r(0.6); const n = Math.min(6, Math.max(3, Math.round((max * 2) / per))); rows = Array(n).fill(per); note = `Volum: ~2× maximul în serii de ~60% (${per}${unit}), 60–90 s pauză. Nu până la epuizare.`; }
  else if (role === 'lad') { const per = Math.max(1, max <= 5 ? max - 1 : Math.round(max * 0.5)); const n = max <= 5 ? 6 : 5; rows = Array(n).fill(per); note = `Multe serii scurte (${n} × ${per}), 60–90 s pauză: volum mare fără eșec. Dacă nu reușești o repetare: negativă de 3–5 s.`; }
  else { rows = [r(0.45), r(0.45)]; note = 'Ușor: 2 serii relaxate, tehnică perfectă.'; }
  if (taper) { rows = rows.slice(0, Math.max(1, Math.ceil(rows.length / 2))); note = `Tapering: jumătate din serii. ${note}`; }
  return { mode: 'train', role, rows, sets: rows.length, max, note };
}
/** Probele de azi, cu țintele lor (lista e goală fără concurs). */
export function prepList(st, D, date = iso()) {
  if (!compInfo(st, date) || !D.events) return [];
  return D.events.map(([id, role]) => { const t = eventTarget(st, id, role, { date }); return { id, role, sets: t.sets, t }; });
}

/** Ziua de calitate în faza specifică: alternează ergometrele cu ritmul de 1000 m (ergometre cât timp ești peste 120 kg). */
export function specSession(st, date = iso()) {
  const ci = compInfo(st, date); if (!ci || ci.phase === 'gen') return null;
  const n = Math.max(0, 8 - ci.weeksTo); const taper = ci.phase === 'taper';
  const reps = (a, b) => { const r = Math.min(b, a + Math.floor(n / 2)); return taper ? Math.max(2, Math.ceil(r / 2)) : r; };
  if (weekIndex(st, date) % 2 === 0 || !canRun(st)) {
    const row = bestOf(st, 'row1500'); const tRow = ci.targets.row1500;
    const split = tRow ? tRow / 3 : row ? (row / 3) * 0.98 : null;
    const r1 = reps(4, 6); const r2 = reps(4, 8);
    return { key: 'ergs', title: 'Intervale: Row + Assault Bike', min: 45,
      steps: [['easy', 'Încălzire', '10 min progresiv pe ergometru'], ['int', `Row ${r1} × 500 m`, `${split ? `la ${mmss(split)} / 500 m (ritmul pentru ${mmss(split * 3)} la 1500 m)` : 'la ritmul de concurs de 1500 m'}, 2 min pauză ușoară`],
        ['rest', 'Pauză', '5 min mers / pedalat ușor'], ['int', `Assault Bike ${r2} × 30 s`, 'aproape maximal, 90 s pedalat ușor între'], ['easy', 'Revenire', '5–10 min ușor']],
      note: `${taper ? 'Tapering: jumătate din repetări, aceeași intensitate. ' : ''}NSCA: intervalele de 30 s – 2 min cu pauze de 1:2–1:3 cresc capacitatea pentru probele de 1–6 min. Bompa: în faza specifică, antrenamentul seamănă tot mai mult cu proba.` };
  }
  const best = bestOf(st, 'run1000'); const tgt = ci.targets.run1000;
  const pace = tgt ? tgt / 5 : best ? (best / 5) * 0.98 : null; const r = reps(5, 8);
  return { key: 'run1000', title: 'Intervale la ritmul de 1000 m', min: 40,
    steps: [['easy', 'Încălzire', '12 min ușor + 3 accelerări'], ['int', `${r} × 200 m`, `${pace ? `în ${Math.round(pace)} s fiecare` : 'la ritmul țintă de 1000 m'}, 90 s mers / jogging între`], ['easy', 'Revenire', '10 min ușor']],
    note: `${taper ? 'Tapering: jumătate din repetări, același ritm. ' : ''}Magness și NSCA: repetări scurte la ritmul probei, cu pauză incompletă, învață ritmul și cresc toleranța la lactat.` };
}
export const sprintSession = (st, date = iso()) => drill(st, 'sprint', date);
const doneDrills = (st, key) => st.sessions.filter((s) => s.done && s.drill?.[key]?.done).length;
export const ropeLevel = (st) => Math.min(5, 1 + Math.floor(doneDrills(st, 'rope') / 2));
const ROPE = [
  'Tracțiuni pe funie din șezut (picioarele pe sol, tragi corpul în sus) 4 × 5',
  'Atârnat pe funie 3 × 20–30 s + 3 × 5 ridicări de genunchi la piept',
  'Blocarea cu picioarele (J-hook): de jos, prinzi funia între tălpi, te ridici în picioare și cobori. 5 × 3',
  'Urcare parțială: 2–3 m cu blocarea picioarelor, coborâre controlată mână după mână. 4 × 1',
  'Urcare completă: 3 × 1 până sus, coborâre controlată. Cu saltea dedesubt.',
];
/** Blocurile specifice ale concursului. Fiecare se adaptează fazei, greutății (regula de 120 kg) și apropierii concursului. */
export function drill(st, key, date = iso()) {
  const ci = compInfo(st, date); if (!ci) return null;
  const ph = ci.phase; const taper = ph === 'taper'; const run = canRun(st);
  if (key === 'sprint') {
    const n = ph === 'gen' ? 4 : ph === 'spec' ? 6 : 3;
    return run ? { key, title: `Viteză · ${n} × 30–50 m`, sub: 'pauză completă 2–3 min', min: 15, note: 'Start din picioare, viteză maximă; oprești dacă scade viteza. NSCA: sprinturile sub 10 s folosesc sistemul fosfagen; pauza de 1:12–1:20 îl reface complet.' }
      : { key, title: `Viteză · ${n} × 8–10 s pe Assault Bike`, sub: 'pauză completă 2 min', min: 12, note: 'Peste 120 kg nu alergi (regula ta): viteza maximă se lucrează pe bike. Sub 120 kg, sprinturile trec pe 30–50 m.' };
  }
  if (key === 'jump') {
    if (!run) return { key, title: 'Putere fără impact', sub: '4 × 3 sărituri PE cutie joasă + 3 × 5 glute bridge exploziv', min: 10, note: 'Peste 120 kg și cu genunchi sensibili, NSCA cere pliometrie de intensitate mică: sari PE o cutie de 30–40 cm (aterizarea e mică) și cobori pas cu pas. Săritura în lungime și cele peste bancă încep sub 120 kg.' };
    const n = ph === 'gen' ? 4 : taper ? 2 : 5;
    return { key, title: `Sărituri · ${n} × 2 în lungime + sărituri peste bancă`, sub: `${ph === 'gen' ? '2 × 10' : taper ? '1 × 15' : '2 × 20 → 1 × 40'} peste bancă`, min: 15, note: 'Săritura de pe loc: balans de brațe, extensie completă, aterizare stabilă; 90 s pauză, calitate maximă. NSCA: începătorii 80–100 de contacte pe sesiune, două sesiuni la 48–72 h. Dacă genunchii dor la aterizare, oprește.' };
  }
  if (key === 'rope') {
    const lvl = run ? ropeLevel(st) : Math.min(3, ropeLevel(st));
    return { key, title: `Funie · nivelul ${lvl} din 5`, sub: ROPE[lvl - 1], min: 12, note: `${lvl < 5 ? 'Urci un nivel la fiecare 2 sesiuni bifate. ' : ''}${!run && lvl === 3 ? 'Urcarea pe funie începe sub 120 kg; până atunci, tracțiunile și blocarea cu picioarele. ' : ''}Coborârea mereu controlată, niciodată alunecând (arsuri și căzături).` };
  }
  if (key === 'rounds' || key === 'rounds1') {
    const n = key === 'rounds1' ? 1 : ph === 'gen' ? 3 : taper ? 2 : 5;
    return { key, title: `Runde · ${n} × 3 min`, sub: '1 min pauză între runde', min: n * 4 + 5, note: 'Shadowboxing și sac: gardă sus, mișcare de picioare, combinații de 2–4 lovituri, ritm constant toată runda. Condiția pentru runda de sparring; sparring-ul real îl faci cu antrenor și echipament de protecție.' };
  }
  if (key === 'chipper') {
    if (ph !== 'spec' || weekIndex(st, date) % 2 !== 0) return null;
    const f = ci.weeksTo > 5 ? 0.5 : 0.75; const q = (x) => Math.max(1, Math.round(x * f));
    return { key, title: `Circuitul zilei 2 · ${Math.round(f * 100)}%`, sub: 'legat, pe timp', min: 40,
      note: `În ordine, fără pauză: Row ${q(1500)} m · funia (nivelul tău) · ${q(50)} flotări · ${q(10)} tracțiuni (asistate dacă e nevoie) · ${q(10)} flexii 20 kg · ${q(10)} dips (asistate) · ${q(20)} genuflexiuni · ${q(40)} abdomene · ${q(20)} × bench 50 kg · ${q(40)} ${run ? 'sărituri peste bancă' : 'step-over peste bancă (fără săritură)'} · Assault Bike ${q(1000)} m. Notezi timpul total la finalul blocului.` };
  }
  return null;
}
/** Progresul pe probe: cel mai bun rezultat față de țintă, și ritmul de creștere necesar până la concurs. */
export function compProgress(st) {
  const ci = compInfo(st); if (!ci) return [];
  return COMP_EVENTS.map((e) => {
    const time = e.unit === 'time';
    let best;
    if (e.unit === 'lvl') best = ropeLevel(st);
    else if (time || e.unit === 'cm') best = bestOf(st, e.key);
    else best = Math.max(bestOf(st, e.key) || 0, maxFor(st, e.key).value || 0) || null;
    const target = ci.targets[e.key];
    const pct = best == null || !target ? null : Math.min(100, Math.round((time ? target / best : best / target) * 100));
    const weeks = Math.max(1, ci.weeksTo - 1);
    const need = e.rate && best != null && target && !time && best < target ? Math.round(((target - best) / weeks) * 10) / 10 : null;
    const status = pct === 100 ? 'ok' : need == null || !e.rate ? null : need <= e.rate ? 'drum' : need <= e.rate * 1.6 ? 'ambitios' : 'greu';
    return { ...e, best, target, pct, done: pct === 100, need, status };
  });
}
/** Când treci sub 120 kg, din tendința greutății (sau ~0,75% pe săptămână dacă nu ai destule cântăriri). */
export function runGate(st) {
  const kg = bodyStats(st).kg; if (!kg || kg < RUN_MAX_KG) return { now: true };
  const b = [...st.body].filter((x) => x.kg).sort((a, c) => (a.date < c.date ? -1 : 1));
  let perWeek = kg * 0.0075;
  if (b.length >= 2) { const d = daysBetween(b[0].date, b[b.length - 1].date); const lost = b[0].kg - b[b.length - 1].kg; if (d >= 14 && lost > 0) perWeek = (lost / d) * 7; }
  const weeks = Math.ceil((kg - RUN_MAX_KG) / perWeek);
  return { now: false, weeks, date: addDaysIso(iso(), weeks * 7), perWeek: Math.round(perWeek * 10) / 10 };
}
export function weeksToTest(st, date = iso()) {
  const w = weekIndex(st, date);
  for (let i = 0; i < 20; i++) if (isTestWeekIdx(st, w + i)) return i;
  return null;
}

/* ───────── rezultate de test ───────── */
export function benchHistory(st, key) {
  if (TESTS[key]?.kind === 'rep') return st.tests.filter((t) => t.ex === key).sort((a, b) => (a.date < b.date ? -1 : 1)).map((t) => ({ date: t.date, value: t.value }));
  return st.bench.filter((b) => b.key === key).sort((a, b) => (a.date < b.date ? -1 : 1));
}
export const vo2Cooper = (m) => Math.round(((m - 504.9) / 44.73) * 10) / 10;
// Rockport (Kline 1987): 132,853 − 0,0769·kg·2,2046 − 0,3877·vârstă + 6,315·(bărbat) − 3,2649·minute − 0,1565·puls
export const vo2Rockport = (st, sec, hr) => {
  const p = st.profile || {}; const kg = latestBodyweight(st) || p.weight || 80;
  return Math.round((132.853 - 0.0769 * kg * 2.2046 - 0.3877 * (p.age || 30) + 6.315 * (p.sex === 'f' ? 0 : 1) - 3.2649 * (sec / 60) - 0.1565 * hr) * 10) / 10;
};
export function benchFmt(key, v) {
  const T = TESTS[key];
  if (v == null) return '—';
  if (T.kind === 'rep') return `${v}${EX[T.ex].kind === 'hold' ? ' s' : ' rep'}`;
  if (T.kind === 'rm') return `${Math.round(v)} kg e1RM`;
  if (T.kind === 'dist') return `${v} m · VO₂max ~${vo2Cooper(v)}`;
  if (T.kind === 'len') return `${v} cm`;
  if (T.kind === 'rockport') return `VO₂max ~${v}`;
  if (T.kind === 'amrap') return `${v} rep`;
  if (T.kind === 'time') return T.dec ? `${String(v).replace('.', ',')} s` : `${Math.floor(v / 60)}:${String(Math.round(v % 60)).padStart(2, '0')}`;
  if (T.kind === 'z2') return `${v} km`;
  if (T.kind === 'lthr') return `${v} bpm la prag`;
  return String(v);
}
// mai mare = mai bine, cu excepția timpului
export const benchBetter = (key, a, b) => (TESTS[key].kind === 'time' ? a < b : a > b);

/* ───────── încadrarea în zona de puls ───────── */
export function hrStatus(hr, range) {
  if (!hr || !range) return null;
  if (hr > range[1]) return { k: 'hi', d: hr - range[1] };
  if (hr < range[0]) return { k: 'lo', d: range[0] - hr };
  return { k: 'in', d: 0 };
}
export function hrRanges(st) {
  const hrMax = st.profile?.hrMax || hrMaxFromAge(st.profile?.age || 30);
  return zones(hrMax, st.profile?.hrRest, st.profile?.lthr);
}

const stepFor = (kind, w) => {
  if (kind === 'db') return w >= 10 ? 2 : 1;
  if (kind === 'bb') return 2.5;
  if (kind === 'mc') return 5;
  return 2.5;
};
export const roundLoad = (kind, w, inc) => +roundTo(w, kind === 'mc' ? 2.5 : kind === 'db' ? (inc || stepFor(kind, Math.abs(w))) : stepFor(kind, Math.abs(w))).toFixed(2);
// sesiunile reduse (descărcare / readiness roșu) nu devin bază pentru progresie
const REDUCED = new Set(['deload', 'ease']);

/* ───────── readiness ───────── */
export function readiness(r, st = null, date = null) {
  if (!r) return null;
  // chestionar de wellness tip Hooper/McLean: somn, energie, febră, stres, dispoziție
  let v = ((r.sleep - 1) + (r.energy - 1) + (5 - r.sore) + (5 - r.stress) + ((r.mood ?? 3) - 1)) / 20 * 100 - (r.pain ? 15 : 0);
  const notes = [];
  let rest = false;
  if (st) {
    const day = date || iso();
    const hist = st.sessions.filter((s) => s.readiness && s.date < day).sort((a, b) => (a.date < b.date ? -1 : 1));
    // puls de dimineață vs media ta (≥ 7 măsurători)
    const rh = hist.map((s) => +s.readiness.rhr).filter(Boolean).slice(-30);
    if (r.rhr && rh.length >= 7) {
      const base = rh.reduce((a, b) => a + b, 0) / rh.length; const d = r.rhr - base;
      if (d >= 8) { v -= 15; notes.push(`Puls de dimineață +${Math.round(d)} bpm față de media ta (${Math.round(base)}): oboseală, stres sau început de răceală.`); }
      else if (d >= 4) { v -= 7; notes.push(`Puls de dimineață ușor crescut (+${Math.round(d)} bpm).`); }
    }
    // HRV: ln rMSSD, media pe 7 zile vs intervalul tău normal (± ½ SD) — Plews 2013, Buchheit 2014
    const hv = hist.filter((s) => +s.readiness.hrv).slice(-30);
    if (r.hrv) {
      const ln = hv.map((s) => Math.log(+s.readiness.hrv));
      const week = [...hv.filter((s) => daysBetween(s.date, day) <= 6).map((s) => Math.log(+s.readiness.hrv)), Math.log(r.hrv)];
      if (ln.length >= 10 && week.length >= 3) {
        const m = ln.reduce((a, b) => a + b, 0) / ln.length;
        const sd = Math.sqrt(ln.reduce((a, b) => a + (b - m) ** 2, 0) / (ln.length - 1));
        const roll = week.reduce((a, b) => a + b, 0) / week.length;
        if (roll < m - 0.5 * sd) { v -= 12; notes.push('HRV (media pe 7 zile) sub intervalul tău normal: corpul răspunde greu la încărcare. Fără maxime azi, somn mai mult.'); }
        else if (Math.log(r.hrv) < m - sd) notes.push('HRV-ul de azi e scăzut, dar media pe 7 zile e normală — o singură valoare nu decide.');
      } else notes.push(`HRV: încă ${Math.max(0, 10 - ln.length)} măsurători până la intervalul tău normal. Măsoară minim 3 dimineți pe săptămână.`);
    }
  }
  // regula „neck check” pentru boală
  if (r.ill === 'above') { v = Math.min(v, 60); notes.push('Simptome deasupra gâtului (nas, gât): doar efort ușor, fără prag sau maxime. Dacă după 10 min te simți mai rău, oprește.'); }
  if (r.ill === 'below') { v = Math.min(v, 25); rest = true; notes.push('Febră sau simptome sub gât (piept, dureri musculare generalizate): azi odihnă completă. Marchează ziua ca ratată (boală).'); }
  const score = Math.round(clamp(v, 0, 100));
  const zone = score >= 70 ? 'green' : score >= 45 ? 'amber' : 'red';
  const verdict = rest ? 'Odihnă. Antrenamentul de azi te-ar costa mai mult decât îți aduce.' : {
    green: 'Verde. Corpul e pregătit — atacă planul și caută PR-uri.',
    amber: 'Galben. Faci planul, dar fără salturi de greutate și cu 2 repetări în rezervă.',
    red: 'Roșu. Azi construim, nu demonstrăm: volum redus, intensitate scăzută.',
  }[zone];
  return { score, zone, verdict, pain: !!r.pain, notes, rest };
}

/* ───────── corp & modul de cardio (impact) ───────── */
export function bodyStats(st) {
  const kg = latestBodyweight(st) || st.profile?.weight || 0;
  const h = (st.profile?.height || 0) / 100;
  return { kg, bmi: h ? kg / (h * h) : null, h };
}
export const RUN_MAX_KG = 120;
export const MODES = {
  run: { label: 'Alergare', how: null },
  runwalk: { label: 'Alergare-mers', how: 'Alternează 4 min alergare ușoară / 1 min mers alert, mereu în zonă.' },
  incline: { label: 'Mers pe bandă înclinată', how: 'Bandă la 8–12% înclinare, 4,5–6 km/h. Reglezi viteza sau înclinarea ca să rămâi în zonă și nu te ții de mânere.' },
  bike: { label: 'Bicicletă', how: 'Cadență 80–95 rpm, rezistența reglată după puls. Pe bicicletă pulsul e cu ~5–10 bpm mai mic la același efort — intervalele afișate sunt deja ajustate.' },
};
// Impactul la alergare e ~2–3× greutatea corpului la fiecare pas, la mers ~1,2× (ACSM, obezitate: modalități cu impact redus la început).
export function cardioMode(st, opts = {}) {
  const p = st.profile || {}; const set = st.settings.cardio || 'auto';
  const eq = p.equipment || [];
  const hasT = !eq.length || eq.includes('tread'); const hasB = !eq.length || eq.includes('bike');
  const { kg, bmi, h } = bodyStats(st);
  const joints = (p.injuries || []).some((j) => ['knee', 'ankle', 'hip'].includes(j));
  // pragul de alergare stabilit de sportiv: sub 120 kg aleargă, de la 120 kg cardio fără impact
  let level = 0; const why = [];
  if (kg >= RUN_MAX_KG) { level = 2; why.push(`${Math.round(kg)} kg, peste pragul tău de ${RUN_MAX_KG} kg`); if (joints) why.push('istoric de dureri la genunchi, gleznă sau șold'); }
  if (st.settings.lowImpact && level < 1) level = 1;
  const auto = set === 'auto';
  if (!auto) level = { run: 0, runwalk: 1, incline: 2, bike: 2, alt: 2 }[set] ?? level;
  if (opts.ready?.pain) { level = 2; why.push('durere articulară azi'); }
  let mode = level === 0 ? 'run' : level === 1 ? 'runwalk' : null;
  if (level === 2) {
    const pref = !auto && set !== 'alt' ? set : (p.lowPref || 'alt');
    if (pref === 'incline' && hasT) mode = 'incline';
    else if (pref === 'bike' && hasB) mode = 'bike';
    else mode = opts.hard ? (hasB ? 'bike' : 'incline') : (hasT ? 'incline' : 'bike');
    if (opts.ready?.pain && hasB) mode = 'bike';
  }
  let back = null;
  if (auto && level === 2 && kg >= RUN_MAX_KG && !opts.ready?.pain) back = `Treci la alergare când ajungi sub ${RUN_MAX_KG} kg — mai ai ~${Math.max(1, Math.ceil(kg - RUN_MAX_KG))} kg.`;
  const note = level === 0 && joints && mode === 'run' ? 'Ai istoric de dureri articulare: dacă apare durere în timpul alergării, trece pe bicicletă din Setări → Cardio.' : null;
  return { mode, level, auto, why, back, note, label: MODES[mode].label, how: MODES[mode].how, hrAdj: mode === 'bike' ? -7 : 0 };
}
const adj = (range, d) => range.map((x) => x + d);

/* ───────── încărcare: sRPE (Foster 2001), monotonie și strain (Foster 1998) ───────── */
export const sessionLoad = (s) => (s.done && s.srpe && s.dur ? s.srpe * s.dur : 0);
export function loadStats(st, w) {
  const start = parseIso(startMonday(st)); start.setDate(start.getDate() + w * 7);
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(d.getDate() + i); return iso(d); });
  const daily = days.map((d) => st.sessions.filter((s) => s.date === d).reduce((a, s) => a + sessionLoad(s), 0));
  const total = daily.reduce((a, b) => a + b, 0);
  const mean = total / 7;
  const sd = Math.sqrt(daily.reduce((a, b) => a + (b - mean) ** 2, 0) / 6);
  const monotony = total && sd > 0 ? mean / sd : null;
  const prev = []; for (let i = 1; i <= 4 && w - i >= 0; i++) { const t = loadStatsLite(st, w - i); if (t) prev.push(t); }
  const base = prev.length ? prev.reduce((a, b) => a + b, 0) / prev.length : null;
  return { total, monotony, strain: monotony ? total * monotony : null, base, logged: daily.filter(Boolean).length };
}
function loadStatsLite(st, w) {
  const start = parseIso(startMonday(st)); start.setDate(start.getDate() + w * 7);
  const a = iso(start); const e = new Date(start); e.setDate(e.getDate() + 6); const b = iso(e);
  return st.sessions.filter((s) => s.date >= a && s.date <= b).reduce((x, s) => x + sessionLoad(s), 0);
}

/* ───────── screening energie (inspirat din IOC REDs CAT2, 2023) — doar semnalare, nu diagnostic ───────── */
export const REDS_Q = [
  { id: 'restrict', t: 'Mănânci intenționat mult mai puțin decât ai nevoie sau sari peste mese ca să slăbești mai repede?' },
  { id: 'loss', t: 'Ai slăbit mai mult de ~1% din greutate pe săptămână în ultima lună?' },
  { id: 'fatigue', t: 'Oboseală persistentă care nu trece după 1–2 zile de odihnă?' },
  { id: 'perf', t: 'Performanța a scăzut în ultimele săptămâni, deși te antrenezi constant?' },
  { id: 'ill', t: 'Te-ai îmbolnăvit des (răceli, infecții) în ultimele 2–3 luni?' },
  { id: 'bone', t: 'Dureri osoase localizate sau o fractură de stres în ultimul an?', w: 2 },
  { id: 'hormone', m: 'Libido scăzut sau erecții matinale mult mai rare decât de obicei?', f: 'Menstruație neregulată sau absentă (fără contracepție hormonală)?', w: 2 },
  { id: 'mood', t: 'Iritabilitate, somn prost sau stare de spirit scăzută fără un motiv clar?' },
];
export function redsResult(ans) {
  const score = REDS_Q.reduce((a, q) => a + (ans[q.id] ? (q.w || 1) : 0), 0);
  const level = score <= 1 ? 'verde' : score <= 3 ? 'galben' : score <= 5 ? 'portocaliu' : 'roșu';
  const text = {
    verde: 'Niciun semnal de deficit energetic. Repetă screening-ul peste 4 săptămâni.',
    galben: 'Câteva semnale. Mănâncă suficient în jurul antrenamentelor (carbohidrați înainte și după), redu deficitul caloric și prioritizează somnul. Repetă screening-ul în 2 săptămâni.',
    portocaliu: 'Mai multe semnale compatibile cu un deficit energetic. AQUILA nu pune diagnostice: programează o consultație la un medic de medicină sportivă. Până atunci, fără deficit caloric agresiv și fără teste maximale.',
    roșu: 'Semnale multiple, inclusiv unele importante. Mergi la un medic de medicină sportivă înainte să continui cu volumul actual. Până atunci: antrenamente ușoare, mese regulate, fără deficit caloric.',
  }[level];
  return { score, level, text };
}

/* ───────── ridicări: progresie dublă (repetări → greutate) ───────── */
function liftHistory(st, day, exId) {
  const out = [];
  for (const s of doneSessions(st)) {
    if (s.day !== day) continue;
    const e = s.lifts?.[exId];
    if (!e || REDUCED.has(e.plan?.action) || (e.swap || null) !== (st.swaps?.[exId] || null)) continue;
    const sets = e.sets.filter((x) => x.done && x.r > 0 && x.w != null && x.w !== '');
    if (sets.length) out.push({ date: s.date, sets, plan: e.plan });
  }
  return out;
}

export function bestE1rm(st, exId) {
  const bw = latestBodyweight(st) || st.profile?.weight || 0;
  let best = 0;
  for (const s of st.sessions) {
    const e = s.lifts?.[exId];
    if (!e || e.swap) continue;
    for (const x of e.sets) if (x.done) best = Math.max(best, e1rm(EX[exId].kind === 'wbw' ? bw + (+x.w) : +x.w, +x.r));
  }
  return best;
}

export function liftTarget(st, day, slot, opts = {}) {
  const ex = EX[slot.id];
  const hist = liftHistory(st, day, slot.id);
  const deload = opts.deload;
  const adj = deload || opts.test ? 0 : setAdj(st, day, slot.id, opts.date);
  let sets = deload ? Math.max(2, Math.ceil(slot.sets * 0.6)) : slot.sets + adj;
  if (opts.reentry && !deload) sets = Math.max(2, sets - 1);
  const flat = (r) => Array.from({ length: sets }, () => r);
  let t;

  if (!hist.length) {
    // Fără istoric pe acest slot: estimăm din e1RM-ul aceluiași exercițiu din altă zi.
    const best = bestE1rm(st, slot.id);
    if (best > 0) {
      const bw = latestBodyweight(st) || st.profile?.weight || 0;
      const raw = best / (1 + slot.max / 30) * 0.95;
      const w = roundLoad(ex.kind, ex.kind === 'wbw' ? raw - bw : raw, ex.inc);
      t = { w, reps: flat(slot.min), action: 'start', note: `Estimat din forța ta de la ${ex.name}. Țintește ${slot.min}–${slot.max} repetări cu 2 în rezervă.` };
    } else {
      t = { w: null, reps: flat(slot.min), action: 'start', note: `Prima sesiune: alege o greutate pe care o poți face de ~${slot.max + 2} ori. Aplicația preia de aici.` };
    }
  } else {
    const last = hist[0];
    const top = Math.max(...last.sets.map((x) => +x.w));
    const complete = last.sets.length >= slot.sets;
    const reps = last.sets.map((x) => +x.r);
    const rpes = last.sets.map((x) => +x.rpe).filter(Boolean);
    const grind = rpes.length && Math.max(...rpes) >= 10;
    const allTop = complete && reps.every((r) => r >= slot.max) && !grind;
    const allMin = reps.every((r) => r >= slot.min);
    const inc = ex.inc ?? stepFor(ex.kind, top);

    if (allTop) {
      t = { w: roundLoad(ex.kind, top + inc, ex.inc), reps: flat(slot.min), action: 'load', note: `Ai închis intervalul (${slot.max} × ${last.sets.length}). Urcă la ${fmt(top + inc, ex)} și pornește de la ${slot.min}.` };
    } else if (allMin) {
      const next = flat(slot.min).map((_, i) => clamp((reps[i] ?? reps[reps.length - 1]) + 1, slot.min, slot.max));
      t = { w: top, reps: next, action: 'reps', note: `Aceeași greutate, +1 repetare pe serie. Întâi repetări, apoi greutate.` };
    } else {
      const fails = hist.slice(0, 2).filter((h) => h.sets.some((x) => +x.r < slot.min)).length;
      if (fails >= 2) {
        const w = roundLoad(ex.kind, top - Math.max(inc, Math.abs(top) * 0.1), ex.inc);
        t = { w, reps: flat(slot.min), action: 'reset', note: `Două sesiuni sub ${slot.min} repetări. Scădem la ${fmt(w, ex)} și reconstruim mai puternic.` };
      } else {
        t = { w: top, reps: flat(slot.min), action: 'hold', note: `Repetă greutatea și atinge minim ${slot.min} pe fiecare serie.` };
      }
    }
  }

  // Ajustări de context: descărcare și readiness
  if (deload && t.w != null) {
    t.w = roundLoad(ex.kind, t.w > 0 ? t.w * 0.9 : t.w - 2.5, ex.inc);
    t.note = 'Săptămână de descărcare: ~60% din serii, 90% din greutate. Bară rapidă, zero grind.';
    t.action = 'deload';
  }
  if (opts.ready?.zone === 'red' && t.w != null) {
    t.reps = t.reps.slice(0, Math.max(2, t.reps.length - 1));
    t.w = roundLoad(ex.kind, t.w > 0 ? t.w * 0.9 : t.w - 2.5, ex.inc);
    t.note = 'Readiness roșu: o serie mai puțin, −10% greutate, 3 repetări în rezervă.';
    t.action = 'ease';
  } else if (opts.ready?.zone === 'amber' && t.action === 'load') {
    t.w = hist[0] ? Math.max(...hist[0].sets.map((x) => +x.w)) : t.w;
    t.reps = t.reps.map(() => slot.max);
    t.note = 'Readiness galben: amânăm saltul de greutate. Confirmă intervalul de sus încă o dată.';
    t.action = 'hold';
  }
  if (opts.reentry && !deload && t.w != null && t.action !== 'ease') {
    t.w = roundLoad(ex.kind, t.w > 0 ? t.w * 0.9 : t.w - 2.5, ex.inc);
    t.note = 'Revii după o pauză de peste 10 zile: o serie mai puțin și −10% greutate săptămâna asta. Reantrenarea nu e mai rapidă decât antrenamentul inițial.';
    t.action = 'ease';
  }
  // regulile din cărți: efortul țintă al săptămânii, pauza, încălzirea, seriile adăugate
  const ph = phaseOf(st, opts.date);
  t.rir = rirTarget(st, slot.id, opts.date, opts);
  t.rest = restFor(st, slot.id, opts.date);
  if (adj > 0 && !deload) t.added = adj;
  if (adj < 0 && !deload) t.removed = -adj;
  if (ex.main && t.w != null && t.w > 0 && ex.kind !== 'wbw') t.warm = [[0.4, 8], [0.6, 5], [0.8, 3]].map(([f, r]) => `${roundLoad(ex.kind, t.w * f, ex.inc)}×${r}`);
  t.phase = ph.key;
  t.sets = t.reps.length;
  return t;
}

const fmt = (w, ex) => {
  if (ex.kind === 'wbw') return w > 0 ? `+${w} kg lest` : w < 0 ? `${Math.abs(w)} kg asistență` : 'greutatea corpului';
  return `${w} kg${ex.kind === 'db' ? '/mână' : ''}`;
};
export const fmtLoad = (w, exId) => (w == null || w === '' ? '—' : fmt(+w, EX[exId]));

/* ───────── greutate corporală & teste ───────── */
export function latestBodyweight(st) {
  const b = [...st.body].sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  return b?.kg ?? null;
}

export function maxFor(st, exId) {
  // Maxim: ultimul test sau cea mai bună serie înregistrată după el
  const tests = st.tests.filter((t) => t.ex === exId).sort((a, b) => (a.date < b.date ? 1 : -1));
  const test = tests[0];
  let best = test?.value ?? 0;
  for (const s of st.sessions) {
    if (test && s.date < test.date) continue;
    const e = s.core?.[exId];
    if (e) for (const x of e.sets) if (x.done) best = Math.max(best, +x.r || 0);
  }
  return { value: best || null, testDate: test?.date ?? null };
}

/* ───────── repetări maxime (abdomen + greutatea corpului) ───────── */
// Sit-ups (metoda aleasă de utilizator): test de maxim fără pauză → 4 serii la ~60% din maxim (plaja 50–70%),
// +2 repetări pe serie după fiecare săptămână în care ai bifat toate seriile, plafon 70%; retest la 3 săptămâni.
export function situpTest(st) {
  const c = st.tests.filter((t) => t.ex === 'situp').map((t) => ({ date: t.date, value: +t.value }));
  for (const s of st.sessions) { const e = s.core?.situp; if (s.done && e?.test && e.sets[0]?.done && +e.sets[0].r > 0) c.push({ date: s.date, value: +e.sets[0].r, sid: s.id }); }
  return c.sort((a, b) => (a.date < b.date ? 1 : -1))[0] || null;
}
function situpTarget(st, sets, opts) {
  const test = situpTest(st);
  const age = test ? daysBetween(test.date, iso()) : 999;
  if (!test || age >= 21) {
    return { mode: 'test', per: null, sets, note: test ? `Au trecut ${Math.floor(age / 7)} săptămâni de la ultimul test (${test.value}). Seria 1: retestează maximul — cât mai multe sit-ups corecte, fără pauză. Restul seriilor se calculează la ~60%.` : 'Seria 1: test de maxim — cât mai multe sit-ups corecte, fără pauză. Notează cifra; restul seriilor se calculează la ~60%.' };
  }
  const max = test.value; const base = Math.max(3, Math.round(max * 0.6)); const cap = Math.max(base, Math.round(max * 0.7));
  const now = weekIndex(st); const weeks = new Set();
  for (const s of st.sessions) {
    const e = s.core?.situp;
    if (!s.done || !e || e.test || s.date <= test.date || s.id === test.sid) continue;
    const w = weekIndex(st, s.date); if (w >= now) continue;
    const done = e.sets.filter((x) => x.done).map((x) => +x.r || 0);
    if (done.length >= sets && e.t != null && done.every((r) => r >= e.t)) weeks.add(w);
  }
  let per = Math.min(cap, base + 2 * weeks.size);
  let note = per >= cap && weeks.size ? `Ai ajuns la ~70% din maxim (${max}): ${per} pe serie până la retest.` : weeks.size ? `${per} pe serie (~${Math.round(per / max * 100)}% din maximul ${max}) — +2 față de săptămâna trecută. Doar cu formă bună.` : `Maxim ${max} → ${per} pe serie (~60%). Săptămâna viitoare +2 dacă bifezi toate seriile curat.`;
  if (opts.ready?.zone === 'red') { per = Math.max(Math.round(max * 0.5), per - 2); note = 'Readiness roșu: aproape de 50% din maxim azi, formă perfectă.'; }
  return { mode: 'train', per, sets, max, note, weekly: true, retestIn: 21 - age };
}

export function repTarget(st, exId, sets = 3, opts = {}) {
  const ex = EX[exId];
  // McGill Big 3: piramidă fixă de ținute de 10 s
  if (ex.pyr) return { mode: 'train', per: null, pyr: ex.pyr.slice(0, sets), sets, note: `Ținute de 8–10 s: ${ex.pyr.join(' · ')}${ex.side ? ' pe fiecare parte' : ''}, 20–30 s pauză între serii. Calitate, nu oboseală.` };
  if (exId === 'situp') return situpTarget(st, sets, opts);
  // hanging leg raises, plank: +pas în fiecare săptămână în care ai lucrat exercițiul
  const W = CORE_WEEKLY[exId];
  if (W) {
    const now = weekIndex(st);
    const weeks = new Set(st.sessions.filter((s) => s.done && s.core?.[exId]?.sets?.some((x) => x.done)).map((s) => weekIndex(st, s.date)).filter((w) => w < now));
    let per = W.base + W.step * weeks.size;
    let note = weeks.size ? `Săptămâna ${weeks.size + 1}: ${per}${W.unit === 's' ? ' s' : ' rep'} pe serie (+${W.step}${W.unit === 's' ? ' s' : ''} față de săptămâna trecută).` : `Start: ${per}${W.unit === 's' ? ' s' : ' rep'} pe serie. Săptămâna viitoare +${W.step}${W.unit === 's' ? ' s' : ''}.`;
    if (opts.ready?.zone === 'red') { per = Math.max(W.base, per - W.step); note = 'Readiness roșu: un pas mai jos azi, formă perfectă.'; }
    return { mode: 'train', per, sets, note, weekly: true };
  }
  const hold = ex.kind === 'hold';
  const step = hold ? 5 : 1;
  const floor = hold ? 15 : 3;
  const { value: max, testDate } = maxFor(st, exId);
  const hist = [];
  for (const s of doneSessions(st)) {
    const e = s.core?.[exId];
    if (e && !e.reduced && e.sets.some((x) => x.done)) hist.push(e);
  }
  if (!max && !hist.length) {
    return { mode: 'test', per: null, sets, note: hold ? 'Seria 1: ține cât de mult poți, curat. Restul le calculează aplicația.' : 'Seria 1: maxim de repetări curate. Restul le calculează aplicația.' };
  }
  let per;
  let note;
  const base = Math.max(floor, roundTo((max || 0) * 0.6, step));
  const last = hist[0];
  if (!last || last.t == null) { per = base; note = `Pornim de la ~60% din maximul tău (${max}${hold ? ' s' : ''}).`; }
  else {
    const done = last.sets.filter((x) => x.done).map((x) => +x.r || 0);
    const hit = done.length >= sets && done.every((r) => r >= last.t);
    const prev = hist[1];
    const prevMiss = prev && prev.t != null && prev.sets.filter((x) => x.done).some((x) => (+x.r || 0) < prev.t);
    if (hit) { per = last.t + step; note = `Ai bifat ${last.t}${hold ? ' s' : ''} pe toate seriile → +${step}${hold ? ' s' : ''}.`; }
    else if (prevMiss) { per = Math.max(floor, last.t - step); note = 'Două sesiuni ratate: un pas înapoi, apoi atacăm din nou.'; }
    else { per = last.t; note = `Repetă ${last.t}${hold ? ' s' : ''} pe serie până le bifezi pe toate.`; }
  }
  if (opts.ready?.zone === 'red') { per = Math.max(floor, per - step * 2); note = 'Readiness roșu: țintă redusă, calitate maximă.'; }
  const retest = max && per >= Math.round(max * 0.85);
  const since = testDate ? daysBetween(testDate, iso()) : 999;
  return { mode: 'train', per, sets, max, note, retest: retest || since >= 28 };
}

/* ───────── alergare ───────── */
function lastRun(st, day) {
  for (const s of doneSessions(st)) if (s.day === day && s.run?.done && s.run.min && !s.run.reduced) return s;
  return null;
}

export function runTarget(st, day, opts = {}) {
  const r0 = DAYS[day].run; const prio = cardioScale(st, opts.date);
  const r = { ...r0, max: Math.max(r0.min, Math.round((r0.max * prio) / 5) * 5) };
  const prev = lastRun(st, day);
  const hrMax = st.profile?.hrMax || hrMaxFromAge(st.profile?.age || 30);
  const z = zones(hrMax, st.profile?.hrRest, st.profile?.lthr);
  let min;
  let note;
  if (!prev) { min = r.min; note = `Începem cu ${r.min} min. Ritm conversațional, puls ${z.z2[0]}–${z.z2[1]}.`; }
  else {
    const p = prev.run;
    const hot = (p.hr && p.hr > z.z2[1] + 3) || (p.rpe && p.rpe >= 7);
    const easy = !p.rpe || p.rpe <= 4;
    const fresh = daysBetween(prev.date, iso()) >= 5;
    const step = r.type === 'long' ? (easy ? 10 : 5) : 5;
    if (hot) { min = p.min; note = `Data trecută ai ieșit din Zona 2${p.hr ? ` (puls ${p.hr})` : ''}. Aceeași durată, mai încet.`; }
    else if (p.min >= r.max) { min = r.max; note = `Ai ajuns la ${r.max} min. Menține durata și urmărește ritmul la același puls — asta e progresul acum.`; }
    else if (fresh) {
      // regula de ~10% (NSCA, Magness): creșterile din săptămâna asta nu depășesc 10% din volumul de alergare al săptămânii trecute
      const date = opts.date || iso(); const w = weekIndex(st, date);
      const P = w > 0 ? weekStats(st, w - 1).runMin : 0;
      let inc = Math.min(r.max, p.min + step) - p.min;
      if (P > 0) { const room = Math.floor((Math.max(10, P * 0.1) - runIncreaseWeek(st, w, day)) / 5) * 5; if (room < inc) inc = Math.max(0, room); } // minim 10 min/săpt., ca volumele mici să poată crește
      min = p.min + inc;
      note = inc > 0 ? `+${inc} min față de data trecută. Intensitatea rămâne aceeași.` : `Aceeași durată: creșterea din săptămâna asta a atins deja ~10% din volumul de alergare de săptămâna trecută (${P} min). Tendoanele se adaptează mai încet decât inima.`;
    }
    else { min = p.min; note = 'Mai puțin de o săptămână de la ultima: păstrăm durata.'; }
  }
  if (prio < 1 && min >= r.max) note = `Săptămână de forță: plafonul alergării scade la ${r.max} min (Bompa: când forța se intensifică, volumul de anduranță scade cu ~20–35%). Zona 2 rămâne aceeași.`;
  if (opts.deload) { min = Math.round(min * 0.7 / 5) * 5; note = 'Descărcare: −30% durată, aceeași Zonă 2.'; }
  if (opts.reentry && !opts.deload) { min = Math.max(20, Math.round(min * 0.7 / 5) * 5); note = 'Revii după o pauză: −30% durată, Zona 2 relaxată. Anduranța se pierde mai repede decât forța, revine treptat.'; }
  if (opts.ready?.zone === 'red') { min = Math.max(20, Math.round(min * 0.75 / 5) * 5); note = 'Readiness roșu: −25% durată, ritm foarte relaxat.'; }
  const cm = cardioMode(st, opts);
  return { min, note, mode: cm.mode, modeNote: cm.how, cm, z2: adj(z.z2, cm.hrAdj), structure: r.structure };
}

/** Câte minute de alergare au crescut săptămâna asta față de alergările anterioare din aceleași zile (pentru regula de 10%). */
function runIncreaseWeek(st, w, exceptDay) {
  let inc = 0;
  for (const s of st.sessions) {
    if (!s.done || !s.run?.done || !s.run.min || s.day === exceptDay || weekIndex(st, s.date) !== w) continue;
    const prev = doneSessions(st).find((x) => x.day === s.day && x.date < s.date && x.run?.done && x.run.min && !x.run.reduced);
    if (prev) inc += Math.max(0, +s.run.min - +prev.run.min);
  }
  return inc;
}
/** Eficiența aerobă: viteza echivalentă la mijlocul Zonei 2 (km/h × puls-țintă / puls mediu), pe același aparat.
 *  Dacă urcă la același efort, motorul aerob crește (Magness, NSCA: pulsul scade la aceeași viteză). */
export function aerobicEff(st, mode = null) {
  const z = hrRanges(st).z2; const mid = (z[0] + z[1]) / 2;
  return st.sessions.filter((s) => s.done && s.run?.done && +s.run.km > 0 && +s.run.hr > 0 && +s.run.min > 0 && (!mode || (s.run.mode || 'run') === mode))
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .map((s) => ({ date: s.date, mode: s.run.mode || 'run', kmh: +(+s.run.km / (+s.run.min / 60)).toFixed(2), hr: +s.run.hr, v: +((+s.run.km / (+s.run.min / 60)) * (mid / +s.run.hr)).toFixed(2) }));
}

/* ───────── prag ───────── */
export function thresholdTarget(st, opts = {}) {
  let level = 0;
  let note = 'Start: 4 × 6 min la prag, 90 s ușor între repetări.';
  for (const s of doneSessions(st)) {
    if (!s.thr?.done || s.thr.reduced) continue;
    const t = s.thr;
    const lv = t.level ?? 0;
    if (t.easySwap) { level = lv; note = 'Data trecută ai făcut varianta ușoară. Reluăm același nivel.'; break; }
    const zz = zones(st.profile?.hrMax || hrMaxFromAge(st.profile?.age || 30), st.profile?.hrRest, st.profile?.lthr);
    if (t.hr && t.hr > zz.thr[1] + 3) { level = lv; note = `Puls mediu ${t.hr} — peste zona de prag (${zz.thr[0]}–${zz.thr[1]}). Același nivel, ritm puțin mai lent.`; break; }
    if (t.allReps === false || (t.rpe && t.rpe >= 9)) { level = Math.max(0, lv - 1); note = 'Prea greu data trecută: un pas înapoi, split-uri egale.'; }
    else if (t.rpe && t.rpe <= 7 && t.even === true) { level = Math.min(THRESHOLD_LADDER.length - 1, lv + 1); note = lv + 1 >= THRESHOLD_LADDER.length ? 'Ai urcat toată scara. Acum crește ritmul cu 2–3 s/km la aceeași structură.' : 'Controlat și egal data trecută → următoarea treaptă.'; }
    else { level = lv; note = 'Aproape. Repetă structura și caută split-uri egale.'; }
    break;
  }
  if (opts.deload) level = Math.max(0, level - 2);
  const L = THRESHOLD_LADDER[level];
  const hrMax = st.profile?.hrMax || hrMaxFromAge(st.profile?.age || 30);
  const z = zones(hrMax, st.profile?.hrRest, st.profile?.lthr);
  const cm = cardioMode(st, { ...opts, hard: true });
  const thr = adj(z.thr, cm.hrAdj);
  if (opts.ready?.zone === 'red') return { level, ...L, easy: true, thr, z2: adj(z.z2, cm.hrAdj), cm, note: 'Readiness roșu: azi nu faci prag. 30–40 min ușor în Zona 2, reluăm marțea viitoare.' };
  return { level, ...L, thr, cm, note };
}

/* ───────── condiție (miercuri) ───────── */
export function conditioningPick(st, date = iso()) {
  const m = st.settings.condMode;
  if (m && m !== 'auto') return m;
  return ['A2', 'B', 'A1'][weekIndex(st, date) % 3];
}

export function engineTarget(st) {
  let level = 0;
  let note = '8 runde × 250 m, 45 s pauză. Notează timpul total.';
  for (const s of doneSessions(st)) {
    if (s.cond?.opt !== 'A1' || !s.cond.done) continue;
    const c = s.cond;
    const lv = c.level ?? 0;
    if (c.rpe && c.rpe <= 8 && c.even === true) { level = Math.min(ENGINE_LADDER.length - 1, lv + 1); note = 'Ai ținut split-urile: mai multă densitate.'; }
    else { level = lv; note = 'Repetă structura și bate timpul total.'; }
    if (c.timeSec) note += ` Ultimul timp: ${Math.floor(c.timeSec / 60)}:${String(c.timeSec % 60).padStart(2, '0')}.`;
    break;
  }
  return { level, ...ENGINE_LADDER[level], note };
}

export function norwegianTarget(st) {
  const hrMax = st.profile?.hrMax || hrMaxFromAge(st.profile?.age || 30);
  const z = zones(hrMax, st.profile?.hrRest, st.profile?.lthr);
  let note = `Încălzire 10 min, apoi 4 × 4 min la ${z.nor[0]}–${z.nor[1]} bpm, 3 min recuperare activă (${z.norRec[0]}–${z.norRec[1]}). Revenire 5 min.`;
  let target = null;
  for (const s of doneSessions(st)) {
    if (s.cond?.opt !== 'A2' || !s.cond.done) continue;
    const c = s.cond;
    const outs = (c.outputs || []).map(Number).filter(Boolean);
    const avg = outs.length ? outs.reduce((a, b) => a + b, 0) / outs.length : null;
    if (c.hrLast && c.hrLast < z.nor[0]) { note = `Ultimul interval a fost la ${c.hrLast} bpm — sub zonă. Crește ritmul/wattii cu ~3%.`; target = avg ? +(avg * 1.03).toFixed(1) : null; }
    else if (c.hrLast && c.hrLast > z.nor[1] || (c.rpe && c.rpe >= 10)) { note = 'Ai depășit zona sau n-ai terminat curat. Același output, ține-l constant pe toate 4.'; target = avg ? +avg.toFixed(1) : null; }
    else { note = 'Ai stat în zonă: +2% output pe fiecare interval (viteză, watti sau înclinare).'; target = avg ? +(avg * 1.02).toFixed(1) : null; }
    break;
  }
  return { note, target, nor: z.nor, rec: z.norRec };
}

export function amrapTarget(st) {
  let target = null;
  let note = 'AMRAP 10 min: câte 10 repetări pe stație. Notează rundele + repetările.';
  for (const s of doneSessions(st)) {
    if (s.cond?.opt !== 'B' || !s.cond.done) continue;
    const per = s.cond.per || 10;
    const score = (s.cond.rounds || 0) * per * (s.cond.n || 4) + (s.cond.reps || 0);
    target = score + Math.max(3, Math.ceil(score * 0.05));
    note = `Ultima dată: ${score} repetări. Țintă azi: ${target} (+${target - score}). Tranziții rapide, ritm constant.`;
    break;
  }
  return { target, note, scaling: null, stations: AMRAP_STATIONS };
}

/* ───────── PR-uri pe sesiune ───────── */
export function sessionPrs(st, sess) {
  const prs = [];
  const prior = { ...st, sessions: st.sessions.filter((s) => s.id !== sess.id && s.date <= sess.date) };
  for (const [id, e] of Object.entries(sess.lifts || {})) {
    if (e.swap) continue;
    const before = bestE1rm(prior, id);
    const bw = latestBodyweight(st) || st.profile?.weight || 0;
    const now = Math.max(0, ...e.sets.filter((x) => x.done).map((x) => e1rm(EX[id].kind === 'wbw' ? bw + (+x.w) : +x.w, +x.r)));
    if (now > before + 0.01 && before > 0) prs.push({ id, text: `${EX[id].name}: e1RM ${Math.round(now)} kg` });
  }
  for (const [id, e] of Object.entries(sess.core || {})) {
    const before = maxFor(prior, id).value || 0;
    const now = Math.max(0, ...e.sets.filter((x) => x.done).map((x) => +x.r || 0));
    if (now > before && before > 0) prs.push({ id, text: `${EX[id].name}: ${now}${EX[id].kind === 'hold' ? ' s' : ' rep'}` });
  }
  return prs;
}

/* ───────── statistici ───────── */
export function weekStats(st, wIdx) {
  const start = parseIso(startMonday(st));
  start.setDate(start.getDate() + wIdx * 7);
  const a = iso(start); const end = new Date(start); end.setDate(end.getDate() + 6); const b = iso(end);
  const ss = st.sessions.filter((s) => s.done && s.date >= a && s.date <= b);
  let runMin = 0, tonnage = 0, sets = 0;
  for (const s of ss) {
    if (s.run?.done) runMin += +s.run.min || 0;
    if (s.thr?.done) runMin += s.thr.totalMin || 0;
    for (const e of Object.values(s.lifts || {})) for (const x of e.sets) if (x.done) { sets++; tonnage += Math.max(0, +x.w || 0) * (+x.r || 0); }
  }
  return { from: a, to: b, sessions: ss.length, days: new Set(ss.map((s) => s.day)), runMin, tonnage, sets };
}

/* ═══════════ Regulile din cărți (RP Hypertrophy, Bompa, NSCA Essentials, Magness), aplicate pe programul tău ═══════════
   Exercițiile, seriile și intervalele de repetări rămân cele din program;
   antrenorul reglează efortul țintă, seriile în plus, pauzele, descărcarea, testele și doza de cardio. */
export const BLOCK = 8;
const BEGINNER = (st) => (st.profile?.liftExp || '<1') === '<1';
/** Faza săptămânii în blocul de 8: S1–S4 hipertrofie (acumulare), S5–S6 forță (intensificare), S7 descărcare, S8 test. */
export function phaseOf(st, date = iso()) {
  const w = weekIndex(st, date); const bw = (w % BLOCK) + 1; const block = Math.floor(w / BLOCK);
  if (isTestWeekIdx(st, w)) return { key: 'test', name: 'Test', bw, block, w, goal: 'Teste odihnit: repere noi pentru toate țintele.' };
  if (isDeloadIdx(st, w)) return { key: 'deload', name: 'Descărcare', bw, block, w, goal: 'Volum redus, intensitate păstrată: oboseala dispare, adaptările rămân.' };
  if (bw >= 5) return { key: 'str', name: 'Forță', bw, block, w, goal: 'Intensificare: aceleași serii, mai aproape de limită la exercițiile principale. Pauze lungi.' };
  return { key: 'hyp', name: 'Hipertrofie', bw, block, w, goal: 'Acumulare: seriile cresc doar când te recuperezi, efortul urcă de la o săptămână la alta.' };
}
/** Repetări în rezervă țintă: hipertrofie 3 → 2, forță 2 → 1 la principale; începătorii nu coboară sub 2 la compuși; descărcare 4. */
export function rirTarget(st, id, date = iso(), opts = {}) {
  const ph = phaseOf(st, date); const main = !!EX[id]?.main;
  if (ph.key === 'deload') return 4; if (ph.key === 'test') return main ? 1 : 3;
  const wave = { 1: 3, 2: 3, 3: 2, 4: 2, 5: 1, 6: 1 }[ph.bw] ?? 2;
  let r = main ? (ph.key === 'str' ? wave : Math.max(2, wave)) : Math.max(1, wave);
  if (!EX[id]?.iso && BEGINNER(st)) r = Math.max(2, r); // începătorii: compușii (principali sau nu) rămân la ≥ 2 RIR
  if (opts.ready?.zone === 'amber') r += 1;
  if (opts.reentry) r += 1;
  return Math.min(4, r);
}
/** Pauza (NSCA): 2–3 min la compuși în hipertrofie, 3 min în săptămânile de forță, 90 s accesorii, 60 s izolări. */
export function restFor(st, id, date = iso()) {
  const ex = EX[id]; const ph = phaseOf(st, date);
  if (st.settings.restAuto === false) return ex?.main ? st.settings.restMain : st.settings.restAcc;
  if (ex?.main) return ph.key === 'str' || ph.key === 'test' ? 180 : 150;
  return ex?.iso ? 60 : 90;
}
/** Doza de cardio după cărți (Bompa): în săptămânile de forță, volumul de anduranță scade cu ~20%; în rest, duratele din program. */
export const cardioScale = (st, date = iso()) => (phaseOf(st, date).key === 'str' ? 0.8 : 1);

/* ───────── seriile adăugate (RP): de la volumul din program în sus, doar când te recuperezi ───────── */
const DAY_CAP = 25; const MUSCLE_CAP = 10;
const adjKey = (day, id) => `${day}:${id}`;
export function setAdj(st, day, id, date = iso()) {
  const b = phaseOf(st, date).block;
  if (st.setBlock !== b) return 0; // bloc nou: volumul repornește de la cel din program
  return st.setAdj?.[adjKey(day, id)] || 0;
}
/** După sesiune: +1 serie dacă performanța a crescut și efortul a fost sub control; −1 dacă a scăzut clar. Plafoane: ~25 serii pe sesiune, ~10 pe grupă. */
export function adjustSets(st, sess) {
  const out = []; const D = DAYS[sess.day]; if (!D?.lifts) return out;
  const ph = phaseOf(st, sess.date);
  if (st.setBlock !== ph.block) { st.setBlock = ph.block; st.setAdj = {}; }
  if (ph.key === 'deload' || ph.key === 'test') return out;
  st.setAdj ||= {};
  const total = () => D.lifts.list.reduce((a, x) => a + x.sets + (st.setAdj[adjKey(sess.day, x.id)] || 0), 0);
  const muscleSets = (m) => D.lifts.list.filter((x) => EX[x.id].muscle === m).reduce((a, x) => a + x.sets + (st.setAdj[adjKey(sess.day, x.id)] || 0), 0);
  const prior = { ...st, sessions: st.sessions.filter((s) => s.id !== sess.id) };
  for (const slot of D.lifts.list) {
    const e = sess.lifts?.[slot.id]; if (!e || e.swap || REDUCED.has(e.plan?.action)) continue;
    const ds = e.sets.filter((x) => x.done && +x.r > 0); if (!ds.length) continue;
    const prev = liftHistory(prior, sess.day, slot.id)[0]; if (!prev) continue;
    const bw = latestBodyweight(st) || st.profile?.weight || 0; const ld = (x) => (EX[slot.id].kind === 'wbw' ? bw + (+x.w || 0) : +x.w || 0);
    // media e1RM pe serii: prinde și repetările adăugate la aceeași greutate (progresia dublă)
    const avg = (xs) => xs.reduce((q, x) => q + e1rm(ld(x), +x.r), 0) / xs.length;
    const now = avg(ds); const was = avg(prev.sets);
    const rpes = ds.map((x) => +x.rpe).filter(Boolean); const grind = rpes.filter((r) => r >= 10).length;
    const k = adjKey(sess.day, slot.id); const cur = st.setAdj[k] || 0;
    if (now >= was * 1.01 && grind === 0 && cur < 2 && total() < DAY_CAP && muscleSets(EX[slot.id].muscle) < MUSCLE_CAP) { st.setAdj[k] = cur + 1; out.push({ id: slot.id, d: 1 }); }
    else if ((now < was * 0.95 || grind >= 2) && cur > -1) { st.setAdj[k] = cur - 1; out.push({ id: slot.id, d: -1 }); }
  }
  return out;
}

/* ───────── revenirea după pauză (NSCA: ≥ 10 zile fără antrenament → săptămână mai ușoară) ───────── */
export function reentry(st, date = iso()) {
  const done = st.sessions.filter((s) => s.done && s.date < date).map((s) => s.date).sort();
  if (!done.length) return false;
  const win = done.filter((d) => daysBetween(d, date) <= 7);
  if (!win.length) return daysBetween(done[done.length - 1], date) >= 10;
  const prev = done.filter((d) => d < win[0]).pop();
  return !!prev && daysBetween(prev, win[0]) >= 10;
}

/* ───────── supraîncărcarea: semnale obiective (NSCA: performanța, efortul perceput, oboseala) ───────── */
export function otAlarm(st, date = iso()) {
  const recent = st.sessions.filter((s) => s.done && daysBetween(s.date, date) >= 0 && daysBetween(s.date, date) < 14).sort((a, b) => (a.date < b.date ? -1 : 1));
  let drops = 0;
  for (const s of recent.slice(-3)) {
    const prior = { ...st, sessions: st.sessions.filter((x) => x.date < s.date) }; let n = 0, d = 0;
    for (const [id, e] of Object.entries(s.lifts || {})) {
      if (!EX[id]?.main || e.swap || REDUCED.has(e.plan?.action)) continue; const ds = e.sets.filter((x) => x.done && +x.r > 0); if (!ds.length) continue;
      const prev = liftHistory(prior, s.day, id)[0]; if (!prev) continue; n++;
      const now = Math.max(...ds.map((x) => e1rm(+x.w || 1, +x.r))); const was = Math.max(...prev.sets.map((x) => e1rm(+x.w || 1, +x.r)));
      if (now < was * 0.95) d++;
    }
    if (n && d / n >= 0.5) drops++;
  }
  const hiRpe = recent.slice(-5).filter((s) => +s.srpe >= 9).length;
  const tired = st.sessions.filter((s) => s.missed && /Oboseal|Boal/.test(s.missed.reason || '') && daysBetween(s.date, date) >= 0 && daysBetween(s.date, date) < 14).length;
  const on = (drops >= 2 && (hiRpe >= 2 || tired >= 1)) || (hiRpe >= 3 && tired >= 1) || drops >= 3;
  return { on, drops, hiRpe, tired };
}

/* ───────── distribuția intensității la cardio (Magness: ~80% ușor) ───────── */
export function intensityDist(st, weeks = 4, ref = iso()) {
  let easy = 0, hard = 0;
  for (const s of st.sessions) {
    if (!s.done || daysBetween(s.date, ref) < 0 || daysBetween(s.date, ref) >= weeks * 7) continue;
    if (s.run?.done) easy += +s.run.min || 0;
    if (s.thr?.done) { if (s.thr.easySwap) easy += 35; else hard += s.thr.totalMin || 30; }
    if (s.cond?.done) hard += 25;
  }
  return { easy, hard, pct: easy + hard ? Math.round((easy / (easy + hard)) * 100) : null };
}
/** Forța relativă alometrică (Bompa): e1RM × greutate^−0,67. */
export const relStrength = (e1, kg) => (e1 && kg ? Math.round(e1 * Math.pow(kg, -0.67) * 100) / 100 : 0);

/** Raportul blocului de 8 săptămâni: consecvență, forță la începutul și la finalul blocului, cardio, greutate. */
export function blockReport(st, block, today = iso()) {
  const start = addDaysIso(startMonday(st), block * BLOCK * 7); const end = addDaysIso(start, BLOCK * 7 - 1);
  if (start > today) return null;
  const to = end < today ? end : today;
  const ss = st.sessions.filter((s) => s.date >= start && s.date <= to);
  const done = ss.filter((s) => s.done).length; const days = daysBetween(start, to) + 1; const planned = Math.max(1, Math.round((days / 7) * 6));
  const lifts = {};
  for (const id of ['bench', 'declinePress', 'hackSquat', 'rdl', 'wPull', 'pushPress']) {
    const xs = ss.filter((s) => s.done && s.lifts?.[id] && !s.lifts[id].swap && s.lifts[id].sets.some((x) => x.done)).sort((a, b) => (a.date < b.date ? -1 : 1));
    if (xs.length < 2) continue;
    const bw = latestBodyweight(st) || st.profile?.weight || 0; const v = (s) => { const xs = s.lifts[id].sets.filter((x) => x.done); return xs.reduce((q, x) => q + e1rm(EX[id].kind === 'wbw' ? bw + (+x.w || 0) : +x.w || 0, +x.r), 0) / xs.length; }; // media pe serii
    lifts[id] = { a: Math.round(v(xs[0])), b: Math.round(v(xs[xs.length - 1])), pct: Math.round(((v(xs[xs.length - 1]) - v(xs[0])) / (v(xs[0]) || 1)) * 1000) / 10 };
  }
  const body = st.body.filter((b) => b.date >= start && b.date <= to).sort((a, b) => (a.date < b.date ? -1 : 1));
  const dist = intensityDist(st, Math.ceil(days / 7), to);
  const vals = Object.values(lifts); const up = vals.filter((x) => x.pct > 1).length; const dn = vals.filter((x) => x.pct < -2).length;
  const verdict = !done ? 'Încă nu sunt sesiuni în blocul ăsta.' : done / planned < 0.7 ? 'Consecvența e problema principală: sub 70% din sesiuni. Prioritizează zilele de forță (luni, joi, vineri) și pragul de marți.'
    : dn > up ? 'Forța a scăzut la mai multe exerciții: blocul următor pornește de la volumul din program; verifică somnul și cât de agresiv e deficitul.'
    : up ? 'Progres la majoritatea exercițiilor principale. Păstrează exercițiile care merg; schimbă („Alternativă”) doar ce stagnează sau doare.'
    : 'Stabil. Dacă și blocul următor e fără progres, schimbă varianta exercițiului care stagnează.';
  return { block, start, end, done, planned, pct: Math.round((done / planned) * 100), lifts, kg: body.length > 1 ? Math.round((body[body.length - 1].kg - body[0].kg) * 10) / 10 : null, easyPct: dist.pct, cardioMin: dist.easy + dist.hard, verdict };
}
const addDaysIso = (d, n) => { const x = parseIso(d); x.setDate(x.getDate() + n); return iso(x); };

/* ───────── progresia pe cardio în ciclul de 8 săptămâni ─────────
   Săptămânile trecute: ce ai făcut (din jurnal). Săptămâna curentă: țintele de azi. Cele care urmează: proiectate cu
   aceleași reguli ca antrenorul, presupunând că bifezi curat: +5 min pe săptămână la ușoare, +10 la lungă, până la plafon;
   creșterea totală ≤ max(10 min, 10%) din săptămâna dinainte (NSCA, Magness); plafon −20% în S5–S6 (Bompa);
   descărcarea −30% durată și pragul cu 2 trepte mai jos; pragul urcă o treaptă pe săptămână reușită; S8 = teste. */
const thrWork = (L) => Math.round(L.reps * L.min + ((L.reps - 1) * L.rest) / 60);
const thrLabel = (L) => `${L.reps} × ${L.min}′${L.rest !== 90 ? ` · ${L.rest} s` : ''}`;
export function cardioCycle(st, today = iso()) {
  const now = weekIndex(st, today); const b0 = Math.floor(now / BLOCK) * BLOCK;
  const runDays = DAY_KEYS.filter((k) => DAYS[k].run);
  const hasThr = DAY_KEYS.some((k) => DAYS[k].threshold); const hasCond = DAY_KEYS.some((k) => DAYS[k].conditioning);
  const mins = Object.fromEntries(runDays.map((k) => [k, runTarget(st, k, { date: today }).min]));
  let lvl = thresholdTarget(st).level; let prev = null;
  const rows = [];
  for (let i = 0; i < BLOCK; i++) {
    const w = b0 + i; const date = addDaysIso(startMonday(st), w * 7); const ph = phaseOf(st, date);
    const cond = hasCond && ph.key !== 'test' ? CONDITIONING[conditioningPick(st, date)].name : null;
    const row = { w, bw: i + 1, phase: ph.key, name: ph.name, now: w === now, past: w < now };
    if (w < now) {
      const ss = st.sessions.filter((s) => s.done && weekIndex(st, s.date) === w);
      const t = ss.find((s) => s.thr?.done && !s.thr.easySwap);
      const c = ss.find((s) => s.cond?.done);
      rows.push({ ...row, z2: ss.reduce((a, s) => a + (s.run?.done ? +s.run.min || 0 : 0), 0), thr: t ? thrLabel(THRESHOLD_LADDER[t.thr.level ?? 0]) : null, cond: c ? CONDITIONING[c.cond.opt]?.name ?? null : null, done: ss.length });
      continue;
    }
    if (ph.key === 'test') { rows.push({ ...row, test: true, z2: null, thr: null, cond: null, note: 'Teste: Cooper 12 min și pragul de puls (30 min).' }); continue; }
    if (w > now && ph.key !== 'deload') {
      const scale = ph.key === 'str' ? 0.8 : 1;
      let room = prev ? Math.max(10, Math.floor(prev * 0.1 / 5) * 5) : 10;
      for (const k of runDays) {
        const r = DAYS[k].run; const cap = Math.max(r.min, Math.round((r.max * scale) / 5) * 5);
        if (mins[k] > cap) { mins[k] = cap; continue; }
        const inc = Math.max(0, Math.min(r.type === 'long' ? 10 : 5, cap - mins[k], room));
        mins[k] += inc; room -= inc;
      }
      if (hasThr) lvl = Math.min(THRESHOLD_LADDER.length - 1, lvl + 1);
    }
    const deload = ph.key === 'deload';
    const show = Object.fromEntries(runDays.map((k) => [k, deload ? Math.round(mins[k] * 0.7 / 5) * 5 : mins[k]]));
    const z2 = Object.values(show).reduce((a, b) => a + b, 0);
    const L = hasThr ? THRESHOLD_LADDER[deload ? Math.max(0, lvl - 2) : lvl] : null;
    const long = runDays.find((k) => DAYS[k].run.type === 'long');
    rows.push({ ...row, z2, long: long ? show[long] : null, thr: L ? thrLabel(L) : null, thrMin: L ? thrWork(L) : 0, cond });
    if (!deload) prev = z2;
  }
  return rows;
}
