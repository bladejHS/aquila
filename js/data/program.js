// AQUILA — programul de bază (cadrul Hybrid365, run-focused), cu modificările cerute:
//  • Back Squat → Hack Squat • Walking Lunge → Leg Extension
//  • Abdomen: Hanging Leg Raise, Sit-ups, Plank (luni, joi, vineri) + Cable Crunch miercuri (cerut 2026-12-07)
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
  lowHighDb:  { name: 'Dumbbell Low To High', kind: 'db', inc: 1, muscle: 'piept sus', alt: ['Cable Low To High Fly', 'Incline Dumbbell Fly'],
    cue: 'Ganterele pornesc jos, lângă șolduri, coatele ușor îndoite. Ridică în arc, în sus și spre mijloc, până la nivelul ochilor; strânge pieptul sus 1 s, coboară lent.' },
  csRow:      { name: 'Chest Supported Row', kind: 'db', inc: 2, muscle: 'spate', alt: ['Seated Cable Row', 'TRX Row'],
    cue: 'Pieptul lipit de bancă. Trage cu coatele, pauză 1 s sus, fără balans.' },
  latRaise:   { name: 'Lateral Raise', kind: 'db', inc: 1, muscle: 'umeri',
    cue: 'Ridică „în lateral și ușor în față”, până la nivelul umerilor. Fără impuls.' },
  triPush:    { name: 'Tricep Pushdown', kind: 'cb', inc: 2.5, muscle: 'triceps',
    cue: 'Coatele lipite de corp, extensie completă, revenire lentă.' },
  biCurl:     { name: 'Bicep Curl', kind: 'db', inc: 1, muscle: 'biceps',
    cue: 'Coatele fixe, supinație sus, coborâre în 2–3 secunde.' },

  wPull:      { name: 'Weighted Pull Up', kind: 'wbw', inc: 2.5, main: true, muscle: 'spate', alt: ['Lat Pulldown greu', 'Pull Up asistat'],
    cue: 'Încărcare pozitivă = lest. Negativă = asistență (bandă/aparat). Bărbia peste bară, coborâre completă.' },
  pecDeck:    { name: 'Pec Deck', kind: 'mc', inc: 5, muscle: 'piept', alt: ['Cable Fly', 'Dumbbell Fly'],
    cue: 'Coatele ușor îndoite și la nivelul umerilor. Strânge pieptul la mijloc 1 s, revino lent până simți întinderea.' },
  hammerPress: { name: 'Hammer Chest Press', kind: 'mc', inc: 5, muscle: 'piept', alt: ['Chest Press (aparat)', 'Incline Dumbbell Press'],
    cue: 'Spatele lipit de spătar, omoplații strânși. Împinge până aproape de extensie, fără să blochezi coatele; coborâre în 2 s.' },
  declinePress: { name: 'Decline Chest Press', kind: 'mc', inc: 5, main: true, muscle: 'piept jos', alt: ['Decline Bench Press', 'Bench Press'],
    cue: 'Fixează picioarele, omoplații strânși. Coboară controlat spre partea de jos a pieptului, împinge exploziv.' },
  flatDb:     { name: 'Flat Dumbbell Press', kind: 'db', inc: 2, muscle: 'piept',
    cue: 'Ganterele coboară la nivelul pieptului, coatele la ~45°.' },
  seatedOhp:  { name: 'Seated Overhead Press', kind: 'db', inc: 2, muscle: 'umeri',
    cue: 'Spătarul aproape vertical, abdomenul strâns, împinge pe verticală.' },
  facePull:   { name: 'Cable Face Pull', kind: 'cb', inc: 2.5, muscle: 'umeri spate',
    cue: 'Frânghia spre frunte, coatele sus, rotație externă la final.' },
  dbLat:      { name: 'Dumbbell Lateral Raise', kind: 'db', inc: 1, muscle: 'umeri',
    cue: 'Control total, fără să ridici umerii spre urechi.' },
  triRope:    { name: 'Tricep Rope Pushdown', kind: 'cb', inc: 2.5, muscle: 'triceps',
    cue: 'Desfă frânghia jos, blochează 1 s.' },
  altCurl:    { name: 'Alternating Dumbbell Curl', kind: 'db', inc: 1, muscle: 'biceps',
    cue: 'Un braț pe rând, fără balans din trunchi.' },
  cableCrunch: { name: 'Cable Crunch', kind: 'cb', inc: 2.5, muscle: 'abdomen', alt: ['Crunch la aparat', 'Weighted Crunch'],
    cue: 'În genunchi, frânghia lângă tâmple, șoldurile fixe. Rulează coloana în jos, coatele spre coapse; strânge abdomenul 1 s, urcă lent.' },

  hackSquat:  { name: 'Hack Squat', kind: 'mc', inc: 5, main: true, muscle: 'cvadricepși', alt: ['Leg Press (picioare jos)', 'Belt Squat'],
    cue: 'Picioarele la lățimea umerilor, genunchii pe direcția vârfurilor. Coboară adânc, controlat; spatele lipit de spătar.' },
  rdl:        { name: 'Romanian Deadlift', kind: 'bb', inc: 5, main: true, muscle: 'femurali fesieri', alt: ['Dumbbell RDL', 'Back Extension'],
    cue: 'Șoldurile pleacă în spate, bara aproape de picioare, spatele neutru. Urcă strângând fesierii.' },
  legExt:     { name: 'Leg Extension', kind: 'mc', inc: 5, muscle: 'cvadricepși',
    cue: 'Extensie completă, pauză 1 s sus, coborâre în 2–3 s. Fără smucituri.' },
  hipThrust:  { name: 'Hip Thrust', kind: 'bb', inc: 5, muscle: 'fesieri',
    cue: 'Bărbia în piept, bazinul retrovertit sus, pauză 1 s.' },
  legPress:   { name: 'Leg Press', kind: 'mc', inc: 10, muscle: 'picioare',
    cue: 'Nu lăsa bazinul să se ridice de pe spătar jos. Nu bloca genunchii sus.' },
  hamCurl:    { name: 'Hamstring Curl', kind: 'mc', inc: 2.5, muscle: 'femurali',
    cue: 'Fără să ridici șoldurile, coborâre lentă.' },
  calf:       { name: 'Calf Raise', kind: 'mc', inc: 5, muscle: 'gambe',
    cue: 'Amplitudine completă, pauză 1 s jos în întindere.' },

  ohp:        { name: 'Overhead Press', kind: 'bb', inc: 2.5, main: true, muscle: 'umeri', alt: ['Seated Dumbbell Press', 'Landmine Press'],
    cue: 'În picioare, fesierii și abdomenul strânși. Bara pleacă de pe clavicule și urcă în linie dreaptă, capul trece „prin fereastră”. Exploziv pe urcare.' },
  pushPress:  { name: 'Push Press', kind: 'bb', inc: 2.5, main: true, muscle: 'umeri putere', alt: ['Landmine Press', 'Dumbbell Push Press'],
    cue: 'Mic dip din genunchi, extensie explozivă, bara deasupra mijlocului tălpii.' },
  cgBench:    { name: 'Close Grip Bench Press', kind: 'bb', inc: 2.5, muscle: 'triceps piept',
    cue: 'Priza la lățimea umerilor, coatele aproape de corp.' },
  bbCurl:     { name: 'Barbell Curl', kind: 'bb', inc: 2.5, muscle: 'biceps',
    cue: 'Fără leagăn din spate, coborâre controlată.' },
  triOh:      { name: 'Tricep Overhead Extension', kind: 'cb', inc: 2.5, muscle: 'triceps',
    cue: 'Coatele spre tavan, întindere completă în spatele capului.' },

  // Abdomen și greutate corporală — progresie pe repetări
  hlr:        { name: 'Hanging Leg Raise', kind: 'bw', muscle: 'abdomen', bw: true, scale: 'fă cât ies curat, apoi termină cu genunchii la piept',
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
  speedDl:    { name: 'Deadlift (viteză)', kind: 'bb', inc: 5, main: true, muscle: 'lanț posterior', alt: ['Trap Bar Deadlift (viteză)', 'Romanian Deadlift ușor'],
    cue: 'Bara lipită de tibii, spatele neutru. Fiecare repetare cât mai rapidă din podea până sus; lași bara jos controlat și resetezi. Dacă bara încetinește, oprește seria.' },
  pullup:     { name: 'Pull-ups', kind: 'bw', muscle: 'spate', bw: true, scale: 'fă cât ies curat, restul cu bandă elastică sau negative de 3–5 s',
    cue: 'Din atârnare completă, bărbia peste bară. Scalare: bandă elastică sau negative de 3–5 s.' },

  // Sistemul 2 (2026-12-09): exercițiile noi din „Sistemul Complet de Antrenament Hibrid de Performanță”
  trapDl:     { name: 'Trap Bar Deadlift', kind: 'bb', inc: 5, main: true, muscle: 'lanț posterior', alt: ['Deadlift clasic', 'Romanian Deadlift'],
    cue: 'Mânerele înalte, stai în centrul barei. Spatele neutru, împingi podeaua cu picioarele și termini cu fesierii strânși. 2 repetări în rezervă, fără grind.' },
  inclineHammer: { name: 'Incline Hammer Strength Press', kind: 'mc', inc: 5, muscle: 'piept sus', alt: ['Incline Chest Press (aparat)', 'Incline Dumbbell Press'],
    cue: 'Spatele lipit de spătar, omoplații strânși. Coboară până simți întinderea pieptului sus, împinge fără să blochezi coatele.' },
  tbarRow:    { name: 'Chest-Supported T-Bar Row', kind: 'mc', inc: 5, muscle: 'spate', alt: ['Machine Row', 'Chest Supported Row (gantere)'],
    cue: 'Pieptul lipit de suport, trage cu coatele spre șolduri, pauză 1 s sus. La seriile explozive: tragere cât mai rapidă, coborâre controlată.' },
  nLatPull:   { name: 'Neutral-Grip Lat Pulldown', kind: 'cb', inc: 2.5, muscle: 'spate', alt: ['Lat Pulldown', 'Pull Up asistat'],
    cue: 'Priză neutră, pieptul sus. Trage coatele spre buzunare, controlează urcarea până la întinderea completă.' },
  cableX:     { name: 'Cable Crossover', kind: 'cb', inc: 2.5, muscle: 'piept', alt: ['Pec Deck', 'Cable Fly'],
    cue: 'Scripeții la nivel mediu-jos, mâinile se întâlnesc în fața pieptului. Ultima serie: dropset, −30% greutate și continui până la 1 repetare în rezervă.' },
  rearDelt:   { name: 'Rear Delt Cable Fly', kind: 'cb', inc: 2.5, muscle: 'umeri spate', alt: ['Reverse Pec Deck'],
    cue: 'Brațele aproape întinse, deschide în lateral la nivelul umerilor, fără să ridici umerii spre urechi.' },
  chestPress: { name: 'Machine Chest Press', kind: 'mc', inc: 5, main: true, muscle: 'piept', alt: ['Hammer Chest Press', 'Dumbbell Press (viteză)'],
    cue: 'În locul Speed Bench-ului (fără Bench Press). Coborâre controlată, împins cât mai rapid; dacă viteza scade vizibil, oprești seria.' },
  tibRaise:   { name: 'Tibialis Raise', kind: 'mc', inc: 2.5, muscle: 'tibie', alt: ['Tibialis Raise la perete'],
    cue: 'Spatele la perete, călcâiele la ~30 cm de el. Ridică vârfurile spre tibie, coboară lent. Fără aparat: greutatea corpului, notezi 0.' },
  cableLat:   { name: 'Cable Lateral Raise', kind: 'cb', inc: 2.5, muscle: 'umeri', alt: ['Dumbbell Lateral Raise'],
    cue: 'Cablul din partea opusă, pornește din spatele corpului. Ridică în lateral până la nivelul umărului, coborâre în 2 s.' },
  inclineCurl: { name: 'Incline Dumbbell Curl', kind: 'db', inc: 1, muscle: 'biceps', alt: ['Bicep Curl'],
    cue: 'Banca la 45–60°, brațele atârnă în spatele corpului. Urcare fără balans, coborâre în 3 secunde.' },
  straightArm: { name: 'Straight-Arm Lat Pulldown', kind: 'cb', inc: 2.5, muscle: 'spate', alt: ['Dumbbell Pullover'],
    cue: 'Brațele aproape întinse, ușor aplecat în față. Coboară bara până la coapse din umeri, nu din coate.' },
  pallof:     { name: 'Cable Pallof Press (rotație explozivă)', kind: 'bw', muscle: 'core', bw: true, side: true,
    cue: 'Lateral față de cablu, mâinile la piept. Împinge înainte fără să lași trunchiul să se rotească, apoi rotație explozivă dinspre șold. Repetările se fac pe fiecare parte.' },
  copen:      { name: 'Copenhagen Plank', kind: 'hold', muscle: 'adductori', bw: true, side: true, scale: 'ține cât iese curat, cu genunchiul pe bancă (pârghie scurtă)',
    cue: 'Plank lateral cu piciorul de sus pe bancă și cel de jos liber. Bazinul sus, linie dreaptă. Scalare: genunchiul pe bancă în loc de gleznă.' },
  vups:       { name: 'V-ups', kind: 'bw', muscle: 'abdomen', bw: true, scale: 'fă cât ies curat, restul ca tuck-ups (genunchii la piept)',
    cue: 'Întins pe spate, ridici simultan trunchiul și picioarele întinse și atingi vârfurile. Scalare: tuck-ups.' },
  hackVol:    { name: 'Hack Squat (volum)', kind: 'mc', inc: 5, muscle: 'cvadricepși', alt: ['Leg Press'],
    cue: 'Varianta comprimată: seriile de volum de vineri, mutate luni după viteză. Coborâre controlată, 1–2 repetări în rezervă.' },
  plyoPush:   { name: 'Plyo Push-ups', kind: 'bw', muscle: 'piept', bw: true, scale: 'fă-le cu mâinile pe bancă',
    cue: 'Corp rigid, împinge exploziv până se desprind palmele; aterizare moale, cu coatele ușor îndoite. Scalare: mâinile pe bancă.' },
};

