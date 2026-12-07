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

  pushPress:  { name: 'Push Press', kind: 'bb', inc: 2.5, main: true, muscle: 'umeri putere', alt: ['Landmine Press', 'Dumbbell Push Press'],
    cue: 'Mic dip din genunchi, extensie explozivă, bara deasupra mijlocului tălpii.' },
  cgBench:    { name: 'Close Grip Bench Press', kind: 'bb', inc: 2.5, muscle: 'triceps piept',
    cue: 'Priza la lățimea umerilor, coatele aproape de corp.' },
  bbCurl:     { name: 'Barbell Curl', kind: 'bb', inc: 2.5, muscle: 'biceps',
    cue: 'Fără leagăn din spate, coborâre controlată.' },
  triOh:      { name: 'Tricep Overhead Extension', kind: 'cb', inc: 2.5, muscle: 'triceps',
    cue: 'Coatele spre tavan, întindere completă în spatele capului.' },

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
  speedDl:    { name: 'Deadlift (viteză)', kind: 'bb', inc: 5, main: true, muscle: 'lanț posterior', alt: ['Trap Bar Deadlift (viteză)', 'Romanian Deadlift ușor'],
    cue: 'Bara lipită de tibii, spatele neutru. Fiecare repetare cât mai rapidă din podea până sus; lași bara jos controlat și resetezi. Dacă bara încetinește, oprește seria.' },
  pullup:     { name: 'Pull-ups', kind: 'bw', muscle: 'spate', bw: true,
    cue: 'Din atârnare completă, bărbia peste bară. Scalare: bandă elastică sau negative de 3–5 s.' },
};

// rep-max: exercițiile cu progresie spre „cât mai multe repetări”
export const REPMAX = ['pullup', 'pushup', 'squatBw', 'situp', 'hlr', 'plank'];

const L = (id, sets, min, max, extra = {}) => ({ id, sets, min, max, ...extra });

