// AQUILA — programul de bază (cadrul Hybrid365, run-focused), cu modificările cerute:
//  • Back Squat → Hack Squat • Walking Lunge → Leg Extension
//  • Abdomen: Hanging Leg Raise, Sit-ups, Plank (luni, joi, vineri)
//  • Miercuri Opțiunea A: Engine Builder · Opțiunea B: Norvegianul 4×4
//  • Miercuri Opțiunea C: AMRAP 10 min — Squats, Push-ups, Sit-ups

// kind: 'bb' (bară), 'db' (gantere, kg/mână), 'mc' (aparat), 'cb' (cablu),
//       'wbw' (greutate corporală + încărcare: + lestat / − asistat), 'bw' (repetări), 'hold' (secunde)
export const EX = {
  bench:      { name: 'Bench Press', kind: 'bb', inc: 2.5, main: true, muscle: 'piept',
    cue: 'Omoplații strânși, picioarele înfipte. Bara coboară controlat pe stern, împinge exploziv.' },
  pullLat:    { name: 'Pull Up / Lat Pulldown', kind: 'wbw', inc: 2.5, muscle: 'spate', alt: ['Lat Pulldown', 'Pull Up asistat'],
    cue: 'Pornește din atârnare completă, trage coatele spre buzunare, pieptul spre bară.' },
  inclineDb:  { name: 'Incline Dumbbell Press', kind: 'db', inc: 2, muscle: 'piept sus',
    cue: 'Banca la 30°. Coboară până simți întinderea pieptului, fără să pierzi tensiunea.' },
  lowHighDb:  { name: 'Dumbbell Low To High', kind: 'db', inc: 1, iso: true, muscle: 'piept sus', alt: ['Cable Low To High Fly', 'Incline Dumbbell Fly'],
    cue: 'Ganterele pornesc jos, lângă șolduri, coatele ușor îndoite. Ridică în arc, în sus și spre mijloc, până la nivelul ochilor; strânge pieptul sus 1 s, coboară lent.' },
  csRow:      { name: 'Chest Supported Row', kind: 'db', inc: 2, muscle: 'spate', alt: ['Seated Cable Row', 'TRX Row'],
    cue: 'Pieptul lipit de bancă. Trage cu coatele, pauză 1 s sus, fără balans.' },
  latRaise:   { name: 'Lateral Raise', kind: 'db', inc: 1, iso: true, muscle: 'umeri',
    cue: 'Ridică „în lateral și ușor în față”, până la nivelul umerilor. Fără impuls.' },
  triPush:    { name: 'Tricep Pushdown', kind: 'cb', inc: 2.5, iso: true, muscle: 'triceps',
    cue: 'Coatele lipite de corp, extensie completă, revenire lentă.' },
  biCurl:     { name: 'Bicep Curl', kind: 'db', inc: 1, iso: true, muscle: 'biceps',
    cue: 'Coatele fixe, supinație sus, coborâre în 2–3 secunde.' },

  wPull:      { name: 'Weighted Pull Up', kind: 'wbw', inc: 2.5, main: true, muscle: 'spate', alt: ['Lat Pulldown greu', 'Pull Up asistat'],
    cue: 'Încărcare pozitivă = lest. Negativă = asistență (bandă/aparat). Bărbia peste bară, coborâre completă.' },
  pecDeck:    { name: 'Pec Deck', kind: 'mc', inc: 5, iso: true, muscle: 'piept', alt: ['Cable Fly', 'Dumbbell Fly'],
    cue: 'Coatele ușor îndoite și la nivelul umerilor. Strânge pieptul la mijloc 1 s, revino lent până simți întinderea.' },
  hammerPress: { name: 'Hammer Chest Press', kind: 'mc', inc: 5, muscle: 'piept', alt: ['Chest Press (aparat)', 'Incline Dumbbell Press'],
    cue: 'Spatele lipit de spătar, omoplații strânși. Împinge până aproape de extensie, fără să blochezi coatele; coborâre în 2 s.' },
  declinePress: { name: 'Decline Chest Press', kind: 'mc', inc: 5, main: true, muscle: 'piept jos', alt: ['Decline Bench Press', 'Bench Press'],
    cue: 'Fixează picioarele, omoplații strânși. Coboară controlat spre partea de jos a pieptului, împinge exploziv.' },
  flatDb:     { name: 'Flat Dumbbell Press', kind: 'db', inc: 2, muscle: 'piept',
    cue: 'Ganterele coboară la nivelul pieptului, coatele la ~45°.' },
  seatedOhp:  { name: 'Seated Overhead Press', kind: 'db', inc: 2, muscle: 'umeri',
    cue: 'Spătarul aproape vertical, abdomenul strâns, împinge pe verticală.' },
  facePull:   { name: 'Cable Face Pull', kind: 'cb', inc: 2.5, iso: true, muscle: 'umeri spate',
    cue: 'Frânghia spre frunte, coatele sus, rotație externă la final.' },
  dbLat:      { name: 'Dumbbell Lateral Raise', kind: 'db', inc: 1, iso: true, muscle: 'umeri',
    cue: 'Control total, fără să ridici umerii spre urechi.' },
  triRope:    { name: 'Tricep Rope Pushdown', kind: 'cb', inc: 2.5, iso: true, muscle: 'triceps',
    cue: 'Desfă frânghia jos, blochează 1 s.' },
  altCurl:    { name: 'Alternating Dumbbell Curl', kind: 'db', inc: 1, iso: true, muscle: 'biceps',
    cue: 'Un braț pe rând, fără balans din trunchi.' },

  hackSquat:  { name: 'Hack Squat', kind: 'mc', inc: 5, main: true, muscle: 'cvadricepși', alt: ['Leg Press (picioare jos)', 'Belt Squat'],
    cue: 'Picioarele la lățimea umerilor, genunchii pe direcția vârfurilor. Coboară adânc, controlat; spatele lipit de spătar.' },
  rdl:        { name: 'Romanian Deadlift', kind: 'bb', inc: 5, main: true, muscle: 'femurali fesieri', alt: ['Dumbbell RDL', 'Back Extension'],
    cue: 'Șoldurile pleacă în spate, bara aproape de picioare, spatele neutru. Urcă strângând fesierii.' },
  legExt:     { name: 'Leg Extension', kind: 'mc', inc: 5, iso: true, muscle: 'cvadricepși',
    cue: 'Extensie completă, pauză 1 s sus, coborâre în 2–3 s. Fără smucituri.' },
  hipThrust:  { name: 'Hip Thrust', kind: 'bb', inc: 5, muscle: 'fesieri',
    cue: 'Bărbia în piept, bazinul retrovertit sus, pauză 1 s.' },
  legPress:   { name: 'Leg Press', kind: 'mc', inc: 10, muscle: 'picioare',
    cue: 'Nu lăsa bazinul să se ridice de pe spătar jos. Nu bloca genunchii sus.' },
  hamCurl:    { name: 'Hamstring Curl', kind: 'mc', inc: 2.5, iso: true, muscle: 'femurali',
    cue: 'Fără să ridici șoldurile, coborâre lentă.' },
  calf:       { name: 'Calf Raise', kind: 'mc', inc: 5, iso: true, muscle: 'gambe',
    cue: 'Amplitudine completă, pauză 1 s jos în întindere.' },

  pushPress:  { name: 'Push Press', kind: 'bb', inc: 2.5, main: true, muscle: 'umeri putere', alt: ['Landmine Press', 'Dumbbell Push Press'],
    cue: 'Mic dip din genunchi, extensie explozivă, bara deasupra mijlocului tălpii.' },
  cgBench:    { name: 'Close Grip Bench Press', kind: 'bb', inc: 2.5, muscle: 'triceps piept',
    cue: 'Priza la lățimea umerilor, coatele aproape de corp.' },
  bbCurl:     { name: 'Barbell Curl', kind: 'bb', inc: 2.5, iso: true, muscle: 'biceps',
    cue: 'Fără leagăn din spate, coborâre controlată.' },
  triOh:      { name: 'Tricep Overhead Extension', kind: 'cb', inc: 2.5, iso: true, muscle: 'triceps',
    cue: 'Coatele spre tavan, întindere completă în spatele capului.' },

  // Protocol pentru tendonul rotulian (NSCA Essentials: încărcare izometrică grea, lentă), doar cu genunchi sensibili
  isoKnee:    { name: 'Izometrie cvadriceps (wall sit / Spanish squat)', kind: 'hold', muscle: 'tendon rotulian', bw: true,
    cue: '5 serii × 4 contracții de 3 s, aproape maximal (~90% din efort), 2 min pauză. Unghi fără durere (de obicei 60–70° la genunchi). Durerea în timpul exercițiului rămâne ≤ 3/10.' },

  // Abdomen și greutate corporală — progresie pe repetări
  hlr:        { name: 'Hanging Leg Raise', kind: 'bw', muscle: 'abdomen', bw: true,
    cue: 'Fără balans: scapulele active, ridică picioarele cu bazinul rulat. Scalare: genunchii la piept.' },
  situp:      { name: 'Sit-ups', kind: 'bw', muscle: 'abdomen', bw: true,
    cue: 'Tălpile pe sol, urci vertebră cu vertebră, fără să tragi de gât.' },
  plank:      { name: 'Plank', kind: 'hold', muscle: 'core', bw: true,
    cue: 'Linie dreaptă cap–călcâie, fesierii strânși, coastele trase în jos. Secunde, nu minute de agonie.' },
  // McGill Big 3 (Stuart McGill): ținute de 8–10 s în piramidă descendentă, fără grabă
  mcCurl:     { name: 'McGill Curl-up', kind: 'bw', muscle: 'abdomen', bw: true, pyr: [6, 4, 2],
    cue: 'Întins pe spate, un genunchi îndoit, mâinile sub zona lombară. Ridică doar capul și umerii câțiva cm, gâtul neutru; ține 8–10 s, respiră normal.' },
  mcSide:     { name: 'McGill Side Plank', kind: 'bw', muscle: 'core lateral', bw: true, pyr: [6, 4, 2], side: true,
    cue: 'Pe antebraț și genunchi (sau tălpi), corpul în linie dreaptă. Ține 8–10 s pe fiecare parte; între ținute treci prin plank frontal.' },
  mcBird:     { name: 'McGill Bird Dog', kind: 'bw', muscle: 'core spate', bw: true, pyr: [6, 4, 2], side: true,
    cue: 'În patru labe, întinde brațul și piciorul opus fără să rotești bazinul. Ține 8–10 s, strânge pumnul și împinge călcâiul; alternează părțile.' },
  squatBw:    { name: 'Squats', kind: 'bw', muscle: 'picioare', bw: true,
    cue: 'Air squat: coboară sub paralelă dacă genunchii permit, călcâiele pe sol.' },
  pushup:     { name: 'Push-ups', kind: 'bw', muscle: 'piept', bw: true,
    cue: 'Corp rigid, pieptul atinge solul, coatele la ~45°.' },
  pullup:     { name: 'Pull-ups', kind: 'bw', muscle: 'spate', bw: true,
    cue: 'Din atârnare completă, bărbia peste bară. Scalare: bandă elastică sau negative de 3–5 s.' },
};