// rep-max: exercițiile cu progresie spre „cât mai multe repetări”
export const REPMAX = ['pullup', 'pushup', 'squatBw', 'situp', 'hlr', 'plank'];

const L = (id, sets, min, max, extra = {}) => ({ id, sets, min, max, ...extra });

// Planul Hybrid365 (ascuns din 2026-12-07; păstrat ca să poată fi readus)
const H365 = {
  mon: {
    n: 1, name: 'Luni', title: 'Easy Run + Volum', short: 'Ușor + Volum',
    tone: 'mix', focus: 'Bază aerobă + volum pe greutatea corpului',
    run: { type: 'easy', min: 30, max: 45, label: 'Alergare ușoară (Zona 2)', goal: 'Bază aerobă, anduranță și recuperare' },
    // 2026-12-07: volumul cerut de sportiv, în multe serii, în locul upper-ului cu greutăți (sit-ups-urile înlocuiesc și cele 4 serii de abdomen)
    volume: { label: 'Volum: Push-ups · Pull-ups · Sit-ups', list: [{ id: 'pushup', total: 200 }, { id: 'pullup', total: 60 }, { id: 'situp', total: 200 }] },
    points: ['Alergarea rămâne UȘOARĂ — stai în Zona 2.', 'Volumul în serii scurte, curate, departe de cedare.', 'Construiești elan pentru săptămână, nu oboseală.'],
    progression: ['+5–10 min la alergare în fiecare săptămână.', 'Seriile cresc singure când îți crește maximul la test.'],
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
      L('cableCrunch', 3, 12, 15),
    ] },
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
      L('pushPress', 4, 3, 5), L('triPush', 3, 10, 12), L('bbCurl', 3, 8, 10), L('triOh', 3, 10, 12),
    ] },
    finisher: { label: 'Power Finisher', emom: 10, odd: '6 Med Ball Chest Throws', even: '8 Plyo Push-ups' },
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

/* 2026-12-08: „Programul Final al Atletului Hibrid Complet” din ghidul The Ultimate Hybrid Athlete (Alex Viada,
   Cap. 1–5 + Partea a II-a), cerut de sportiv ca sistemul HYBRID. Ce vine din ghid:
   • microciclu de 6 zile + 1 zi liberă, trei sesiuni-cheie (luni lower, marți upper + kickboxing, joi viteză + sub-prag);
   • forța pe procente din Training Max (TM = Brzycki din 3RM/5RM curat), 2 RIR, pauze lungi; viteză la 72–75%;
   • hipertrofie la aparate, 8–10 repetări la 1–2 RIR; flotări și abdomene în blocuri submaximale (40–50% din maxim);
   • Zona 2 oprită la 5% derivă înaintea zilei-cheie; sub-prag 4 × 7–8 min la 92–94% din ritmul de 5K;
   • macrociclu de 24 de săptămâni în 4 blocuri de 6, fără descărcări totale; reguli de promovare și de frânare.
   Restricțiile sportivului rămân: fără genuflexiuni cu bara (Hack Squat), fără Bench Press (Decline Chest Press la aparat),
   fără sărituri cu aterizare peste 120 kg sau cu genunchii iritați, cardio fără impact de la 120 kg în sus. */
