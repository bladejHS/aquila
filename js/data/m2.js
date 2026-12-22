// The contest program's tables: phases, sessions, evening intervals, the day-2 circuit, fight themes, knee gates and the
// contest guides. Generated once from the program page the athlete approved on 2026-12-22, then kept here.
// Rows of S: [pair, exercise, sets, reps, effort, rest, gate]. A value per week of the phase is an array, a value per wave
// is an array of arrays. { k } is a line that becomes another block (run, rower, fight, circuit); the rest are checklist
// lines. {p50} is 50% of that week's push-up level (a sit-ups, g squats, h hang, t pull-ups, d dips), {r200} the race pace.

const easyRun = 'La un ritm la care poți vorbi. Pași mai mici și mai deși, cu vreo 5%. Genunchi peste 3 din 10 sau gheață afară? 40 min pe bicicletă.';
const wall = { t: 'Wall Sit', d: '5 × 45 s', c: 'La unghiul care nu doare, 2 minute pauză.' };
const trunk = { t: 'Trunchi', d: '2 ture', c: 'Plank 45 s, Side Plank 30 s pe parte, Bird Dog 8 pe parte.' };
const mob = { k: 'mob', t: 'Mobilitate', d: '10 min', c: 'Începe în pauzele de la Wall Sit. Glezne la perete, 90/90, adductori, flexori de șold, rotații toracice. Cel mult 30–45 s pe poziție.' };
const neckIso = { t: 'Gât în 4 direcții', d: '2 × 15 s', c: 'Izometric, cu mâna.' };
const small = 'Departe de epuizare, 60–90 s pauză. Tibialis Raise: spatele la perete, ridici vârfurile.';
const burst = 'Fiecare rafală: 3 secunde cu tot ce ai. Un minut între runde. Vine după tehnică, niciodată înainte.';
/* the pull-ups that eliminate: ten without letting go of the bar, straight after push-ups */
const couple = 'De la flotări treci direct la bară și nu o lași până la ultima tracțiune; la nevoie rămâi atârnat două respirații. 3 min pauză între serii.';
const hopCue = 'Cu ambele picioare, serie continuă, aterizare fără zgomot.';
const runStop = ' Te oprești la prima care iese cu 2 s mai lentă.';
export const S = {
  A: {
    1: [
      { h: 'Viteză', x: [['', 'hill', [6, 7, 8, 4], ['20 m', '20 m', '25 m', '20 m'], ['80%', '85%', '90%', '80%'], '2 min']] },
      { h: 'Aterizare', x: [['', 'snap', [3, 3, 3, 2], '4', '', '45 s']] },
      { h: 'Forță', x: [['A', 'trapDl', [3, 3, 3, 2], ['6', '5', '5', '4'], ['RIR 3', 'RIR 2', 'RIR 2', 'ușor'], '60–90 s'], ['A', 'backToss', [3, 3, 3, 2], '4', '', '2–3 min'], ['B', 'hackSquat', 3, ['10', '9', '8', '8'], 'RIR 2', '2 min'], ['C', 'nordic', 2, '4–5', '', '90 s'], ['C', 'calfStand', 3, '8–12', 'RIR 1', '60 s']] },
    ],
    2: [
      { h: 'Sală', x: [['A', 'pullHelp', 5, '3', 'RIR 1–2', '90 s'], ['A', 'dipHelp', 4, ['4', '4', '5', '4'], 'RIR 1–2', '90 s'], ['', 'towel90', [3, 3, 4, 2], '8 s', '', '60 s'], ['B', 'pushSet', 3, '{p60}', 'departe de epuizare', '60 s'], ['B', 'machRow', 3, '8–10', 'RIR 1–2', '75 s'], ['C', 'chestPress', 3, '6', 'RIR 2', '75 s'], ['C', 'dbLat', 3, '12–15', 'RIR 0–1', '45 s'], ['D', 'rearDelt', 2, '12–15', 'RIR 0–1', '45 s'], ['D', 'hang', 3, '{h50}', '', '45 s']] },
    ],
    3: [
      { h: 'În ordine', x: [{ k: 'z2', t: 'Alergare ușoară', d: ['25 min', '27 min', '30 min', '20 min'], c: easyRun }, wall, trunk, { t: 'Doze mici', d: ['Push-ups 5 × {p50}, Sit-ups 2 × {a45}, Tibialis Raise 2 × 20', 'Push-ups 5 × {p50}, Sit-ups 2 × {a45}, Tibialis Raise 2 × 20', 'Push-ups 5 × {p50}, Sit-ups 2 × {a45}, Tibialis Raise 2 × 20', 'Push-ups 3 × {p50}, Sit-ups 1 × {a45}'], c: small }, mob, neckIso] },
    ],
    4: [
      { h: 'Luptă', x: [{ k: 'tech', t: 'Tehnică', d: '45 min', c: '@' }, { k: 'bag', t: 'Rafale la sac', d: ['2 runde × 8 rafale', '3 runde × 8 rafale', '3 runde × 10 rafale', '1 rundă × 8 rafale'], rs: 15, c: '15 s pauză între rafale. ' + burst }] },
      { h: 'Sală, după luptă', x: [['A', 'nLatPull', 3, '8–12', 'RIR 1', '60 s'], ['A', 'dbLat', 3, '15–20', 'RIR 0–1', '45 s']] },
    ],
    5: [
      { h: 'Alergare', x: [{ k: 'pace', rs: [60, 60, 120, 0], t: 'Ritmul probei', run: 1, d: ['8 × 100 m, fiecare în {r100}', '10 × 100 m, fiecare în {r100}', '6 × 200 m, fiecare în {r200}', 'Test: 1000 m'], c: ['Un minut pauză la pas. E deja ritmul din aprilie; de acum crește doar distanța.', 'Un minut pauză la pas.' + runStop, '2 min pauză la pas.' + runStop, 'Primii 200 m în {q200}, apoi ții. Notezi timpul la fiecare 200 m.'] }] },
      { h: 'Lanțul probelor', x: [{ k: 'chain', t: 'Fără pauză în serie', d: ['Dead Hang {h60}, Squats {g50}, Sit-ups {a60}, Push-ups {p60}', 'Dead Hang {h70}, Squats {g60}, Sit-ups {a70}, Push-ups {p70}', 'Dead Hang {h80}, Squats {g70}, Sit-ups {a80}, Push-ups {p80}', 'Test: fiecare probă la maximum'], c: ['Un minut între probe.', 'Un minut între probe.', '45 s între probe.', 'Trei minute între probe, tracțiunile la urmă. Rezultatele le treci în fișă.'] }, { k: 'bag', t: 'Sac, fără oprire', d: ['', '2 min', '2 min', ''], c: 'Efort 7 din 10. Fără sac? Umbră.' }] },
    ],
    6: [
      { h: 'Posturile circuitului', x: [{ t: 'Funie, cu călcâiele pe sol', d: ['4 ridicări', '5 ridicări', '4 ridicări', '2 ridicări'], c: ['Din culcat până în picioare, mână peste mână, apoi la loc. 90 s pauză. Fără funie: un prosop legat de bară.', 'Din culcat până în picioare, mână peste mână, apoi la loc. 90 s pauză.', 'Din așezat până în picioare, trag doar brațele. 2 min pauză.', 'Din așezat până în picioare, trag doar brațele. 2 min pauză.'] }, { t: 'Flotări, apoi tracțiuni', d: ['15 + 2, apoi 15 + 10 ajutate', '15 + 3, apoi 15 + 10 ajutate', '20 + 3, apoi 20 + 10 ajutate', '25 + 4'], c: [couple + ' Cele ajutate: cu 35 kg ajutor, la aparat sau cu o bandă groasă.', couple + ' Cele ajutate: cu 35 kg ajutor.', couple + ' Cele ajutate: cu 30 kg ajutor.', couple] }, { t: 'Restul posturilor', d: ['2 ture', '3 ture', '3 ture', '1 tură'], c: '10 curls cu 25 kg, 4 dips ajutate, 12 squats, 15 sit-ups, 10 bench cu 50 kg, 20 de pași peste bancă. Efort 7 din 10, 2 min între ture. Nu lași bara până nu termini seria.' }] },
      { h: 'Motor și genunchi', x: [{ k: 'erg', sp: [125, 124, 123, 120], rs: 90, t: 'Rower', d: ['4 × 500 m', '5 × 500 m', '5 × 500 m', 'Test: 1500 m'], c: ['2:05 pe 500 m, 90 s pauză. Picioarele împing primele, brațele trag ultimele.', '2:03–2:05 pe 500 m, 90 s pauză.', '2:02–2:04 pe 500 m, 90 s pauză.', 'Zece minute pauză după posturi, apoi testul, ca în săptămâna a opta. Ținta e 6:00: primii 500 m în 2:01–2:02, ultimii 300 m tot ce ai.'] }, ['A', 'legPress', 3, '10', 'RIR 3', '60 s'], ['A', 'calfSeat', 3, '12–15', 'RIR 1', '45 s']] },
    ],
  },
  B: {
    1: [
      { h: 'Viteză', x: [['', 'acc', '', ['4 × 10 m + 3 × 20 m', '4 × 10 m + 4 × 20 m', '3 × 10 m + 3 × 20 m + 2 × 30 m', '3 × 10 m + 2 × 20 m'], ['90%', '90–95%', '95%, 30 m cronometrat', '90%'], '1 min la fiecare 10 m', 1]] },
      { h: 'Forță, apoi săritură', x: [['A', 'trapDl', [4, 4, 4, 2], '4', ['RIR 3', 'RIR 2', 'RIR 2', 'ușor'], '60–90 s'], ['A', 'slj80', [2, 3, 3, 2], '3', ['65% din cât poți', '75%', '85%, măsurat', '75%'], '2–3 min', 2], ['B', 'hackSquat', 3, '6', 'RIR 2', '2–3 min'], ['C', 'nordic', 2, '5', '', '90 s'], ['C', 'calfStand', 3, '8–10', 'RIR 1', '60 s']] },
    ],
    2: [
      { h: 'Sală', x: [['A', 'pullHelp', 5, ['4', '4', '4', '3'], 'RIR 1–2', '2 min'], ['A', 'dipHelp', 4, ['5', '5', '6', '4'], 'RIR 1–2', '90 s'], ['B', 'pushSet', 3, '{p60}', 'departe de epuizare', '60 s'], ['B', 'machRow', 3, '6–8', 'RIR 1–2', '75 s'], ['C', 'inclineHammer', 2, '6–8', 'RIR 1–2', '75 s'], ['C', 'dbLat', 3, '12–15', 'RIR 0–1', '45 s'], ['D', 'bench50', 1, ['13', '15', '17', '10'], 'RIR 2–3', '75 s'], ['D', 'rearDelt', 2, '12–15', 'RIR 0–1', '45 s'], ['D', 'hang', 3, '{h60}', '', '45 s']] },
    ],
    3: [
      { h: 'În ordine', x: [{ k: 'z2', t: 'Alergare ușoară', d: ['30 min', '30 min', '30 min', '20 min'], c: easyRun }, wall, trunk, { t: 'Doze mici', d: ['Push-ups 4 × {p50}, Sit-ups 2 × {a45}, Tibialis Raise 2 × 20', 'Push-ups 4 × {p50}, Sit-ups 2 × {a45}, Tibialis Raise 2 × 20', 'Push-ups 4 × {p50}, Sit-ups 2 × {a45}, Tibialis Raise 2 × 20', 'Push-ups 3 × {p50}, Sit-ups 1 × {a45}'], c: small }, mob, neckIso] },
    ],
    4: [
      { h: 'Luptă', x: [{ k: 'tech', t: 'Tehnică', d: '45 min', c: '@' }, { k: 'bag', t: 'Rafale la sac', d: ['3 runde × 10 rafale', '3 runde × 12 rafale', '3 runde × 14 rafale', '2 runde × 8 rafale'], rs: 11, c: '10–12 s pauză între rafale. ' + burst }] },
      { h: 'Sală, după luptă', x: [['A', 'nLatPull', 3, '8–10', 'RIR 1', '60 s'], ['A', 'dbLat', 4, '15–20', 'RIR 0–1', '45 s']] },
    ],
    5: [
      { h: 'Alergare', x: [{ k: 'pace', rs: [120, 180, 210, 0], t: 'Ritmul probei', run: 1, d: ['8 × 200 m, fiecare în {r200}', '5 × 300 m, fiecare în {r300}', '4 × 400 m, fiecare în {r400}', 'Test: 1000 m'], c: ['2 min pauză la pas.' + runStop, '3 min pauză la pas.' + runStop, '3–4 min pauză la pas.' + runStop, 'Primii 200 m în {q200}, apoi ții. Notezi timpul la fiecare 200 m.'] }] },
      { h: 'Lanțul probelor', x: [{ k: 'chain', t: 'Fără pauză în serie', d: ['Dead Hang {h80}, Squats {g80}, Sit-ups {a80}, Push-ups {p80}', 'Dead Hang {h85}, Squats {g85}, Sit-ups {a85}, Push-ups {p85}', 'Dead Hang {h90}, Squats {g90}, Sit-ups {a90}, Push-ups {p90}', 'Test: fiecare probă la maximum'], c: ['45 s între probe.', '45 s între probe.', '30 s între probe.', 'Trei minute între probe, tracțiunile la urmă. Rezultatele le treci în fișă.'] }, { k: 'bag', t: 'Sac, fără oprire', d: ['2 min', '2 min', '2 min, apoi o rundă de 3 min', ''], c: 'Efort 8 din 10. Fără sac? Umbră.' }] },
    ],
    6: [
      { h: 'Posturile circuitului', x: [{ t: 'Funie, doar din brațe', d: ['3 × până la 3,0 m', '2 × până la 3,4 m', '3 × până la 3,8 m', '2 × până la 3,4 m'], c: 'Din picioare, atingi semnul cu palma; genunchii urcă la piept ca avânt. 3 min pauză, saltea groasă dedesubt. La coborâre prinzi funia și cu picioarele. Fără 5 tracțiuni curate? Urci cu ajutorul picioarelor.' }, { k: 'circ', t: 'Jumătate de circuit, contra timp', d: ['', '%50', '', ''], c: 'Prima repetiție generală. Cronometrezi separat cele nouă posturi, de la funie la ultima săritură: cel mult 4:45.' }, { t: 'Flotări, apoi tracțiuni', d: ['25 + 4, apoi 25 + 10 ajutate', '25 + 10 ajutate', '30 + 6, apoi 30 + 10 ajutate', '35 + 6'], c: [couple + ' Cele ajutate: cu 30 kg ajutor.', couple + ' Cu 25 kg ajutor.', couple + ' Cele ajutate: cu 25 kg ajutor.', couple] }, { t: 'Sărituri', hop: 2, d: ['2 × 10 peste o linie', '2 × 10 peste o linie', '3 × 8 peste 15–20 cm', '2 × 10 peste 15–20 cm'], c: hopCue }, { t: 'Restul posturilor', d: ['2 ture', '', '3 ture', ''], c: '10 curls cu 25 kg, 6 dips, 15 squats, 20 sit-ups, 12 bench cu 50 kg. Efort 7–8 din 10, 2 min între ture. Nu lași bara până nu termini seria.' }] },
      { h: 'Motor și genunchi', x: [{ k: 'erg', sp: [119, 119, 120, 120], rs: [150, 150, 180, 900], t: 'Rower', d: ['3 × 750 m', '', '2 × 1000 m', 'Test: 1500 m, apoi 1000 m pe AirBike'], c: ['1:58–2:00 pe 500 m, 2–3 min pauză.', '', '2:00 pe 500 m, 3 min pauză.', 'Zece minute pauză după sărituri, apoi testele, cu 15 minute între ele.'] }, ['A', 'legPress', 3, '8', 'RIR 2–3', '60 s'], ['A', 'calfSeat', 3, '12–15', 'RIR 1', '45 s']] },
    ],
  },
  C: {
    1: [
      { h: 'Viteză', x: [['', 'acc', '', ['3 × 20 m + 4 × 30 m', '2 × 20 m + 2 × 30 m + 1 × 50 m', '3 × 30 m + 2 × 50 m', '3 × 20 m', '2 × 30 m + 2 × 50 m'], ['95%, cronometrat', '95–100%, cronometrat', '100%, cronometrat', '90%', '95%, cronometrat'], '1 min la fiecare 10 m', 1]] },
      { h: 'Forță, apoi săritură', x: [['A', 'trapDl', [3, 3, 3, 2, 3], ['3', '3', '2', '2', '2'], ['RIR 2', 'RIR 2', 'RIR 2', 'ușor', 'RIR 2'], '90 s'], ['A', 'slj', [3, 3, 3, 2, 3], ['2', '2', '2', '1', '1'], 'maxim, măsurat', '2–3 min', 3], ['B', 'hackSquat', [2, 2, 2, 0, 2], '5', 'RIR 2', '2–3 min'], ['C', 'nordic', [2, 2, 2, 0, 2], '4', '', '90 s'], ['C', 'calfStand', [2, 2, 2, 0, 2], '8–10', 'RIR 1', '60 s']] },
    ],
    2: [
      { h: 'Sală', x: [['A', 'pullHelp', [5, 5, 5, 3, 4], ['5', '5', '6', '4', '6'], 'RIR 1–2', '2 min'], ['A', 'dipHelp', [3, 3, 3, 2, 3], ['7', '8', '8', '5', '8'], 'RIR 1–2', '90 s'], ['B', 'pushSet', [3, 3, 3, 2, 3], '{p60}', 'departe de epuizare', '60 s'], ['B', 'machRow', [3, 3, 3, 2, 3], '6–8', 'RIR 1–2', '75 s'], ['C', 'bench50', 1, ['18', '20', '20', '12', '20'], 'bara nu se pune pe suport până la ultima', '60 s'], ['C', 'dbLat', [3, 3, 3, 2, 3], '12–20', 'RIR 0–1', '45 s'], ['C', 'hang', [3, 3, 3, 2, 3], '{h60}', '', '45 s']] },
    ],
    3: [
      { h: 'În ordine', x: [{ k: 'z2', t: 'Alergare ușoară', d: ['25 min', '25 min', '25 min', '20 min', '25 min'], c: easyRun }, { t: 'Wall Sit', d: ['5 × 45 s', '5 × 45 s', '4 × 45 s', '3 × 45 s', '4 × 45 s'], c: wall.c }, trunk, { t: 'Doze mici', d: ['Push-ups 2 × {p50}, Sit-ups 2 × {a45}, Tibialis Raise 2 × 20', 'Push-ups 2 × {p50}, Sit-ups 2 × {a45}, Tibialis Raise 2 × 20', 'Push-ups 2 × {p50}, Sit-ups 2 × {a45}, Tibialis Raise 2 × 20', 'Push-ups 2 × {p40}', 'Push-ups 2 × {p50}, Sit-ups 2 × {a45}, Tibialis Raise 2 × 20'], c: small }, mob, neckIso] },
    ],
    4: [
      { h: 'Luptă', x: [{ k: 'tech', t: 'Tehnică', d: ['35 min', '35 min', '35 min', '30 min', '35 min'], c: '@' }, { k: 'spar', t: 'Runda arbitrului', d: ['2 × 3 min', '3 × 3 min', '3 × 3 min', '1 × 3 min', '2 × 3 min'], c: ['Cu partener, la atingere: cască, proteză dentară, mănuși de 16 uncii. Te notează după treptele din anunț.', 'Cu partener, la atingere: cască, proteză dentară, mănuși de 16 uncii. Te notează după treptele din anunț.', 'Cu partener, la atingere: cască, proteză dentară, mănuși de 16 uncii. Te notează după treptele din anunț.', 'Cu partener, la atingere. Doar apărare și ieșiri.', 'Ultimele runde cu partener. Cu 14 zile înainte de concurs se termină orice contact.'] }, { k: 'bag', t: 'Rafale la sac', d: ['2 runde × 14 rafale', '2 runde × 14 rafale', '2 runde × 14 rafale', '', '2 runde × 14 rafale'], rs: 10, c: '10 s pauză între rafale. ' + burst }] },
      { h: 'Sală, după luptă', x: [['', 'dbLat', [3, 3, 3, 2, 3], '15–20', 'RIR 0–1', '45 s']] },
    ],
    5: [
      { h: 'Alergare', x: [{ t: 'Sprint și săritură', d: ['', '1 × 50 m, {lj}', '1 × 50 m, {lj}', '', ''], c: 'Imediat după încălzire, la 90%, pe suprafață tare, ca la concurs. Trei minute pauză, apoi alergarea.' }, { k: 'pace', rs: [240, 300, 360, 0, 300], t: 'Ritmul probei', run: 1, d: ['3 × 500 m, fiecare în {r500}', '600 m în {r600}, 400 m în {r400}, 400 m în {r400}', '800 m în {r800}, 300 m în {r300}, 300 m în {r300}', 'Simulare: 1000 m', '2 × 600 m, fiecare în {r600}'], c: ['4 min pauză.' + runStop, '5 min pauză.', '6 min pauză. Cei 800 m sunt cea mai importantă alergare din tot planul.', 'Contra timp, cu pantofii și încălzirea din ziua concursului.', '5 min pauză.'] }] },
      { h: 'Lanțul probelor, la 60 s după ultima alergare', x: [{ k: 'chain', t: 'Fără pauză în serie', d: ['Dead Hang {h90}, Squats {g90}, Sit-ups {a90}, Push-ups {p90}', 'Dead Hang {h95}, Squats {g95}, Sit-ups {a95}, Push-ups {p95}', 'Push-ups {p95}, Sit-ups {a95}, Squats {g95}, Dead Hang {h95}', 'toate, o dată', 'Dead Hang {h90}, Squats {g90}, Sit-ups {a90}, Push-ups {p90}'], c: ['30 s între probe.', '30 s între probe.', '30 s între probe, în ordinea din lista ta. Dacă anunțul dă alta, o faci pe aceea.', 'O singură încercare la fiecare, în ordinea din anunțul tău. Dacă n-o știi: 50 m și săritura înaintea alergării, apoi 60 s pauză, atârnat, genuflexiuni, abdomene și flotări, cu 30 s între ele. Seara încerci apa rece, cu cineva lângă tine, ca să vezi cum te simți a doua zi.', '30 s între probe.'] }, { k: 'bag', t: 'Sac, apoi o rundă la sac', d: ['2 min + 1 × 3 min', '2 min + 1 × 3 min', '2 min + 1 × 3 min', '2 min + 1 × 3 min', '2 min + 1 × 3 min'], c: 'Runda o faci obosit, ca la concurs, dar fără partener: epuizat nu te mai aperi bine.' }] },
    ],
    6: [
      { h: 'Circuit', x: [{ t: 'Funie, doar din brațe', d: ['2 × până la 4,2 m', '3 × până la 4,6 m', '2 × până la 5,0 m', '', '1 × până la 5,0 m'], c: 'La început, odihnit, 3 min pauză, cu saltea groasă dedesubt. Te oprești cu o tragere în rezervă și cobori prinzând funia și cu picioarele. Notezi înălțimea.' }, { k: 'circ', t: 'Circuitul zilei 2', d: ['%60', '', '%80', '%100', '%80'], c: ['Contra timp, cu regulile din anunț: bara nu se lasă, picioarele nu ating funia. Cele nouă posturi în cel mult 5:20.', '', 'Contra timp, cu aceleași reguli. Cele nouă posturi în cel mult 6:30.', 'Cele nouă posturi în cel mult 7:45: au barem doar ele, de la funie la ultima săritură. Notezi și timpul întreg.', 'Ultimul mare. Cele nouă posturi în cel mult 6:15.'] }, { t: 'Flotări, apoi tracțiuni', d: ['30 + 10 ajutate', '50 + 8, apoi 40 + 10 ajutate', '40 + 10 ajutate', '', '40 + 10 ajutate'], c: [couple + ' Cu 20 kg ajutor.', couple + ' Cele ajutate: cu 15 kg ajutor.', couple + ' Cu 15 kg ajutor.', '', couple + ' Cu 10 kg ajutor.'] }, { t: 'A doua jumătate a circuitului', d: ['', '10 dips, 20 squats, 40 sit-ups, 20 bench', '', '', ''], c: 'În ordinea asta, cu cel mult 6 s între ele.' }, { t: 'Sărituri', hop: 3, d: ['2 × 5 peste bancă', '3 × 10 peste bancă', '1 × 15 peste bancă', '', ''], c: [hopCue + ' O bancă de gimnastică are cam 35 cm. Prima dată, cu saltele de o parte și de alta.', hopCue, hopCue, '', ''] }] },
      { h: 'Motor și genunchi', x: [{ k: 'erg', sp: 118, rs: 180, t: 'Rower', d: ['', '2 × 1000 m', '', '', ''], c: '1:57–1:59 pe 500 m, 3 min pauză.' }, { t: 'AirBike', d: ['', '3 × 300 m', '', '', ''], c: 'Tare, 90 s ușor.' }, ['A', 'legPress', [2, 2, 2, 0, 2], '8', 'RIR 3', '60 s'], ['A', 'calfSeat', [3, 3, 3, 0, 2], '12–15', 'RIR 1', '45 s']] },
    ],
  },
  D: {
    1: [
      { h: 'Viteză', x: [['', 'acc', '', '2 × 20 m + 2 × 30 m', '95%, cronometrat', '1 min la fiecare 10 m', 1]] },
      { h: 'Forță, apoi săritură', x: [['A', 'trapDl', [2, 2], '2', 'RIR 2, ultima grea', '90 s'], ['A', 'slj', [3, 2], '1', 'maxim, măsurat', '2–3 min', 3], ['B', 'calfStand', [1, 1], '8', 'RIR 2', '60 s']] },
    ],
    2: [{ h: 'Sală', x: [['A', 'pullHelp', [3, 2], ['4', '3'], 'departe de epuizare', '2 min'], ['A', 'dipHelp', [2, 2], '{d50}', 'departe de epuizare', '90 s'], ['B', 'pushSet', [2, 2], '{p50}', 'departe de epuizare', '60 s'], ['B', 'bench50', [1, 1], '12', 'RIR 5', '60 s'], ['C', 'dbLat', [2, 1], '15', 'RIR 1', '45 s'], ['C', 'hang', [2, 2], '{h50}', '', '60 s']] }],
    3: [{ h: 'În ordine', x: [{ k: 'z2', t: 'Alergare ușoară', d: '15–20 min', c: easyRun }, { t: 'Doze mici', d: 'Push-ups 2 × {p40}, Sit-ups 1 × {a40}', c: 'Doar ca să rămână mișcarea proaspătă.' }, mob] }],
    4: [{ h: 'Luptă', x: [{ k: 'tech', t: 'Tehnică', d: '25 min', c: '@' }, { k: 'bag', t: 'Rundă la sac', d: '1 × 3 min', c: 'Viteză mare, putere mică. Niciun contact în ultimele 14 zile.' }] }],
    5: [{ h: 'Motor', x: [{ k: 'bike', t: 'Bicicletă', d: '25 min', c: 'Ușor, cu 4 × 1 min la 8 din 10. Alergarea rapidă vine în ultimele zile.' }] }, { h: 'Lanțul probelor', x: [{ k: 'chain', t: 'La jumătate', d: 'Dead Hang {h50}, Squats {g50}, Sit-ups {a50}, Push-ups {p50}', c: 'Un minut între probe.' }] }],
    6: [{ h: 'Circuit', x: [{ k: 'erg', sp: 116, rs: 120, t: 'Rower', d: '3 × 500 m', c: '1:55–1:57, 2 min pauză.' }, { k: 'circ', t: 'O trecere prin posturi', d: '%30', c: 'Curat și rapid, fără cronometru.' }] }],
  },
  E: {
    1: [
      { h: 'Viteză', x: [['', 'acc', '', [['4 × 20 m', '5 × 20 m', '6 × 20 m', '3 × 20 m'], ['3 × 20 m + 2 × 30 m', '3 × 20 m + 3 × 30 m', '4 × 30 m', '3 × 20 m'], ['2 × 30 m + 2 × 40 m', '2 × 30 m + 3 × 40 m', '2 × 30 m + 2 × 50 m', '3 × 20 m']], '95%', '1 min la fiecare 10 m', 1]] },
      { h: 'Forță, apoi săritură', x: [['A', 'trapDl', [3, 3, 3, 2], [['6', '5', '4', '4'], ['5', '4', '3', '3'], ['4', '3', '2', '2']], ['RIR 2', 'RIR 2', 'RIR 1–2', 'ușor'], '90 s'], ['A', 'boxJump', [3, 3, 3, 2], '3', '', '2 min', 2], ['B', 'hackSquat', 3, ['8', '7', '6', '6'], 'RIR 1–2', '2–3 min'], ['C', 'nordic', 2, '5', '', '90 s'], ['C', 'calfStand', 3, '8–12', 'RIR 1', '60 s'], ['D', 'suitcase', 2, '30 m pe parte', '', '60 s']] },
    ],
    2: [
      { h: 'Sală', x: [['A', 'pushPress', [3, 3, 3, 2], ['6', '5', '4', '4'], ['RIR 2', 'RIR 2', 'RIR 1–2', 'ușor'], '90 s'], ['A', 'wPull', 4, '4–6', 'RIR 1–2', '90 s'], ['B', 'wDip', 3, '6–10', 'RIR 1–2', '75 s'], ['B', 'machRow', 4, '6–10', 'RIR 1', '75 s'], ['C', 'dbLat', 4, '12–20', 'RIR 0–1', '45 s'], ['C', 'rearDelt', 3, '12–20', 'RIR 0–1', '45 s'], ['D', 'neckIso', 2, '15 s pe direcție', '', '30 s']] },
    ],
    3: [{ h: 'În ordine', x: [{ k: 'z2', t: 'Alergare ușoară', d: [['22 min', '24 min', '26 min', '20 min'], ['28 min', '30 min', '30 min', '20 min']], c: easyRun }, wall, trunk, { t: 'Doze mici', d: ['Push-ups 4 × {p55}, Sit-ups 2 × {a55}, Pull-ups 4 × {t50}', 'Push-ups 4 × {p55}, Sit-ups 2 × {a55}, Pull-ups 4 × {t50}', 'Push-ups 4 × {p60}, Sit-ups 2 × {a60}, Pull-ups 4 × {t60}', 'Push-ups 2 × {p50}, Pull-ups 2 × {t50}'], c: 'Țin probele la nivelul din aprilie.' }, mob] }],
    4: [
      { h: 'Luptă', x: [{ k: 'tech', t: 'Tehnică', d: '40 min', c: '@' }] },
      { h: 'Formă', x: [['A', 'nLatPull', 4, '8–12', 'RIR 1', '60 s'], ['A', 'inclineDb', 4, '8–12', 'RIR 1', '60 s'], ['B', 'dbLat', 5, '12–20', 'RIR 0–1', '45 s'], ['B', 'facePull', 3, '12–15', 'RIR 1', '45 s'], ['C', 'inclineCurl', 4, '8–12', 'RIR 0–1', '45 s'], ['C', 'triRope', 4, '10–12', 'RIR 0–1', '45 s'], ['D', 'cableCrunch', 3, '10–15', 'RIR 1', '60 s']] },
    ],
    5: [
      { h: 'Frână și pași', x: [['A', 'brake', [4, 5, 6, 3], '1', '85–95%', '60–90 s', 1], ['A', 'shuffle', [2, 3, 3, 2], '2 pe parte', '', '40 s']] },
      { h: 'Spatele coapsei', x: [['B', 'rdl', 3, ['8', '8', '7', '6'], ['RIR 2', 'RIR 2', 'RIR 2', 'ușor'], '2 min'], ['C', 'bulgSplit', 3, '8 pe picior', 'RIR 1–2', '90 s'], ['D', 'hipThrust', 3, '8–10', 'RIR 1–2', '90 s'], ['E', 'copen', 2, '20–30 s pe parte', '', '45 s'], ['E', 'calfSeat', 3, '12–15', 'RIR 1', '45 s'], ['F', 'hlr', 3, '8–12', 'RIR 1', '60 s']] },
    ],
    6: [{ h: 'Luptă', x: [{ k: 'spar', t: 'Runde cu temă', d: ['4 × 3 min', '5 × 3 min', '5 × 3 min', '3 × 3 min'], c: '#' }] }, { h: 'Condiție', x: [{ k: 'fin', t: 'La final', d: [['10-20-30: 2 × 5 min', '%50', '10-20-30: 3 × 5 min', 'Bicicletă ușoară, 20 min'], ['10-20-30: 3 × 5 min', '%50', '10-20-30: 4 × 5 min', 'Bicicletă ușoară, 20 min']], c: ['Fiecare minut: 30 s jog, 20 s moderat, 10 s repede. Trei minute pauză între ele.', 'Așa rămâne vie forma din aprilie.', 'Fiecare minut: 30 s jog, 20 s moderat, 10 s repede. Trei minute pauză între ele.', 'Așa rămâne vie forma din aprilie.'] }] }],
  },
  F: {
    1: [
      { h: 'Viteză', x: [['', 'acc', '', [['4 × 10 m + 4 × 20 m', '4 × 10 m + 5 × 20 m', '3 × 10 m + 4 × 20 m + 2 × 30 m', '3 × 10 m + 2 × 20 m'], ['3 × 20 m + 3 × 30 m', '3 × 20 m + 4 × 30 m', '2 × 20 m + 3 × 30 m + 2 × 50 m', '3 × 20 m + 1 × 30 m'], ['3 × 30 m + 3 × 10 m lansați', '3 × 30 m + 4 × 10 m lansați', '2 × 30 m + 2 × 50 m + 3 × 10 m lansați', '3 × 20 m']], '100%, cronometrat', '1 min la fiecare 10 m', 1]] },
      { h: 'Forță, apoi săritură', x: [['A', 'trapDl', [3, 3, 3, 2], ['4', '3', '2', '2'], ['RIR 2', 'RIR 2', 'RIR 1–2', 'ușor'], '90 s'], ['A', 'slj', [3, 3, 3, 2], '3', 'maxim, măsurat', '2–3 min', 3], ['B', 'hackSquat', 2, '5', 'RIR 2', '3 min'], ['C', 'nordic', 2, '5–6', '', '90 s'], ['C', 'calfStand', 3, '6–8', 'RIR 1', '60 s']] },
    ],
    2: [
      { h: 'Sală', x: [['A', 'mbRot', [4, 5, 5, 3], '3 pe parte', '', '60 s'], ['B', 'pushPress', [3, 3, 3, 2], ['4', '3', '3', '2'], ['RIR 2', 'RIR 2', 'RIR 1–2', 'ușor'], '60 s'], ['B', 'mbChest', [3, 3, 3, 2], '4', '', '2 min'], ['C', 'wPull', 3, '4–6', 'RIR 1–2', '90 s'], ['C', 'wDip', 3, '6–8', 'RIR 1–2', '90 s'], ['D', 'machRow', 3, '6–8', 'RIR 1', '75 s'], ['E', 'dbLat', 4, '12–20', 'RIR 0–1', '45 s'], ['E', 'rearDelt', 3, '12–20', 'RIR 0–1', '45 s'], ['F', 'neckIso', 2, '15 s pe direcție', '', '30 s']] },
    ],
    3: [{ h: 'În ordine', x: [{ k: 'z2', t: 'Alergare ușoară', d: ['30 min', '30 min', '30 min', '20 min'], c: easyRun }, wall, trunk, { t: 'Doze mici', d: ['Push-ups 3 × {p55}, Sit-ups 2 × {a55}, Pull-ups 4 × {t50}', 'Push-ups 3 × {p55}, Sit-ups 2 × {a55}, Pull-ups 4 × {t50}', 'Push-ups 3 × {p60}, Sit-ups 2 × {a60}, Pull-ups 4 × {t60}', 'Push-ups 2 × {p50}, Pull-ups 2 × {t50}'], c: 'Țin probele la nivel.' }, mob] }],
    4: [
      { h: 'Luptă', x: [{ k: 'tech', t: 'Tehnică', d: '45 min', c: '@' }] },
      { h: 'Formă', x: [['A', 'nLatPull', 3, '8–12', 'RIR 1', '60 s'], ['A', 'inclineDb', 3, '8–12', 'RIR 1', '60 s'], ['B', 'dbLat', 4, '12–20', 'RIR 0–1', '45 s'], ['B', 'facePull', 2, '12–15', 'RIR 1', '45 s'], ['C', 'inclineCurl', 2, '8–12', 'RIR 0–1', '45 s'], ['C', 'triRope', 2, '10–12', 'RIR 0–1', '45 s'], ['D', 'cableCrunch', 2, '10–15', 'RIR 1', '60 s']] },
    ],
    5: [
      { h: 'Agilitate', x: [['A', 'proAg', [3, 4, 4, 2], '1', '100%, cronometrat', '2–3 min', 3], ['A', 'reactCut', [8, 8, 10, 5], '4–6 s', '', '45–60 s', 2], ['B', 'cmj', [3, 3, 3, 2], '3', '', '90 s', 3], ['B', 'latBound', [[0, 0, 2, 2], [3, 3, 3, 2]], '3 pe parte', '', '90 s', 3]] },
      { h: 'Spatele coapsei', x: [['C', 'rdl', 2, '6', 'RIR 2', '2–3 min'], ['D', 'bulgSplit', 2, '6 pe picior', 'RIR 2', '90 s'], ['E', 'copen', 2, '25–30 s pe parte', '', '45 s'], ['E', 'calfSeat', 2, '12–15', 'RIR 1', '45 s'], ['F', 'hlr', 3, '8–12', 'RIR 1', '60 s']] },
    ],
    6: [{ h: 'Luptă', x: [{ k: 'spar', t: 'Runde cu temă', d: ['5 × 3 min', '5 × 3 min', '6 × 3 min', '3 × 3 min'], c: '#' }] }, { h: 'Condiție', x: [{ k: 'fin', t: 'La final', d: ['6 × 300 m, fiecare în {r300}', '2 × (6 × 30 m), pauză 30 s', '5 × 400 m, fiecare în {r400}', 'Bicicletă ușoară, 20 min'], c: '90 s–2 min pauză la 300 și 400 m, 4 min între seriile de sprint.' }] }],
  },
  G: {
    1: [
      { h: 'Viteză', x: [['', 'sig', '', ['3 × 10 m + 3 × 20 m + 2 × 30 m', '3 × 10 m + 3 × 20 m + 2 × 30 m', '2 × 10 m + 3 × 20 m + 2 × 50 m', '3 × 10 m + 2 × 20 m'], '100%', '1 min la fiecare 10 m', 1]] },
      { h: 'Forță, apoi săritură', x: [['A', 'trapDl', [2, 2, 2, 1], '3', ['RIR 2', 'RIR 2, +2,5%', 'RIR 1–2, +2,5%', 'ușor'], '90 s'], ['A', 'slj', [2, 2, 2, 1], '3', 'maxim, măsurat', '2–3 min', 3], ['B', 'hackSquat', 2, '5', 'RIR 2', '2–3 min'], ['C', 'nordic', 2, '5', '', '90 s'], ['C', 'calfStand', 2, '8', 'RIR 1', '60 s'], ['D', 'suitcase', 2, '30 m pe parte', '', '60 s']] },
    ],
    2: [
      { h: 'Sală', x: [['A', 'mbRot', [4, 4, 4, 2], '3 pe parte', '', '60 s'], ['A', 'landPunch', [3, 3, 3, 2], '4 pe parte', '', '60 s'], ['B', 'pushPress', [2, 2, 2, 1], '3', ['RIR 2', 'RIR 2, +2,5%', 'RIR 1–2, +2,5%', 'ușor'], '90 s'], ['B', 'wPull', 3, '5–8', 'RIR 1–2', '90 s'], ['C', 'wDip', 3, '6–8', 'RIR 1–2', '75 s'], ['C', 'machRow', 3, '6–10', 'RIR 1', '75 s'], ['D', 'dbLat', 4, '12–20', 'RIR 0–1', '45 s'], ['D', 'rearDelt', 3, '12–20', 'RIR 0–1', '45 s'], ['E', 'neckIso', 2, '15 s pe direcție', '', '30 s']] },
    ],
    3: [{ h: 'În ordine', x: [{ k: 'z2', t: 'Alergare ușoară', d: ['30 min', '30 min', '30 min', '20 min'], c: easyRun }, wall, trunk, { t: 'Doze mici', d: ['Push-ups 3 × {p55}, Sit-ups 2 × {a55}, Pull-ups 3 × {t60}', 'Push-ups 3 × {p55}, Sit-ups 2 × {a55}, Pull-ups 3 × {t60}', 'Push-ups 3 × {p60}, Sit-ups 2 × {a60}, Pull-ups 3 × {t60}', 'Push-ups 2 × {p50}, Pull-ups 2 × {t50}'], c: 'Țin probele la nivel.' }, mob] }],
    4: [
      { h: 'Luptă', x: [{ k: 'tech', t: 'Tehnică', d: '45 min', c: '@' }, { k: 'bag', t: 'Rafale la sac', d: ['3 runde × 12 rafale', '3 runde × 14 rafale', '4 runde × 14 rafale', '2 runde × 8 rafale'], rs: 10, c: '10 s pauză între rafale. ' + burst }] },
      { h: 'Formă', x: [['A', 'nLatPull', 3, '8–12', 'RIR 1', '60 s'], ['A', 'inclineDb', 2, '8–12', 'RIR 1', '60 s'], ['B', 'dbLat', 3, '12–20', 'RIR 0–1', '45 s'], ['B', 'facePull', 2, '12–15', 'RIR 1', '45 s'], ['C', 'inclineCurl', 2, '8–12', 'RIR 0–1', '45 s'], ['C', 'triRope', 2, '10–12', 'RIR 0–1', '45 s']] },
    ],
    5: [
      { h: 'Agilitate de luptă', x: [['A', 'mirrorG', [4, 4, 4, 2], '15 s', '', '45 s'], ['A', 'pivotOut', [8, 8, 10, 5], '5 s', '', '40 s'], ['A', 'proAg', [2, 2, 2, 1], '1', '100%', '2–3 min', 3], ['B', 'cmj', [3, 3, 3, 2], '3', '', '90 s', 3]] },
      { h: 'Spatele coapsei', x: [['C', 'rdl', 2, '5', 'RIR 2', '2–3 min'], ['D', 'bulgSplit', 2, '6 pe picior', 'RIR 2', '90 s'], ['E', 'copen', 2, '25–30 s pe parte', '', '45 s'], ['E', 'calfSeat', 2, '12–15', 'RIR 1', '45 s'], ['F', 'hlr', 2, '8–12', 'RIR 1', '60 s']] },
    ],
    6: [{ h: 'Luptă', x: [{ k: 'spar', t: 'Runde la ritm de meci', d: ['4 × 3 min', '5 × 3 min', '5 × 3 min', '3 × 3 min'], c: '#' }] }, { h: 'Condiție', x: [{ k: 'fin', t: 'La final', d: ['3 × 500 m, fiecare în {r500}', '%80', '600 m în {r600}, 400 m în {r400}, 200 m în {r200}', 'Bicicletă ușoară, 20 min'], c: '3 min pauză la alergare. Circuitul, contra timp.' }] }],
  },
};
/* the day-2 circuit at any share of its full size */
export const CIRC = [['Rower', 1500, 'm'], ['Funie', 1, ''], ['Push-ups', 50, ''], ['Pull-ups', 10, ''], ['Curls, 20–25 kg', 10, 'k'], ['Dips', 10, ''], ['Squats', 20, ''], ['Sit-ups', 40, ''], ['Bench Press 50 kg', 20, ''], ['Sărituri', 40, 'h'], ['AirBike', 1000, 'm']];
/* rope height and jumps climb their own ladders, by phase and week: a tired climb stays lower than a fresh one */
export const ROPE = { B: { 1: '3,0 m' }, C: { 0: '3,8 m', 2: '4,6 m', 3: 'la marcaj', 4: '4,6 m' }, D: { 0: '3,8 m', 1: '3,8 m' } };
export const HOPS = { B: { 1: [10, 'peste o linie'] }, C: { 0: [30, 'peste 15–20 cm'], 2: [25, 'peste bancă'], 3: [40, 'peste bancă'], 4: [15, 'peste bancă'] }, D: { 0: [10, 'peste bancă'], 1: [10, 'peste bancă'] } };
/* evening intervals on the home bike, by phase */
export const V = {
  A: [['4 × 3 min', '4 × 4 min', '4 × 4 min', '3 × 3 min'], '85–90% din pulsul maxim la final, 3 min ușor între ele'],
  B: [['4 × 4 min', '4 × 4 min', '5 × 4 min', '3 × 4 min'], '88–92% din pulsul maxim, 3 min ușor între ele'],
  C: [['4 × 4 min', '5 × 4 min', '4 × 4 min', '', '4 × 4 min'], '90–95% din pulsul maxim, 3 min ușor între ele'],
  D: [['3 × 2 min', ''], 'tare, dar scurt, 2 min ușor între ele'],
  E: [['4 × 4 min', '4 × 4 min', '4 × 5 min', '3 × 4 min'], '90–95% din pulsul maxim, 3 min ușor între ele'],
  F: [['2 × (8 × 30/15 s)', '2 × (10 × 30/15 s)', '2 × (12 × 30/15 s)', '1 × (10 × 30/15 s)'], '30 s tare, 15 s ușor, 4 min între serii'],
  G: [['4 × 3 min', '5 × 3 min', '6 × 3 min', '3 × 3 min'], 'ritm de repriză: 90–95% din pulsul maxim, doar 1 min pauză'],
};