// rep-max: exercițiile cu progresie spre „cât mai multe repetări”
export const REPMAX = ['pullup', 'pushup', 'squatBw', 'situp', 'hlr', 'plank'];

const L = (id, sets, min, max, extra = {}) => ({ id, sets, min, max, ...extra });

// Planul Hybrid365 (cel cu care a pornit aplicația, cu modificările cerute de sportiv)
const H365 = {
  mon: {
    n: 1, name: 'Luni', title: 'Easy Run + Upper', short: 'Ușor + Upper',
    tone: 'mix', focus: 'Bază aerobă + forță pentru partea superioară',
    run: { type: 'easy', min: 30, max: 45, label: 'Alergare ușoară (Zona 2)', goal: 'Bază aerobă, anduranță și recuperare' },
    lifts: { label: 'Upper Body (forță)', rest: 90, list: [
      L('bench', 4, 6, 8), L('pullLat', 4, 6, 10), L('lowHighDb', 3, 12, 15), L('csRow', 3, 8, 10),
      L('latRaise', 3, 12, 15), L('triPush', 3, 10, 12), L('biCurl', 3, 10, 12),
    ] },
    pushFin: L('pushup', 3, 0, 0),
    core: { label: 'Abdomen', list: [L('hlr', 2, 0, 0), L('situp', 4, 0, 0)] },
    points: ['Alergarea rămâne UȘOARĂ — stai în Zona 2.', 'Tempo controlat și amplitudine completă la ridicări.', 'Construiești elan pentru săptămână, nu oboseală.'],
    progression: ['+5–10 min la alergare în fiecare săptămână.', 'Ridicări: întâi repetări, apoi greutate.'],
  },
  tue: {
    n: 2, name: 'Marți', title: 'Threshold Run', short: 'Prag',
    tone: 'run', focus: 'Pragul lactic și performanța la alergare',
    threshold: true,
    points: ['Aceasta este sesiunea-cheie de performanță.', 'Ține un ritm controlat și puternic pe fiecare repetare.', 'Rămâi relaxat. Nu forța efortul.', 'Urmărește split-uri egale.', 'Calitate peste cantitate.'],
    progression: ['Adaugă o repetare (până la 5–6).', 'Prelungește repetările la 7–8 min.', 'Sau scade pauza la 60 s.'],
  },
  wed: {
    n: 3, name: 'Miercuri', title: 'Upper + Conditioning', short: 'Upper + Motor',
    tone: 'mix', focus: 'Forță upper + condiție hibridă',
    lifts: { label: 'Upper Body (forță)', rest: 90, list: [
      L('wPull', 4, 5, 8), L('pecDeck', 4, 12, 15), L('csRow', 4, 8, 10), L('seatedOhp', 3, 8, 10),
      L('facePull', 3, 12, 15), L('dbLat', 3, 12, 15), L('triRope', 3, 10, 12), L('altCurl', 3, 10, 12),
    ] },
    pushFin: L('pushup', 3, 0, 0),
    conditioning: true,
    points: ['Ridică greu, cu intenție — lasă 1–2 repetări în rezervă la exercițiile principale.', 'Repetări de calitate, amplitudine completă.', 'Condiția trebuie să fie provocatoare, nu maximală.', 'Construiești forță și capacitate de lucru.'],
    progression: ['Repetări sau greutate în plus la exercițiile principale, săptămânal.', 'Densitate mai mare la condiție (pauză mai scurtă sau mai multe runde).', 'Notează timpii și bate-i.'],
  },
  thu: {
    n: 4, name: 'Joi', title: 'Easy Run + Lower', short: 'Ușor + Lower',
    tone: 'mix', focus: 'Recuperare aerobă + forță picioare',
    run: { type: 'easy2', min: 30, max: 40, label: 'Alergare ușoară (Zona 2)', goal: 'Recuperare, bază aerobă, pregătire pentru picioare' },
    lifts: { label: 'Lower Body (forță)', rest: 90, list: [
      L('hackSquat', 4, 4, 6), L('rdl', 4, 6, 8), L('legExt', 3, 8, 10), L('hipThrust', 3, 8, 10),
      L('legPress', 3, 10, 12), L('hamCurl', 3, 10, 12), L('calf', 3, 12, 15),
    ] },
    core: { label: 'Abdomen', list: [L('situp', 4, 0, 0), L('plank', 2, 0, 0)] },
    points: ['Alergarea e ușoară — e o sesiune de „flush”, nu un antrenament.', 'Forță și calitate la ridicări, nu volum.', 'Lasă 1–2 repetări în rezervă la exercițiile compuse.', 'Mișcă-te bine, ridică puternic, recuperează inteligent.'],
    progression: ['+5 min la alergarea ușoară, sau păstrează și mergi mai relaxat.', 'Greutate în plus când toate seriile/repetările sunt atinse.', 'Calitatea mișcării crește săptămânal.'],
  },
  fri: {
    n: 5, name: 'Vineri', title: 'Upper Strength + Power', short: 'Forță + Putere',
    tone: 'lift', focus: 'Forță maximă + putere explozivă',
    lifts: { label: 'Upper Body (forță + putere)', rest: 90, list: [
      L('declinePress', 5, 3, 5), L('wPull', 4, 4, 6), L('hammerPress', 4, 6, 8), L('csRow', 4, 6, 8),
      L('pushPress', 4, 3, 5), L('cgBench', 3, 8, 10), L('bbCurl', 3, 8, 10), L('triOh', 3, 10, 12),
    ] },
    finisher: { label: 'Power Finisher', emom: 10, odd: '6 Med Ball Chest Throws', even: '8 Plyo Push-ups' },
    pushFin: L('pushup', 3, 0, 0),
    core: { label: 'Abdomen', list: [L('hlr', 2, 0, 0), L('plank', 2, 0, 0)] },
    points: ['Intenție grea și explozivă la ridicările principale.', 'Amplitudine completă la fiecare repetare.', 'Odihnește-te corect și ridică cu scop.', 'Calitate > cantitate.', 'Mănâncă bine, antrenează-te tare.'],
    progression: ['Greutate în plus la ridicările principale, săptămânal.', 'Bate seria de top de săptămâna trecută.', 'Viteză mai bună a barei la mișcările de putere.', 'Urmărește forța și țintește PR-uri pe parcursul blocului.'],
  },
  sat: {
    n: 6, name: 'Sâmbătă', title: 'Long Run', short: 'Lungă',
    tone: 'run', focus: 'Anduranță + motor aerob',
    run: { type: 'long', min: 60, max: 90, label: 'Alergare lungă (Zona 2)', goal: 'Capacitate aerobă, rezistență, recuperare',
      structure: ['10–15 min încălzire ușoară', '45–60 min ritm constant (conversațional, Zona 2)', '5–10 min revenire'] },
    points: ['Pulsul rămâne în Zona 2.', 'Respirație relaxată, ritm fluid.', 'Fii constant, nu urmări viteza.', 'Hidratează-te înainte și după.', 'Termină simțindu-te mai bine decât la început.'],
    progression: ['+5–10 min pe săptămână, pe măsură ce crește rezistența.', 'Intensitatea rămâne constantă — nu o transforma în tempo.', 'Notează distanța/timpul și bate-le.', 'Rezistență mentală prin constanță.'],
  },
  sun: {
    n: 7, name: 'Duminică', title: 'Recovery & Mobility', short: 'Recuperare',
    tone: 'rest', focus: 'Recuperare, mobilitate, reset',
    recovery: [
      { id: 'walk', t: '5–10 min mers ușor sau bicicletă ușoară' },
      { id: 'flow', t: '10–15 min flow de mobilitate (tot corpul)' },
      { id: 'stretch', t: '10–15 min stretching (45–60 s pe întindere)' },
      { id: 'roll', t: 'Foam roller / puncte trigger (după nevoie)' },
      { id: 'breath', t: 'Respirație profundă / reset mental' },
    ],
    points: ['Aici devii mai bun. Nu o sări.', 'Mișcă-te cu intenție, nu cu intensitate.', 'Insistă pe zonele tensionate sau febrile.', 'Hidratare, mâncare bună, somn de calitate.'],
    progression: ['Notează cum te simți și cum recuperezi.', 'Somn mai bun, stres gestionat.', 'Țintește să te trezești odihnit și pregătit.'],
  },
};

