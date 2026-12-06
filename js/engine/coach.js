// Antrenorul AQUILA: citește tot istoricul și produce recomandări concrete, ordonate după prioritate.
import { EX, DAYS, DAY_KEYS, REPMAX, TEST_DAYS, COMP_TEST_DAYS, CONDITIONING } from '../data/program.js';
import { iso, parseIso, daysBetween, addDays, mondayOf } from './util.js';
import { startMonday } from './store.js';
import { weekIndex, weekStats, maxFor, readiness, latestBodyweight, isDeload, thresholdTarget, isTestWeek, isTestWeekIdx, weeksToTest, benchHistory, benchFmt, benchBetter, hrRanges, hrStatus, liftTarget, runTarget, conditioningPick, cardioMode, loadStats, bodyStats, phaseOf, otAlarm, reentry, intensityDist, blockReport, BLOCK } from './engine.js';

const PRIO = { alert: 0, act: 1, win: 2, info: 3 };

export function coachInsights(st, today = iso()) {
  const out = [];
  const add = (tone, title, body, action) => out.push({ tone, title, body, action });
  const done = st.sessions.filter((s) => s.done).sort((a, b) => (a.date < b.date ? 1 : -1));
  const w = weekIndex(st, today);
  const p = st.profile || {};

  // siguranță întâi: PAR-Q+ și medicație care modifică pulsul
  if (p.parq && Object.values(p.parq).some(Boolean)) add('alert', 'Acord medical recomandat', 'Ai răspuns „da” la cel puțin o întrebare de siguranță (PAR-Q+). Înainte de prag, teste maximale sau Norvegianul 4×4, cere acordul unui medic. Până atunci: Zona 2 și forță cu 3 repetări în rezervă.');
  if (p.hrMeds) add('info', 'Ghidează-te după RPE, nu după puls', 'Medicația care modifică pulsul face zonele de puls nesigure. Zona 2 ≈ RPE 3–4 (poți vorbi în propoziții), prag ≈ RPE 7, 4×4 ≈ RPE 8–9.');
  if (!p.v2) add('act', 'Completează profilul', 'Antrenorul are nevoie de câteva răspunsuri în plus (sănătate, accidentări, echipament, obiectiv) ca să decidă corect.', { do: 'profile', label: 'Completează profilul' });
  const cm = cardioMode(st);
  if (cm.auto && cm.level === 2) add('info', `Cardio: ${cm.label.toLowerCase()}`, `Antrenorul a mutat alergările pe ${cm.mode === 'bike' ? 'bicicletă' : 'bandă înclinată'} (${cm.why.join(', ')}): aceeași zonă de puls, mult mai puțin impact pe genunchi. ${cm.back || ''}`);
  else if (cm.auto && cm.level === 1) add('info', 'Cardio: alergare-mers', `Alergările devin alergare-mers 4′/1′. ${cm.back || ''}`);

  if (!done.length) {
    add('act', 'Primul pas: o săptămână de bază', 'Fă sesiunile exact cum sunt scrise și notează tot. După primele 7 zile, recomandările devin personale: greutăți, durate, ținte de repetări.');
    add('act', 'Testează-ți maximele', 'Un test de repetări maxime la Pull-ups, Push-ups, Squats, Sit-ups, Hanging Leg Raise și Plank îi dă antrenorului punctul de plecare.', { go: 'tests', label: 'Deschide testele' });
    return out;
  }

  // 1. Constanță în săptămâna curentă și precedentă
  const cur = weekStats(st, w);
  const prev = w > 0 ? weekStats(st, w - 1) : null;
  const dow = (parseIso(today).getDay() + 6) % 7;
  const wkStart = iso(addDays(parseIso(startMonday(st)), w * 7));
  const marked = st.sessions.filter((s) => s.missed && !s.done && s.date >= wkStart);
  const pStart = st.profile?.start || '0000';
  const missed = DAY_KEYS.slice(0, dow).filter((d, i) => d !== 'sun' && iso(addDays(parseIso(wkStart), i)) >= pStart && !cur.days.has(d) && !marked.some((m) => m.day === d));
  const sick = marked.find((s) => /Boală|Accidentare/.test(s.missed.reason || ''));
  if (sick) add('alert', `Zi ratată: ${sick.missed.reason.toLowerCase()}`, sick.missed.reason === 'Boală'
    ? 'Revino gradual: prima sesiune după boală la ~70% volum, doar Zona 2 la alergare, fără prag sau teste până la 48 h după ce dispar simptomele.'
    : 'Nu forța zona afectată. Înlocuiește exercițiile care dor (butonul „Alternativă”) și alergarea cu bicicletă sau ramat. Dacă durerea persistă peste 7 zile, mergi la medic.');
  if (missed.length >= 2) add('alert', `${missed.length} zile fără nimic notat`, `Lipsesc: ${missed.map((d) => DAYS[d].name).join(', ')}. Nu le recupera pe toate — prioritizează pragul și sesiunea grea de picioare, restul le lași.`);
  if (prev && prev.sessions >= 6) add('win', 'Săptămână completă', `${prev.sessions}/7 sesiuni săptămâna trecută. Asta construiește atleți hibrizi.`);

  // 2. Readiness: trend pe 7 zile
  const recent = done.filter((s) => s.readiness && daysBetween(s.date, today) <= 7).map((s) => readiness(s.readiness, st, s.date).score);
  if (recent.length >= 3) {
    const avg = Math.round(recent.reduce((a, b) => a + b, 0) / recent.length);
    if (avg < 50) add('alert', `Readiness mediu: ${avg}/100`, 'Oboseala se acumulează. Recomand o săptămână de descărcare: 60% din serii, −30% alergare, fără teste maxime. Prioritizează somnul (8 h+).', { do: 'deload', label: 'Activează descărcarea' });
    else if (avg >= 75) add('win', `Readiness mediu: ${avg}/100`, 'Recuperezi foarte bine. E momentul să împingi la ridicările principale.');
  }

  // 2b. Regulile din cărți: faza blocului, supraîncărcare, revenire, testul de prag, distribuția intensității
  const ph = phaseOf(st, today);
  const ot = otAlarm(st, today);
  if (ot.on && !isDeload(st, today) && !isTestWeek(st, today)) add('alert', 'Semne de supraîncărcare', `${ot.drops >= 2 ? `Forța a scăzut la ${ot.drops} sesiuni la rând. ` : ''}${ot.hiRpe ? `${ot.hiRpe} sesiuni recente cu efort 9–10. ` : ''}${ot.tired ? 'Zile ratate din oboseală sau boală. ' : ''}Îți propun descărcarea acum: oboseala acumulată se elimină într-o săptămână, adaptările rămân.`, { do: 'deload', label: 'Descarcă săptămâna asta' });
  if (reentry(st, today)) add('info', 'Bine ai revenit', 'Ai avut o pauză de peste 10 zile, așa că săptămâna asta e automat mai ușoară: o serie mai puțin, −10% greutate, alergări −30%. Revenirea nu e mai rapidă decât antrenamentul inițial, nu forța.');
  if (ph.key === 'hyp' || ph.key === 'str') add('info', `Săptămâna ${ph.bw} din bloc · ${ph.name}`, `${ph.goal} Exercițiile principale la ~${ph.key === 'str' ? (st.profile?.liftExp === '<1' ? 2 : 1) : ph.bw <= 2 ? 3 : 2} repetări în rezervă (RPE ${10 - (ph.key === 'str' ? (st.profile?.liftExp === '<1' ? 2 : 1) : ph.bw <= 2 ? 3 : 2)}), fără eșec. Seriile cresc singure când te recuperezi.`);
  if (ph.key === 'str' && ph.bw === 6) add('info', 'Ultima săptămână grea din bloc', 'Urmează descărcarea, apoi testele. La blocul următor schimbă („Alternativă”) doar exercițiile care stagnează sau dor; cele care merg rămân, ca să vezi progresul real.');
  if (!st.profile?.lthr) add('info', 'Zonele de puls sunt estimate', 'Până la primul test de prag (sâmbăta din săptămâna de test), zonele vin din vârstă și pulsul de repaus. După test le calculez din pragul tău real.');
  const idist = intensityDist(st, 4, today);
  if (idist.pct != null && idist.easy + idist.hard >= 120 && idist.pct < 70) add('act', 'Prea mult cardio greu', `Doar ${idist.pct}% din minutele de cardio din ultimele 4 săptămâni au fost ușoare. Ținta e ~80%: alergările ușoare chiar ușoare, ca să rămână energie pentru hipertrofie și forță.`);

  // 3. Descărcare programată la fiecare 6 săptămâni
  if (isTestWeek(st, today)) add('act', 'Săptămâna de test', 'Luni–sâmbătă ai teste în loc de antrenamentele obișnuite. Odihnește-te bine, încălzește-te complet și notează fiecare rezultat — antrenorul compară cu testul anterior.');
  else if (weeksToTest(st, today) === 1) add('info', 'Săptămâna viitoare: test', 'Până la test: somn 8 h, fără serii până la epuizare. Rezultatele recalibrează țintele.');
  if ((w + 2) % 8 === 0 && !isDeload(st, today) && !isTestWeek(st, today)) add('act', `Săptămâna ${w + 1}: descărcare planificată`, 'După 5 săptămâni de progresie, o săptămână mai ușoară consolidează adaptările. Volumul scade, intensitatea rămâne.', { do: 'deload', label: 'Activează descărcarea' });
  if (isDeload(st, today)) add('info', 'Ești în descărcare', `${phaseOf(st, today).bw === BLOCK - 1 ? 'Săptămâna 7 din bloc, automat. ' : ''}~60% din serii, −10% greutate, alergări −30%. Bară rapidă, somn mult.`, { do: 'undeload', label: 'Anulează descărcarea' });

  // 4. Stagnări la ridicări
  for (const id of ['bench', 'declinePress', 'hackSquat', 'rdl', 'wPull', 'pushPress', 'hammerPress']) {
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
  if (prs.length) add('win', prs.length === 1 ? 'Un record săptămâna asta' : `${prs.length} recorduri săptămâna asta`, prs.slice(0, 4).map((p) => p.text).join(' · '));

  // 6. Volum de alergare (regula de 10%)
  if (prev && prev.runMin > 0 && cur.runMin > prev.runMin * 1.25 && dow >= 5) add('alert', 'Volum de alergare în creștere bruscă', `${cur.runMin} min față de ${prev.runMin} săptămâna trecută. Ține creșterea sub ~10–15% ca să protejezi genunchii și tendoanele.`);
  if (prev && prev.runMin) add('info', 'Volum de alergare', `${prev.runMin} min săptămâna trecută${cur.runMin ? `, ${cur.runMin} până acum` : ''}. Alergările ușoare rămân ușoare — asta face pragul să crească.`);

  // 6b. încărcare sRPE: salt față de media ta și monotonie (Foster 1998)
  const ls = loadStats(st, w); const lp = w > 0 ? loadStats(st, w - 1) : null;
  if (lp && lp.monotony && lp.monotony > 2 && lp.total > (lp.base || 0)) add('alert', 'Săptămână monotonă și grea', `Monotonie ${lp.monotony.toFixed(1)} (peste 2): zile la fel de grele una după alta cresc riscul de îmbolnăvire. Păstrează duminica ușoară și alternează zilele grele cu cele ușoare.`);
  if (ls.base && ls.total > ls.base * 1.3 && dow >= 4) add('info', 'Încărcare peste media ta', `${Math.round(ls.total)} UA săptămâna asta față de ~${Math.round(ls.base)} în medie. E în regulă ocazional; dacă și readiness-ul scade, ia o zi mai ușoară.`);

  // somn
  if (p.sleepH && p.sleepH < 7) add('act', 'Somnul e cel mai ieftin supliment', `Declari ~${p.sleepH} h pe noapte. Sub 7 h, recuperarea, forța și controlul apetitului scad. Țintește 7,5–9 h; o oră în plus valorează mai mult decât orice ajustare de program.`);

  // screening energie la 4 săptămâni (în deficit caloric sau la slăbire rapidă)
  const lastReds = [...(st.reds || [])].sort((a, b) => (a.date < b.date ? -1 : 1)).pop();
  if ((p.deficit || p.goal === 'cut') && (!lastReds || daysBetween(lastReds.date, today) >= 28)) add('act', 'Screening energie (REDs)', '8 întrebări, un minut. Verifică dacă deficitul caloric îți afectează sănătatea și performanța. Nu e un diagnostic.', { do: 'reds', label: 'Fă screening-ul' });
  if (lastReds && ['portocaliu', 'roșu'].includes(lastReds.level) && daysBetween(lastReds.date, today) < 28) add('alert', `Screening energie: ${lastReds.level}`, 'Ai semnale de deficit energetic. Discută cu un medic de medicină sportivă; până atunci fără deficit agresiv și fără teste maximale.');

  // 7. Prag
  const t = thresholdTarget(st);
  if (t.level > 0) add('info', `Prag: treapta ${t.level + 1}/8`, `Următoarea sesiune: ${t.reps} × ${t.min} min, ${t.rest} s pauză. ${t.note}`);

  // 8. Teste de maxim scadente
  const due = REPMAX.filter((id) => { const m = maxFor(st, id); return !m.testDate || daysBetween(m.testDate, today) >= 28; });
  if (due.length && !isTestWeek(st, today)) add('act', 'Test de repetări maxime', `${due.map((id) => EX[id].name).join(', ')} — ${due.length === REPMAX.length ? 'niciun test încă' : 'ultimul test e mai vechi de 4 săptămâni'}. Fă-l la începutul unei sesiuni ușoare (luni sau joi).`, { go: 'tests', label: 'Deschide testele' });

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
  if (!lastSun || daysBetween(lastSun.date, today) > 8) add('act', 'Nu sări peste recuperare', 'Duminica e ziua în care devii mai bun. 30–45 min de mobilitate fac diferența la sesiunile grele.');

  return out.sort((a, b) => PRIO[a.tone] - PRIO[b.tone]);
}

// Brief-ul zilei: o frază clară pentru ecranul principal
export function dayBrief(st, dayKey, ready) {
  const d = DAYS[dayKey];
  const base = d.brief || {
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


/* ───────── feedback-ul de final de săptămână ───────── */
export function weeklyReport(st, w) {
  const start = addDays(parseIso(startMonday(st)), w * 7);
  const from = iso(start), to = iso(addDays(start, 6));
  const today = iso();
  const ss = st.sessions.filter((s) => s.date >= from && s.date <= to);
  const done = ss.filter((s) => s.done);
  const doneDays = new Set(done.map((s) => s.day));
  const marked = ss.filter((s) => s.missed && !s.done);
  const pastDays = DAY_KEYS.filter((_, i) => iso(addDays(start, i)) <= today && iso(addDays(start, i)) >= (st.profile?.start || '0000'));
  const skipped = pastDays.filter((d) => !doneDays.has(d) && !marked.some((m) => m.day === d));
  const test = isTestWeekIdx(st, w);
  const cur = weekStats(st, w), prev = w > 0 ? weekStats(st, w - 1) : null;
  const ranges = hrRanges(st);
  let inZone = 0, hrCount = 0;
  for (const s of done) if (s.run?.done && s.run.hr) { hrCount++; if (hrStatus(+s.run.hr, ranges.z2).k === 'in') inZone++; }
  const ready = done.filter((s) => s.readiness).map((s) => readiness(s.readiness, st, s.date).score);
  const readyAvg = ready.length ? Math.round(ready.reduce((a, b) => a + b, 0) / ready.length) : null;
  const prs = done.flatMap((s) => s.prs || []);
  const score = Math.min(100, Math.round(doneDays.size / 7 * 70 + (hrCount ? inZone / hrCount : 0.7) * 15 + (prs.length ? 15 : (readyAvg ?? 60) / 100 * 15)));
  const grade = doneDays.size >= 6 ? 'Excelentă' : doneDays.size >= 5 ? 'Bună' : doneDays.size >= 3 ? 'Incompletă' : 'Slabă';

  const good = [], fix = [], next = [];
  if (doneDays.size >= 6) good.push(`${doneDays.size}/7 zile bifate — constanța e baza progresului.`);
  if (prs.length) good.push(`${prs.length === 1 ? 'Un record' : `${prs.length} recorduri`}: ${prs.slice(0, 3).map((p) => p.text).join(', ')}.`);
  if (prev && prev.runMin && cur.runMin > prev.runMin && cur.runMin <= prev.runMin * 1.15) good.push(`Volum de alergare în creștere controlată: ${prev.runMin} → ${cur.runMin} min.`);
  if (hrCount && inZone === hrCount) good.push('Toate alergările ușoare au stat în Zona 2.');
  if (readyAvg != null && readyAvg >= 70) good.push(`Readiness mediu ${readyAvg}/100 — recuperezi bine.`);
  const keyDays = DAY_KEYS.filter((k) => DAYS[k].threshold || DAYS[k].conditioning || DAYS[k].lifts?.list.some((x) => ['hackSquat', 'legPress'].includes(x.id)));
  const keyMiss = [...skipped, ...marked.map((m) => m.day)].filter((d) => keyDays.includes(d));
  if (keyMiss.length && !test) fix.push(`Ai ratat ${keyMiss.map((d) => DAYS[d].name).join(' și ')} — sesiuni-cheie (prag / picioare). Pune-le pe primul loc săptămâna viitoare.`);
  if (skipped.length) fix.push(`${skipped.length === 1 ? 'O zi' : `${skipped.length} zile`} fără nimic notat (${skipped.map((d) => DAYS[d].name).join(', ')}). Dacă nu poți, apasă „Zi ratată” — antrenorul ține cont de motiv.`);
  for (const m of marked) if (m.missed.reason) fix.push(`${DAYS[m.day].name}: ratată (${m.missed.reason.toLowerCase()}).`);
  if (hrCount && inZone < hrCount) fix.push(`${hrCount - inZone} din ${hrCount} alergări ușoare au ieșit din Zona 2 (${ranges.z2[0]}–${ranges.z2[1]} bpm). Mai încet — Zona 2 construiește motorul.`);
  if (readyAvg != null && readyAvg < 55) fix.push(`Readiness mediu ${readyAvg}/100. Somnul și mesele sunt prioritatea săptămânii viitoare.`);
  if (prev && prev.runMin && cur.runMin > prev.runMin * 1.25) fix.push('Alergarea a crescut cu peste 25% — riști genunchii. Ține creșterea sub 10–15%.');
  if (!fix.length) fix.push('Nimic de corectat. Repetă exact ce ai făcut.');

  if (isTestWeekIdx(st, w + 1)) next.push('Urmează săptămâna de test: odihnă bună, fără serii până la epuizare.');
  else {
    for (const k of DAY_KEYS) { const D = DAYS[k]; if (!D.lifts) continue; const sl = D.lifts.list[0]; if (!EX[sl.id].main) continue;
      const t = liftTarget(st, k, sl); if (t.w != null) next.push(`${EX[sl.id].name} ${D.name.toLowerCase()}: ${t.reps.length} × ${t.reps[0]} @ ${t.w} kg.`); }
    const thr = thresholdTarget(st); const td = DAY_KEYS.find((k) => DAYS[k].threshold); next.push(`Prag ${td ? DAYS[td].name.toLowerCase() : ''}: ${thr.reps} × ${thr.min} min, ${thr.rest} s pauză.`);
    next.push(`Alergarea lungă sâmbătă: ${runTarget(st, 'sat').min} min în Zona 2.`);
    const cp = conditioningPick(st, iso(addDays(start, 7))); const cd = DAY_KEYS.find((k) => DAYS[k].conditioning); if (cd) next.push(`${DAYS[cd].name}: ${CONDITIONING[cp].name}.`);
  }

  const tests = [];
  if (test) for (const key of [...new Set([...Object.values(TEST_DAYS), ...Object.values(COMP_TEST_DAYS)].flatMap((d) => d.tests))].flatMap((k) => (k === 'cooper' ? ['cooper', 'rockport'] : [k]))) {
    const h = benchHistory(st, key).filter((x) => x.date <= to);
    const now = h.filter((x) => x.date >= from).pop();
    if (!now) continue;
    const before = h.filter((x) => x.date < from).pop();
    tests.push({ key, now: benchFmt(key, now.value), before: before ? benchFmt(key, before.value) : null, better: before ? benchBetter(key, now.value, before.value) : null, same: !!before && now.value === before.value });
  }
  const ls = loadStats(st, w);
  if (ls.monotony && ls.monotony > 2) fix.push(`Monotonie ${ls.monotony.toFixed(1)}: prea multe zile la fel de grele. Fă zilele ușoare cu adevărat ușoare.`);
  if (ls.logged < Math.max(1, done.length - 1)) fix.push('Completează efortul (RPE) și durata la finalul fiecărei sesiuni — așa antrenorul îți poate calcula încărcarea.');
  return { w, from, to, test, done: doneDays.size, score, grade, readyAvg, runMin: cur.runMin, prevRun: prev?.runMin ?? null, prs, good, fix, next, tests, load: ls };
}