export const PH = {
  T: { n: 'Teste', line: 'Trei zile de teste, cu zile ușoare între ele. Aceeași oră, aceeași încălzire, aceiași pantofi, ca să poți compara mai târziu.', first: 'Niciun test tare înainte de tensiune și EKG. Peste 160 cu 100 vorbești întâi cu medicul.' },
  A: { n: 'Baza', line: 'Pentru genunchi, doar greutăți ridicate lent, nicio săritură. Alergarea începe direct în ritmul probei, pe bucăți de 100 m, iar brațele învață să nu lase bara.' },
  B: { n: 'Puterea', line: 'Greutăți mai mari, accelerări pe plat, primele sărituri și bucăți tot mai lungi în ritmul celor 1000 m.' },
  C: { n: 'Probele', line: 'Ședințele 5 și 6 devin concursul în mic: ziua 1, apoi ziua 2. Simularea completă vine cu aproape trei săptămâni înainte de proba adevărată.' },
  D: { n: 'Ascuțirea', line: 'Jumătate din serii, aceeași viteză. Acum nu mai câștigi formă, scapi de oboseală.' },
  R: { n: 'Refacere', line: 'O săptămână fără niciun obiectiv.' },
  E: { n: 'Forță și formă', line: 'Greutățile cele mai mari ale anului și cel mai mult volum pentru umeri, spate și brațe.' },
  F: { n: 'Viteză și agilitate', line: 'Sprint, sărituri, frânare și reacție, pe genunchii pregătiți în primele luni.' },
  G: { n: 'Luptă și motor', line: 'Runde la ritm de meci și alergare rapidă, gata de o nouă selecție.' },
};
export const NAME = { D: { 5: 'Bicicletă și lanțul la jumătate' }, A: { 1: 'Viteză, săritură, picioare', 2: 'Tracțiuni, dips, împins', 3: 'Ușor: alergare și genunchi', 4: 'Luptă și umeri', 5: 'Ziua 1: alergarea și lanțul', 6: 'Ziua 2: circuitul' }, E: { 1: 'Viteză și picioare', 2: 'Forță sus', 3: 'Ușor: alergare și genunchi', 4: 'Tehnică și formă', 5: 'Agilitate și spatele coapsei', 6: 'Luptă și condiție' } };
export const WHY = {
  A: { 1: 'Întâi viteza, cât ești proaspăt, apoi săritura și forța, în ordinea de mai jos.', 2: 'Mișcările din probe: tracțiuni și dips cu 1–2 repetări în rezervă, flotări departe de epuizare.', 3: 'Ziua care te reface. Trebuie să poți vorbi în timp ce alergi.', 4: 'Tehnica prima, efortul tare după ea, puțină sală la final. Picioarele rămân odihnite pentru ședința 5.', 5: 'Alergarea rapidă, apoi probele una după alta, obosit, ca la concurs.', 6: 'A doua zi grea la rând, intenționat: așa va fi și concursul. Funia și tracțiunile vin primele, cât ai priză.' },
  E: { 1: 'Întâi viteza, apoi seturile grele cu perechea lor explozivă.', 2: 'Umeri, spate și împins greu.', 3: 'Ziua care te reface.', 4: 'Tehnica prima, apoi umerii, spatele și brațele.', 5: 'Întâi frânări și schimbări de direcție, apoi greutățile.', 6: 'Partener sau sac, apoi 20 de minute care țin vie forma din aprilie.' },
  SIM: { 5: 'Exact ca la concurs: aceeași oră, aceiași pantofi, o singură încercare.', 6: 'A doua zi la rând, exact ca la concurs. Rowerul e primul, nimic nu se întrerupe.' },
  D: { 4: 'Tehnică rapidă și curată, fără partener.', 5: 'Motor fără impact, apoi lanțul la jumătate.', 6: 'O trecere curată prin posturi, fără cronometru.' },
};
/* what comes before the first block (text, minutes) and where the session is done; runs carry their own warm-up */
export const WARM = {
  A: { 1: ['5 min ușor, 7 min mobilitate dinamică', 12], 2: ['6 min: omoplați, umeri, două serii ușoare', 6], 6: ['5 min ușor pe rower, apoi 2–3 repetări la fiecare post', 8] },
  E: { 1: ['5 min ușor, 7 min mobilitate dinamică', 12], 2: ['6 min: omoplați, umeri, două serii ușoare', 6], 5: ['5 min ușor, 7 min mobilitate dinamică, trei accelerări', 12], 6: ['8 min umbră și pași', 8] },
};
export const PLACE = { D: { 5: 'acasă și la bară' }, A: { 1: 'sală și afară', 2: 'sală, seara acasă', 3: 'afară și acasă', 4: 'sală', 5: 'pistă și bară', 6: 'sală' }, E: { 1: 'sală și afară', 2: 'sală, seara acasă', 3: 'afară și acasă', 4: 'sală', 5: 'sală', 6: 'sală sau pistă' } };
export const TH = [
  { n: 'Jab-ul și teep-ul', p: 'A', u: -1, k: ['Stai mai lung și mai jos: jab-ul pleacă de la înălțimea umărului tău.', 'Pumnul se întoarce pe aceeași linie pe care a plecat.', 'Teep-ul merge în burtă: sub centură e interzis. Piciorul cade înapoi în gardă.'], c: ['Jab', 'Jab dublu, pas lateral', 'Teep din față', 'Jab, teep'], r: 'Lovești doar cu mâna și piciorul din față.', m: '7 intrări oprite din 10' },
  { n: 'Directa și ieșirea', p: 'B', u: -1, k: ['Călcâiul din spate se ridică și pleacă primul.', 'Ultima lovitură e mereu o ieșire: pivot, pas lateral sau teep.', 'Tălpile nu se apropie și nu se încrucișează.'], c: ['Jab, directă, pivot', 'Jab, directă, low kick, pas lateral', 'Jab la corp, directă la cap, pivot', 'Directă, teep'], r: 'O combinație fără ieșire nu se numără.', m: '9 combinații din 10 terminate cu ieșire' },
  { n: 'Runda arbitrului', p: 'C', u: -1, k: ['Tu începi: primul schimb al rundei e al tău.', 'Două-trei lovituri curate, apoi ieși. Loviturile în blocaj nu aduc nimic.', 'Îți caută picioarele? Șoldurile înapoi, greutatea pe spatele lui, ieși lateral.'], c: ['Jab, directă, low kick', 'Fentă de jab, teep', 'Jab, directă, cârlig, ieșire', 'Ramă, împins, directă'], r: 'Partenerul te notează după treptele din anunț: apărare, contraatac, lovituri clare, combinații braț-picior.', m: 'Ultimul minut arată ca primul' },
  { n: 'Ascuțit', p: 'D', u: -1, k: ['Doar tehnicile care îți ies deja.', 'Viteză mare, putere mică.', 'Te oprești cât încă ești rapid.'], c: ['Cele mai bune trei combinații ale tale'], r: 'Runde scurte, la sac sau în umbră, fără partener.', m: 'Ieși din sală cu chef de încă o rundă' },
  { n: 'Intrarea lui costă', p: 'E', u: 0, k: ['Privești umărul lui, nu mâna.', 'Lovești în clipa în care pune greutatea pe piciorul din față.', 'Te retragi cu un pas, nu cu trunchiul pe spate.'], c: ['Pas înapoi, directă', 'Cârlig din față cu pivot', 'Upercut din spate când se apleacă', 'Genunchi lung în intrare'], r: 'Nu ataci primul. Contează doar loviturile date în intrarea lui.', m: '5 interceptări curate din 10 intrări' },
  { n: 'Rama și clinciul', p: 'E', u: 1, k: ['Antebrațul pe claviculă întâi, mâna pe ceafă abia apoi.', 'Fruntea lui pe pieptul tău, șoldurile tale lângă ale lui.', 'Mâna liberă stă sus: overhandul trece peste brațul întins.'], c: ['Ramă, genunchi, împins, directă', 'Dublu colier, 2 genunchi, ieșire', 'Clinci, întoarcere, low kick'], r: 'Runde care pornesc din clinci: 20 s control, 10 s pauză.', m: '7 ieșiri din 10 se termină cu lovitura ta' },
  { n: 'Piciorul lung', p: 'E', u: 2, k: ['Șoldul trece prin țintă, tibia doar îl urmează.', 'Brațul de pe partea piciorului taie în jos.', 'Cazi înapoi în garda lungă, nu în fața lui.'], c: ['Jab, mid kick din spate', 'Fentă de teep, mid kick', 'Directă, low kick', 'Mid kick, directă la revenire'], r: 'Fiecare lovitură de mână pregătește un picior.', m: '12 kick-uri curate pe rundă, în echilibru' },
  { n: 'Trei etaje', p: 'F', u: 0, k: ['Prima lovitură deschide, a treia lovește.', 'Viteza crește de la prima la ultima.', 'O expirație scurtă la fiecare lovitură.'], c: ['Jab, directă la corp, cârlig, low kick', 'Jab la corp, directă la cap, mid kick', 'Low kick, directă la cap, teep'], r: 'Nu ai voie două lovituri la rând la același etaj.', m: '15 combinații de 3–4 lovituri pe rundă' },
  { n: 'Unghiuri', p: 'F', u: 1, k: ['Ieși pe lângă piciorul lui din față.', 'Pivotul pornește din vârful piciorului tău din față.', 'După pivot el trebuie să se întoarcă, tu lovești.'], c: ['Jab, pivot, directă', 'Cârlig din față, pas lateral, low kick', 'Paradă, unghi, upercut'], r: 'Termini fiecare schimb la cel puțin 45° de linia lui.', m: '8 schimburi din 10 terminate în unghi' },
  { n: 'Fente și ritm', p: 'F', u: 2, k: ['Fenta arată exact ca lovitura.', 'Lent, lent, rapid.', 'Aștepți reacția, apoi lovești locul gol.'], c: ['Fentă de jab, low kick', 'Fentă de teep, directă', 'Jumătate de jab, cârlig'], r: 'Prima mișcare a fiecărei acțiuni e o fentă.', m: 'El reacționează la 6 fente din 10' },
  { n: 'Planul pe reprize', p: 'G', u: 0, k: ['Repriza 1: stai afară, jab și teep.', 'Repriza 2: îi pedepsești intrarea.', 'Repriza 3: presiune, ramă, clinci.'], c: ['1: jab, teep, directă lungă', '2: cârlig cu pivot, upercut, genunchi', '3: jab dublu, directă, clinci, genunchi'], r: 'Partenerul știe planul și încearcă să ți-l strice.', m: '2 reprize din 3 merg după planul tău' },
  { n: 'Ritm de meci', p: 'G', u: 1, k: ['Rafală de 2 secunde, apoi picioare.', 'Mâinile revin sus și când obosești.', 'Respiri pe nas în pauzele dintre rafale.'], c: ['Cele mai bune 4 combinații ale tale', '20–25 de rafale scurte în 2 minute'], r: 'Repriza 3 trebuie să semene cu repriza 1.', m: 'Cel puțin 90% din rafalele reprizei 1 și în repriza 3' },
  { n: 'Mâna din spate vine târziu', p: 'G', u: 2, k: ['Trei jab-uri înseamnă o directă.', 'Directa pleacă atunci când jab-ul lui se întoarce.', 'Rotești șoldul până la capăt, bărbia rămâne în umăr.'], c: ['Jab, jab, directă', 'Paradă, directă, low kick', 'Teep, pas, directă'], r: 'Cel mult 5 directe pe repriză; fiecare trebuie să conteze.', m: '3 directe curate din 5' },
];
export const GATES = [
  ['Poarta 1', 'alergarea rapidă și accelerările pe plat', 'A', ['25 de minute de alergare ușoară cu durere de cel mult 3 din 10', 'A doua zi dimineața, genunchiul e ca înainte', '15 ridicări pe vârf pe fiecare picior']],
  ['Poarta 2', 'Long Jump controlat, Box Jump, sărituri peste linie și peste 15–20 cm', 'B', ['Trei săptămâni de Hack Squat și Leg Press lente, fără ca durerea să crească', '10 coborâri lente de pe 20 cm pe fiecare picior, cel mult 3 din 10', '5 Snap-down liniștite, genunchii nu cad spre interior']],
  ['Poarta 3', 'Long Jump maxim, sărituri peste bancă, întoarceri la viteză maximă', 'C', ['Două săptămâni la poarta 2, fără reacție a doua zi', '2 × 10 sărituri peste 15–20 cm cu durere de cel mult 2 din 10', '20 de ridicări pe vârf pe fiecare picior']],
];
export const LADDER = [
  ['A', 0, 'doar Snap-down, fără desprindere'], ['B', 0, '20 peste o linie'], ['B', 1, '30 peste o linie'], ['B', 2, '3 × 8 peste 15–20 cm'], ['B', 3, '2 × 10 peste 15–20 cm'],
  ['C', 0, '30 la rând peste 15–20 cm, 2 × 5 peste bancă'], ['C', 1, '3 × 10 peste bancă'], ['C', 2, '25 + 15 peste bancă'], ['C', 3, '40 la rând'], ['C', 4, '15, apoi nimic nou'],
];
export const PAIN = [['0–3 și dispare până dimineață', 'Mergi mai departe. E limita folosită și în studiul care a dat cele mai bune rezultate la tendonul rotulian.'], ['3–4 la sărituri', 'Rămâi pe aceeași treaptă până când scade la 2.'], ['Peste 4, sau mai rău după 48 de ore', 'Șapte zile fără sărituri, sprint și alergare rapidă, cu ședința 5 pe bicicletă. Apoi o treaptă mai jos. Leg Press lent și Wall Sit rămân.'], ['Se umflă, se blochează, cedează sau a pocnit', 'La genunchi, gambă sau cot: te oprești și mergi la medic în aceeași zi.']];
/* minimum results after Baza, after Puterea and at the simulation, and what changes below them. [phase, week, result] moves
   a value to the week in which it is measured. The weight row is computed from the athlete's own line. */