// Planul din cărți: construit din RP Hypertrophy, Bompa & Haff, NSCA Essentials și Magness pentru un sportiv hibrid.
// Fiecare mușchi de 2× pe săptămână (zi grea A + zi de volum B), compuși la 5–10 repetări (RP pentru hibrizi),
// 2 sesiuni de cardio de calitate (prag + VO2), 2 ușoare și una lungă (~80% ușor, Magness),
// zile grele grupate (forța și calitatea în aceeași zi, ideal la 4–6 h distanță), zile ușoare chiar ușoare.
const BOOKS = {
  mon: {
    n: 1, name: 'Luni', title: 'Lower A + Prag', short: 'Zi grea 1', liftsFirst: true,
    tone: 'mix', focus: 'Zi grea grupată: forță pe picioare, apoi pragul (ideal la 4–6 ore distanță)',
    brief: 'Prima zi grea: picioare grele cu intenție, apoi pragul. Restul zilelor până joi sunt mai ușoare pentru picioare.',
    lifts: { label: 'Lower A (greu)', rest: 150, list: [
      L('hackSquat', 4, 5, 8), L('rdl', 3, 6, 8), L('hamCurl', 3, 8, 12), L('legExt', 2, 10, 15), L('calf', 3, 10, 15),
    ] },
    threshold: true,
    points: ['Zilele grele se grupează (RP): forța și pragul în aceeași zi, ca marți și miercuri picioarele să se refacă.', 'Ordinea (Bompa): forța întâi, anduranța după. Ideal, pragul la 4–6 ore după forță.', 'Fără eșec la Hack Squat și RDL: urmează RPE-ul țintă.'],
    progression: ['Picioare: repetări, apoi greutate.', 'Pragul: o treaptă în sus când toate repetările sunt egale, la RPE ≤ 7.'],
  },
  tue: {
    n: 2, name: 'Marți', title: 'Upper A + Zona 2', short: 'Upper greu',
    tone: 'mix', focus: 'Forță pentru partea superioară, apoi Zona 2 ușoară',
    brief: 'Upper greu, picioarele se odihnesc. După: Zona 2 ușoară, conversațional.', liftsFirst: true,
    lifts: { label: 'Upper A (greu)', rest: 150, list: [
      L('bench', 4, 5, 8), L('wPull', 4, 5, 8), L('seatedOhp', 3, 6, 10), L('csRow', 3, 8, 10),
      L('latRaise', 3, 12, 15), L('triPush', 2, 10, 12), L('biCurl', 2, 10, 12),
    ] },
    pushFin: L('pushup', 3, 0, 0),
    run: { type: 'easy', min: 20, max: 35, label: 'Zona 2 ușoară', goal: 'Bază aerobă fără oboseală pentru picioare' },
    core: { label: 'Abdomen', list: [L('hlr', 2, 0, 0), L('situp', 4, 0, 0)] },
    points: ['Partea superioară nu interferează cu alergarea: o poți antrena grea în ziua ușoară pentru picioare.', 'Zona 2: dacă nu poți vorbi în propoziții, încetinește.'],
    progression: ['Bench și Weighted Pull Up: greutate când închizi intervalul.', 'Zona 2: +5 min pe săptămână dacă ai stat în zonă (max ~10% volum).'],
  },
  wed: {
    n: 3, name: 'Miercuri', title: 'Easy Run + Core', short: 'Ușor',
    tone: 'run', focus: 'Zi ușoară: bază aerobă, accelerări scurte, recuperare activă',
    brief: 'Zi ușoară, chiar ușoară. La final, câteva accelerări scurte și relaxate dacă alergi. Aici te refaci pentru joi.',
    run: { type: 'easy2', min: 30, max: 45, label: 'Zona 2 (ușor) + accelerări', goal: 'Bază aerobă, economie de alergare, recuperare',
      structure: ['25–40 min Zona 2, conversațional', '4–6 accelerări de 15–20 s, relaxate, 60 s mers între (doar dacă alergi și genunchii permit)', '5 min mers + mobilitate'] },
    core: { label: 'Abdomen', list: [L('plank', 2, 0, 0)] },
    points: ['Magness: ~80% din cardio e ușor, fără zona „medie”.', 'Accelerările scurte nu obosesc, dar învață picioarele să se miște repede și economic.'],
    progression: ['+5 min pe săptămână dacă ai stat în Zona 2.'],
  },
  thu: {
    n: 4, name: 'Joi', title: 'Lower B + VO2', short: 'Zi grea 2', liftsFirst: true,
    tone: 'mix', focus: 'A doua zi grea: picioare de volum, apoi condiția VO2',
    brief: 'A doua zi grea: picioare de volum (control, fesieri), apoi intervalele. Vineri e mai ușor, sâmbătă e lunga.',
    lifts: { label: 'Lower B (volum)', rest: 120, list: [
      L('legPress', 3, 10, 15), L('hipThrust', 3, 8, 12), L('hamCurl', 3, 10, 15), L('legExt', 2, 12, 15), L('calf', 3, 12, 20),
    ] },
    conditioning: true,
    points: ['A doua zi grea, la 72 de ore după prima: picioarele s-au refăcut.', 'Norvegianul 4×4 (Helgerud) e motorul VO2max: provocator, nu maximal.', 'Fesierii puternici țin genunchiul pe linie (NSCA).'],
    progression: ['Repetări până la capătul intervalului, apoi greutate.', 'Condiția: output, densitate sau repetări în plus.'],
  },
  fri: {
    n: 5, name: 'Vineri', title: 'Upper B (putere + volum)', short: 'Upper volum',
    tone: 'lift', focus: 'Putere și hipertrofie pentru partea superioară, picioarele odihnite pentru lunga de sâmbătă',
    brief: 'Push Press exploziv primul, apoi upper de volum. Fără cardio greu: mâine e lunga.',
    lifts: { label: 'Upper B (putere + volum)', rest: 120, list: [
      L('pushPress', 3, 3, 5), L('lowHighDb', 3, 12, 15), L('pullLat', 3, 8, 12), L('csRow', 3, 10, 12),
      L('pecDeck', 3, 12, 15), L('dbLat', 3, 12, 20), L('triOh', 3, 10, 12), L('altCurl', 3, 10, 12),
    ] },
    pushFin: L('pushup', 3, 0, 0),
    core: { label: 'Abdomen', list: [L('hlr', 2, 0, 0), L('situp', 4, 0, 0)] },
    points: ['Push Press primul: puterea se antrenează proaspăt (Bompa: conversia forței în putere).', 'Ziua de volum pentru piept, spate, umeri și brațe: aproape de limită, fără eșec.'],
    progression: ['Push Press: viteză și greutate.', 'Accesoriile: repetări, apoi greutate.'],
  },
  sat: { ...H365.sat, brief: 'Lungă și relaxată, în Zona 2. Durata contează, nu ritmul.' },
  sun: H365.sun,
};

