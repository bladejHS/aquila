// The contest program's own screens: the checklists inside a session, the morning check, the shifts, the road to the
// contest, the scorecard, the knee gates and the guides. Pure markup: app.js owns the state and the actions.
import { esc, fmtDate, parseIso, addDays, iso } from '../engine/util.js';
import { DAY_KEYS, DAY_NAMES } from '../data/program.js';
import { GATES, LADDER, PAIN, CHECK, HOW, PACE, CDAY, RULES, PH } from '../data/m2.js';
import { EVENT_KEYS, eventOf, resultOf, mark, hope, showResult, level, gateOn, kneeSore, contestDate, shiftsOf, weekOf, weekWhere, mondayOfWeek, phaseAt, m2Phase, morning, racePace, mmss as clock, toSec, at, M2_FROM } from '../engine/m2.js';
import { itimer } from './inline-timer.js';
import { lineChart } from './charts.js';

const ro = (x, dec = 1) => Number(x.toFixed(dec)).toLocaleString('ro-RO');
const range = (mon) => `${fmtDate(mon)} – ${fmtDate(iso(addDays(parseIso(mon), 6)))}`;
const inDays = (n) => (n === 1 ? 'mâine' : `peste ${n} ${n % 100 === 0 || n % 100 >= 20 ? 'de zile' : 'zile'}`);

/* ───────── numbers written down during a session ───────── */
/** The mark of a typed value, or nothing while it cannot be read. */
export function markText(ev, v) {
  const e = eventOf(ev); if (!e?.ten || v === '' || v == null) return '';
  const n = e.unit === 'time' ? (typeof v === 'number' ? v : toSec(v)) : Number(String(v).replace(',', '.'));
  const m = n > 0 ? mark(ev, ev === 'j' && n < 10 ? n * 100 : n) : null; return m == null ? '' : `nota ${ro(m)}`;
}
const inputOf = (path, val, f, ph) => `<label class="in ${f.ev && eventOf(f.ev).ten ? 'has-mk' : ''}"><input data-f="${path}" ${f.time ? 'data-raw="1"' : ''} ${f.ev ? `data-ev="${f.ev}"` : ''} value="${esc(typeof val === 'number' && f.time ? clock(val) : val ?? '')}" placeholder="${esc(ph)}" inputmode="decimal" aria-label="${esc(f.label)}">${f.unit ? `<em>${esc(f.unit)}</em>` : ''}</label>`;
/** Fields under a run, a ride or a row: each with its label above it. */
export const fieldsHtml = (prefix, values, fields) => (fields?.length ? `<div class="m2f">${fields.map((f) => `<div><span class="lbl">${esc(f.label)}</span>${inputOf(`${prefix}.${f.k}`, values?.[f.k], f, f.short ? '24,5 sau 1:14' : f.time ? 'min:s' : '')}${f.ev ? `<output data-mk="${f.ev}">${markText(f.ev, values?.[f.k])}</output>` : ''}</div>`).join('')}</div>` : '');