export const CHECK = [
  ['1000 m', ['4:45', '4:30', '4:15'], 'Funia și tracțiunile din ședința 6 rămân, restul ei devine 5 × 4 min pe rower. Nu adaugi alergare: kilogramele în minus ajută cel mai mult.'],
  ['Tracțiuni la rând', ['5', '7', '9'], 'În ședința 4 faci 3 serii de tracțiuni la jumătate în locul pulldown-ului. Aceeași forță ridică mai puțin când slăbești.'],
  ['Funia', ['', ['B', 2, '3,8 m'], 'marcajul'], 'Urci și cobori cu ajutorul picioarelor, până la 3 m. Rămân cel mult trei urcări pe săptămână.'],
  ['Flotări', ['45', '56', '68'], 'Două repetări în plus la fiecare serie din ședința 2. În lanț, obosit, 60 cer cam 68 odihnit.'],
  ['50 m', ['', ['B', 2, '30 m în 5,2 s, la 95%'], '7,6 s'], 'Cele trei accelerări din încălzirea ședinței 5 devin sprinturi de 20 m la 95%, cu 2 minute pauză.'],
  ['Săritura', ['', ['C', 0, '2,05 m'], '2,10 m'], 'Te filmezi din lateral: brațele pornesc primele, călcâiele aterizează în față. Două sărituri în plus după încălzirea ședinței 5.'],
  ['Cele nouă posturi', ['', ['B', 1, 'jumătate în 4:45'], '7:45'], 'Notezi la care post ai stat cel mai mult. Pe acela îl faci primul în ședința 2, două săptămâni.'],
];
/* key, name, unit, the stored test, mark 10, mark 5, half-mark step, more is better */
export const EVENTS = [
  ['m', '1000 m alergare', 'time', 'run1000', 200, 250, 5, 0],
  ['s', '50 m sprint', 's', 'sprint50', 6.6, 7.6, 0.1, 0],
  ['j', 'Săritură în lungime', 'cm', 'jump', 230, 210, 2, 1],
  ['p', 'Flotări', 'rep', 'pushup', 70, 60, 1, 1],
  ['a', 'Abdomene', 'rep', 'situp', 60, 50, 1, 1],
  ['g', 'Genuflexiuni', 'rep', 'squatBw', 60, 50, 1, 1],
  ['h', 'Atârnat la bară', 's', 'hang', 88, 68, 2, 1],
  ['t', 'Tracțiuni', 'rep', 'pullup'],
  ['d', 'Dips', 'rep', 'dip'],
  ['c', 'Circuitul, 9 posturi', 'time', 'circ9', 290, 480, 20, 0],
];
/* the last days before the contest, whatever weekday they fall on: title, what */
export const LAST = {
  6: ['Ultimul tras și împins', 'Ultimele tracțiuni și ultimul Bench serios. De aici, doar treceri scurte și rapide.'],
  5: ['Ritm de probă', 'Două alergări în ritmul probei, două cu 2–3 secunde mai repede. Te oprești proaspăt.'],
  4: ['Ușor', 'Bicicletă și mobilitate, ultimele serii de Wall Sit.'],
  3: ['Ascuțire', 'Puțin și rapid: rămâne doar senzația bună.'],
  2: ['Liber', 'O plimbare de 20 de minute. Pregătești geanta și te culci devreme.'],
  1: ['Activare', 'Zece minute, nimic nou.'],
  0: ['Concurs: ziua 1', 'Ordinea o dă comisia. Notezi rezultatele după ce termini.'],
  '-1': ['Concurs: ziua 2', 'Circuitul întreg, contra timp.'],
};
export const REC = [['Refacere', 'Somn, mâncare, plimbare.'], ['Refacere', 'O plimbare lungă.'], ['Bicicletă ușoară', 'Fără cronometru, apoi mobilitate.', 'bike', 30], ['Tehnică lentă', 'Umbră și sac ușor, doar ce îți place.', 'tech', 40], ['Liber', 'Nimic.'], ['Bicicletă ușoară', 'Notezi ce a mers și ce nu la concurs.', 'bike', 30], ['Liber', 'De luni începe restul anului.']];
export const TEST = { 1: 'Teste de forță', 2: 'Bicicletă ușoară', 3: 'Alergare foarte ușoară', 4: 'Tehnică lentă', 5: 'Teste: ziua 1', 6: 'Teste: ziua 2' };
export const HOW = [
  ['1000 m', 'Pragul e 50 s la fiecare 200 m; tu te antrenezi la 49', ['Pornești în ritmul țintei. Primii 200 m trebuie să pară prea ușori: odihnit, toată lumea pornește prea repede.', 'Între 600 și 800 m se rupe proba: acolo îți păstrezi pasul, nu respirația.', 'Ultimii 200 m, tot ce ai.', 'Pantofi ușori, purtați dinainte: 100 g în plus pe pantof au încetinit un test de 3000 m cu 0,65%.']],
  ['50 m', '7,6 s; primii 20 m hotărăsc', ['Un picior în spate, corpul aplecat, greutatea pe talpa din față.', 'Zece metri împingi pământul în spate, apoi te ridici.', 'Alergi până dincolo de linie, fără să te uiți la cronometru.']],
  ['Săritura', 'O singură încercare, se măsoară ultima urmă', ['Vârfurile paralele la linie, brațele sus, cădere scurtă, extensie.', 'Sari înainte, nu în sus, spre un semn pus la 2,40 m. Regulamentul cere suprafață tare, asfalt: din martie faci pe așa ceva doar săriturile din ședința 5, cu pantofii de concurs. Restul, pe tartan sau cauciuc.', 'Călcâiele departe în față, apoi corpul cade înainte. O palmă pusă în spate strică săritura: acolo se măsoară.']],
  ['Flotări', '70 în 1:45: una la 1,5 s', ['Cotul la 90°, brațele întinse complet sus. O jumătate de flotare nu se numără.', 'Primele 35 în 50 de secunde, apoi ții ritmul. Rămân 15 secunde de rezervă.', 'Expiri la fiecare împins. Bazinul nu cade și nu se ridică.']],
  ['Abdomene', '60 în 1:52: 16 la fiecare 30 s', ['Mâinile la ceafă, omoplații ating solul, trunchiul la verticală, tălpile ținute.', 'Majoritatea pierd proba în primele 30 de secunde, pornind prea repede.', 'Coborârea e pauza ta: te lași, nu frânezi.']],
  ['Genuflexiuni', '60 în 1:40: 18 la fiecare 30 s', ['Mâinile la ceafă, trunchiul drept, genunchii pe direcția vârfurilor.', 'Întrebi dinainte cât de jos se cere și exersezi exact adâncimea aceea.', 'Respiri la fiecare repetare. Nu te oprești sus.']],
  ['Atârnat', '88 s pentru 10; vine după alergare', ['Bara adânc în palmă, nu pe degete. Mâinile la lățimea umerilor.', 'Umerii activi, picioarele liniștite, respirații scurte.', 'Mâini uscate, privirea în față, nu la ceas. Bara e joasă pentru tine? Genunchii îndoiți, tălpile sus.']],
  ['Runda', 'Notele se adună treaptă cu treaptă', ['5: duci runda până la capăt fără să fugi de luptă. 6: îi oprești atacurile. Jab-ul și teep-ul tău fac exact asta.', '7: contraataci sau ataci tu. 8: lovituri singure, clare, pe țintă.', '9: combinații braț-picior care ajung la țintă sau o proiectare dusă la capăt. 10: îl domini.', 'Lovituri la cap, trunchi și coapse; ceafa, gâtul și zona inghinală sunt interzise. Se poate și proiecta. KO sau abandon înseamnă eliminat.']],
];
export const PACE = [
  ['Rower 1500 m', '5:45–5:55', 'Cu 10 secunde peste testul tău, dar sub 6:00. Cele 5 secunde câștigate aici te costă 30 mai târziu.'],
  ['Funie, 3–5 m', '0:20', 'Doar din brațe: dacă picioarele ating funia, ești eliminat. Pornești din picioare și atingi marcajul cu palma.'],
  ['50 flotări', '1:12', '20, 15, 15, cu câte 3–4 secunde sus, pe brațele întinse. Genunchii și burta nu ating solul.'],
  ['10 tracțiuni', '0:45', '5, apoi 2, 1, 1, 1 fără să lași bara. Între ele, două respirații în atârnat.'],
  ['10 flexii', '0:22', 'Bara nu se pune jos. Unele concursuri cer 25 kg: antrenează-te cu 25.'],
  ['10 dips', '0:30', 'Într-un singur sprijin, tălpile nu ating nimic. Pauza se face sus, pe brațele întinse.'],
  ['20 genuflexiuni', '0:33', 'Coapsa paralelă cu solul, mâinile departe de genunchi. Uneori vin înaintea dips-urilor.'],
  ['40 abdomene', '1:12', 'Fără pauză, mâinile nu prind coapsele sau hainele.'],
  ['20 împins, 50 kg', '0:43', 'Bara nu se pune pe suport până la 20. Pauza se face sus, cu brațele întinse.'],
  ['40 sărituri peste bancă', '0:45', 'Cu ambele picioare, fără pauză, fără să calci banca. Aici se oprește cronometrul celor nouă posturi.'],
  ['Cele nouă posturi', '7:10', '6:22 de lucru și opt treceri de câte 6 secunde. Înseamnă nota 6,5 și 50 de secunde până la limită.'],
  ['AirBike 1000 m', '1:45–2:15', 'Primul sfert controlat, ultimele două cu brațele și picioarele.'],
];
export const CDAY = [
  ['Cu 7–10 zile înainte', 'Ultimul Trap Bar greu. Deficitul se oprește, mănânci la menținere.'],
  ['Cu 6 zile înainte', 'Ultimul Bench și ultimele tracțiuni serioase. De aici, doar treceri scurte și rapide.'],
  ['Seara dinainte', 'Pantofi, cretă dacă e voie, haine de schimb, mănuși, proteză dentară, apă. Citești încă o dată ritmurile.'],
  ['Cu 30 de minute înainte', '5 min jog, 7 min mobilitate dinamică (balansări de picior, fandări cu rotație, genunchi sus, călcâie la șezut, cercuri de brațe), trei accelerări de 20–30 m, o săritură la 80%. Aștepți peste 15 minute? Repeți ultimele 3 minute.'],
  ['Între probe', 'Mergi, nu te așezi. Șase respirații lungi, scuturi brațele, repeți în minte primele cinci repetări.'],
  ['După ziua 1', '10 minute de mers, apoi apă la 10–15 °C până la brâu, 10 minute, doar dacă ai probat-o la simulare. Mâncare, somn, nimic altceva. Amețeală, greață sau vedere încețoșată după luptă? Mergi la medic, iar ziua 2 nu se mai face.'],
  ['Înainte de ziua 2', '5 min pe rower, câte 2–3 repetări ușoare la fiecare post. Verifici înălțimea barei, banca și distanța dintre posturi.'],
];
export const RULES = [
  ['RIR', 'înseamnă câte repetări mai puteai face. RIR 2: te oprești cu două înainte de cedare. Fiecare repetare urcă repede.'],
  ['Trap Bar și Push Press', 'cresc cu 2,5–5 kg pe săptămână cât timp RIR-ul iese. Nu iese? Rămâi la aceeași greutate.'],
  ['Restul exercițiilor', 'când toate seriile ajung la capătul de sus al intervalului, urci cu cea mai mică treaptă. Scrie un singur număr? Crești când îți rămân mai multe repetări decât cere RIR-ul.'],
  ['Tracțiuni și funie', 'ajutorul scade doar cât timp RIR-ul iese. Cot dureros peste 3 din 10 sau înțepenit dimineața: șapte zile fără funie, prosoape și flexii, cu tracțiunile la jumătate și ajutate.'],
  ['Flotări, abdomene, genuflexiuni', 'serii continue, departe de epuizare. O singură dată pe săptămână mergi aproape de maximum, în ședința 5.'],
  ['Alergare', 'ritmul probei e fix, crește doar distanța. Nicio ieșire cu peste 10% mai lungă decât cea mai lungă din ultimele 30 de zile.'],
  ['Sprint și săritură', 'se măsoară fiecare. Când timpul crește cu 5% sau săritura scade cu 5%, partea aceea s-a terminat.'],
  ['Zile cu impact', 'ședințele 1 și 5 au cel puțin 48 de ore între ele. Ședința 1 nu vine nici a doua zi după 6, nici de la o săptămână la alta.'],
  ['Sol alunecos', 'sprintul trece pe AirBike, 8 secunde din oprire, iar alergarea rapidă pe bandă, la 1%.'],
  ['Bicicletă ușoară, în plus', '30–40 min, o dată sau de două ori pe săptămână, doar dacă dormi bine. Plus 8–10 mii de pași pe zi.'],
  ['Săptămâna a patra', 'jumătate din seturi, aceleași greutăți; unde scrie «ușor», greutatea din prima săptămână. Până în aprilie, și testele.'],
  ['Slăbitul', 'peste 1,3 kg pe săptămână, două săptămâni la rând? Următoarea e fără sprint și sărituri, iar în NUTRIX mai adaugi mâncare.'],
];