/* Planul strict din cărți (2026-12-05, la cererea sportivului: „o variantă strict din cărți”). Doar ce recomandă cele patru
   cărți, fără nimic preluat din Hybrid365 și fără preferințele de exerciții de până acum:
   • NSCA Essentials: începători/intermediari → split upper/lower de 4 zile; exercițiile multiarticulare primele; forță 3–6 rep
     × 3–5 serii, hipertrofie 6–12 rep × 3 serii; anduranța după forță sau separat; stretching static după efort.
   • RP Hypertrophy: fiecare mușchi de 2× pe săptămână, ~10–20 de serii pe săptămână, izolările la 10–20 de repetări.
   • Bompa & Haff: forță și anduranță pe zile diferite unde se poate; ciclul de 8 săptămâni (rămâne cel din aplicație).
   • Magness: ~80% din alergare ușoară, o singură sesiune de calitate (pragul) în faza de bază, lunga săptămânală, accelerări.
   Excepții de siguranță păstrate, pentru că și cărțile cer individualizare: regula de 120 kg (cardio fără impact) și protocolul
   pentru genunchi le aplică antrenorul automat. Back Squat-ul din NSCA e înlocuit de Hack Squat, pentru că nu ai rack. */
const STRICT = {
  mon: {
    n: 1, name: 'Luni', title: 'Lower A · Forță', short: 'Lower forță',
    tone: 'lift', focus: 'Forță pe picioare: multiarticularele primele, grele, cu pauze lungi',
    brief: 'Forță pe picioare. Exercițiile mari primele, fără eșec, 2–3 min pauză. Fără cardio azi (Bompa: forța și anduranța pe zile diferite).',
    lifts: { label: 'Lower A (forță)', rest: 180, list: [
      L('hackSquat', 4, 4, 6), L('rdl', 4, 5, 8), L('legPress', 3, 6, 10), L('hamCurl', 3, 8, 12), L('calf', 3, 10, 15),
    ] },
    core: { label: 'Core (McGill)', list: [L('mcCurl', 3, 0, 0), L('mcSide', 3, 0, 0), L('mcBird', 3, 0, 0)] },
    points: ['NSCA: exercițiile multiarticulare înaintea celor de izolare, cât ești proaspăt.', 'Forță: 4–6 repetări, 1–2 în rezervă, pauze de 2–3 min.', 'Core: McGill Big 3, stabilitate înainte de forță la abdomen.'],
    progression: ['Greutate în plus când închizi intervalul pe toate seriile (NSCA: regula 2-pentru-2).'],
  },
  tue: {
    n: 2, name: 'Marți', title: 'Upper A · Forță + ușor', short: 'Upper forță', liftsFirst: true,
    tone: 'mix', focus: 'Forță pentru partea superioară, apoi alergare ușoară scurtă',
    brief: 'Upper greu întâi, apoi 20–30 min ușor. Partea superioară nu încarcă picioarele, deci alergarea ușoară nu strică nimic.',
    lifts: { label: 'Upper A (forță)', rest: 180, list: [
      L('bench', 4, 4, 6), L('wPull', 4, 4, 6), L('seatedOhp', 3, 6, 8), L('csRow', 3, 6, 8), L('triPush', 2, 10, 15), L('biCurl', 2, 10, 15),
    ] },
    run: { type: 'easy', min: 20, max: 30, label: 'Alergare ușoară (Zona 2)', goal: 'Bază aerobă fără oboseală', structure: ['20–30 min conversațional, după ridicări'] },
    points: ['Ordinea (NSCA, Bompa): forța înainte de anduranță în aceeași zi.', 'Zona 2: dacă nu poți vorbi în propoziții, încetinește.'],
    progression: ['Bench și Weighted Pull Up: greutate când închizi intervalul.', 'Alergarea: +5 min pe săptămână, maximum ~10% din volum.'],
  },
  wed: {
    n: 3, name: 'Miercuri', title: 'Prag (Tempo)', short: 'Prag',
    tone: 'run', focus: 'Singura sesiune de calitate a săptămânii: pragul lactic',
    brief: 'Sesiunea de calitate: intervale la prag, controlate, split-uri egale. Fără ridicări azi.',
    threshold: true,
    points: ['Magness: în faza de bază, o singură sesiune de calitate pe săptămână; restul ușor.', 'Ritm „confortabil de greu”: poți spune câteva cuvinte, nu propoziții.'],
    progression: ['Mai multe repetări sau mai lungi, apoi pauză mai scurtă (scara pragului).'],
  },
  thu: {
    n: 4, name: 'Joi', title: 'Lower B · Hipertrofie', short: 'Lower volum',
    tone: 'lift', focus: 'Volum pentru picioare și fesieri, repetări mai multe',
    brief: 'Volum pe picioare, 8–15 repetări, aproape de limită fără eșec. Fără cardio azi.',
    lifts: { label: 'Lower B (hipertrofie)', rest: 120, list: [
      L('legPress', 3, 10, 15), L('hipThrust', 3, 8, 12), L('rdl', 3, 8, 12), L('legExt', 3, 12, 20), L('hamCurl', 3, 12, 15), L('calf', 4, 12, 20),
    ] },
    core: { label: 'Abdomen', list: [L('hlr', 3, 0, 0), L('plank', 3, 0, 0)] },
    points: ['RP: a doua sesiune a săptămânii pentru fiecare mușchi al picioarelor.', 'Izolările la 12–20 de repetări, contracție controlată.'],
    progression: ['Repetări până la capătul intervalului, apoi greutate.'],
  },
  fri: {
    n: 5, name: 'Vineri', title: 'Upper B · Hipertrofie + ușor', short: 'Upper volum', liftsFirst: true,
    tone: 'mix', focus: 'Volum pentru piept, spate, umeri și brațe, apoi alergare ușoară',
    brief: 'Upper de volum, 8–15 repetări, apoi 30–40 min ușor. Mâine e lunga.',
    lifts: { label: 'Upper B (hipertrofie)', rest: 120, list: [
      L('flatDb', 3, 8, 12), L('pullLat', 3, 8, 12), L('inclineDb', 3, 10, 12), L('csRow', 3, 10, 12),
      L('latRaise', 3, 12, 20), L('facePull', 2, 15, 20), L('triOh', 3, 10, 15), L('altCurl', 3, 10, 15),
    ] },
    run: { type: 'easy2', min: 30, max: 40, label: 'Alergare ușoară + accelerări', goal: 'Bază aerobă și economie de alergare',
      structure: ['25–35 min Zona 2', '4–6 accelerări de 15–20 s, relaxate, mers 60 s între (doar dacă alergi și genunchii permit)'] },
    points: ['RP: a doua sesiune pentru fiecare mușchi de sus. Brațele: ~5 serii directe pe săptămână fiecare, plus lucrul indirect din împins și tras.', 'Magness: accelerările scurte îmbunătățesc economia fără oboseală.'],
    progression: ['Repetări, apoi greutate.', 'Alergarea: +5 min pe săptămână dacă ai stat în Zona 2.'],
  },
  sat: {
    n: 6, name: 'Sâmbătă', title: 'Alergarea lungă', short: 'Lungă',
    tone: 'run', focus: 'Anduranță: cea mai lungă alergare a săptămânii, ușoară',
    brief: 'Lungă și ușoară, în Zona 2. Durata contează, nu ritmul.',
    run: { type: 'long', min: 50, max: 90, label: 'Alergare lungă (Zona 2)', goal: 'Motor aerob, rezistența tendoanelor și a mușchilor',
      structure: ['Toată în Zona 2, ritm conversațional', 'Ultimele 5 min mers + stretching static'] },
    points: ['Magness: lunga e baza anduranței; rămâne ușoară.', 'Crește cu cel mult ~10% pe săptămână.'],
    progression: ['+5–10 min pe săptămână până la plafon, apoi ritm mai bun la același puls.'],
  },
  sun: {
    n: 7, name: 'Duminică', title: 'Odihnă', short: 'Odihnă',
    tone: 'rest', focus: 'Odihnă: adaptarea se produce între antrenamente',
    recovery: [
      { id: 'walk', t: '20–30 min mers ușor (recuperare activă, opțional)' },
      { id: 'stretch', t: '10 min stretching static (NSCA: după efort, nu înainte)' },
      { id: 'sleep', t: '8–9 ore de somn' },
      { id: 'food', t: 'Proteine la fiecare masă, carbohidrați pentru săptămâna care vine' },
    ],
    points: ['Toate cele patru cărți: progresul vine din refacere, nu doar din antrenament.', 'Nicio sesiune intensă azi.'],
    progression: ['Notează cum te simți luni dimineață.'],
  },
};