const UHA_SUN = {
  n: 7, name: 'Duminică', title: 'Refacere', short: 'Odihnă', tone: 'rest', focus: 'Odihnă completă și realimentare',
  brief: 'Zero antrenamente structurate: somn, mobilitate ușoară și mâncare pentru glicogen.',
  recovery: [
    { id: 'sleep', t: 'Somn lung: 8–9 ore' },
    { id: 'flow', t: 'Mobilitate ușoară, 10–15 min (opțional)' },
    { id: 'food', t: 'Realimentare: carbohidrați și proteine la fiecare masă (cantitățile le dă NUTRIX)' },
  ],
  points: ['Odihna e parte din program, nu o pauză de la el.', 'Fără sport „ca să nu stai degeaba”: oboseala maschează forma.', 'Ghidul cere carbohidrați 4–6 g/kg și proteine 2,2–2,5 g/kg; la greutatea ta se calculează pe masa slabă, iar cifrele exacte le ai în NUTRIX.'],
  progression: ['Notează somnul și cum te simți: luni e prima sesiune-cheie.'],
};

function uhaLower(b) {
  const hack = b === 3 ? L('hackSquat', 3, 2, 2, { mode: 'max', pct: 0.9, rpe: 8 }) : L('hackSquat', b === 2 ? 2 : 4, 3, 4, { mode: 'max', pct: 0.85, rpe: 8 });
  return {
    tone: 'lift', focus: b === 2 ? 'Menținere: forța pe picioare la volum redus, aceeași intensitate' : 'Putere și forță maximă pe picioare, cu sistemul nervos odihnit',
    brief: b === 2 ? 'Blocul de alergare: forța pe picioare rămâne, dar la jumătate din volum. Aceeași greutate, mai puține serii.' : 'Sesiune-cheie: agilitate și pliometrie întâi, apoi Hack Squat greu și RDL exploziv. O singură sesiune azi.',
    drills: { label: 'Agilitate & pliometrie', kind: 'agility', min: 10 },
    lifts: { label: 'Forță lower', rest: 210, list: [hack, L('rdl', b === 2 ? 2 : 3, 4, 4, { mode: 'speed', pct: 0.735, rpe: 7 })] },
    core: { label: 'Core & rezistență abdomene', note: 'Ridicări de picioare: 10 repetări curate. Sit-ups în ritm controlat, oprite cu 3–5 repetări înainte de arsura maximă; 45 s pauză.', list: [L('hlr', 3, 0, 0, { fixed: 10, rest: 60 }), L('situp', 4, 0, 0, { rest: 45 })] },
    points: [b === 3 ? 'Hack Squat: 3 × 2 la 90% din TM — puține repetări, perfecte, fără febră musculară.' : 'Hack Squat (în loc de genuflexiuni): 3–4 repetări la 85% din TM, 2 în rezervă, pauză 3–4 min.', 'RDL: 4 repetări la 72–75% din TM, exploziv pe urcare, pauză 2 min.', 'Pliometria doar cu picioare proaspete; peste 120 kg, fără aterizări.', 'Seara liberă: o singură sesiune azi.'],
    progression: ['Aceleași greutăți 3–4 săptămâni, până când RPE-ul scade constant cu 1–1,5 puncte.', 'Atunci TM-ul crește cu 5 kg și procentele urcă singure.'],
  };
}
function uhaSpeed(b) {
  return {
    tone: 'run', focus: 'Viteză pură și sub-prag 5K/10K, cu picioarele proaspete',
    brief: 'Sesiune-cheie: încălzire cu sprinturi scurte, apoi 4 intervale lungi chiar sub prag. Controlat, egal, RPE 8.',
    threshold: true, sprintWarm: true,
    swim: { label: 'Înot tehnic / recuperare', min: 25, how: ['20–30 min înot foarte ușor, fără impact', 'Relaxezi spatele și picioarele după intervale'] },
    points: ['Sprinturile din încălzire: 95% din viteză, pauză completă de 90 s.', 'Intervalele: 92–94% din ritmul de 5K, nu mai repede.', 'Dacă pulsul derivează devreme cu peste 5%, oprești — regula de frânare.', ...(b === 3 ? ['Blocul de kickboxing: alergarea e menținere, jumătate din intervale, aceeași intensitate.'] : [])],
    progression: ['Scara: 4 × 7 → 4 × 7 cu pauză mai scurtă → 4 × 8 → 4 × 8 cu 90 s.', 'După 3–4 săptămâni cu RPE în scădere, ritmul de 5K se îmbunătățește cu 3–5 s/km.'],
  };
}
// Blocul 2 (alergare): sub-pragul se mută luni, în prospețime maximă, iar forța pe picioare trece joi, la menținere.
const uhaMon = (b) => ({
  n: 1, name: 'Luni', title: b === 2 ? 'Viteză + Sub-prag' : 'Putere + Forță lower', short: b === 2 ? 'Sub-prag' : 'Forță lower', keystone: true,
  ...(b === 2 ? uhaSpeed(b) : uhaLower(b)),
});
const uhaThu = (b) => ({
  n: 4, name: 'Joi', title: b === 2 ? 'Putere + Forță lower' : 'Viteză + Sub-prag', short: b === 2 ? 'Forță lower' : 'Sub-prag', keystone: true,
  ...(b === 2 ? uhaLower(b) : uhaSpeed(b)),
});

