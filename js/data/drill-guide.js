// How each speed, plyometric and agility drill is done, step by step (2026-12-16, the athlete: "la agility și
// plyometric eu tot nu înțeleg din animațiile alea cum se face"). The side figure alone did not show where the feet
// go, so the floor drills get a top-down footwork map, every drill gets its key positions as stills with a caption,
// numbered steps and the mistakes to avoid.
// Map coordinates: viewBox 0 0 300 130. f: S = left foot, D = right foot; r: foot rotation in degrees (90 = facing right).

const cx = (i) => 66 + 52 * i;
const IN_S = 55; const IN_D = 75; const OUT_S = 21; const OUT_D = 109;
const R = 90;

const LADDER_MAP = {
  base: 'ladder', squares: 4, dir: 'Mergi spre dreapta.',
  items: [
    { f: 'S', x: cx(0), y: 60, r: R, c: 'Stângul în pătratul 1' },
    { f: 'D', x: cx(1), y: 70, r: R, c: 'Dreptul în pătratul 2' },
    { f: 'S', x: cx(2), y: 60, r: R, c: 'Stângul în pătratul 3' },
    { f: 'D', x: cx(3), y: 70, r: R, c: 'Dreptul în pătratul 4' },
  ],
};
const SHUFFLE_MAP = {
  base: 'open', dir: 'Privești în sus, spre partener. Rândul de sus vine după semnal.',
  start: [{ f: 'S', x: 100, y: 96, r: 0 }, { f: 'D', x: 140, y: 96, r: 0 }],
  labels: [{ x: 290, y: 100, t: 'spre dreapta', a: 'end' }, { x: 290, y: 46, t: 'la semnal: înapoi', a: 'end' }],
  items: [
    { f: 'D', x: 180, y: 96, r: 0, c: 'Dreptul face un pas lateral, spre dreapta' },
    { f: 'S', x: 140, y: 96, r: 0, c: 'Stângul vine după. Picioarele nu se ating și nu se încrucișează' },
    { f: 'D', x: 220, y: 96, r: 0, c: 'Din nou dreptul, spre dreapta' },
    { f: 'S', x: 180, y: 96, r: 0, c: 'Stângul vine după' },
    { f: 'S', x: 140, y: 42, r: 0, c: 'La semnal: stângul pleacă primul, spre stânga' },
    { f: 'D', x: 180, y: 42, r: 0, c: 'Dreptul vine după' },
    { f: 'S', x: 100, y: 42, r: 0, c: 'Din nou stângul, spre stânga' },
    { f: 'D', x: 140, y: 42, r: 0, c: 'Dreptul vine după. Rămâi jos, în gardă' },
  ],
};