const pillsHtml = (list) => (list?.length ? `<div class="pl2">${list.map(([n, q]) => `<span>${esc(n)}${q ? `<b>${esc(q)}</b>` : ''}</span>`).join('')}</div>` : '');
/** A checklist block: things to tick, some with their own timer, pills or a number to write down. */
export function stepsBody(b, D, s, { running = false, contest = false } = {}) {
  const e = s?.steps?.[b.kind] || {}; const got = e.items || {}; const v = e.v || {};
  const row = (x, i) => {
    const one = x.f?.length === 1 && !x.pills && !x.ph;
    if (one && (x.f[0].ev || x.f[0].tg)) { const f = x.f[0]; const path = `steps.${b.kind}.v.${f.k}`;
      return `<div class="evr"><div><b>${esc(x.t)}</b><small>${esc([f.tg ? `ținta ${x.d}` : x.d, x.c].filter(Boolean).join('. '))}</small></div>${inputOf(path, v[f.k], f, f.time ? 'min:s' : f.tg ? String(f.tg) : '')}${f.ev && eventOf(f.ev).ten ? `<output data-mk="${f.ev}">${markText(f.ev, v[f.k])}</output>` : ''}</div>`; }
    return `<div class="m2s ${got[i] ? 'ok' : ''}"><label class="item"><input type="checkbox" data-a="stepItem" data-k="${b.kind}" data-v="${i}" ${got[i] || e.done ? 'checked' : ''}><span><b>${esc(x.t)}${x.d ? ` <em>${esc(x.d)}</em>` : ''}</b>${x.c ? `<small>${esc(x.c)}</small>` : ''}</span></label>${pillsHtml(x.pills)}${x.ph ? itimer(`st:${D.date}:${b.kind}:${i}`, x.ph, { title: `${x.t}, ${x.d}` }) : ''}${fieldsHtml(`steps.${b.kind}.v`, v, x.f)}</div>`;
  };
  const run = b.run && !e.done ? `<button class="btn wide mt12 m2go" data-a="m2Run" data-v="${b.kind}">${running ? 'Continuă cronometrul' : b.kind === 'circ' ? 'Pornește cronometrul pe posturi' : 'Pornește lanțul, probă cu probă'}</button>` : '';
  return `${b.lead ? `<p class="note">${esc(b.lead)}</p>` : ''}${b.items.map(row).join('')}${run}
    <button class="btn ${e.done ? '' : 'gold'} wide mt12" data-a="stepsDone" data-v="${b.kind}">${e.done ? 'Bifat ✓' : contest ? 'Salvează rezultatele' : 'Bifează'}</button>`;
}

