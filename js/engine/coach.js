// The coach's verdict after a session, built only on Alex Viada's rules from "The Ultimate Hybrid Athlete":
// minimum effective dose, fatigue masks fitness, 1–2 RIR for hybrids, the braking and promotion rules,
// keystone sessions protected, Zone 2 that stays conversational, fuel between two sessions.
import { CARDIO } from '../data/program.js';
import { dayFor, sessionOf, latestKg } from './engine.js';
import { iso, addDays, parseIso } from './util.js';
import { partTiming, avg, tonnageBetween } from './track.js';

const doneSets = (e) => (e?.sets || []).filter((x) => x.done);
const rpeOf = (x) => (Number.isFinite(+x.rpe) && +x.rpe > 0 ? +x.rpe : null);

function liftFindings(blocks, s) {
  const out = { over: [], easy: [], fail: [], fade: [], strengthGaps: [], hypGaps: [], firstAt: null };
  for (const b of blocks.filter((q) => q.type === 'lifts')) {
    for (const slot of b.list) {
      const sets = doneSets(s.lifts?.[slot.id]); if (!sets.length) continue;
      const rpes = sets.map(rpeOf).filter((v) => v != null);
      const target = +slot.rpe || 8;
      // quality over volume (Viada, ch. 4): on heavy and speed work the set ends when speed or form drops
      if (['me', 'de', 'skill'].includes(slot.type) && sets.length >= 3) {
        const reps = sets.map((x) => +x.r || 0); const ws = sets.map((x) => +x.w || 0);
        const sameW = ws.every((w) => w === ws[0]);
        const repDrop = sameW && reps[0] - reps.at(-1) >= 2;
        const rpeClimb = rpes.length >= 3 && rpes.at(-1) - rpes[0] >= 2;
        if (repDrop || rpeClimb) out.fade.push(slot.id);
      }
      const t0 = sets.map((x) => x.at).filter(Boolean).sort((a, c) => a - c)[0];
      if (t0 && (out.firstAt == null || t0 < out.firstAt)) out.firstAt = t0;
      if (rpes.length) {
        const top = Math.max(...rpes);
        if (top >= 10) out.fail.push(slot.id);
        else if (top >= target + 2) out.over.push(slot.id);
        else if (slot.type === 'me' && rpes.every((v) => v <= target - 1)) out.easy.push(slot.id);
      }
      const times = sets.map((x) => x.at).filter(Boolean).sort((a, c) => a - c);
      const gaps = times.slice(1).map((t, i) => (t - times[i]) / 1000).filter((g) => g >= 5 && g <= 900);
      if (gaps.length) (slot.type === 'me' || slot.type === 'de' ? out.strengthGaps : out.hypGaps).push(avg(gaps));
    }
  }
  return out;
}