export const DAYS = { ...H365 };
export const PLANS = {
  h365: { id: 'h365', name: 'Hybrid365', sub: 'Cadrul run-focused cu modificările tale: 3 upper, 1 lower, prag, condiție, lungă.', days: H365,
    frame: [['run', 3, 'alergări: ușoară, prag, lungă'], ['lift', 3, 'upper: forță + hipertrofie'], ['low', 1, 'lower: performanță'], ['int', 1, 'condiție hibridă']] },
  books: { id: 'books', name: 'Planul din cărți', sub: 'Echilibrat pentru performanță maximă: fiecare mușchi de 2× pe săptămână, 2 zile grele grupate (luni, joi), zile ușoare între ele, ~80% cardio ușor.', days: BOOKS,
    frame: [['low', 2, 'zile grele grupate: picioare + prag, picioare + VO2'], ['lift', 2, 'upper: greu (A) + putere și volum (B)'], ['run', 3, 'Zona 2: 2 ușoare + lunga'], ['int', 2, 'calitate: prag + VO2']] },
  strict: { id: 'strict', name: 'Strict din cărți', sub: 'Doar ce scrie în NSCA, RP, Bompa și Magness: upper/lower de 4 zile (forță + hipertrofie), o singură sesiune de calitate (pragul), 2 alergări ușoare și lunga, duminica liberă.', days: STRICT,
    frame: [['low', 2, 'lower: forță (luni) + hipertrofie (joi)'], ['lift', 2, 'upper: forță (marți) + hipertrofie (vineri)'], ['run', 3, 'ușor: 2 alergări + lunga'], ['int', 1, 'calitate: pragul (miercuri)']],
    about: 'Construit numai din NSCA Essentials (split upper/lower, multiarticularele primele, forță 4–6 / hipertrofie 8–15 repetări, anduranța după forță), RP Hypertrophy (fiecare mușchi de 2× pe săptămână, izolări la 10–20 de repetări), Bompa & Haff (forța și anduranța pe zile diferite unde se poate, ciclul de 8 săptămâni) și Magness (~80% ușor, o singură sesiune de calitate în faza de bază, lunga, accelerări). Nimic din Hybrid365 și niciun exercițiu ales doar din preferință. Rămân doar excepțiile de siguranță: Hack Squat în loc de Back Squat (fără rack), regula de 120 kg și protocolul pentru genunchi.' },
};
/** Schimbă planul activ; toate modulele citesc același obiect DAYS. */
export function usePlan(id) { const P = PLANS[id] || PLANS.h365; for (const k of Object.keys(P.days)) DAYS[k] = P.days[k]; return P; }