/* ───────── home: the countdown and the three numbers of the morning ───────── */
const PARTS = [['A', 'Baza'], ['B', 'Puterea'], ['C', 'Probele'], ['D', 'Ascuțirea'], ['R', 'Refacere'], ['E', 'Forță și formă'], ['F', 'Viteză și agilitate'], ['G', 'Luptă și motor']];
/** The weeks as one strip, a segment per phase; the current week is the bright cell. */
function road(st, date) {
  const d = contestDate(st); const now = weekOf(date); const end = weekWhere(st, 'R'); const before = now < end; const seg = {};
  for (let w = before ? 1 : end; w <= (before ? end - 1 : 52); w++) (seg[at(w, d).p] ||= []).push(w);
  return `<div class="m2tl" role="img" aria-label="${before ? 'Drumul până la concurs' : 'Restul anului'}">${PARTS.filter(([p]) => seg[p]).map(([p, n]) => `<div class="${seg[p].includes(now) ? 'on' : ''}" style="flex:${seg[p].length}"><u>${seg[p].map((w) => `<i class="${w < now ? 'past' : w === now ? 'now' : ''}"></i>`).join('')}</u><small>${n}</small></div>`).join('')}</div>`;
}
/** The next date worth knowing: tests, the simulation, the contest. */
function nextStop(st, date) {
  const w = weekOf(date); const stops = [[weekWhere(st, 'A', phaseLen(st, 'A') - 1), 'teste'], [weekWhere(st, 'B', 3), 'teste'], [weekWhere(st, 'C', 3), 'simularea completă'], [weekWhere(st, 'D', 1), 'concursul']];
  const x = stops.find(([k]) => k > w); return x ? `Urmează ${x[1]}: ${x[1] === 'concursul' ? fmtDate(contestDate(st)) : range(mondayOfWeek(x[0]))}.` : '';
}
const phaseLen = (st, p) => { const d = contestDate(st); for (let w = 0; w <= 52; w++) { const a = at(w, d); if (a.p === p) return a.n; } return 0; };
export function countdownCard(st, date) {
  const ph = m2Phase(st, date); const n = ph.left; const wk = ph.a.p === 'T' ? 'Trei zile de teste' : `săptămâna ${ph.a.i + 1} din ${ph.a.n}`;
  const big = n > 0 ? `<b data-count="${n}">${n}</b><small>${n === 1 ? 'zi până' : `${n % 100 === 0 || n % 100 >= 20 ? 'de zile' : 'zile'} până`} la concurs</small>` : n > -2 ? `<b class="w">AZI</b><small>${n ? 'ziua 2' : 'ziua 1'}</small>` : `<b data-count="${ph.week}">${ph.week}</b><small>săptămâni de la concurs</small>`;
  return `<section class="card m2cd"><div class="m2cd-h"><div class="m2cd-n">${big}</div><div class="m2cd-t"><h3 class="ct">${esc(ph.info.name)}</h3><p>${wk}</p></div></div>${road(st, date)}<p class="hint">${nextStop(st, date) || esc(ph.info.focus)}</p></section>`;
}
/** Shown while the program is chosen but its first week has not come. */
export function startCard(st, date, now) {
  const n = Math.round((parseIso(M2_FROM) - parseIso(date)) / 86400000);
  return `<section class="card m2cd"><h3 class="ct">Programul de 2 metri începe luni, ${fmtDate(M2_FROM)}</h3><p class="mut">${inDays(n).charAt(0).toUpperCase()}${inDays(n).slice(1)}, cu trei zile de teste. Până atunci rămâi pe ${esc(now)}.</p>
    ${prepHtml()}<button class="btn wide mt12" data-a="m2Open" data-v="0">Vezi săptămâna de teste</button></section>`;
}
const prepHtml = () => `<details class="cue mt12"><summary>Înainte să pornești</summary><ul class="bul mt8"><li>Un control înainte de teste: tensiune, EKG, analize uzuale. Vei alerga aproape de maximum. Spune-i medicului de orice tratament care schimbă pulsul sau pofta de mâncare.</li><li>Un ortoped sau un kinetoterapeut sportiv în primele două săptămâni din ianuarie, pentru genunchi.</li><li>Îți trebuie: o pistă sau 200 m măsurați, o funie reală de 5 m din februarie, o saltea groasă sub ea, o bancă de gimnastică, un aparat sau benzi pentru tracțiuni ajutate, un partener din martie. Funia o cauți de acum.</li><li>Suni la 112: durere în piept, leșin sau palpitații în efort; după o lovitură la cap, vărsături, confuzie sau durere care crește.</li></ul></details>`;
const VERDICT = { go: ['Mergi', 'Faci ședința întreagă.'], cut: ['Taie', 'O treime mai puține serii, fără sprint, sărituri și partener. Un set greu rămâne.'], stop: ['Oprește', 'Bicicletă ușoară sau nimic. Febră sau amețeală? Nimic.'] };
export function morningCard(st, date, edit) {
  const M = morning(st, date); const V = M.v && VERDICT[M.v];
  const field = (k, ph, u, val, mode) => `<label class="m2am-f"><span>${ph}</span><div class="in"><input data-am="${k}" inputmode="${mode}" value="${esc(val == null ? '' : String(val).replace('.', ','))}" aria-label="${ph}"><em>${u}</em></div></label>`;
  if (V && !edit) return `<section class="card m2am v-${M.v}"><div><p class="m2am-v">${V[0]}</p><p class="mut">${M.why.length ? `${esc(M.why.join(', '))}. ` : ''}${V[1]}${kneeSore(st, date) ? ' Genunchi peste 4: șapte zile fără sărituri, sprint și alergare rapidă.' : ''}</p></div><button class="linkbtn" data-a="m2AmEdit">Schimbă</button></section>`;
  return `<section class="card m2am"><div class="ch"><h3 class="ct">Dimineața, trei cifre</h3><small>${M.base ? `pulsul tău obișnuit: ${M.base}` : 'pulsul se compară cu media ta'}</small></div>
    <div class="m2am-r">${field('pulse', 'Puls', 'bpm', M.pulse, 'numeric')}${field('sleep', 'Somn', 'ore', M.sleep, 'decimal')}${field('knee', 'Genunchi', '/10', M.knee, 'numeric')}</div><button class="btn wide mt12" data-a="m2AmSave">Salvează</button></section>`;
}