/** The week for the macrocycle position `ph` ({ block, combo }): block 1 is the guide's table as written. */
function uhaDays(ph = {}) {
  const b = ph.block || 1; const half = b >= 2;
  const hyp = (id, min, max, x = {}) => L(id, half ? 2 : 3, min, max, { rpe: 9, ...x });
  const mon = uhaMon(b);
  if (ph.combo && mon.lifts) mon.combo = 'Sesiune combinată: imediat după forță, 10 min la ritm de prag (bandă înclinată sau bicicletă peste 120 kg).';
  return {
    mon,
    tue: {
      n: 2, name: 'Marți', title: 'Upper greu + Kickboxing', short: 'Upper + KB', keystone: true,
      tone: 'mix', focus: 'Forță și putere upper dimineața, kickboxing tehnic seara (min. 6 h pauză)',
      brief: 'Sesiune-cheie dublă: împins și tracțiuni grele dimineața, kickboxing de viteză seara. Fără circuite de epuizare la finalul clasei.',
      drills: { label: 'Medicine ball', kind: 'medball', min: 5 },
      lifts: { label: 'Forță & putere upper', rest: 180, list: [
        b === 3 ? L('declinePress', 3, 2, 2, { mode: 'max', pct: 0.9, rpe: 8 }) : L('declinePress', 4, 3, 4, { mode: 'max', pct: 0.85, rpe: 8 }),
        L('wPull', b === 3 ? 3 : 4, b === 3 ? 3 : 5, b === 3 ? 3 : 5, { mode: 'heavy', rpe: 8 }),
        L('ohp', 3, 5, 5, { mode: 'speed', pct: 0.75, rpe: 7 }),
      ] },
      core: { label: 'Finisher flotări', note: `EMOM ${b === 3 ? 8 : 5} min: la începutul fiecărui minut, 40–50% din maximul tău de flotări (3–4 în rezervă), restul minutului pauză.`, list: [L('pushup', b === 3 ? 8 : 5, 0, 0, { emom: true })] },
      sport: { label: 'Kickboxing · viteză, reflexe, tehnică', kind: 'kb', min: 60, rounds: { n: 6, work: 180, rest: 60 }, rpe: '7,5', gap: 6,
        how: ['Deplasare și agilitate în gardă', 'Eschive și combinații rapide la palmare', 'Reprize la sac: 2–3 min lucru / 1 min pauză, RPE 7,5', 'Fără circuite de epuizare (flotări/genuflexiuni) la finalul clasei'] },
      points: ['Decline Chest Press (în loc de Bench Press): 3–4 repetări la 85% din TM, 2 în rezervă, pauză 3 min.', 'Tracțiuni cu lest (sau asistate): 5 repetări, 2 în rezervă.', 'Overhead Press: 5 repetări la 75% din TM, exploziv.', 'Kickboxing-ul seara, la minimum 6 ore după sală.'],
      progression: ['TM-ul crește cu 2,5 kg la upper când RPE-ul scade constant 3–4 săptămâni.', 'Flotările: seriile cresc singure când îți crește maximul.'],
    },
    wed: {
      n: 3, name: 'Miercuri', title: 'Bază aerobă + Înot', short: 'Zona 2',
      tone: 'run', focus: 'Zona 2 continuă sub VT1; înot de recuperare opțional seara',
      brief: 'Zona 2 conversațională. Mâine e sesiune-cheie: te oprești imediat ce deriva pulsului trece de 5%.',
      run: { type: 'easy', min: b === 3 ? 25 : 45, max: b === 3 ? 30 : 60, label: 'Alergare aerobă (Zona 2)', goal: 'Bază aerobă sub VT1' },
      swim: { label: 'Înot aerob de recuperare', min: 40, how: ['10 min încălzire (craul / spate)', '25 min înot continuu SAU 6 × 200 m cu 20–30 s pauză', 'Strict sub VT1: poți respira relaxat'] },
      core: { label: 'Bloc abdomene', note: '4 serii, 30 s pauză. Ritm controlat; după înot sau după alergare.', list: [L('situp', 4, 0, 0, { rest: 30 })] },
      points: ['Ritm conversațional: poți spune o propoziție de 10–15 cuvinte.', 'Stop la 5% derivă a pulsului: protejezi ziua de joi.', 'Înotul e opțional și strict ușor.'],
      progression: ['+5 min pe săptămână până la plafon.', 'Apoi aceeași durată la puls mai mic.'],
    },
    thu: uhaThu(b),
    fri: {
      n: 5, name: 'Vineri', title: 'Hipertrofie full-body', short: 'Hipertrofie',
      tone: 'lift', focus: 'Masă musculară la aparate, 1–2 în rezervă, fără oboseală pe sistemul nervos',
      brief: half ? 'Doza minimă de menținere: 2 serii pe exercițiu, aceeași calitate.' : 'Aparate stabile, 8–10 repetări la 1–2 în rezervă. Nimic până la cedare.',
      lifts: { label: 'Hipertrofie la aparate', rest: 120, list: [
        hyp('legPress', 8, 10), hyp('csRow', 8, 10), hyp('inclineDb', 8, 10), hyp('hamCurl', 10, 10, { myo: true }),
        hyp('latRaise', 12, 12, { ss: true }), hyp('triPush', 10, 12, { ss: true }), hyp('biCurl', 10, 12, { ss: true }),
      ] },
      core: { label: 'Densitate flotări', note: `${b === 3 ? 5 : 4} serii cu 3–4 repetări în rezervă, 45–60 s pauză.`, list: [L('pushup', b === 3 ? 5 : 4, 0, 0, { dens: true, rest: 50 })] },
      points: ['Leg Press (sau Hack Squat): pauză 2 min.', 'Hamstring Curl: ultima serie Myo-reps — 10 + 3 + 3 cu 15 s pauză.', 'Superset: Lateral Raise + Tricep Pushdown + Bicep Curl, fără pauză între ele.', 'Toate la 1–2 repetări în rezervă.'],
      progression: ['Întâi repetări, apoi greutate, și doar când RPE-ul rămâne sub 9.', half ? 'Blocul ăsta: 2 serii pe exercițiu (menținere).' : 'Din săptămâna 7: 2 serii pe exercițiu.'],
    },
    sat: {
      n: 6, name: 'Sâmbătă', title: 'Sparring + Fartlek', short: 'Sparring + Z2', sportFirst: true,
      tone: 'mix', focus: 'Kickboxing dimineața, alergare în Zona 2 cu accelerări seara (min. 5–6 h pauză)',
      brief: 'Sparring tehnic și sac dimineața, apoi Zona 2 cu 6 accelerări scurte la ritm de 5K în ultimele 15 min.',
      sport: { label: 'Kickboxing · sparring & condiționare', kind: 'spar', min: 60, rounds: { n: 6, work: 180, rest: 60 }, rpe: '8–8,5', gap: 5,
        how: ['Drill-uri de deplasare', '5–6 reprize de sparring tehnic / controlat', 'Lucru intensiv la sac și palmare (Zonele 3–4)', 'RPE 8–8,5'] },
      run: { type: 'long', min: b === 3 ? 25 : 45, max: b === 3 ? 30 : 60, label: 'Zona 2 cu accelerări', goal: 'Anduranță mixtă',
        structure: ['Ritm conversațional, Zona 2', '6 accelerări de 30 s la ritm de 5K în ultimele 15 min, revii ușor între ele', 'Gambe obosite? 35 min alergare + 25 min înot, ambele în Zona 2'] },
      core: { label: 'Abdomene', note: '4 serii după alergare, 45 s pauză.', list: [L('situp', 4, 0, 0, { rest: 45 })] },
      points: ['Sparring-ul rămâne tehnic și controlat.', 'Seara: Zona 2 reală, accelerările scurte și relaxate.', 'Între sesiuni: 30–50 g carbohidrați rapizi + electroliți.'],
      progression: ['+5 min pe săptămână la alergare până la plafon.', ph.combo ? 'Săptămânile 19–21: 2 reprize de sparring după 5 min de efort, ca în meci.' : 'Reprizele cresc în blocul de kickboxing (săptămânile 13–18).'],
    },
    sun: UHA_SUN,
  };
}
const UHA = uhaDays({ block: 1 });

/* 2026-12-09: „Sistemul Complet de Antrenament Hibrid de Performanță” (Desktop → Sisteme antrenament → sistemul 2.pdf),
   cerut de sportiv ca sistemul HYBRID. Ce vine din document:
   • macrociclu de 16 săptămâni în 4 blocuri de 4 (3 de acumulare + descărcare la 60% volum, aceeași intensitate);
   • 6 zile + 1 zi liberă, sesiuni duble la minimum 6 h, mereu viteză / forță / tehnică înainte de volum;
   • compusele se opresc la 1–2 RIR, Myo-reps și dropset-uri doar la aparate de izolare;
   • TM-ul crește la începutul fiecărui bloc (+5 kg lower / +2,5 kg upper) dacă RPE-ul mediu a scăzut.
   Păstrate din programul anterior, la cererea sportivului: metodele la flotări (densitate cu 3–4 în rezervă, EMOM la ~45% din
   maxim) și la abdomene (sit-ups: test de maxim → ~60%, +2 pe săptămână, de 3 ori pe săptămână cu zile libere între ele).
   Restricțiile rămân: fără genuflexiuni cu bara, fără Bench Press (Machine Chest Press în locul Speed Bench-ului),
   fără skull crushers / extensii deasupra capului (Rope Pushdown în locul Overhead Cable Extension), fără aterizări peste 120 kg. */