export const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
export const dayKeyOf = (date) => DAY_KEYS[(date.getDay() + 6) % 7];

// Prag (marți): scara de progresie Hybrid365
export const THRESHOLD_LADDER = [
  { reps: 4, min: 6, rest: 90 },
  { reps: 5, min: 6, rest: 90 },
  { reps: 6, min: 6, rest: 90 },
  { reps: 5, min: 7, rest: 90 },
  { reps: 4, min: 8, rest: 90 },
  { reps: 5, min: 8, rest: 90 },
  { reps: 5, min: 8, rest: 75 },
  { reps: 5, min: 8, rest: 60 },
];

// Engine Builder (miercuri A1): densitate, apoi runde
export const ENGINE_LADDER = [
  { rounds: 8, rest: 45 }, { rounds: 8, rest: 40 }, { rounds: 8, rest: 35 }, { rounds: 8, rest: 30 },
  { rounds: 9, rest: 30 }, { rounds: 10, rest: 30 },
];

export const CONDITIONING = {
  A1: { key: 'A1', label: 'Opțiunea A', name: 'Engine Builder', sub: 'Ski / Row — 8 runde × 250 m', tone: 'int' },
  A2: { key: 'A2', label: 'Opțiunea B', name: 'Norvegianul 4×4', sub: '4 × 4 min la 85–95% FCmax, 3 min recuperare activă', tone: 'int' },
  B:  { key: 'B', label: 'Opțiunea C', name: 'Hybrid Circuit', sub: 'AMRAP 10 min: Squats · Push-ups · Sit-ups', tone: 'int' },
};
export const AMRAP_STATIONS = ['squatBw', 'pushup', 'situp']; // fără Pull-ups (alegerea utilizatorului)