/* ───────── the week: shifts and navigation ───────── */
export function weekNav(st, mon, today) {
  const a = phaseAt(st, mon); const w = weekOf(mon); const cur = weekOf(today);
  const kind = a.p === 'T' ? 'teste' : a.p === 'R' ? 'refacere' : a.test ? 'teste' : a.sim ? 'simularea completă' : a.p === 'E' && a.i === 0 ? 'jumătate din serii' : a.p === 'D' ? 'jumătate din serii' : a.v === 3 && a.p !== 'C' ? `săptămână ușoară${'AB'.includes(a.p) ? ', cu teste' : ''}` : `săptămâna ${a.i + 1} din ${a.n}`;
  return `<nav class="m2nav"><button data-a="m2Go" data-v="-1" aria-label="Săptămâna dinainte" ${w <= 0 ? 'disabled' : ''}>‹</button><div><b>${range(mon)}</b><small>${'TR'.includes(a.p) ? PH[a.p].n : `${PH[a.p].n}, ${kind}`}</small></div><button data-a="m2Go" data-v="1" aria-label="Săptămâna următoare" ${w >= 104 ? 'disabled' : ''}>›</button></nav>${w === cur ? '' : '<p class="center"><button class="linkbtn" data-a="m2Now">Înapoi la săptămâna asta</button></p>'}`;
}
const SHIFT = { 1: 'dimineața', 2: 'după-amiaza', 3: 'noaptea', L: 'liber' };
export function shiftCard(st, mon) {
  const sh = shiftsOf(st, mon); const prev = shiftsOf(st, iso(addDays(parseIso(mon), -7)));
  return `<section class="card"><div class="ch"><h3 class="ct">Turele tale</h3><small>${sh ? 'ședințele sunt așezate pe ele' : 'completează-le, ședințele se așază singure'}</small></div>
    <div class="shr">${DAY_KEYS.map((k, i) => { const c = sh ? sh[i] : 'L'; return `<button class="${sh ? `s${c}` : ''}" data-a="m2Shift" data-v="${i}" aria-label="${DAY_NAMES[k]}: ${SHIFT[c]}"><small>${DAY_NAMES[k].slice(0, 2)}</small><b>${sh ? c : '?'}</b></button>`; }).join('')}</div>
    <p class="hint">Atingi ziua ca să schimbi: 1 dimineața, 2 după-amiaza, 3 noaptea, L liber.</p>
    ${prev && !sh ? '<button class="btn wide mt8" data-a="m2ShiftCopy">Pune turele de săptămâna trecută</button>' : ''}</section>`;
}
export function levelsHtml(st, date) {
  if (phaseAt(st, date).p === 'R') return '';
  const L = (k, u = '') => { const x = level(st, k, date); const R = resultOf(st, k, date, true); return `<li><span>${eventOf(k).name}</span><b>${Math.round(x)}${u}</b><small>${R.date ? `ultimul test: ${showResult(k, R.v)}${u}, ${fmtDate(R.date)}` : 'pornit de la o presupunere, până la primul test'}</small></li>`; };
  return `<section class="card"><div class="ch"><h3 class="ct">Nivelul săptămânii</h3><small>de aici ies seriile</small></div><ul class="levels">${L('p')}${L('a')}${L('g')}${L('h', ' s')}<li><span>Ritmul probei</span><b>${clock(racePace(st, date) / 5)}<em> la 200 m</em></b><small>rămâne fix până cobori sub 4:15; crește doar distanța</small></li></ul></section>`;
}