// Planul Hybrid365 (ascuns din 2026-12-07; păstrat ca să poată fi readus)
const H365 = {
  mon: {
    n: 1, name: 'Luni', title: 'Easy Run + Upper', short: 'Ușor + Upper',
    tone: 'mix', focus: 'Bază aerobă + forță pentru partea superioară',
    run: { type: 'easy', min: 30, max: 45, label: 'Alergare ușoară (Zona 2)', goal: 'Bază aerobă, anduranță și recuperare' },
    lifts: { label: 'Upper Body (forță)', rest: 90, list: [
      L('inclineDb', 4, 6, 8), L('pullLat', 4, 6, 10), L('lowHighDb', 3, 12, 15), L('csRow', 3, 8, 10),
      L('latRaise', 3, 12, 15), L('triPush', 3, 10, 12), L('biCurl', 3, 10, 12),
    ] },
    // 2026-12-07: volumul cerut de sportiv, în multe serii (sit-ups-urile de aici înlocuiesc cele 4 serii de abdomen)
    volume: { label: 'Volum: Push-ups · Pull-ups · Sit-ups', list: [{ id: 'pushup', total: 200 }, { id: 'pullup', total: 60 }, { id: 'situp', total: 200 }] },
    core: { label: 'Abdomen', list: [L('hlr', 2, 0, 0)] },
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

/* 2026-12-07: planul din „The Ultimate Hybrid Athlete” (Alex Viada, Cap. 1–5 și modelul de săptămână din anexă),
   cerut de sportiv în locul Hybrid365. Regulile din carte:
   • forța: 2×/săptămână pe tipar — maxim (>90%, 4–6 repetări în total) + viteză (15–20 repetări la 70–85%), fără epuizare;
   • hipertrofia: 8–10 repetări la 1–2 RIR, 6–8 serii pe sesiune, 8–12 serii pe săptămână pe grupă, la aparate;
   • anduranța: sub-prag norvegian (3–4 × 8 min la 90–94% din prag, pauză 4:1), Zona 2 oprită la 10% derivă
     (5% dacă a doua zi e sesiune-cheie), cross-training pentru volum aerob fără impact;
   • sesiunile-cheie primele, după recuperare completă; fără volum de umplutură; fără descărcări clasice și fără teste dese.
   Restricțiile sportivului: fără genuflexiuni cu bara (Hack Squat), fără Bench Press, fără Skull Crushers; >120 kg → cardio fără impact. */
const UHA = {
  mon: {
    n: 1, name: 'Luni', title: 'Forță picioare', short: 'Forță lower', keystone: true,
    tone: 'lift', focus: 'Forță maximă pe picioare, cu sistemul nervos odihnit',
    brief: 'Sesiune-cheie: picioarele și sistemul nervos sunt odihnite. Puține repetări, foarte grele, perfecte.',
    lifts: { label: 'Lower (forță maximă)', rest: 180, list: [
      L('hackSquat', 3, 2, 2, { mode: 'max', rpe: 8.5 }), L('hamCurl', 4, 8, 10, { rpe: 8 }), L('calf', 3, 8, 10, { rpe: 8 }), L('cableCrunch', 3, 8, 10, { rpe: 8 }),
    ] },
    points: ['Hack Squat: 3 serii × 2 repetări la peste 90% — forță, nu oboseală.', 'Pauze lungi (3 min): fiecare repetare la fel de bună ca prima.', 'Accesoriile la 1–2 repetări în rezervă, niciodată până la cedare.', 'Seara: doar mobilitate ușoară, dacă vrei.'],
    progression: ['Greutatea crește doar când aceeași greutate se simte mai ușoară (RPE mai mic).', 'Maximul de antrenament se recalculează din seriile tale, fără teste de 1RM.'],
  },
  tue: {
    n: 2, name: 'Marți', title: 'Sub-prag + Upper volum', short: 'Sub-prag + Upper', keystone: true,
    tone: 'mix', focus: 'Anduranță de calitate cu picioarele proaspete, apoi hipertrofie pe partea de sus',
    brief: 'Sesiune-cheie: sub-pragul întâi, cu picioarele proaspete. Upper-ul de după nu afectează alergarea.',
    threshold: true,
    lifts: { label: 'Upper (hipertrofie)', rest: 120, list: [
      L('hammerPress', 3, 8, 10, { rpe: 8 }), L('csRow', 3, 8, 10, { rpe: 8 }), L('latRaise', 2, 8, 10, { rpe: 8 }),
    ] },
    points: ['Sub-prag: 90–94% din prag, „controlat”, nu „la limită”.', 'Pauze scurte (4:1): mai mult timp de calitate, mai puțină oboseală.', 'Upper: 8 serii, 1–2 repetări în rezervă.'],
    progression: ['Scara crește încet: 3 × 6 → 3 × 8 → 4 × 8 min.', 'Urci o treaptă doar când repetările sunt egale și efortul ≤ 7.'],
  },
  wed: {
    n: 3, name: 'Miercuri', title: 'Bază aerobă', short: 'Zona 2',
    tone: 'run', focus: 'Volum aerob fără impact mare (cross-training)',
    brief: 'Zona 2 ușoară, de preferat pe bicicletă: volum aerob fără impact. Oprești la derivă.',
    run: { type: 'easy', min: 45, max: 60, label: 'Zona 2 (bicicletă sau alergare ușoară)', goal: 'Bază aerobă și recuperare activă', cross: true },
    points: ['Sub VT1: poți vorbi în propoziții întregi.', 'Bicicleta adaugă volum aerob fără impact pe genunchi.', 'Oprești când pulsul urcă cu 5–10% la același efort.'],
    progression: ['+5 min pe săptămână până la 60 min.', 'Apoi aceeași durată la puls mai mic.'],
  },
  thu: {
    n: 4, name: 'Joi', title: 'Forță upper', short: 'Forță upper', keystone: true,
    tone: 'lift', focus: 'Împins și tracțiuni grele, apoi hipertrofie',
    brief: 'Sesiune-cheie: împins și tracțiuni grele, apoi volum la aparate. Picioarele au 48 h de pauză până vineri.',
    lifts: { label: 'Upper (forță + hipertrofie)', rest: 150, list: [
      L('declinePress', 3, 2, 2, { mode: 'max', rpe: 8.5 }), L('wPull', 3, 2, 3, { mode: 'max', rpe: 8.5 }),
      L('inclineDb', 3, 8, 10, { rpe: 8 }), L('pullLat', 3, 8, 10, { rpe: 8 }), L('seatedOhp', 3, 8, 10, { rpe: 8 }),
      L('triRope', 3, 8, 10, { rpe: 8 }), L('altCurl', 3, 8, 10, { rpe: 8 }), L('cableCrunch', 3, 8, 10, { rpe: 8 }),
    ] },
    points: ['Decline Press și Weighted Pull Up: puține repetări, foarte grele, fără grind.', 'Restul la aparate și gantere: 8–10 repetări, 1–2 în rezervă.', 'Triceps doar la cablu (fără Skull Crushers).'],
    progression: ['Greutate în plus când același efort scade pe RPE.', 'Ordinea accesoriilor se schimbă la 4 săptămâni.'],
  },
  fri: {
    n: 5, name: 'Vineri', title: 'Pliometrie + Viteză + Zona 2', short: 'Viteză + Z2',
    tone: 'mix', focus: 'Rigiditate și viteză pe picioare, volum pe picioare, apoi Zona 2 (pre-oboseală)',
    brief: 'Pliometria și viteza excită sistemul nervos; Zona 2 de după folosește glicogenul deja consumat.',
    liftsFirst: true,
    finisher: { label: 'Pliometrie', plyo: true, emom: 8 },
    lifts: { label: 'Lower (viteză + hipertrofie)', rest: 90, list: [
      L('speedDl', 8, 2, 2, { mode: 'speed', rpe: 7 }), L('legPress', 3, 8, 10, { rpe: 8 }), L('legExt', 3, 8, 10, { rpe: 8 }), L('hamCurl', 4, 8, 10, { rpe: 8 }),
    ] },
    run: { type: 'easy2', min: 35, max: 45, label: 'Zona 2 după forță (pre-oboseală)', goal: 'Adaptări aerobe cu glicogenul parțial consumat' },
    points: ['Deadlift de viteză: 8 × 2 la 70–85%, fiecare repetare explozivă.', 'Pliometria: calitate și picioare „rigide”, nu oboseală.', 'Zona 2 ușoară după: nu o transforma în tempo.'],
    progression: ['Pliometria urcă singură de nivel după 4 săptămâni fără dureri.', 'Greutatea la viteză crește doar dacă bara rămâne rapidă (RPE ≤ 7).'],
  },
  sat: {
    n: 6, name: 'Sâmbătă', title: 'Lungă Zona 2', short: 'Lungă',
    tone: 'run', focus: 'Anduranță: cea mai mare cerință energetică, înaintea zilei de odihnă',
    brief: 'Lungă și conversațională. Te oprești la 10% derivă a pulsului sau la 90 min.',
    run: { type: 'long', min: 60, max: 90, label: 'Alergare lungă (Zona 2)', goal: 'Capacitate aerobă și rezistență',
      structure: ['10 min încălzire foarte ușoară', 'Ritm conversațional constant, sub VT1', 'Oprești la 10% derivă a pulsului sau la final'] },
    points: ['Ritm de conversație tot timpul.', 'Hidratare și puțini carbohidrați pe drum peste 60 min.', 'Derivă de 10% = gata, chiar dacă mai ai minute.'],
    progression: ['+5–10 min pe săptămână până la 90 min.', 'Apoi ritm mai bun la același puls.'],
  },
  sun: { ...H365.sun, brief: 'Odihnă completă: nutriție și hidratare pentru glicogen. Elimini oboseala înaintea săptămânii noi.' },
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
// Sub-prag (Viada, modelul norvegian adaptat): 3–4 × 8 min la 90–94% din prag, pauza ≈ 1/4 din lucru; urcă încet.
const UHA_LADDER = [
  { reps: 3, min: 6, rest: 90 },
  { reps: 3, min: 7, rest: 105 },
  { reps: 3, min: 8, rest: 120 },
  { reps: 4, min: 8, rest: 120 },
  { reps: 4, min: 8, rest: 90 },
];

export const PLANS = {
  // ascuns din nou pe 2026-12-07 (seara), la cererea sportivului
  uha: { id: 'uha', name: 'The Ultimate Hybrid Athlete', hidden: true, sub: 'Sistemul lui Alex Viada: sesiuni-cheie primele, forță maximă + viteză, hipertrofie la 1–2 RIR, sub-prag și Zona 2 oprită la derivă.',
    days: UHA, ladder: UHA_LADDER, sub_threshold: true, noTestWeeks: true, noDeload: true,
    frame: [['lift', 2, 'forță: lower luni, upper joi'], ['low', 1, 'viteză + pliometrie: vineri'], ['run', 3, 'Zona 2: miercuri, vineri, lunga'], ['int', 1, 'sub-prag: marți']] },
  h365: { id: 'h365', name: 'Hybrid365', sub: 'Cadrul run-focused cu modificările tale.', days: H365, ladder: H365_LADDER,
    frame: [['run', 3, 'alergări: ușoară, prag, lungă'], ['lift', 3, 'upper: forță + hipertrofie'], ['low', 1, 'lower: performanță'], ['int', 1, 'condiție hibridă']] },
};
export const DEFAULT_PLAN = 'h365';
export const DAYS = { ...H365 };
export let THRESHOLD_LADDER = H365_LADDER;
export let PLAN = PLANS.h365;
/** A hidden plan id (Viada, since 2026-12-07 evening) falls back to the default. */
export function usePlan(id, allowHidden = false) {
  const P = PLANS[id] && (allowHidden || !PLANS[id].hidden) ? PLANS[id] : PLANS[DEFAULT_PLAN];
  for (const k of Object.keys(P.days)) DAYS[k] = P.days[k];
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
};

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