function sys2Days(ph = {}) {
  const b = ph.block || 1;
  // Blocul 1: 10–12 repetări la 2 RIR, 10–12 serii pe grupă; blocurile 2–3: 7–9, apoi 6–8 serii (o serie mai puțin pe exercițiu)
  const hy = (id, sets, min, max, x = {}) => {
    const up = b === 1 && max <= 10 && !x.keep;
    return L(id, b === 1 ? sets : Math.max(2, sets - 1), up ? min + 2 : min, up ? max + 2 : max, { rpe: b === 1 ? 8 : 9, ...x });
  };
  const z2 = b === 3 ? 30 : 35;
  const days = {
    mon: {
      n: 1, name: 'Luni', title: 'Keystone 1 + Zona 2', short: 'Viteză + putere', keystone: true, liftsFirst: true,
      tone: 'lift', focus: 'Dimineața agilitate, contrast PAP și forță explozivă pe picioare; seara Zona 2 pe bicicletă (min. 6 h)',
      brief: 'Sesiune-cheie cu sistemul nervos proaspăt: decelerare și agilitate, Trap Bar greu urmat de sărituri, Hack Squat exploziv. Seara doar Zona 2 ușoară.',
      drills: { label: 'Decelerare & agilitate reactivă', kind: 'agil', min: 15 },
      lifts: { label: 'PAP + Dynamic Effort lower', rest: 180, cutoff: true, list: [
        L('trapDl', 3, 3, 3, { mode: 'max', pct: b === 1 ? 0.8 : 0.865, rpe: 8 }),
        L('hackSquat', 6, 2, 2, { mode: 'speed', pct: 0.7, rpe: 7 }),
      ] },
      post: { label: 'Contrast PAP & pliometrie', kind: 'pap', min: 12 },
      run: { type: 'easy', min: z2, max: z2, label: 'Recuperare activă Zona 2 (bicicletă / row)', goal: 'Sub VT1, seara', bike: true, gap: 6 },
      core: { label: 'Abdomene', note: '4 serii după sesiunea de seară, 45 s pauză. Metoda rămâne: maxim → ~60%, +2 pe serie în fiecare săptămână bifată.', list: [L('situp', 4, 0, 0, { rest: 45 })] },
      points: [`Trap Bar: 3 × 3 la ${b === 1 ? '78–83' : '85–88'}% din TM, 2 în rezervă, pauză 3 min; apoi 6 min pauză completă și abia atunci săriturile.`, 'Hack Squat: 6 × 2 la 70% din TM, coborâre în 2 s, urcare cât mai explozivă, pauză 60 s.', 'Pragul de viteză: dacă viteza scade vizibil sau RPE-ul trece de 8, oprești seriile rămase.', 'Seara: Zona 2 sub VT1, la minimum 6 ore după sală.'],
      progression: ['TM-ul crește la începutul blocului următor (+5 kg) dacă RPE-ul mediu a scăzut.', 'Agilitatea: aceeași calitate, viteză mai mare de la un bloc la altul.'],
    },
    tue: {
      n: 2, name: 'Marți', title: 'Lupte 1 + Upper 1', short: 'Lupte + upper', sportFirst: true,
      tone: 'mix', focus: 'Dimineața tehnică, footwork și combinații de viteză; seara hipertrofie upper și echilibru scapular (min. 6 h)',
      brief: 'Lupte de viteză dimineața; seara piept, spate și umeri la aparate, 1–2 în rezervă, apoi densitate la flotări.',
      sport: { label: 'Lupte 1 · tehnică, footwork & combinații', kind: 'kb', min: 60, rounds: { n: 6, work: 180, rest: 60 }, rpe: b === 1 ? '7' : '7,5',
        how: ['15 min footwork și eschive, cu bandă elastică la glezne', '6 reprize × 3 min la palmare / sac: explozii de 2–4 lovituri la viteză maximă, resetezi garda', '1 min pauză între reprize'] },
      lifts: { label: 'Hipertrofie upper 1', rest: 120, gap: 6, list: [
        hy('inclineHammer', 4, 8, 10), hy('tbarRow', 4, 8, 10), hy('flatDb', 3, 8, 10), hy('nLatPull', 4, 10, 10),
        hy('cableX', 3, 12, 12, { drop: true }), hy('rearDelt', 3, 15, 15, { ss: true }), hy('facePull', 3, 15, 15, { ss: true }),
      ] },
      core: { label: 'Densitate flotări', note: '4 serii cu 3–4 repetări în rezervă, 45–60 s pauză — aceeași metodă ca până acum.', list: [L('pushup', 4, 0, 0, { dens: true, rest: 50 })] },
      points: ['Raport 1,5 : 1 tras / împins: rows, pulldown, rear delts și face pulls țin umerii sănătoși pentru lovituri.', 'Cable Crossover: ultima serie dropset.', 'Rear Delt Fly + Face Pull în superset, fără pauză între ele.', 'Totul la 1–2 repetări în rezervă.'],
      progression: [b === 1 ? 'Blocul 1: 10–12 repetări; întâi repetări, apoi greutate.' : 'Întâi repetări, apoi greutate, doar cu RPE sub 9.', 'Flotările: seriile cresc singure când îți crește maximul.'],
    },
    wed: {
      n: 3, name: 'Miercuri', title: 'Sub-prag + Core', short: 'Sub-prag',
      tone: 'run', focus: '5 × 5 min la 90–94% din VT2, apoi core anti-rotație, abdomene, mobilitate toracică și gât',
      brief: 'Efort susținut, dar sub prag: intervale de 5 minute cu 75 s pauză. Bicicletă, AirBike, row sau alergare pe iarbă.',
      threshold: true, thrNote: 'Alternează bicicleta, AirBike-ul, row-ul sau alergarea pe iarbă, ca să limitezi impactul pe oase și articulații.',
      core: { label: 'Core anti-rotație & abdomene', note: 'Pallof, ridicări de picioare și Copenhagen: 3 serii, 45 s pauză. Sit-ups ca până acum: 4 serii, 30 s pauză.', list: [
        L('pallof', 3, 0, 0, { fixed: 10 }), L('hlr', 3, 0, 0, { fixed: 12 }), L('copen', 3, 0, 0, { fixed: 25 }), L('situp', 4, 0, 0, { rest: 30 }),
      ] },
      recovery: [
        { id: 'thor', t: 'Mobilitate toracică: 8–10 min (rotații în patru labe, extensii pe foam roller)' },
        { id: 'neck', t: 'Gât: izometrii în 4 direcții, 3 × 10 s fiecare' },
        { id: 'hips', t: 'Șolduri și adductori: 5 min de mobilitate ușoară' },
      ], recLabel: 'Mobilitate toracică & gât', recMin: 15,
      points: ['Intervalele: 90–94% din ritmul sau wattajul de VT2 — susținut, dar sub acumularea de lactat.', '75 s pauză ușoară între intervale.', 'Copenhagen Plank: protecție pentru zona inghinală la lovituri și schimbări de direcție.'],
      progression: ['5 × 5 → 6 × 5 când RPE-ul scade și split-urile sunt egale.', 'La începutul fiecărui bloc, ritmul de VT2 se îmbunătățește cu 2–3% dacă RPE-ul mediu a scăzut.'],
    },
    thu: {
      n: 4, name: 'Joi', title: 'Keystone 2 + Lupte 2', short: 'Putere + sparring', keystone: true,
      tone: 'mix', focus: 'Dimineața viteză și putere upper; seara sparring condiționat și tranziții (min. 6 h)',
      brief: b === 1 ? 'Împins și tras la viteză maximă dimineața. Seara, blocul 1: drill-uri tehnice și tranziții, fără sparring dur.' : 'Împins și tras la viteză maximă dimineața, seara sparring condiționat.',
      lifts: { label: 'Viteză & putere upper', rest: 60, cutoff: true, list: [
        L('chestPress', 8, 3, 3, { mode: 'speed', pct: 0.65, rpe: 7 }),
        L('tbarRow', 4, 4, 4, { mode: 'speed', pct: 0.65, rpe: 7 }),
      ] },
      post: { label: 'Putere rotațională', kind: 'rot', min: 6 },
      core: { label: 'Plyo push-ups', note: '3 serii de 5, explozive, pauză completă 60–90 s. Calitate, nu oboseală.', list: [L('plyoPush', 3, 0, 0, { fixed: 5 })] },
      sport: { label: b === 1 ? 'Lupte 2 · drill-uri tehnice & tranziții' : b === 3 ? 'Lupte 2 · reprize la intensitate de meci' : 'Lupte 2 · sparring condiționat & tranziții', kind: 'spar', min: 60,
        rounds: { n: b === 3 ? 8 : 6, work: 180, rest: 60 }, rpe: b === 1 ? '7' : b === 3 ? '8–9' : '8', gap: 6,
        how: b === 1 ? ['Drill-uri de tranziție și footwork cu partenerul', 'Reprize la sac / palmare, 3 min lucru / 1 min pauză', 'Fără sparring dur în blocul 1 (RPE 7)']
          : ['4 reprize de sparring tehnic cu restricții (doar jab / footwork sau doar contraatac)', `${b === 3 ? '4' : '2–4'} reprize de sparring liber la ${b === 3 ? 'intensitate de meci' : '80% intensitate'}`, '3 min lucru / 1 min pauză'] },
      points: ['Machine Chest Press (în locul Speed Bench-ului): 8 × 3 la 65% din TM, viteză maximă pe împins, pauză 60 s.', 'Rows explozive: 4 × 4 la 65% din TM.', 'Pragul de viteză: dacă viteza scade vizibil sau RPE-ul trece de 8, oprești seriile rămase.', 'Sparring-ul seara, la minimum 6 ore după sală.'],
      progression: ['TM-ul crește la începutul blocului următor (+2,5 kg) dacă RPE-ul mediu a scăzut.', b === 1 ? 'Sparring-ul condiționat începe în blocul 2.' : 'Reprizele cresc în blocul 3 (6 → 8).'],
    },
    fri: {
      n: 5, name: 'Vineri', title: 'Lower + Zona 2', short: 'Lower + Z2', liftsFirst: true,
      tone: 'lift', focus: 'Picioare și lanț posterior la aparate stabile, apoi imediat 25–30 min de bicicletă în Zona 2',
      brief: 'Hipertrofie pe picioare la aparate, nimic până la cedare; imediat după, Zona 2 pe bicicletă.',
      lifts: { label: 'Hipertrofie lower & lanț posterior', rest: 120, list: [
        hy('hackSquat', 4, 8, 10, { rpe: 9 }), hy('rdl', 3, 8, 10, { rpe: 8 }), hy('legPress', 3, 10, 12, { rpe: 9, drop: true }), hy('hamCurl', 4, 10, 12, { rpe: 9 }),
        L('legExt', 1, 12, 12, { rpe: 9, myo: '12 repetări, apoi 3 mini-serii de 4 cu 15 s pauză (Myo-reps)' }), hy('calf', 3, 15, 15, { ss: true }), hy('tibRaise', 3, 15, 15, { ss: true }),
      ] },
      run: { type: 'easy2', min: 25, max: 30, label: 'Pre-oboseală Zona 2 (bicicletă)', goal: 'Imediat după picioare, fără stres pe sistemul nervos', bike: true },
      core: { label: 'Abdomene', note: '4 serii după bicicletă, 45 s pauză (metoda ta de sit-ups).', list: [L('situp', 4, 0, 0, { rest: 45 })] },
      points: ['RDL la 2 repetări în rezervă, restul la 1–2.', 'Leg Press: ultima serie dropset.', 'Leg Extension: Myo-reps — 12, apoi 3 × 4 cu 15 s pauză.', 'Calf Raise + Tibialis Raise în superset.'],
      progression: [b === 1 ? 'Blocul 1: 10–12 repetări la Hack Squat și RDL.' : 'Întâi repetări, apoi greutate.', 'Zona 2: te oprești la 5% derivă a pulsului.'],
    },
    sat: {
      n: 6, name: 'Sâmbătă', title: 'Upper 2 + EMOM', short: 'Estetică + EMOM',
      tone: 'mix', focus: 'Umeri, brațe și V-taper, apoi EMOM de rezistență musculară și sprinturi scurte în Zona 6',
      brief: 'Estetică la cabluri și aparate, apoi EMOM-ul de 6 minute cu flotări, tracțiuni și V-ups. Sprinturile de 10 s la final.',
      lifts: { label: 'Estetică V-taper & brațe', rest: 90, list: [
        hy('cableLat', 4, 12, 15, { rpe: 9 }), hy('declinePress', 3, 10, 10, { rpe: 9 }), hy('inclineCurl', 3, 10, 10, { rpe: 9 }),
        hy('triRope', 3, 10, 12, { rpe: 9 }), hy('straightArm', 3, 12, 12),
      ] },
      core: { label: 'EMOM 6 min · rezistență musculară', emomAlt: '6 tracțiuni stricte + 10 V-ups', note: 'Minutele 1, 3, 5: flotări explozive la ~45% din maxim (metoda EMOM de până acum). Minutele 2, 4, 6: 6 tracțiuni stricte + 10 V-ups.', list: [
        L('pushup', 3, 0, 0, { emom: true }), L('pullup', 3, 0, 0, { fixed: 6 }), L('vups', 3, 0, 0, { fixed: 10 }),
      ] },
      finLast: true,
      finisher: { label: 'Sprinturi alactacide Zona 6', emom: 6, opt: b < 3, odd: '10 s sprint la 100% pe AirBike sau row, apoi 50 s pauză completă', even: '10 s sprint la 100% pe AirBike sau row, apoi 50 s pauză completă',
        note: 'Viteză maximă din prima secundă; dacă puterea scade mult, oprește. Antrenează refacerea dintre schimburile de lovituri.' },
      recovery: [
        { id: 'cool', t: '5–10 min revenire ușoară' },
        { id: 'stretch', t: '10–15 min stretching (45–60 s pe întindere)' },
        { id: 'meal', t: 'Masă cu proteine și carbohidrați în 1–2 ore' },
      ], recLabel: 'Protocol de recuperare', recMin: 20,
      points: ['Overhead Cable Extension din document e înlocuită cu Rope Pushdown (fără extensii deasupra capului).', 'Incline Curl: excentric în 3 s.', b < 3 ? 'Sprinturile sunt opționale în blocurile 1–2.' : 'Blocul 3: sprinturile intră în program.'],
      progression: ['EMOM: flotările cresc cu maximul tău; tracțiunile, cu bandă până ies 6 stricte.', 'Lateral raises: întâi repetări (12 → 15), apoi greutate.'],
    },
    sun: {
      n: 7, name: 'Duminică', title: 'Odihnă totală', short: 'Odihnă', tone: 'rest', focus: 'Odihnă totală și realimentare',
      brief: 'Zero antrenamente: somn, mâncare și pregătire pentru Keystone 1 de luni.',
      recovery: [
        { id: 'sleep', t: 'Somn lung: 8–9 ore' },
        { id: 'flow', t: 'Plimbare sau mobilitate ușoară, 10–15 min (opțional)' },
        { id: 'food', t: 'Realimentare: proteine la fiecare masă (cantitățile le dă NUTRIX)' },
      ], recLabel: 'Odihnă & realimentare', recMin: 15,
      points: ['Odihna e parte din program.', 'Documentul cere duminica cei mai puțini carbohidrați din săptămână (2,5–3 g/kg); cifrele exacte, pe masa ta slabă, sunt în NUTRIX.'],
      progression: ['Notează somnul și cum te simți: luni e sesiunea-cheie 1.'],
    },
  };
  // Varianta comprimată (5 zile), aleasă din Setări: 3 serii de Hack Squat și 3 de Hamstring Curl se mută luni, după blocul de viteză; vinerea devine zi liberă
  if (ph.compressed) {
    days.mon = { ...days.mon, lifts: { ...days.mon.lifts, list: [...days.mon.lifts.list, L('hackVol', 3, 8, 10, { rpe: 9 }), L('hamCurl', 3, 10, 12, { rpe: 9 })] },
      points: [...days.mon.points, 'Varianta comprimată: după Hack Squat-ul exploziv, 3 × 8–10 Hack Squat de volum și 3 × 10–12 Hamstring Curl, la 1–2 în rezervă.'] };
    days.fri = { n: 5, name: 'Vineri', title: 'Odihnă', short: 'Odihnă', tone: 'rest', focus: 'Varianta comprimată: vinerea e zi liberă',
      brief: 'Varianta pe 5 zile: hipertrofia de picioare s-a mutat luni. Azi odihnă, plimbare ușoară dacă vrei.',
      recovery: [{ id: 'walk', t: 'Plimbare ușoară, 20–30 min (opțional)' }, { id: 'flow', t: 'Mobilitate ușoară, 10 min' }, { id: 'sleep', t: 'Somn lung: 8–9 ore' }], recLabel: 'Zi liberă', recMin: 15,
      points: ['Ai ales varianta comprimată din Setări.'], progression: ['Revii la 6 zile oricând, din Setări.'] };
  }
  return days;
}
const SYS2 = sys2Days({ block: 1 });