function cardioFindings(blocks, s) {
  const out = [];
  for (const b of blocks.filter((q) => q.type === 'cardio')) {
    const e = s.cardio?.[b.kind]; if (!e?.done || e.test) continue;
    const C = CARDIO[b.kind] || {};
    if (['z2', 'lsd', 'ruck'].includes(b.kind) && +e.rpe >= 5) out.push({ k: 'z2hard', name: C.name, rpe: +e.rpe });
    else if (e.all === false) out.push({ k: 'faded', name: C.name });
    else if (C.rpe && +e.rpe >= C.rpe + 2) out.push({ k: 'over', name: C.name, rpe: +e.rpe });
  }
  for (const b of blocks.filter((q) => q.type === 'fight')) {
    const e = s.fight?.[b.kind]; if (!e?.done) continue;
    const cap = b.kind === 'spar' ? 8.5 : 7.5;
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
    points.push({ k: 'warn', t: `${L.fail.map(name).join(', ')}: ai ajuns la RPE 10. Pentru un hibrid, eșecul costă prea mult: recuperarea lui fură din alergare și din lupte. Oprește seria cu 1–2 repetări în rezervă.` });
  }
  if (L.over.length) {
    brake = true;
    points.push({ k: 'warn', t: `${L.over.map(name).join(', ')}: RPE cu 2 puncte peste țintă. Regula de frânare: data viitoare tai 1–2 serii, nu forțezi. Oboseala ascunde forma, nu o construiește.` });
  }
  if (C.some((x) => x.k === 'z2hard')) {
    const x = C.find((q) => q.k === 'z2hard');
    points.push({ k: 'warn', t: `${x.name} la RPE ${x.rpe}: nu mai era Zona 2. Testul vorbirii: trebuie să poți spune o propoziție întreagă. Mai încet azi înseamnă mai rapid peste 3 luni.` });
  }
  if (C.some((x) => x.k === 'faded')) {
    const x = C.find((q) => q.k === 'faded');
    points.push({ k: 'warn', t: `${x.name}: intervalele au căzut spre final. Calitatea e stimulul: data viitoare HYBRID coboară un nivel, ca toate să fie la fel de puternice.` });
  }
  if (C.some((x) => x.k === 'over')) {
    const x = C.find((q) => q.k === 'over');
    points.push({ k: 'warn', t: `${x.name} la RPE ${x.rpe}, peste țintă. Mai mult efort decât trebuie nu aduce adaptare în plus, doar oboseală centrală care durează până la 72 de ore.` });
  }
  if (C.some((x) => x.k === 'fight')) {
    const x = C.find((q) => q.k === 'fight');
    points.push({ k: 'warn', t: `Kickboxing la RPE ${x.rpe}, peste ${x.cap}. Fără circuite de epuizare la final: ele sabotează forța de mâine.` });
  }
  if (L.fade.length) {
    points.push({ k: 'tip', t: `${L.fade.map(name).join(', ')}: ultimele serii au fost mai slabe decât prima. La forță și viteză calitatea seriei e stimulul: când viteza sau repetările cad, te oprești, chiar dacă mai erau serii.` });
  }
  const explosive = ['sprint'].map((k) => s.cardio?.[k]).concat(Object.values(s.drills || {})).filter((e) => e?.done && e.at);
  if (L.firstAt && explosive.some((e) => e.at > L.firstAt)) {
    points.push({ k: 'tip', t: 'Ai făcut forța înaintea exploziei. Ce e exploziv merge primul, proaspăt; dacă vrei potențare: 2–3 serii de 5–6 la ~80%, apoi 6–8 minute pauză înainte de sprinturi sau sărituri.' });
  }
  if (L.easy.length && !brake) {
    points.push({ k: 'good', t: `${L.easy.map(name).join(', ')}: un punct de RPE sub țintă. Dacă se repetă 3–4 săptămâni la aceeași greutate, regula de promovare urcă TM-ul cu 2,5–5 kg.` });
  }
  const sGap = avg(L.strengthGaps);
  if (sGap && sGap < 120) points.push({ k: 'tip', t: `Între seriile grele ai stat ${fmt(sGap)} în medie. Forța cere pauze lungi, 3–4 minute: fiecare serie grea trebuie să fie de calitate, nu obosită.` });
  const hGap = avg(L.hypGaps);
  if (hGap && hGap > 240) points.push({ k: 'tip', t: `La hipertrofie pauzele au fost de ${fmt(hGap)}. Două minute sunt de ajuns; restul timpului e mai bine dormit.` });

  if (T && T.plan && T.real > T.plan * 1.3 && pct >= 90) {
    points.push({ k: 'tip', t: `${T.real} minute față de ${T.plan} planificate. Doza minimă eficientă plus unu: volumul în plus costă recuperare și aduce prea puțin. Taie ce nu are scop.` });
  }
  if (pct < 70) {
    verdict = 'Parțial';
    points.push({ k: 'tip', t: `Ai făcut ${doneBlocks} din ${blocks.length} faze. Nu recupera mâine ce a rămas: volumul pierdut nu se adaugă peste sesiunea următoare.` });
  }

  const wk = weekTonnage(st, date);
  if (wk && wk.prev > 0 && wk.now > wk.prev * 1.1) points.push({ k: 'tip', t: `Tonajul săptămânii e cu ${Math.round((wk.now / wk.prev - 1) * 100)}% peste săptămâna trecută. Crește volumul cu cel mult 5–10% pe săptămână.` });

  const N = nextDay(st, date);
  const kg = latestKg(st) || 100;
  let next;
  if (part === 'am' && D.pm.length) {
    next = `Ai și sesiunea de seară. Lasă 6 ore între ele, mănâncă 30–50 g carbohidrați rapizi cu electroliți și ${Math.round(kg * 0.4)} g proteine.`;
  } else if (N.D.keystone) {
    next = `Mâine e sesiune-cheie (${N.D.title}). Somn de 8 ore și carbohidrați la cină: o faci proaspăt sau deloc.`;
  } else if (N.D.rest) {
    next = 'Mâine e zi de odihnă: zero antrenament structurat, doar mers și mobilitate ușoară. Adaptarea se întâmplă acum.';
  } else if (has(N.D, 'lifts')) {
    next = `Mâine ai forță. Proteine ${Math.round(kg * 2.2)} g azi, împărțite în 4 mese.`;
  } else {
    next = `Proteine ${Math.round(kg * 2.2)} g azi și apă: 1,2–1,5 L pentru fiecare kilogram pierdut prin transpirație.`;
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