export const QUOTES = [
  'Arată bine. Mișcă-te mai bine. Performează la nivel înalt.',
  'Calitate peste cantitate.',
  'Construiește motorul. Gestionează oboseala. Livrează când contează.',
  'Doza minimă eficientă. Forță fără să-ți omori alergarea.',
  'Constanța bate intensitatea.',
  'Disciplina e o decizie luată zilnic.',
];

/* ───────── săptămâna de test ───────── */
// kind: 'rep' (repetări/secunde maxime → st.tests), 'rm' (greutate × repetări → e1RM),
//       'dist' (metri în timp fix), 'amrap' (runde + repetări), 'time' (timp total), 'z2' (distanță la puls fix)
export const TESTS = {
  pullup:    { kind: 'rep', ex: 'pullup', how: 'O singură serie, din atârnare completă, bărbia peste bară. Fără balans.' },
  pushup:    { kind: 'rep', ex: 'pushup', how: 'Corp rigid, pieptul atinge solul. Te oprești la prima repetare urâtă.' },
  plank:     { kind: 'rep', ex: 'plank', how: 'Ții cât poți cu linie dreaptă. Oprești când coboară bazinul.' },
  squatBw:   { kind: 'rep', ex: 'squatBw', how: 'Air squats fără pauză sus mai lungă de 2 s.' },
  situp:     { kind: 'rep', ex: 'situp', how: 'Tălpile pe sol, fără să tragi de gât, ritm constant.' },
  hlr:       { kind: 'rep', ex: 'hlr', how: 'Fără balans, picioarele cel puțin la orizontală.' },
  rockport:  { kind: 'rockport', name: 'Test de mers Rockport (1,6 km)', how: 'Încălzire 5 min, apoi mers cât mai rapid 1609 m (bandă la 1% înclinare sau pistă), fără să alergi. Notezi timpul și pulsul din ultimul minut. Estimează VO₂max fără impactul alergării.' },
  cooper:    { kind: 'dist', name: 'Test Cooper 12 min', unit: 'm', sec: 720, how: 'Încălzire 10 min, apoi 12 min cât mai mult (alergare sau alergare-mers). Notezi metrii. Estimează VO₂max.' },
  bench:     { kind: 'rm', ex: 'bench', how: 'Încălzire progresivă, apoi o serie maximă cu greutatea ta de 5–8 repetări. Notezi greutatea și repetările.' },
  wPull:     { kind: 'rm', ex: 'wPull', how: 'Pull-up cu lest (sau asistat, cu minus). O serie maximă curată.' },
  hackSquat: { kind: 'rm', ex: 'hackSquat', how: 'Încălzire progresivă, o serie maximă la greutatea de 4–6 repetări, cu 1 repetare în rezervă.' },
  amrap:     { kind: 'amrap', name: 'Hybrid Circuit 10 min', how: 'AMRAP 10 min: 10 Squats, 10 Push-ups, 10 Sit-ups. Notezi rundele și repetările extra.' },
  engine:    { kind: 'time', name: 'Engine Builder 8 × 250 m', how: '8 × 250 m ski/row, 45 s pauză. Timp total de la start la ultimii 250 m.' },
  lthr:      { kind: 'lthr', name: 'Test de prag 30 min', how: '15 min încălzire, apoi 30 de minute cel mai bun efort CONSTANT pe care îl poți ține (pe aparatul pe care faci cardio-ul). Notezi pulsul mediu din ULTIMELE 20 de minute: acela e pragul tău (LTHR) și din el antrenorul îți recalculează zonele.' },
  z2:        { kind: 'z2', name: 'Test aerob 30 min', unit: 'km', sec: 1800, how: '30 min la limita de sus a Zonei 2 (fără să o depășești). Notezi distanța: dacă crește la același puls, motorul aerob crește.' },
};