/* Regula pulsului de dimineață (sistemul 2): puls ≥ +5 bpm peste media pe 7 zile, 2 zile la rând → sesiunea grea devine
   35 min de Zona 2 ușoară, iar restul săptămânii se decalează cu 24 h. Ziua de înlocuire are cheia 'z2'. */
export const Z2_DAY = {
  n: null, name: 'Azi', title: 'Zona 2 ușoară', short: 'Zona 2', tone: 'run', focus: 'Pulsul de dimineață e crescut 2 zile la rând: sesiunea grea se mută pe mâine',
  brief: 'Corpul nu s-a refăcut: azi doar 35 min de Zona 2 ușoară. Sesiunea programată vine mâine, restul săptămânii se decalează cu o zi.',
  run: { type: 'rz2', min: 35, max: 35, label: 'Zona 2 ușoară (regula pulsului)', goal: 'Recuperare, sub VT1', bike: true },
  points: ['Puls jos, respirație relaxată, fără intervale.', 'Somn mai mult în noaptea asta.', 'Măsoară pulsul și mâine dimineață.'],
  progression: ['Revii la program mâine, cu sesiunea pe care ai mutat-o.'],
};


export const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
export const dayKeyOf = (date) => DAY_KEYS[(date.getDay() + 6) % 7];

// Prag (marți): scara de progresie Hybrid365
const H365_LADDER = [
  { reps: 4, min: 6, rest: 90 },
  { reps: 5, min: 6, rest: 90 },
  { reps: 6, min: 6, rest: 90 },
  { reps: 5, min: 7, rest: 90 },
  { reps: 4, min: 8, rest: 90 },
  { reps: 5, min: 8, rest: 90 },
  { reps: 5, min: 8, rest: 75 },
  { reps: 5, min: 8, rest: 60 },
];
// Sub-prag (ghidul, Programul Final): 4 × 7–8 min la 92–94% din ritmul de 5K, 90 s – 2 min pauză; urcă încet.
const UHA_LADDER = [
  { reps: 4, min: 7, rest: 120 },
  { reps: 4, min: 7, rest: 90 },
  { reps: 4, min: 8, rest: 120 },
  { reps: 4, min: 8, rest: 90 },
];

// Sub-prag norvegian (Sistemul 2): 5–6 × 5 min la 90–94% din VT2, 75 s pauză
const SYS2_LADDER = [
  { reps: 5, min: 5, rest: 75 },
  { reps: 6, min: 5, rest: 75 },
];