/* ───────── the program: road, scorecard, gates, checkpoints, guides ───────── */
export function roadCard(st, date) {
  const ph = m2Phase(st, date); const d = contestDate(st);
  return `<section class="card"><p class="eyebrow">${ph.line}</p><h2>${esc(ph.info.name)}</h2><p class="mut">${esc(ph.info.focus)}</p>${road(st, date)}
    <label class="fld mt16"><span>Prima zi de concurs (a doua vine imediat după)</span><div><input type="date" data-a="m2Date" value="${d}"></div></label>
    <p class="hint">${st.m2?.date ? 'Tot planul se așază înapoi de la data asta.' : 'Data e presupusă. Când o afli, o schimbi aici și tot planul se mută după ea.'}</p>${date < iso(addDays(parseIso(M2_FROM), 21)) ? prepHtml() : ''}</section>`;
}
const EVENT_WEEK = { s: ['C', 1], j: ['B', 2], c: ['C', 3] };
const bestWord = (k) => { const e = eventOf(k); return e.ten ? `prag ${showResult(k, e.five)}, nota 10 la ${showResult(k, e.ten)}` : k === 't' ? 'în ziua 2: 10 la rând, după 50 de flotări' : 'în ziua 2: 10 la rând'; };
const estimate = (st, k, x, date) => (k === 'c' || x == null ? null : hope(k, x, weekWhere(st, 'R') - 1 - Math.max(0, weekOf(date))));
/** Known results with their mark, on a scale from 1 to 10, and where each can be by the contest. */
export function scoreCard(st, date) {
  const rows = EVENT_KEYS.map((k) => {
    const R = resultOf(st, k, date); const x = R?.date ? R.v : null; const m = x == null ? null : mark(k, x); const e = eventOf(k); const E = estimate(st, k, x, date);
    const span = E && e.ten ? E.map((v) => mark(k, v)).sort((p, q) => p - q) : null; const pct = (v) => `${(((v - 1) / 9) * 100).toFixed(1)}%`;
    const bar = e.ten ? `<div class="m2b"><u style="left:${pct(5)}"></u>${span ? `<s style="left:${pct(span[0])};right:calc(100% - ${pct(span[1])})"></s>` : ''}${m == null ? '' : `<i class="${m < 5 ? 'low' : ''}" style="left:${pct(m)}"></i>`}</div>` : '';
    const first = x == null && EVENT_WEEK[k] ? `primul test: ${range(mondayOfWeek(weekWhere(st, ...EVENT_WEEK[k])))}` : '';
    const sub = [bestWord(k), E ? `la concurs, cred: ${[...E].sort((p, q) => p - q).map((v) => showResult(k, k === 's' ? Math.round(v * 10) / 10 : v)).join('–')}` : first].filter(Boolean).join('; ');
    return `<li><button data-a="m2Ev" data-v="${k}"><span>${e.name}</span><b>${x == null ? '—' : showResult(k, x)}<em>${x == null || e.unit === 'time' ? '' : ` ${e.unit}`}</em></b><i class="mk ${m != null && m < 5 ? 'low' : ''}">${e.ten ? (m == null ? '?' : ro(m)) : ''}</i>${bar}<small>${sub}</small></button></li>`;
  }).join('');
  const day1 = EVENT_KEYS.filter((k) => eventOf(k).ten && k !== 'c'); const marks = day1.map((k) => { const R = resultOf(st, k, date); return R?.date ? mark(k, R.v) : null; });
  const known = marks.filter((x) => x != null); const low = day1.filter((k, i) => marks[i] != null && marks[i] < 5).map((k) => eventOf(k).name.toLowerCase());
  const avg = known.length ? known.reduce((a, b) => a + b, 0) / known.length : null;
  return `<section class="card m2sc"><div class="ch"><h3 class="ct">Fișa ta de concurs</h3><small>atingi o probă ca să scrii rezultatul</small></div>
    <div class="m2avg"><b>${avg == null ? '—' : ro(avg, 2)}</b><p>${avg == null ? 'Notele apar după primul test.' : `Media ${known.length === day1.length ? 'ta de azi' : known.length === 1 ? 'singurei probe testate' : `celor ${known.length} probe testate`}.${low.length ? ` Sub prag: ${esc(low.join(', '))}.` : known.length === day1.length ? (avg >= 7 ? ' Cu rezultatele astea treci.' : ' Pragurile sunt trecute, media nu ajunge la 7.') : ''}`}</p></div>
    <ul class="m2l">${rows}</ul><p class="hint">Trebuie minimum 5 la fiecare probă și media 7. Linia e pragul, punctul e azi, banda e unde cred că ajungi. Baremul se poate schimba: verifică anexa din anunțul tău.</p></section>`;
}
const HOW_OF = { m: 0, s: 1, j: 2, p: 3, a: 4, g: 5, h: 6 };
export function eventSheet(st, k, date) {
  const e = eventOf(k); const L = st.tests.filter((t) => t.ex === e.test && +t.value > 0).sort((a, b) => (a.date < b.date ? -1 : 1)); const R = resultOf(st, k, date); const x = R?.date ? R.v : null; const E = estimate(st, k, x, date);
  const how = HOW[HOW_OF[k]]; const unit = e.unit === 'time' ? 'min:s' : e.unit;
  return `<h2>${esc(e.name)}</h2><p class="mut mt8">${bestWord(k).charAt(0).toUpperCase()}${bestWord(k).slice(1)}.${x == null ? '' : ` Ultimul rezultat: ${showResult(k, x)}${e.unit === 'time' ? '' : ` ${e.unit}`}, ${fmtDate(R.date)}${e.ten ? `, nota ${ro(mark(k, x))}` : ''}.`}${E ? ` La concurs, cred: ${[...E].sort((p, q) => p - q).map((v) => showResult(k, k === 's' ? Math.round(v * 10) / 10 : v)).join('–')}.` : ''}</p>
    <div class="row mt12"><label class="in grow"><input id="m2EvIn" data-raw="1" data-ev="${k}" inputmode="decimal" placeholder="${e.unit === 'time' ? 'Timpul de azi, de ex. 4:45' : 'Rezultatul de azi'}"><em>${unit}</em></label><button class="btn gold" data-a="m2EvSave" data-v="${k}">Salvează</button></div><p class="hint"><output data-mk="${k}"></output></p>
    ${L.length > 1 ? lineChart(L.slice(-12).map((t) => ({ x: fmtDate(t.date), y: +t.value })), { color: '#FF8A3D', unit: e.unit === 'time' ? ' s' : ` ${e.unit}` }) : ''}
    ${L.length ? `<ul class="levels mt12">${L.slice().reverse().slice(0, 8).map((t) => `<li><span>${fmtDate(t.date)}</span><b>${showResult(k, +t.value)}${e.unit === 'time' ? '' : `<em> ${e.unit}</em>`}</b></li>`).join('')}</ul>` : ''}
    ${how ? `<h4 class="sub">Cum o faci: ${esc(how[1])}</h4><ul class="bul mt8">${how[2].map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : k === 'c' ? `<h4 class="sub">Ritmul pe posturi</h4>${paceList()}` : ''}`;
}
const paceList = () => `<ul class="levels">${PACE.map(([n, t, how]) => `<li><span>${esc(n)}</span><b>${esc(t)}</b><small>${esc(how)}</small></li>`).join('')}</ul>`;
export function gatesCard(st, date) {
  const g = gateOn(st, date); const next = GATES[g]; const from = (p, i = 0) => fmtDate(mondayOfWeek(weekWhere(st, p, i)));
  const late = g < 2 && date >= mondayOfWeek(weekWhere(st, 'B', 3)) && date < contestDate(st);
  return `<section class="card"><div class="ch"><h3 class="ct">Porțile genunchiului</h3><small>${g ? `deschisă: ${GATES[g - 1][0].toLowerCase()}` : 'toate închise'}</small></div>
    <div class="seg mt8" role="group" aria-label="Poarta deschisă">${[0, 1, 2, 3].map((n) => `<button data-a="m2Gate" data-v="${n}" aria-pressed="${n === g}">${n || 'niciuna'}</button>`).join('')}</div>
    <p class="note">${kneeSore(st, date) ? 'Genunchiul a trecut de 4: porțile sunt închise șapte zile.' : g ? `Ai voie: ${esc(GATES.slice(0, g).map((x) => x[1]).join('; '))}.` : 'Fără alergare rapidă, sprint și sărituri: exercițiile au înlocuitori.'}</p>
    ${late ? '<p class="note warn">Poarta 2 e încă închisă, iar cele 40 de sărituri nu mai au timp să crească. Medicul hotărăște dacă dai săritura și ziua 2. Până atunci: brațele, aruncarea cu mingea și sprintul la deal.</p>' : ''}
    ${next ? `<h4 class="sub">${esc(next[0])} se deschide când le ai pe toate${g ? ` (ținta: ${from(next[2])})` : ''}</h4><ul class="bul mt8">${next[3].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    <details class="cue mt12"><summary>Treptele până la 40 de sărituri la rând</summary><p>Dimineața notezi durerea la cinci coborâri lente de pe 20 cm. Urci o treaptă doar dacă nota nu crește, săriturile dor cel mult 2 din 10 și aterizezi fără zgomot.</p><ul class="levels">${LADDER.map(([p, i, x]) => `<li><span>din ${from(p, i)}</span><b class="t">${esc(x)}</b></li>`).join('')}</ul></details>
    <details class="cue"><summary>Durerea, de la 0 la 10</summary><ul class="rules">${PAIN.map(([t, d]) => `<li><b>${esc(t)}</b>${esc(d)}</li>`).join('')}</ul></details></section>`;
}
export function checkCard(st) {
  const when = [weekWhere(st, 'B') - 1, weekWhere(st, 'C') - 1, weekWhere(st, 'C', 3)].map((w) => fmtDate(iso(addDays(parseIso(mondayOfWeek(w)), 6))));
  const cells = (v) => v.map((y, i) => (Array.isArray(y) ? [fmtDate(iso(addDays(parseIso(mondayOfWeek(weekWhere(st, y[0], y[1]))), 6))), y[2]] : [when[i], y])).filter((y) => y[1]);
  return `<section class="card"><details><summary class="ch"><h3 class="ct">Dacă rămâi în urmă</h3><small>minimul la fiecare verificare</small></summary><ul class="m2k">${CHECK.map(([n, v, x]) => `<li><b>${esc(n)}</b>${pillsHtml(cells(v))}<p>${esc(x)}</p></li>`).join('')}</ul><p class="hint">Ești sub cifră? Schimbi ce scrie dedesubt. Cifrele sunt estimări făcute din pragurile oficiale.</p></details></section>`;
}
export function guidesCard() {
  const fold = (t, body) => `<details class="cue sg"><summary>${esc(t)}</summary>${body}</details>`;
  return `<section class="card"><h3 class="ct">Ziua 1, probă cu probă</h3>${HOW.map(([n, lead, tips]) => fold(`${n}: ${lead}`, `<ul class="bul mt8">${tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`)).join('')}</section>
    <section class="card"><details><summary class="ch"><h3 class="ct">Ziua 2, ritmul pe posturi</h3></summary>${paceList()}</details></section>
    <section class="card"><details><summary class="ch"><h3 class="ct">Zilele de concurs</h3></summary><ul class="rules">${CDAY.map(([t, d]) => `<li><b>${esc(t)}</b>${esc(d)}</li>`).join('')}</ul></details></section>
    <section class="card"><details><summary class="ch"><h3 class="ct">Cum crești, ce tai</h3></summary><ul class="rules">${RULES.map(([t, d]) => `<li><b>${esc(t)}</b>${esc(d.charAt(0).toUpperCase() + d.slice(1))}</li>`).join('')}
      <li><b>Săptămâna nu încape</b>4 ședințe: 1, 2, 5 și 6. 3 ședințe: 1 cu tracțiunile și dips-urile din 2, apoi 5 și 6. Nu dublezi după o zi sărită.</li><li><b>Două ședințe slabe la rând</b>Scoți o treime din serii, o săptămână.</li></ul></details></section>`;
}