export const TEST_DAYS = {
  mon: { n: 1, name: 'Luni', title: 'Test · Greutatea corpului', tone: 'test', focus: 'Repetări maxime curate', warm: '10 min alergare ușoară + mobilitate, 5 min pauză între teste', tests: ['pullup', 'pushup', 'plank'] },
  tue: { n: 2, name: 'Marți', title: 'Test · Cooper 12 min', tone: 'test', focus: 'Capacitate aerobă maximă', warm: '10 min ușor + 3 accelerări', tests: ['cooper'] },
  wed: { n: 3, name: 'Miercuri', title: 'Test · Forță upper + circuit', tone: 'test', focus: 'Forța estimată și capacitatea de lucru', warm: '10 min ușor, serii progresive de încălzire', tests: ['bench', 'wPull', 'amrap'] },
  thu: { n: 4, name: 'Joi', title: 'Test · Forță lower + abdomen', tone: 'test', focus: 'Picioare și core', warm: '10 min ușor, serii progresive la Hack Squat', tests: ['hackSquat', 'squatBw', 'situp', 'hlr'] },
  fri: { n: 5, name: 'Vineri', title: 'Test · Motor', tone: 'test', focus: 'Putere aerobă pe aparat', warm: '10 min progresiv pe același aparat', tests: ['engine'] },
  sat: { n: 6, name: 'Sâmbătă', title: 'Test · Pragul de puls', tone: 'test', focus: 'Pulsul tău la prag, din care se calculează zonele', warm: '15 min progresiv pe același aparat', tests: ['lthr'] },
};

// abdomen: progresie săptămânală fixă (alegerea utilizatorului, 2026-11-28)
export const CORE_WEEKLY = {
  hlr: { base: 5, step: 2, unit: 'rep' },
  plank: { base: 45, step: 10, unit: 's' },
};