// Macrociclul ghidului Viada (24 de săptămâni): fără descărcări totale, reducere în 22–23, test în 24
const UHA_MACRO = {
  weeks: 24, combo: [19, 20, 21], taper: [22, 23], test: 24, volF: { taper: 0.65 },
  blocks: [
    { n: 1, from: 1, to: 6, name: 'Fundație universală', focus: 'Forță, hipertrofie și bază aerobă (Zona 2 + înot). Kickboxing și prag la nivel tehnic, RPE 7,5–8.' },
    { n: 2, from: 7, to: 12, name: 'Motor aerob, viteză & prag 5K/10K', focus: 'Accent pe alergare: sub-pragul trece luni, în prospețime maximă; hipertrofia de vineri scade la 2 serii; forța pe picioare la menținere.' },
    { n: 3, from: 13, to: 18, name: 'Pivotare specifică & putere explozivă', focus: 'Accent pe kickboxing, pliometrie și rezistența la flotări/abdomene. Forța: 2 sesiuni scurte la peste 90%, fără febră musculară; alergarea la jumătate din volum.' },
    { n: 4, from: 19, to: 24, name: 'Integrare & peaking', focus: 'Săptămânile 19–21: sesiuni combinate (forță urmată de alergare, sparring după efort). 22–23: volum −35%, aceeași intensitate. 24: testare.' },
  ],
};
// Sistemul 2: 4 blocuri de 4 săptămâni; descărcare la 60% volum în 4, 8, 12; blocul 4 cu volum −40–50%, test în 16
const SYS2_MACRO = {
  weeks: 16, deload: [4, 8, 12], taper: [13, 14, 15, 16], test: 16, volF: { deload: 0.6, taper: 0.55 },
  blocks: [
    { n: 1, from: 1, to: 4, name: 'Fundație & motor aerob', focus: 'Hipertrofie la aparate (10–12 repetări, 2 în rezervă), Zona 2 oprită la 5% derivă, mecanica decelerării. Forța de bază la 78–83% din TM, fără grind; lupte strict tehnice (RPE 7, fără sparring dur). Săptămâna 4: descărcare.' },
    { n: 2, from: 5, to: 8, name: 'Putere & prag anaerob', focus: 'Efort maxim 85–90% din TM + efort dinamic 70% la viteză maximă, pliometrie orizontală și laterală, sub-prag norvegian. Hipertrofia scade la 7–9 serii pe grupă. Începe sparring-ul condiționat. Săptămâna 8: descărcare.' },
    { n: 3, from: 9, to: 12, name: 'Viteză maximală & luptă', focus: 'Potențare post-activare și sprinturi alactacide, agilitate reactivă la viteză maximă, reprize la intensitate de meci (3 min / 1 min). Hipertrofie de menținere, Zona 2 doar recuperare (30 min). Săptămâna 12: descărcare.' },
    { n: 4, from: 13, to: 16, name: 'Consolidare & vârf', focus: 'Intensitatea și viteza rămân la 95–100%, volumul total scade cu 40–50% ca să dispară oboseala reziduală. Testarea reperelor finale în săptămâna 16.' },
  ],
};

export const PLANS = {
  // 2026-12-09: „Sistemul Complet de Antrenament Hibrid de Performanță” (sistemul 2) devine planul HYBRID
  sys2: { id: 'sys2', name: 'Sistemul Complet de Performanță', sub: 'Viteză, agilitate, putere, estetică, lupte și rezistență, în 4 blocuri de 4 săptămâni.',
    days: SYS2, variant: sys2Days, ladder: SYS2_LADDER, sub_threshold: true, thrPct: '90–94% din VT2', thrRpe: '7–8', noDeload: true,
    macro: 16, macroDef: SYS2_MACRO, startKey: 'sys2Start', drift: 5, driftAfter: 15, tmRule: 'block',
    tm: ['trapDl', 'hackSquat', 'chestPress', 'tbarRow'],
    calib: ['tmTrap', 'tmHack', 'tmChest', 'tmRow', 'pullup', 'pushup', 'situp', 'vt1', 'vt2', 'vvo2'], rhrRule: true, compressible: true,
    frame: [['lift', 4, 'forță: keystone luni și joi, hipertrofie marți, vineri, sâmbătă'], ['int', 2, 'lupte: tehnică marți, sparring joi'], ['run', 3, 'Zona 2 luni și vineri, sub-prag miercuri'], ['low', 1, 'agilitate + PAP luni']],
    rules: [
      ['Sesiuni duble', 'minimum 6 ore între dimineață și seară, mereu viteză / forță / tehnică înainte de volum și anduranță.'],
      ['Fără epuizare pe compuse', 'forța și hipertrofia se opresc la 1–2 repetări în rezervă; Myo-reps și dropset-uri doar la aparate de izolare.'],
      ['Pulsul de dimineață', 'dacă e cu cel puțin 5 bpm peste media ta pe 7 zile două dimineți la rând, sesiunea grea devine 35 min de Zona 2 ușoară, iar programul se decalează cu 24 h.'],
      ['Varianta comprimată (5 zile)', 'din Setări: 3 serii de Hack Squat și 3 de Hamstring Curl se mută luni, după blocul de viteză, iar vinerea devine zi liberă.'],
      ['Pragul de viteză', 'în zilele keystone (luni, joi), dacă viteza scade vizibil sau RPE-ul trece de 8, oprești seriile rămase.'],
      ['Deriva cardiacă', 'oprești Zona 2 imediat ce pulsul urcă cu 5% față de primele 15 minute, la același ritm sau wattaj.'],
      ['Progresia la 4 săptămâni', 'la începutul fiecărui bloc, TM +5 kg la lower și +2,5 kg la upper, dacă RPE-ul mediu a scăzut în blocul trecut.'],
      ['Descărcare', 'săptămânile 4, 8, 12: volum la 60%, aceeași intensitate. Blocul 4: volum −40–50%, test în săptămâna 16.'],
      ['Flotări și abdomene', 'aceleași metode ca până acum: densitate cu 3–4 în rezervă (marți), EMOM la ~45% din maxim (sâmbătă), sit-ups la ~60% din maxim cu +2 pe săptămână (luni, miercuri, vineri).'],
      ['Nutriție', 'proteine 2,2–2,5 g/kg; carbohidrați 5–6,5 g/kg în zilele duble (luni, marți, joi) + 40 g lichizi între sesiuni, 3,5–4,5 g/kg în zilele moderate, 2,5–3 g/kg duminica; 500–1000 mg sodiu pe litru de apă la antrenament. La greutatea ta, cantitățile se calculează pe masa slabă — le ai în NUTRIX.'],
    ],
    source: 'După „Sistemul Complet de Antrenament Hibrid de Performanță” (metodologia Alex Viada). Adaptări pentru tine: Hack Squat în loc de genuflexiuni, Machine Chest Press în loc de Speed Bench, Rope Pushdown în loc de Overhead Cable Extension, fără aterizări peste 120 kg, cardio fără impact de la 120 kg în sus.' },
  // ascuns pe 2026-12-09, când a venit sistemul 2
  uha: { id: 'uha', name: 'The Ultimate Hybrid Athlete', hidden: true, sub: 'Programul Final al atletului hibrid complet: forță pe TM, hipertrofie la aparate, 5K/10K, kickboxing, înot, flotări și abdomene.',
    days: UHA, variant: uhaDays, ladder: UHA_LADDER, sub_threshold: true, thrPct: '92–94% din ritmul de 5K', thrRpe: '8', noDeload: true, macro: 24,
    macroDef: UHA_MACRO, startKey: 'uhaStart', rotate: true, thrHalfBlock: 3, tm: ['hackSquat', 'rdl', 'declinePress', 'ohp'],
    calib: ['tmHack', 'tmRdl', 'tmDecline', 'tmOhp', 'wPull', 'pushup', 'situp', 'vt1', 'vt2', 'vvo2'],
    frame: [['lift', 3, 'forță: lower luni, upper marți, hipertrofie vineri'], ['run', 3, 'Zona 2 miercuri, sub-prag joi, fartlek sâmbătă'], ['int', 2, 'kickboxing: marți, sâmbătă'], ['low', 1, 'agilitate + pliometrie luni']],
    rules: [
      ['Promovare', 'aceleași greutăți și ritmuri 3–4 săptămâni, până când RPE-ul scade constant. Atunci TM +5 kg la picioare, +2,5 kg la upper, ritmul de 5K −4 s/km, iar seriile de flotări și abdomene cresc cu maximul tău.'],
      ['Frânare', 'RPE cu 2 peste țintă într-o zi-cheie sau derivă de peste 5% devreme în alergare → tai 1–2 serii sau oprești alergarea. Data viitoare antrenorul scade o serie.'],
      ['Zona 2', 'te oprești la 5% derivă înaintea unei zile-cheie (10% în rest), cel mult 90–120 min.'],
      ['Fără descărcări totale', 'doar săptămânile 22–23 au volum −35% cu aceeași intensitate; săptămâna 24 e test.'],
      ['Nutriție', 'carbohidrați rapizi (30–50 g) + electroliți între sesiunile de marți și sâmbătă; 1–2 g EPA/DHA pe zi; 1,2–1,5 l de lichide pentru fiecare kg pierdut la antrenament, maximum 1 l/oră. Cantitățile zilnice le calculează NUTRIX.'],
    ],
    source: 'După „Ghid Complet: The Ultimate Hybrid Athlete (Cap. 1–5 & Program Final)”, Alex Viada. Adaptări pentru tine: Hack Squat în loc de genuflexiuni, Decline Chest Press în loc de Bench Press, fără aterizări peste 120 kg, cardio fără impact de la 120 kg.' },
  // ascuns pe 2026-12-08, când a venit Programul Final
  h365: { id: 'h365', name: 'Hybrid365', hidden: true, sub: 'Cadrul run-focused cu modificările tale.', days: H365, ladder: H365_LADDER,
    frame: [['run', 3, 'alergări: ușoară, prag, lungă'], ['lift', 3, 'upper: forță + hipertrofie'], ['low', 1, 'lower: performanță'], ['int', 1, 'condiție hibridă']] },
};
export const DEFAULT_PLAN = 'sys2';
export const DAYS = { ...SYS2, z2: Z2_DAY };
export let THRESHOLD_LADDER = SYS2_LADDER;
export let PLAN = PLANS.sys2;
/** A hidden plan id falls back to the default. `phase` is the macrocycle position ({ block, combo }) for plans that change by block. */
export function usePlan(id, allowHidden = false, phase = null) {
  const P = PLANS[id] && (allowHidden || !PLANS[id].hidden) ? PLANS[id] : PLANS[DEFAULT_PLAN];
  const days = P.variant && phase ? P.variant(phase) : P.days;
  for (const k of Object.keys(days)) DAYS[k] = days[k];
  DAYS.z2 = Z2_DAY;
  THRESHOLD_LADDER = P.ladder; PLAN = P;
  return P;
}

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
  z2:        { kind: 'z2', name: 'Test aerob 30 min', unit: 'km', sec: 1800, how: '30 min la limita de sus a Zonei 2 (fără să o depășești). Notezi distanța: dacă crește la același puls, motorul aerob crește.' },
  // Calibrarea din ghid (fără tapering): TM din 3RM/5RM curat cu formula Brzycki, repere VT1 / VT2 / vVO₂max
  tmHack:    { kind: 'tm', ex: 'hackSquat', name: 'Hack Squat · TM', how: 'Încălzire progresivă, apoi un 3RM sau 5RM curat, fără grind și fără zi de odihnă specială. TM = greutate ÷ (1,0278 − 0,0278 × repetări).' },
  tmRdl:     { kind: 'tm', ex: 'rdl', name: 'Romanian Deadlift · TM', how: 'Un 3RM sau 5RM curat, spatele neutru pe toată seria. Din el se calculează procentele de viteză.' },
  tmDecline: { kind: 'tm', ex: 'declinePress', name: 'Decline Chest Press · TM', how: 'În locul Bench Press-ului din ghid: un 3RM sau 5RM curat la aparat.' },
  tmTrap:    { kind: 'tm', ex: 'trapDl', name: 'Trap Bar Deadlift · TM', how: 'Mânerele înalte. Încălzire progresivă, apoi un 3RM sau 5RM curat, fără grind. TM = greutate ÷ (1,0278 − 0,0278 × repetări).' },
  tmChest:   { kind: 'tm', ex: 'chestPress', name: 'Machine Chest Press · TM', how: 'În locul Bench Press-ului: un 3RM sau 5RM curat la aparat. Din el se calculează seriile de viteză (65%).' },
  tmRow:     { kind: 'tm', ex: 'tbarRow', name: 'Chest-Supported T-Bar Row · TM', how: 'Un 3RM sau 5RM curat, pieptul lipit de suport, fără smucituri.' },
  tmOhp:     { kind: 'tm', ex: 'ohp', name: 'Overhead Press · TM', how: 'Un 3RM sau 5RM curat, în picioare, fără împingere din genunchi.' },
  vt1:       { kind: 'hr', name: 'VT1 · testul vorbirii', how: 'Crești ritmul treptat. VT1 e pulsul la care încă poți rosti o propoziție de 10–15 cuvinte, dar ai nevoie să tragi aer adânc imediat după. Devine limita de sus a Zonei 2.' },
  vt2:       { kind: 'pace', hr: 'lthr', name: 'VT2 · 20–25 min maximal', how: 'După încălzire, 20–25 min cât de repede poți ține constant. Ritmul mediu = ritmul tău de 5K (pragul); pulsul mediu = pulsul de prag. Peste 120 kg: pe bicicletă, notezi doar pulsul.' },
  lthr:      { kind: 'hr', name: 'Puls la prag (VT2)', how: 'Pulsul mediu din testul de 20–25 min.' },
  vvo2:      { kind: 'pace', name: 'vVO₂max · 8–10 min maximal', how: 'După încălzire, 8–10 min la efort maxim constant. Ritmul mediu e cu ~10–15 s/km mai rapid decât cel de 5K.' },
};

