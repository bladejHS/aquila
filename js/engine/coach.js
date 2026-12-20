// The coach's verdict after a session, on the rules of the 2026 evidence review the plan is built from: no failure on
// compound lifts, velocity loss around 20%, Zone 2 below LT1, hard intervals that hold their quality, explosive work
// first, the sessions of a day 6 h apart. Training only: food, sleep and recovery habits are NUTRIX's.
import { CARDIO } from '../data/program.js';
import { dayFor, sessionOf } from './engine.js';
import { iso, addDays, parseIso } from './util.js';
import { partTiming, avg, tonnageBetween } from './track.js';

const doneSets = (e) => (e?.sets || []).filter((x) => x.done);
const rpeOf = (x) => (Number.isFinite(+x.rpe) && +x.rpe > 0 ? +x.rpe : null);

function liftFindings(blocks, s) {
  const out = { over: [], easy: [], fail: [], strengthGaps: [], hypGaps: [], firstAt: null };
  for (const b of blocks.filter((q) => q.type === 'lifts')) {
    for (const slot of b.list) {
      const sets = doneSets(s.lifts?.[slot.id]); if (!sets.length) continue;
      const rpes = sets.map(rpeOf).filter((v) => v != null);
      const target = +slot.rpe || 8;
      const t0 = sets.map((x) => x.at).filter(Boolean).sort((a, c) => a - c)[0];
      if (t0 && (out.firstAt == null || t0 < out.firstAt)) out.firstAt = t0;
      if (rpes.length) {
        const top = Math.max(...rpes);
        if (top >= 10) out.fail.push(slot.id);
        else if (top >= target + 2) out.over.push(slot.id);
        else if ((slot.type === 'str' || slot.type === 'top') && rpes.every((v) => v <= target - 1)) out.easy.push(slot.id);
      }
      const times = sets.map((x) => x.at).filter(Boolean).sort((a, c) => a - c);
      const gaps = times.slice(1).map((t, i) => (t - times[i]) / 1000).filter((g) => g >= 5 && g <= 900);
      if (gaps.length) (slot.type === 'str' || slot.type === 'top' ? out.strengthGaps : out.hypGaps).push(avg(gaps));
    }
  }
  return out;
}

function cardioFindings(blocks, s) {
  const out = [];
  for (const b of blocks.filter((q) => q.type === 'cardio')) {
    const e = s.cardio?.[b.kind]; if (!e?.done || e.test) continue;
    const C = CARDIO[b.kind] || {};
    if (b.kind === 'z2' && +e.rpe >= 5) out.push({ k: 'z2hard', name: C.name, rpe: +e.rpe });
    else if (e.all === false) out.push({ k: 'faded', name: C.name });
    else if (C.rpe && +e.rpe >= C.rpe + 2) out.push({ k: 'over', name: C.name, rpe: +e.rpe });
  }
  for (const b of blocks.filter((q) => q.type === 'fight')) {
    const e = s.fight?.[b.kind]; if (!e?.done) continue;
    const cap = b.kind === 'spar' || b.kind === 'hard' ? 9 : 7.5;
    if (+e.rpe > cap + 0.5) out.push({ k: 'fight', rpe: +e.rpe, cap });
  }
  return out;
}

const nextDay = (st, date) => { const d = iso(addDays(parseIso(date), 1)); return { date: d, D: dayFor(st, d) }; };
const has = (D, type) => [...D.am, ...D.pm].some((b) => b.type === type);

/**
 * The review of one part of a day (am or pm). Pure: reads the state, never writes it.
 * Returns a verdict word, one headline, up to four points and the one thing to do next.
 */
