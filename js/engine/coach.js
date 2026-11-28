// Antrenorul AQUILA: citește tot istoricul și produce recomandări concrete, ordonate după prioritate.
import { EX, DAYS, DAY_KEYS, REPMAX } from '../data/program.js';
import { iso, parseIso, daysBetween, addDays, mondayOf } from './util.js';
import { weekIndex, weekStats, bestE1rm, maxFor, readiness, latestBodyweight, isDeload, thresholdTarget } from './engine.js';

const PRIO = { alert: 0, act: 1, win: 2, info: 3 };

export function coachInsights(st, today = iso()) {
  const out = [];
  const add = (tone, title, body, action) => out.push({ tone, title, body, action });
  const done = st.sessions.filter((s) => s.done).sort((a, b) => (a.date < b.date ? 1 : -1));
  const w = weekIndex(st, today);

  if (!done.length) {
    add('act', 'Primul pas: o săptămână de bază', 'Fă sesiunile exact cum sunt scrise și notează tot. După primele 7 zile, recomandările devin personale: greutăți, durate, ținte de repetări.');
    add('act', 'Testează-ți maximele', 'Un test de repetări maxime la Pull-ups, Push-ups, Squats, Sit-ups, Hanging Leg Raise și Plank îi dă antrenorului punctul de plecare.', { go: 'tests', label: 'Deschide testele' });
    return out;
  }

  // 1. Constanță în săptămâna curentă și precedentă
  const cur = weekStats(st, w);
  const prev = w > 0 ? weekStats(st, w - 1) : null;
  const dow = (parseIso(today).getDay() + 6) % 7;
  const missed = DAY_KEYS.slice(0, dow).filter((d) => d !== 'sun' && !cur.days.has(d));
  if (missed.length >= 2) add('alert', `${missed.length} sesiuni ratate săptămâna asta`, `Lipsesc: ${missed.map((d) => DAYS[d].name).join(', ')}. Nu le recupera pe toate — prioritizează pragul de marți și sesiunea de picioare, restul le lași.`);
  if (prev && prev.sessions >= 6) add('win', 'Săptămână completă', `${prev.sessions}/7 sesiuni săptămâna trecută. Asta construiește atleți hibrizi.`);

  // 2. Readiness: trend pe 7 zile
  const recent = done.filter((s) => s.readiness && daysBetween(s.date, today) <= 7).map((s) => readiness(s.readiness).score);
  if (recent.length >= 3) {
    const avg = Math.round(recent.reduce((a, b) => a + b, 0) / recent.length);
    if (avg < 50) add('alert', `Readiness mediu: ${avg}/100`, 'Oboseala se acumulează. Recomand o săptămână de descărcare: 60% din serii, −30% alergare, fără teste maxime. Prioritizează somnul (8 h+).', { do: 'deload', label: 'Activează descărcarea' });
    else if (avg >= 75) add('win', `Readiness mediu: ${avg}/100`, 'Recuperezi foarte bine. E momentul să împingi la ridicările principale.');
  }

  // 3. Descărcare programată la fiecare 6 săptămâni
  if ((w + 1) % 6 === 0 && !isDeload(st, today)) add('act', `Săptămâna ${w + 1}: descărcare planificată`, 'După 5 săptămâni de progresie, o săptămână mai ușoară consolidează adaptările. Volumul scade, intensitatea rămâne.', { do: 'deload', label: 'Activează descărcarea' });
  if (isDeload(st, today)) add('info', 'Ești în descărcare', 'Țintele din „Azi” sunt deja reduse. Bară rapidă, alergare relaxată, somn mult.', { do: 'undeload', label: 'Anulează descărcarea' });

  // 4. Stagnări la ridicări
  for (const id of ['bench', 'hackSquat', 'rdl', 'wPull', 'pushPress', 'inclineDb']) {
    const firstDay = done.find((s) => s.lifts?.[id])?.day;
    const pts = done.filter((s) => s.day === firstDay && s.lifts?.[id] && !['deload', 'ease'].includes(s.lifts[id].plan?.action) && !s.lifts[id].swap).slice(0, 4).map((s) => {
      const bw = latestBodyweight(st) || st.profile?.weight || 0;
      return Math.max(...s.lifts[id].sets.filter((x) => x.done).map((x) => ((EX[id].kind === 'wbw' ? bw : 0) + (+x.w || 0)) * (1 + Math.min(+x.r || 0, 12) / 30)), 0);
    });
    // stagnare = ultimele 3 sesiuni nu depășesc sesiunea de acum 4 sesiuni
    if (pts.length >= 4 && Math.max(pts[0], pts[1], pts[2]) <= pts[3] + 0.5) {
      add('act', `${EX[id].name} stagnează`, `Patru sesiuni fără progres la forța estimată. Scade 10%, refă intervalul de repetări în 2 săptămâni și verifică somnul + proteinele (1,8–2,2 g/kg).`);
    }
  }

  // 5. PR-uri recente
  const prs = done.filter((s) => daysBetween(s.date, today) <= 7).flatMap((s) => s.prs || []);
  if (prs.length) add('win', `${prs.length} recorduri săptămâna asta`, prs.slice(0, 4).map((p) => p.text).join(' · '));

  // 6. Volum de alergare (regula de 10%)
  if (prev && prev.runMin > 0 && cur.runMin > prev.runMin * 1.25 && dow >= 5) add('alert', 'Volum de alergare în creștere bruscă', `${cur.runMin} min față de ${prev.runMin} săptămâna trecută. Ține creșterea sub ~10–15% ca să protejezi genunchii și tendoanele.`);
  if (prev && prev.runMin) add('info', 'Volum de alergare', `${prev.runMin} min săptămâna trecută${cur.runMin ? `, ${cur.runMin} până acum` : ''}. Alergările ușoare rămân ușoare — asta face pragul să crească.`);

  // 7. Prag
  const t = thresholdTarget(st);
  if (t.level > 0) add('info', `Prag: treapta ${t.level + 1}/8`, `Următoarea sesiune: ${t.reps} × ${t.min} min, ${t.rest} s pauză. ${t.note}`);

  // 8. Teste de maxim scadente
  const due = REPMAX.filter((id) => { const m = maxFor(st, id); return !m.testDate || daysBetween(m.testDate, today) >= 28; });
  if (due.length) add('act', 'Test de repetări maxime', `${due.map((id) => EX[id].name).join(', ')} — ${due.length === REPMAX.length ? 'niciun test încă' : 'ultimul test e mai vechi de 4 săptămâni'}. Fă-l la începutul unei sesiuni ușoare (luni sau joi).`, { go: 'tests', label: 'Deschide testele' });

  // 9. Greutate corporală
  const body = [...st.body].sort((a, b) => (a.date < b.date ? -1 : 1));
  if (body.length >= 4) {
    const last = body.slice(-7), first = body.slice(-14, -7);
    if (first.length >= 3) {
      const avg = (a) => a.reduce((x, y) => x + y.kg, 0) / a.length;
      const delta = avg(last) - avg(first);
      const pct = (delta / avg(first)) * 100;
      add(pct < -1.2 ? 'alert' : 'info', `Greutate: ${delta > 0 ? '+' : ''}${delta.toFixed(1)} kg / săptămână`, pct < -1.2
        ? 'Scazi prea repede (>1%/săpt.) — riști forța și recuperarea. Adaugă ~200 kcal în zilele cu prag și picioare.'
        : pct > 0.5 ? 'Greutatea urcă. Dacă obiectivul e definirea, scade ~150–200 kcal din zilele de odihnă.'
        : 'Ritm sustenabil. Continuă.');
    }
  } else add('info', 'Cântărește-te', 'Cu 3–4 cântăriri pe săptămână, antrenorul poate corela greutatea cu performanța.', { go: 'body', label: 'Adaugă greutate' });

  // 10. Duminica
  const lastSun = done.find((s) => s.day === 'sun');
  if (!lastSun || daysBetween(lastSun.date, today) > 8) add('act', 'Nu sări peste recuperare', 'Duminica e ziua în care devii mai bun. 30–45 min de mobilitate fac diferența la alergarea de marți.');

  return out.sort((a, b) => PRIO[a.tone] - PRIO[b.tone]);
}

// Brief-ul zilei: o frază clară pentru ecranul principal
export function dayBrief(st, dayKey, ready) {
  const d = DAYS[dayKey];
  const base = {
    mon: 'Pornești săptămâna cu elan: alergare ușoară, apoi upper curat.',
    tue: 'Sesiunea-cheie a săptămânii. Controlat, egal, puternic.',
    wed: 'Ridică greu cu intenție, apoi construiește motorul.',
    thu: 'Flush aerob, apoi forță pe picioare fără să omori alergarea.',
    fri: 'Intenție explozivă. Bate seria de top de săptămâna trecută.',
    sat: 'Lungă și relaxată. Termină mai bine decât ai început.',
    sun: 'Recuperarea e antrenament. Mișcare cu intenție, nu cu intensitate.',
  }[dayKey];
  if (!ready) return base;
  if (ready.zone === 'red') return `${base} Azi însă readiness-ul e scăzut — volumul e redus automat.`;
  if (ready.zone === 'green') return `${base} Ești pregătit — caută un record.`;
  return base;
}

export function nextWeekPlan(st) {
  const mon = addDays(mondayOf(new Date()), 7);
  return DAY_KEYS.map((k, i) => ({ k, date: iso(addDays(mon, i)) }));
}