// Calibrarea și testul din săptămâna 24 a macrociclului
export const UHA_TEST_DAYS = {
  mon: { n: 1, name: 'Luni', title: 'Calibrare · Forță lower', tone: 'test', focus: 'TM pe Hack Squat și RDL, maximele la flotări și abdomene', warm: '10 min ușor + serii progresive', tests: ['tmHack', 'tmRdl', 'pushup', 'situp'] },
  tue: { n: 2, name: 'Marți', title: 'Calibrare · Forță upper', tone: 'test', focus: 'TM pe Decline Press și Overhead Press, tracțiuni', warm: '10 min ușor + serii progresive', tests: ['tmDecline', 'tmOhp', 'wPull'] },
  wed: { n: 3, name: 'Miercuri', title: 'Calibrare · VT1', tone: 'test', focus: 'Pulsul de la testul vorbirii', warm: '10 min foarte ușor', tests: ['vt1'] },
  thu: { n: 4, name: 'Joi', title: 'Calibrare · VT2 / prag 5K', tone: 'test', focus: 'Ritmul și pulsul de prag', warm: '15 min ușor + 3 accelerări', tests: ['vt2'] },
  sat: { n: 6, name: 'Sâmbătă', title: 'Calibrare · vVO₂max', tone: 'test', focus: 'Ritmul la VO₂max', warm: '15 min ușor + 3 accelerări', tests: ['vvo2'] },
};
PLANS.uha.testDays = UHA_TEST_DAYS;

// Sistemul 2: testarea reperelor finale în săptămâna 16 (aceleași teste servesc și ca recalibrare)
export const SYS2_TEST_DAYS = {
  mon: { n: 1, name: 'Luni', title: 'Test · Forță lower', tone: 'test', focus: 'TM pe Trap Bar și Hack Squat, maximele la flotări și abdomene', warm: '10 min ușor + serii progresive', tests: ['tmTrap', 'tmHack', 'pushup', 'situp'] },
  tue: { n: 2, name: 'Marți', title: 'Test · Forță upper', tone: 'test', focus: 'TM pe Machine Chest Press și T-Bar Row, tracțiuni', warm: '10 min ușor + serii progresive', tests: ['tmChest', 'tmRow', 'pullup'] },
  wed: { n: 3, name: 'Miercuri', title: 'Test · VT1', tone: 'test', focus: 'Pulsul de la testul vorbirii', warm: '10 min foarte ușor', tests: ['vt1'] },
  thu: { n: 4, name: 'Joi', title: 'Test · VT2', tone: 'test', focus: 'Ritmul / wattajul și pulsul de prag', warm: '15 min ușor + 3 accelerări', tests: ['vt2'] },
  sat: { n: 6, name: 'Sâmbătă', title: 'Test · vVO₂max', tone: 'test', focus: 'Ritmul la VO₂max', warm: '15 min ușor + 3 accelerări', tests: ['vvo2'] },
};
PLANS.sys2.testDays = SYS2_TEST_DAYS;

export const TEST_DAYS = {
  mon: { n: 1, name: 'Luni', title: 'Test · Greutatea corpului', tone: 'test', focus: 'Repetări maxime curate', warm: '10 min alergare ușoară + mobilitate, 5 min pauză între teste', tests: ['pullup', 'pushup', 'plank'] },
  tue: { n: 2, name: 'Marți', title: 'Test · Cooper 12 min', tone: 'test', focus: 'Capacitate aerobă maximă', warm: '10 min ușor + 3 accelerări', tests: ['cooper'] },
  wed: { n: 3, name: 'Miercuri', title: 'Test · Forță upper + circuit', tone: 'test', focus: 'Forța estimată și capacitatea de lucru', warm: '10 min ușor, serii progresive de încălzire', tests: ['bench', 'wPull', 'amrap'] },
  thu: { n: 4, name: 'Joi', title: 'Test · Forță lower + abdomen', tone: 'test', focus: 'Picioare și core', warm: '10 min ușor, serii progresive la Hack Squat', tests: ['hackSquat', 'squatBw', 'situp', 'hlr'] },
  fri: { n: 5, name: 'Vineri', title: 'Test · Motor', tone: 'test', focus: 'Putere aerobă pe aparat', warm: '10 min progresiv pe același aparat', tests: ['engine'] },
  sat: { n: 6, name: 'Sâmbătă', title: 'Test · Eficiență aerobă', tone: 'test', focus: 'Ritmul la puls fix', warm: '10 min foarte ușor', tests: ['z2'] },
};

// abdomen: progresie săptămânală fixă (alegerea utilizatorului, 2026-11-28)
export const CORE_WEEKLY = {
  hlr: { base: 5, step: 2, unit: 'rep' },
  plank: { base: 45, step: 10, unit: 's' },
};