export const DRILL_GUIDE = {
  ladder: {
    need: 'O scăriță de agilitate. Fără ea: 4–6 pătrate de ~40 cm desenate cu cretă sau bandă.',
    map: LADDER_MAP,
    frames: ['Stângul jos în pătrat, brațul drept în față', 'Dreptul jos în pătratul următor'],
    steps: [
      'Stai la capătul scăriței, cu fața de-a lungul ei.',
      'Alergi pe vârfuri și pui un singur picior în fiecare pătrat: stângul, dreptul, stângul…',
      'Pași mici și rapizi; brațele se mișcă ca la alergare, opus picioarelor.',
      'La capăt ieși în alergare ușoară, te întorci la pas și repeți.',
    ],
    mistakes: ['Să privești în jos la fiecare pas: privirea e 2–3 pătrate în față.', 'Să calci pe bare: e mai bine încet și curat decât rapid și greșit.'],
  },
  ickey: {
    need: 'O scăriță de agilitate sau pătrate desenate pe jos.',
    map: {
      base: 'ladder', squares: 4, dir: 'Pornești din stânga scăriței și mergi spre dreapta. Ritmul: înăuntru-înăuntru-afară.',
      items: [
        { f: 'D', x: cx(0) - 6, y: IN_D, r: R, c: 'Dreptul în pătratul 1' },
        { f: 'S', x: cx(0) + 6, y: IN_S, r: R, c: 'Stângul în pătratul 1' },
        { f: 'D', x: cx(1) - 10, y: OUT_D, r: R, c: 'Dreptul iese afară, lângă pătratul 2' },
        { f: 'S', x: cx(1), y: IN_S, r: R, c: 'Stângul intră în pătratul 2' },
        { f: 'D', x: cx(1) + 8, y: IN_D, r: R, c: 'Dreptul intră lângă el, în pătratul 2' },
        { f: 'S', x: cx(2) - 10, y: OUT_S, r: R, c: 'Stângul iese afară, pe partea cealaltă, lângă pătratul 3' },
        { f: 'D', x: cx(2), y: IN_D, r: R, c: 'Dreptul intră în pătratul 3' },
        { f: 'S', x: cx(2) + 8, y: IN_S, r: R, c: 'Stângul intră lângă el, în pătratul 3' },
        { f: 'D', x: cx(3) - 10, y: OUT_D, r: R, c: 'Dreptul iese afară, lângă pătratul 4. Și tot așa' },
      ],
    },
    frames: ['Un picior iese în lateral', 'Amândouă în pătrat', 'Celălalt iese pe partea cealaltă'],
    steps: [
      'Ritmul are trei bătăi: înăuntru, înăuntru, afară. Spune-l în gând: „un-doi-trei”.',
      'Piciorul care a ieșit afară e mereu altul: o dată în dreapta scăriței, o dată în stânga.',
      'Înaintezi câte un pătrat la fiecare trei pași, pe vârfuri, cu genunchii ușor îndoiți.',
      'Începe încet, la pas, până ritmul iese singur. Abia apoi accelerezi.',
    ],
    mistakes: ['Să sari în loc să pășești: e un exercițiu de pași, fără zbor.', 'Să grăbești ritmul înainte să-l ai: pierzi ordinea și te încurci.'],
  },
  hopscotch: {
    need: 'O scăriță sau pătrate desenate pe jos.',
    map: {
      base: 'ladder', squares: 4, dir: 'Mergi spre dreapta. Închis în pătrat, deschis lângă pătrat.',
      items: [
        { f: 'S', x: cx(0), y: IN_S, r: R, c: 'Închis: stângul în pătratul 1' },
        { f: 'D', x: cx(0), y: IN_D, r: R, c: 'Închis: dreptul lângă el, în pătratul 1' },
        { f: 'S', x: cx(1), y: OUT_S, r: R, c: 'Deschis: stângul afară, în stânga pătratului 2' },
        { f: 'D', x: cx(1), y: OUT_D, r: R, c: 'Deschis: dreptul afară, în dreapta pătratului 2' },
        { f: 'S', x: cx(2), y: IN_S, r: R, c: 'Închis: stângul în pătratul 3' },
        { f: 'D', x: cx(2), y: IN_D, r: R, c: 'Închis: dreptul în pătratul 3' },
        { f: 'S', x: cx(3), y: OUT_S, r: R, c: 'Deschis: stângul afară, lângă pătratul 4' },
        { f: 'D', x: cx(3), y: OUT_D, r: R, c: 'Deschis: dreptul afară, lângă pătratul 4' },
      ],
    },
    frames: ['Închis: picioarele în pătrat', 'Deschis: picioarele de o parte și de alta'],
    steps: [
      'Pătratele alternează: într-unul pui ambele picioare (închis), lângă următorul pui câte unul de fiecare parte (deschis).',
      'Pășești, nu sari: un picior, apoi celălalt, rapid.',
      'Pe vârfuri, trunchiul drept, brațele relaxate.',
    ],
    mistakes: ['Să sari cu ambele picioare deodată: azi e fără zbor.', 'Pași mari și lenți: scopul e frecvența.'],
  },
  lines: {
    need: 'O linie pe jos: bandă, o linie de pe teren sau o sfoară.',
    map: {
      base: 'line', dir: 'Linia e banda de pe jos. Privești spre dreapta.',
      items: [
        { f: 'S', x: 178, y: 55, r: R, c: 'Stângul trece peste linie, în față' },
        { f: 'D', x: 178, y: 75, r: R, c: 'Dreptul vine lângă el' },
        { f: 'S', x: 122, y: 55, r: R, c: 'Stângul se întoarce înapoi peste linie' },
        { f: 'D', x: 122, y: 75, r: R, c: 'Dreptul vine lângă el. Și tot așa, cât mai repede' },
      ],
    },
    frames: ['Dincoace de linie', 'Dincolo de linie'],
    steps: [
      'Stai cu vârfurile chiar în spatele liniei.',
      'Pășești peste linie cu stângul, apoi cu dreptul; înapoi cu stângul, apoi cu dreptul.',
      'Contacte scurte pe vârfuri, ca și cum podeaua ar fi fierbinte.',
      'Seria a doua sau a treia: la fel, dar lateral, cu linia lângă tine.',
    ],
    mistakes: ['Să calci pe linie.', 'Să te apleci în față: șoldurile rămân sub umeri.'],
  },
  pogo: {
    need: 'Nimic. O suprafață care nu alunecă.',
    frames: ['Contact: glezne rigide, pe pernițe', 'Zbor mic, 5–10 cm'],
    steps: [
      'Stai drept, picioarele la lățimea șoldurilor, genunchii aproape întinși.',
      'Sari doar din glezne: aterizezi pe pernițele tălpii și pleci imediat, ca o minge.',
      'Săriturile sunt mici, 5–10 cm. Contează cât de scurt e contactul cu solul, nu înălțimea.',
      'Aterizare liniștită: dacă se aude bufnitură, sari mai jos.',
    ],
    mistakes: ['Să îndoi genunchii la fiecare aterizare: atunci e altă săritură.', 'Să aterizezi pe călcâie.'],
  },
  skater: {
    need: 'Loc liber de 2–3 m în lateral.',
    map: {
      base: 'open', dir: 'Văzut de sus. Privești în sus; sari în lateral, dintr-un picior în celălalt.',
      arc: [210, 90],
      items: [
        { f: 'D', x: 210, y: 84, r: 0, c: 'Pornești pe dreptul, genunchiul îndoit' },
        { f: 'S', x: 90, y: 84, r: 0, c: 'Sari lateral și aterizezi doar pe stângul. Ții 1 s' },
        { f: 'D', x: 236, y: 64, r: 0, c: 'Sari înapoi și aterizezi doar pe dreptul. Ții 1 s' },
      ],
    },
    frames: ['Aterizezi pe un picior și ții 1 s', 'Împingi lateral, zbor scurt', 'Aterizezi pe celălalt picior și ții 1 s'],
    steps: [
      'Stai pe dreptul, genunchiul ușor îndoit, stângul în aer.',
      'Împingi lateral spre stânga și aterizezi doar pe stângul, cu genunchiul îndoit.',
      'Ții aterizarea 1 secundă, fără să atingi solul cu celălalt picior. Apoi înapoi pe dreptul.',
      'Distanța e mică la început (~1 m); crește doar dacă aterizarea rămâne stabilă.',
    ],
    mistakes: ['Genunchiul care cade spre interior la aterizare: ține-l deasupra degetelor.', 'Să pui imediat și celălalt picior jos.'],
  },
  slhop: {
    need: 'Nimic. O suprafață care nu alunecă.',
    frames: ['Pe un picior, genunchiul ușor îndoit', 'Săritură mică, aterizezi pe același picior'],
    steps: [
      'Stai pe un picior, celălalt ușor ridicat în spate.',
      'Sari mic pe loc pe același picior, pe pernițele tălpii.',
      '5 sărituri, apoi schimbi piciorul.',
      'Contact scurt, dar controlat: dacă te clatini, faci pauză și reiei.',
    ],
    mistakes: ['Sărituri mari: azi sunt mici, pe loc.', 'Să aterizezi pe călcâi sau cu genunchiul blocat.'],
  },
  askip: {
    need: '20 m de teren drept.',
    frames: ['Un genunchi sus, brațul opus în față', 'Schimbi piciorul, ritmic'],
    steps: [
      'Mergi înainte în ritm de skipping: pas-hop pe același picior, apoi celălalt.',
      'Genunchiul piciorului liber urcă până la nivelul șoldului, cu vârful tras în sus.',
      'Talpa coboară activ și aterizează sub șold, nu în fața lui.',
      'Brațele lucrează ca la sprint, opus picioarelor. Înaintezi încet: e tehnică, nu viteză.',
    ],
    mistakes: ['Să te lași pe spate.', 'Să aterizezi cu talpa mult în fața corpului: frânează.'],
  },
  bskip: {
    need: '20 m de teren drept.',
    frames: ['Împingi din piciorul de sprijin', 'Zbor lung, genunchiul sus'],
    steps: [
      'Ca un skipping obișnuit, dar fiecare împingere te duce cât mai departe înainte și sus.',
      'Împingi puternic din piciorul de sprijin, genunchiul celălalt urcă și duce corpul.',
      'Brațele se balansează mare, opus picioarelor.',
      'Aterizezi pe toată talpa, sub corp, și continui ritmic.',
    ],
    mistakes: ['Pași repezi și mici: aici fiecare pas e lung.', 'Aterizare grea: dacă se aude, scurtează pasul.'],
  },
  broad: {
    need: '3 m de spațiu liber în față, suprafață care nu alunecă.',
    frames: ['Stai drept', 'Te încarci: șoldul în spate, brațele în spate', 'Arunci brațele și sari înainte', 'Aterizezi pe toată talpa, genunchii îndoiți', 'Ții 2 s, apoi te ridici'],
    steps: [
      'Picioarele la lățimea șoldurilor.',
      'Duci brațele în spate și șoldul în spate, ca la o genuflexiune pe jumătate.',
      'Arunci brațele în față și împingi din tot piciorul: sari înainte și ușor în sus.',
      'Aterizezi pe ambele picioare deodată, pe toată talpa, cu genunchii îndoiți ca să absorbi.',
      'Ții poziția 2 secunde, te ridici, te întorci la pas. Fiecare săritură e separată.',
    ],
    mistakes: ['Să cazi în față sau pe spate la aterizare: sari mai scurt.', 'Genunchii care se strâng spre interior la aterizare.'],
  },
  shuffle: {
    need: '3–4 m în lateral. Un partener sau cineva care strigă „schimb”.',
    map: SHUFFLE_MAP,
    frames: ['În gardă, picioarele depărtate', 'Piciorul din spate vine după, fără să se încrucișeze', 'Din nou depărtate, gata să schimbi'],
    steps: [
      'Poziție de gardă: picioarele mai depărtate decât umerii, genunchii îndoiți, greutatea pe pernițe.',
      'Piciorul dinspre direcție pleacă primul, celălalt vine după. Nu se încrucișează niciodată.',
      'Capul rămâne la aceeași înălțime: nu țopăi în sus.',
      'La semnal, frânezi pe piciorul din exterior și pleci imediat pe partea cealaltă.',
    ],
    mistakes: ['Să încrucișezi picioarele.', 'Să te ridici drept: rămâi jos tot timpul.'],
  },
  mirror: {
    need: 'Un partener. Fără partener: deplasări laterale cu schimbare la un sunet (aplicație, metronom).',
    map: SHUFFLE_MAP,
    frames: ['În gardă, față în față cu partenerul', 'Pas lateral, fără să încrucișezi', 'Gata să schimbi direcția'],
    steps: [
      'Stați față în față, la 2 m, amândoi în gardă.',
      'Partenerul se deplasează lateral, înainte sau înapoi; tu îl copiezi ca într-o oglindă.',
      'Pașii sunt ca la deplasarea laterală: piciorul dinspre direcție pleacă primul, celălalt vine după.',
      '10 s, apoi schimbați rolurile.',
    ],
    mistakes: ['Să privești picioarele partenerului: privește-i pieptul.', 'Să încrucișezi picioarele.'],
  },
  decel: {
    need: '10–15 m de teren, un con sau un obiect ca semn.',
    map: {
      base: 'open', dir: 'Văzut de sus. Alergi spre dreapta, frânezi la con și pleci la 90°, în sus.',
      cone: [190, 92],
      items: [
        { f: 'S', x: 26, y: 58, r: R, c: 'Alergi' },
        { f: 'D', x: 66, y: 72, r: R, c: 'Alergi' },
        { f: 'S', x: 104, y: 58, r: R, c: 'Alergi' },
        { f: 'D', x: 130, y: 72, r: R, c: 'Pași mai scurți: începi să frânezi' },
        { f: 'S', x: 150, y: 58, r: R, c: 'Pași mai scurți și mai deși' },
        { f: 'D', x: 168, y: 74, r: 120, c: 'Plantezi dreptul în afara corpului, șoldul jos' },
        { f: 'S', x: 184, y: 50, r: 20, c: 'Stângul pleacă în noua direcție' },
        { f: 'D', x: 206, y: 28, r: 10, c: 'Accelerezi' },
      ],
    },
    frames: ['Alergi', 'Ultimii pași, mai scurți', 'Frânezi: piciorul plantat, șoldul jos', 'Pleci în noua direcție'],
    steps: [
      'Alergi spre con în ritm moderat, nu maximal.',
      'Cu 3–4 pași înainte, scurtezi pașii și cobori șoldul: frânezi treptat, nu dintr-un pas.',
      'Plantezi piciorul din exterior, cu genunchiul deasupra degetelor, pieptul deasupra genunchiului.',
      'Împingi din el și pleci la 45° sau 90°. Alternezi partea la fiecare repetare.',
    ],
    mistakes: ['Să frânezi pe un picior întins, cu trunchiul pe spate.', 'Genunchiul care cade spre interior pe piciorul plantat.'],
  },
  agil: {
    need: '3 conuri sau semne: unul în mijloc și câte unul la 5 m în stânga și în dreapta.',
    map: {
      base: 'cones', dir: 'Văzut de sus. Trei linii la câte 5 m. Pornești din mijloc.',
      items: [
        { dot: true, x: 150, y: 52, c: 'Pornești de la linia din mijloc, jos, cu fața înainte' },
        { seg: [150, 260, 52], c: 'Sprint 5 m la dreapta' },
        { dot: true, x: 260, y: 64, c: 'Atingi linia cu mâna dreaptă și te întorci' },
        { seg: [260, 40, 76], c: 'Sprint 10 m la stânga, până la cealaltă linie' },
        { dot: true, x: 40, y: 88, c: 'Atingi linia cu mâna stângă și te întorci' },
        { seg: [40, 170, 100], c: 'Sprint 5 m înapoi, treci de linia din mijloc' },
      ],
    },
    frames: ['Pornire: jos, greutatea pe piciorul dinspre direcție', 'Atingi linia cu mâna', 'Împingi în direcția opusă'],
    steps: [
      'Stai la linia din mijloc, picioarele depărtate, jos.',
      'Pleci 5 m la dreapta și atingi linia cu mâna dreaptă.',
      'Te întorci și alergi 10 m la stânga; atingi linia cu mâna stângă.',
      'Te întorci și alergi 5 m, treci de linia din mijloc. Asta e o navetă; pauză completă 90 s.',
    ],
    mistakes: ['Întoarceri largi, în picioare: cobori șoldul la fiecare atingere.', 'Să o faci obosit: e maximală, deci pauza e completă.'],
  },
  bal: {
    need: 'Nimic. Lângă un perete, dacă vrei siguranță.',
    frames: ['Pe un picior, atingi solul în față', 'Te apleci, piciorul liber pleacă în spate'],
    steps: [
      'Stai pe un picior, genunchiul ușor îndoit.',
      'Cu vârful piciorului liber atingi ușor solul în față, apoi lateral, apoi în spate.',
      'Piciorul de sprijin nu se mișcă; mâinile pe șolduri sau în lateral.',
      '20 s, apoi schimbi piciorul.',
    ],
    mistakes: ['Să te sprijini cu greutatea pe piciorul liber: doar atingi.', 'Genunchiul de sprijin care cade spre interior.'],
  },
  mb: {
    need: 'O minge medicinală de 4–6 kg și un perete sau spațiu liber în față.',
    frames: ['Genuflexiune, mingea jos între picioare', 'Arunci exploziv înainte-sus'],
    steps: [
      'Ții mingea cu ambele mâini, picioarele puțin mai depărtate decât umerii.',
      'Cobori într-o genuflexiune pe jumătate, cu mingea între genunchi.',
      'Te ridici exploziv și arunci mingea înainte-sus, cu brațele întinse, din tot corpul.',
      'Fiecare aruncare e separată: iei mingea, respiri, repeți.',
    ],
    mistakes: ['Să arunci din brațe: puterea vine din șold.', 'Spatele rotunjit în poziția de jos.'],
  },
};
DRILL_GUIDE.bal2 = DRILL_GUIDE.bal;