export function coachReview(st, date, part, { names = {}, minOf = () => 0 } = {}) {
  const D = dayFor(st, date); const s = sessionOf(st, date); const blocks = D[part] || [];
  if (!s || !blocks.length) return null;
  const name = (id) => names[id] || id;
  const doneBlocks = blocks.filter((b) => isDone(b, s)).length;
  const pct = Math.round(doneBlocks / blocks.length * 100);
  const L = liftFindings(blocks, s); const C = cardioFindings(blocks, s);
  const T = partTiming(blocks, s, part, minOf);
  const points = [];
  let verdict = 'Solid'; let brake = false;

  if (L.fail.length) {
    brake = true;
    points.push({ k: 'warn', t: `${L.fail.map(name).join(', ')}: ai ajuns la RPE 10. Eșecul pe exercițiile compuse costă refacere fără să aducă forță în plus: oprește seria la ~20% pierdere de viteză, cu 2–4 repetări în rezervă.` });
  }
  if (L.over.length) {
    brake = true;
    points.push({ k: 'warn', t: `${L.over.map(name).join(', ')}: RPE cu 2 puncte peste țintă. Data viitoare tai 1–2 serii, nu forțezi: oboseala în plus îți fură din sparring.` });
  }
  if (C.some((x) => x.k === 'z2hard')) {
    const x = C.find((q) => q.k === 'z2hard');
    points.push({ k: 'warn', t: `${x.name} la RPE ${x.rpe}: nu mai era Zona 2. Sub LT1 trebuie să poți vorbi în propoziții întregi; efortul ușor e cel care nu interferează cu forța.` });
  }
  if (C.some((x) => x.k === 'faded')) {
    const x = C.find((q) => q.k === 'faded');
    points.push({ k: 'warn', t: `${x.name}: intervalele au căzut spre final. Calitatea e stimulul: data viitoare pornești primul interval mai calm, ca toate să fie la fel.` });
  }
  if (C.some((x) => x.k === 'over')) {
    const x = C.find((q) => q.k === 'over');
    points.push({ k: 'warn', t: `${x.name} la RPE ${x.rpe}, peste țintă. Mai mult efort decât trebuie nu aduce adaptare în plus, doar oboseală centrală care durează până la 72 de ore.` });
  }
  if (C.some((x) => x.k === 'fight')) {
    const x = C.find((q) => q.k === 'fight');
    points.push({ k: 'warn', t: `Kickboxing la RPE ${x.rpe}, peste ${x.cap}. Fără circuite de epuizare la final: oboseala în plus nu face parte din plan.` });
  }

  const explosive = ['alactic'].map((k) => s.cardio?.[k]).concat(Object.values(s.drills || {})).filter((e) => e?.done && e.at);
  if (L.firstAt && explosive.some((e) => e.at > L.firstAt)) {
    points.push({ k: 'tip', t: 'Ai făcut forța înaintea exploziei. Sprinturile, săriturile și izometriile merg primele, proaspete: forța rapidă se antrenează doar fără oboseală.' });
  }
  if (L.easy.length && !brake) {
    points.push({ k: 'good', t: `${L.easy.map(name).join(', ')}: un punct de RPE sub țintă. HYBRID recalculează maximul estimat din seriile tale, așa că greutatea urcă singură data viitoare.` });
  }
  const sGap = avg(L.strengthGaps);
  if (sGap && sGap < 120) points.push({ k: 'tip', t: `Între seriile grele ai stat ${fmt(sGap)} în medie. Forța cere pauze de 2–3 minute: fiecare serie grea trebuie să fie rapidă, nu obosită.` });
  const hGap = avg(L.hypGaps);
  if (hGap && hGap > 240) points.push({ k: 'tip', t: `La hipertrofie pauzele au fost de ${fmt(hGap)}. Două minute sunt de ajuns.` });

  if (T && T.plan && T.real > T.plan * 1.3 && pct >= 90) {
    points.push({ k: 'tip', t: `${T.real} minute față de ${T.plan} planificate. Volumul în plus costă refacere și aduce prea puțin. Taie ce nu are scop.` });
  }
  if (pct < 70) {
    verdict = 'Parțial';
    points.push({ k: 'tip', t: `Ai făcut ${doneBlocks} din ${blocks.length} faze. Nu recupera mâine ce a rămas: volumul pierdut nu se adaugă peste sesiunea următoare.` });
  }

  const wk = weekTonnage(st, date);
  if (wk && wk.prev > 0 && wk.now > wk.prev * 1.1) points.push({ k: 'tip', t: `Tonajul săptămânii e cu ${Math.round((wk.now / wk.prev - 1) * 100)}% peste săptămâna trecută. Crește volumul cu cel mult 5–10% pe săptămână.` });

  const N = nextDay(st, date);
  let next;
  if (part === 'am' && D.pm.length) {
    next = 'Ai și sesiunea de seară. Lasă cel puțin 6 ore între ele: interferența scade când sesiunile sunt separate.';
  } else if (N.D.keystone) {
    next = `Mâine e sesiune-cheie (${N.D.title}). Dimineață notează refacerea (0–10): dacă e scăzută, HYBRID transformă sparringul în tehnică.`;
  } else if (N.D.rest) {
    next = 'Mâine e zi de odihnă: zero antrenament structurat, doar mers și mobilitate ușoară. Adaptarea se întâmplă acum.';
  } else if (has(N.D, 'lifts')) {
    next = 'Mâine ai forță: seriile se opresc când viteza scade, nu la eșec.';
  } else {
    next = 'Notează efortul sesiunii (RPE) și minutele: din ele HYBRID vede încărcarea săptămânii.';
  }

  if (brake) verdict = 'Frânează';
  else if (verdict === 'Solid' && L.easy.length && !points.some((p) => p.k === 'warn')) verdict = 'Gata de urcat';
  if (!points.length) points.push({ k: 'good', t: pct === 100 ? 'Totul la RPE-ul țintă, fără volum în plus. Exact stimulul de care e nevoie, la cel mai mic cost.' : 'Ce ai făcut a fost în parametri. Constanța bate intensitatea.' });

  const headline = {
    Solid: 'Sesiune curată. Stimulul e pus, oboseala e sub control.',
    'Gata de urcat': 'Ai avut rezervă. Corpul cere puțin mai mult, dar nu încă.',
    Frânează: 'Ai mers peste ce trebuia. Data viitoare, mai puțin și mai bine.',
    Parțial: 'Sesiune scurtată. Contează ce faci de acum, nu ce a rămas.',
  }[verdict];
  return { verdict, headline, points: points.slice(0, 4), next, pct, at: Date.now() };
}

function isDone(b, s) {
  if (b.type === 'lifts') return b.list.every((x) => (s.lifts?.[x.id]?.sets || []).length && s.lifts[x.id].sets.every((y) => y.done));
  if (b.type === 'bw') return b.ids.every((id) => (s.bw?.[id]?.sets || []).length && s.bw[id].sets.every((y) => y.done));
  if (b.type === 'cardio') return !!s.cardio?.[b.kind]?.done;
  if (b.type === 'fight') return !!s.fight?.[b.kind]?.done;
  if (b.type === 'drills') return !!s.drills?.[b.kind]?.done;
  if (b.type === 'mob') return !!s.mob?.done;
  return true;
}

function weekTonnage(st, date) {
  const d = parseIso(date); const mon = addDays(d, -((d.getDay() + 6) % 7));
  const now = tonnageBetween(st.sessions, iso(mon), date).kg;
  const prev = tonnageBetween(st.sessions, iso(addDays(mon, -7)), iso(addDays(d, -7))).kg;
  return { now, prev };
}

const fmt = (sec) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`;

