// HYBRID: one program only, built from Alex Viada, "The Ultimate Hybrid Athlete" (2025).
// Base: "The All Rounder" (p443–446); speed pivot from "The Speed Solution" (p447–450); rules from ch. 4–5.
// Athlete restrictions: no barbell squats, no bench press, no skull crushers, no landings while knees hurt
// or at 120 kg and above, no running at 120 kg and above, dumbbells up to 30 kg, no sled.
// Strength and plyometrics in the morning, fighting and cardio in the evening (the athlete's choice).

export const RUN_MAX_KG = 120;
export const DB_MAX_KG = 30;

// kind: bb barbell, db dumbbells (kg per hand), mc machine, cb cable, bw bodyweight reps
export const EX = {
  trapDl: { name: 'Trap Bar Deadlift', kind: 'bb', inc: 5, muscle: 'lanț posterior', cue: 'Mânerele înalte, stai în centrul barei. Spatele neutru, împingi podeaua cu picioarele, termini cu fesierii strânși. Fără grind.' },
  hackSquat: { name: 'Hack Squat', kind: 'mc', inc: 5, muscle: 'cvadricepși', cue: 'Picioarele la lățimea umerilor, genunchii pe direcția vârfurilor. Coboară adânc și controlat, spatele lipit de spătar.' },
  pushPress: { name: 'Push Press', kind: 'bb', inc: 2.5, muscle: 'umeri, putere', cue: 'Mic dip din genunchi, extensie explozivă, bara urcă deasupra mijlocului tălpii. Coborâre controlată pe clavicule.' },
  machRow: { name: 'Ramat la aparat cu pieptul sprijinit', kind: 'mc', inc: 5, muscle: 'spate', cue: 'Pieptul lipit de suport. Trage cu coatele spre șolduri, pauză 1 s sus, coborâre controlată. Fără smucituri.' },
  chestPress: { name: 'Machine Chest Press', kind: 'mc', inc: 5, muscle: 'piept', cue: 'În locul împinsului la piept. Coborâre controlată, împins cât mai rapid; când viteza scade vizibil, oprești seria.' },
  slLegPress: { name: 'Leg Press pe un picior', kind: 'mc', inc: 5, muscle: 'picioare, unilateral', cue: 'Un picior pe mijlocul platformei. Coborâre controlată, împins exploziv, fără să blochezi genunchiul.' },
  backExt: { name: 'Extensii lombare la 45°', kind: 'db', inc: 2, muscle: 'femurali, fesieri, lombari', cue: 'Șoldurile pe pernă, cobori din șold cu spatele neutru, urci strângând fesierii. Greutatea: o gantera la piept.' },
  legPress: { name: 'Leg Press', kind: 'mc', inc: 10, muscle: 'picioare', cue: 'Bazinul rămâne lipit de spătar jos. Nu bloca genunchii sus.' },
  hamCurl: { name: 'Hamstring Curl', kind: 'mc', inc: 2.5, muscle: 'femurali', cue: 'Fără să ridici șoldurile, coborâre în 2–3 s.' },
  hipThrust: { name: 'Hip Thrust', kind: 'bb', inc: 5, muscle: 'fesieri', cue: 'Bărbia în piept, bazinul retrovertit sus, pauză 1 s.' },
  legExt: { name: 'Leg Extension', kind: 'mc', inc: 5, muscle: 'cvadricepși', cue: 'Extensie completă, pauză 1 s sus, coborâre în 2–3 s.' },
  bulgSplit: { name: 'Fandare bulgară cu gantere', kind: 'db', inc: 2, muscle: 'picioare, echilibru', cue: 'Piciorul din spate pe bancă. Coborâre controlată în 3 s, trunchiul ușor înclinat, urcare din călcâiul din față.' },
  inclineHammer: { name: 'Incline Chest Press (aparat)', kind: 'mc', inc: 5, muscle: 'piept sus', cue: 'Spatele lipit de spătar, omoplații strânși. Coboară până simți întinderea, împinge fără să blochezi coatele.' },
  cableLat: { name: 'Ridicări laterale la cablu', kind: 'cb', inc: 2.5, muscle: 'umeri', cue: 'Cablul din partea opusă. Ridică în lateral până la nivelul umărului, coborâre în 2 s.' },
  biCurl: { name: 'Bicep Curl cu gantere', kind: 'db', inc: 1, muscle: 'biceps', cue: 'Coatele fixe, supinație sus, coborâre în 2–3 s.' },
  triPush: { name: 'Tricep Pushdown', kind: 'cb', inc: 2.5, muscle: 'triceps', cue: 'Coatele lipite de corp, extensie completă, revenire lentă.' },
  nLatPull: { name: 'Lat Pulldown priză neutră', kind: 'cb', inc: 2.5, muscle: 'spate', cue: 'Pieptul sus, coatele spre buzunare, urcare controlată până la întinderea completă.' },
  inclineCurl: { name: 'Incline Dumbbell Curl', kind: 'db', inc: 1, muscle: 'biceps', cue: 'Banca la 45–60°, brațele atârnă în spatele corpului. Coborâre în 3 s.' },
  triRope: { name: 'Tricep Rope Pushdown', kind: 'cb', inc: 2.5, muscle: 'triceps', cue: 'Desfaci frânghia jos și ții 1 s.' },
  rearDelt: { name: 'Rear Delt Fly la cablu', kind: 'cb', inc: 2.5, muscle: 'umeri spate', cue: 'Brațele aproape întinse, deschizi în lateral la nivelul umerilor, fără să ridici umerii spre urechi.' },
  pushup: { name: 'Flotări', kind: 'bw', muscle: 'piept, triceps', cue: 'Corp rigid, pieptul atinge solul, coatele la ~45°. O repetare urâtă nu se numără.' },
  situp: { name: 'Abdomene (sit-ups)', kind: 'bw', muscle: 'abdomen', cue: 'Tălpile pe sol, urci vertebră cu vertebră, fără să tragi de gât.' },
  pullup: { name: 'Tracțiuni', kind: 'bw', muscle: 'spate, biceps', cue: 'Din atârnare completă, bărbia peste bară, fără balans.' },
  squatBw: { name: 'Genuflexiuni (greutatea corpului)', kind: 'bw', muscle: 'picioare', cue: 'Călcâiele pe sol, genunchii pe direcția vârfurilor, coborâre până unde genunchii nu dor.' },
};

/* Strength types (Viada, p331–334): ME maximal effort, DE dynamic effort, SKILL, HYP hypertrophy.
   Percentages are of the training max (TM = 0.96 × estimated 1RM, p325–328). ME waves through the block;
   the deload week swaps ME for SKILL, the book's "taper/deload" column. */
export function meScheme(wib, deload) {
  if (deload) return { type: 'skill', sets: 3, reps: 3, pct: 0.75, rpe: 6 };
  return [{ type: 'me', sets: 3, reps: 4, pct: 0.85, rpe: 8 }, { type: 'me', sets: 3, reps: 3, pct: 0.88, rpe: 8 }, { type: 'me', sets: 3, reps: 2, pct: 0.92, rpe: 8.5 }][wib - 1];
}
export function deScheme(wib, deload) {
  if (deload) return { type: 'de', sets: 3, reps: 3, pct: 0.65, rpe: 6 };
  return { type: 'de', sets: 5, reps: 3, pct: [0.7, 0.73, 0.76][wib - 1], rpe: 6.5 };
}

export const TM_LIFTS = ['trapDl', 'hackSquat', 'pushPress', 'machRow', 'chestPress'];
export const TM_STEP = { trapDl: 5, hackSquat: 5, pushPress: 2.5, machRow: 2.5, chestPress: 2.5 };

/* Cardio (Viada's workout library, p351–379). Levels change only between blocks: the book asks to raise
   threshold and intensity, not length (p445). pct is a share of the machine's threshold (FTP, watts). */
export const CARDIO = {
  sprint: { name: 'Sprinturi', short: 'Sprint', rpe: 9, levels: [{ n: 6, work: 8, rest: 120 }, { n: 8, work: 8, rest: 120 }, { n: 8, work: 10, rest: 150 }, { n: 10, work: 10, rest: 150 }],
    how: 'Pornire din oprire, 100% din prima secundă. Pauză completă: dacă puterea scade mult, te oprești.' },
  ana: { name: 'Intervale anaerobe', short: 'AnA', rpe: 9, pct: [1.1, 1.15], levels: [{ n: 5, work: 45, rest: 240 }, { n: 7, work: 45, rest: 240 }, { n: 9, work: 45, rest: 240 }],
    how: '45 s la 110–115% din prag, apoi 4 min foarte ușor. Fiecare interval la fel de puternic ca primul.' },
  mlss: { name: 'MLSS+', short: 'MLSS+', rpe: 8, levels: [{ n: 4 }, { n: 6 }, { n: 8 }],
    how: 'Runde de 2 min: 15 s la 130%, 45 s la 105%, 60 s ușor (VT1). Înveți să revii din vârfuri de efort, ca între schimburile de lovituri.' },
  nt: { name: 'Aproape de prag', short: 'NT', rpe: 7, pct: [0.9, 0.94], levels: [{ n: 4, work: 360, rest: 90 }, { n: 5, work: 360, rest: 90 }, { n: 4, work: 480, rest: 120 }, { n: 5, work: 480, rest: 120 }],
    how: 'Sub prag (90–94%), pauze ușoare. Controlat, egal, fără să „mori”: ultimul interval la fel ca primul.' },
  z2: { name: 'Zona 2 (VT1)', short: 'Zona 2', levels: [{ min: 30 }, { min: 45 }, { min: 60 }],
    how: 'Poți vorbi în propoziții. Te oprești dacă pulsul urcă cu 10% la același wattaj (5% dacă mâine e sesiune-cheie).' },
  lsd: { name: 'Efort lung (LSD)', short: 'LSD', levels: [{ min: 50 }, { min: 75 }, { min: 90 }],
    how: 'Lung și ușor. Exersezi să estimezi ritmul și distanța. Ziua cu impact pe sol a săptămânii.' },
};
export const MACHINES = {
  air: { name: 'AirBike', power: true },
  row: { name: 'Rower', power: true },
  bike: { name: 'Bicicletă staționară', power: true },
  run: { name: 'Alergare', power: false },
  walk: { name: 'Mers pe bandă înclinată sau drumeție pe deal', power: false },
};

/* Bodyweight progressions: weekly level = the clean max the athlete should reach that week. Rate adapts at
   every check (block weeks 4, 8, 12, 16). Training sets are submaximal, never to failure: the book's
   "grease the groove" (p429) plus at least two exposures a week per movement (p121). */
export const BW = {
  pushup: { rate: 0.05, minStep: 1, cap: 100, sets: 5 },
  situp: { rate: 0.05, minStep: 1, cap: 100, sets: 4 },
  squatBw: { rate: 0.06, minStep: 2, cap: 150, sets: 4 },
  pullup: { rate: 0.06, minStep: 0.25, cap: 25, sets: 5 },
};
export const BW_IDS = ['pushup', 'pullup', 'situp', 'squatBw'];
export const BW_WAVE = [0.55, 0.62, 0.7];

export const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
export const DAY_NAMES = { mon: 'Luni', tue: 'Marți', wed: 'Miercuri', thu: 'Joi', fri: 'Vineri', sat: 'Sâmbătă', sun: 'Duminică' };
export const dayKeyOf = (date) => DAY_KEYS[(date.getDay() + 6) % 7];

export const MACRO = { weeks: 16, blockLen: 4 };
export const BLOCKS = [
  { n: 1, name: 'Fundație', focus: 'Pornești controlat: cardio la nivelul 1, forța pe valuri 85 → 92%, calibrezi TM-urile și pragurile. Volumul crește cu cel mult 5–10% pe săptămână (p223).' },
  { n: 2, name: 'Dezvoltare', focus: 'Nivelurile standard din All Rounder: MLSS+ și prag la nivelul 2. Progresul vine din TM și prag, nu din mai mult volum.' },
  { n: 3, name: 'Dezvoltare II', focus: 'Aceeași structură, TM și praguri mai mari. Verifici nivelurile la flotări, tracțiuni, abdomene și genuflexiuni în săptămâna 12.' },
  { n: 4, name: 'Pivot viteză', focus: 'Din The Speed Solution: mai multe sprinturi, putere și pliometrie; anduranța scade la menținere; hipertrofia la 2 serii. Săptămâna 16: verificare completă.' },
];

/** Kickboxing for a 2 m fighter: win at range, punish the entry, finish long. 1 jab, 2 cross, 3 lead hook, 4 rear hook, 5 lead uppercut, 6 rear uppercut. */
export const FIGHT_KEY = '1 jab · 2 direct din spate · 3 croșeu din față · 4 croșeu din spate · 5 uppercut din față · 6 uppercut din spate · teep = lovitură frontală de împingere';
export const TALL_RULES = [
  'Lupta ta e la vârful jab-ului: tu lovești, el încă nu ajunge la tine.',
  'Teep-ul și jab-ul sunt gardul tău: îl opresc înainte să intre.',
  'Luptătorii mai scunzi vor să intre sub brațe și să lovească la corp: cotul din spate rămâne lipit de ficat.',
  'Nu sta în „cabina telefonică”: când e lipit de tine, prinzi clinch, genunchi, îl împingi și ieși pe unghi.',
  'După fiecare combinație ieși pe unghi sau înapoi, nu în linie dreaptă.',
  'Bărbia jos și umărul sus: fiind înalt, bărbia ta e ținta lui la intrare.',
];
const TALL_BLOCKS = [
  { name: 'Distanța', goal: 'Ții adversarul la vârful jab-ului și al teep-ului.',
    spar: ['Doar jab și teep: partenerul încearcă să intre, tu îl ții afară', 'Jab, teep și low kick: lovești și ieși pe unghi'],
    combos: [
      { c: '1 – 1 – 2, ieși pe unghi', why: 'Jab dublu ca să măsori distanța, direct lung, apoi pivot pe piciorul din față.' },
      { c: '1 – teep din față', why: 'Jab-ul îi ridică garda, teep-ul în abdomen îl împinge înapoi la distanța ta.' },
      { c: '1 – 2 – low kick din spate', why: 'Mâinile sus îi atrag atenția, low kick-ul lung pe coapsă îl încetinește.' },
      { c: 'teep din față – 1 – 2', why: 'Îl oprești din mers și lovești când revine spre tine.' },
      { c: '1 – roundhouse din față la corp', alt: '1 – pas cu piciorul din față – roundhouse din față la corp', why: 'Lovitura cu piciorul din față e cea mai rapidă lovitură lungă a ta.' },
      { c: '1 – 2, pas înapoi – 2', why: 'Îl lași să te urmărească și îl întâmpini cu directul când intră.' },
    ] },
  { name: 'Pedepsește intrarea', goal: 'Contre când adversarul încearcă să închidă distanța.',
    spar: ['Partenerul doar atacă intrând, tu doar contrezi', 'Partenerul intră cu low kick sau croșeu la corp, tu blochezi și contrezi'],
    combos: [
      { c: 'El intră: teep din față – 2', why: 'Teep-ul îl oprește în mers, directul îl prinde când se dezechilibrează.' },
      { c: 'El dă jab: parează – 2 – 3 – low kick', why: 'Contra clasică pentru cel înalt: lovești peste jab-ul lui scurt.' },
      { c: 'El dă low kick: blochează – 2 – 3', why: 'Blocajul cu tibia și imediat mâinile, cât e încă pe un picior.' },
      { c: 'El se apleacă să intre: 6 – 3', why: 'Uppercut-ul din spate e lovitura care pedepsește intrarea pe jos.' },
      { c: 'El ajunge lipit: clinch – 2 genunchi – împinge – teep', why: 'Nu stai în schimb de lovituri scurte: genunchi, apoi înapoi la distanță.' },
      { c: 'El dă 1 – 2: pas înapoi – 2 – low kick', why: 'Lungimea brațelor tale: el rămâne scurt, tu lovești peste.' },
    ] },
  { name: 'Combinații lungi', goal: 'Serii de 3–4 lovituri care încep lung și se termină lung.',
    spar: ['Fiecare atac al tău are cel puțin 3 lovituri și se termină cu o lovitură de picior', 'Lovești la corp, apoi sus: îi cobori garda'],
    combos: [
      { c: '1 – 2 – 3 – low kick din spate', why: 'Croșeul îl mută spre piciorul tău din spate, low kick-ul închide combinația.' },
      { c: '1 – 2 – roundhouse din spate', alt: '1 – 2 – roundhouse din spate la corp', why: 'Mâinile ridică garda, piciorul lovește unde s-a deschis.' },
      { c: '1 – 2 – genunchi din spate', why: 'Când reacționează aplecându-se, genunchiul îl întâmpină.' },
      { c: 'teep – 1 – 2 – 3', why: 'Teep-ul creează spațiul pentru seria de pumni.' },
      { c: '3 la corp – 3 la cap – 2', why: 'Croșeul dublu din față deschide garda pentru directul lung.' },
      { c: '1 – 6 – 3 – 2', why: 'Uppercut-ul îi ridică bărbia, croșeul și directul termină.' },
    ] },
  { name: 'Viteză și unghiuri', goal: 'Lovituri scurte și explozive, ieșire imediată (blocul de viteză).',
    spar: ['Reprize de 1 min: atacuri de 2 lovituri la viteză maximă, apoi ieși', 'Fente: arăți jab-ul, lovești cu piciorul'],
    combos: [
      { c: '1 – 2 la viteză maximă, ieși pe unghi', why: 'Două lovituri sub o secundă, apoi nu mai ești acolo.' },
      { c: '2 – 3 – low kick', why: 'Trei lovituri pe ritm continuu, fără pauză între mâini și picior.' },
      { c: 'fentă de jab – roundhouse din spate la corp', why: 'Reacționează la jab, piciorul ajunge pe garda deschisă.' },
      { c: '1 – switch kick', alt: '1 – roundhouse din față cu pas', why: 'Piciorul din față, schimbat rapid, e cea mai scurtă cale spre ficatul lui.' },
      { c: 'teep – side kick', why: 'Două lovituri lungi cu același picior: îl ții departe de tot.' },
      { c: '1 – 1 – 2 – low kick', why: 'Ritm: jab dublu rapid, direct, picior, fără să coborî mâinile.' },
    ] },
];

/** The week's combinations: four per technique session, rotating so each repeats two weeks running. */
export function fightPlan(ph) {
  const b = TALL_BLOCKS[ph.block - 1] || TALL_BLOCKS[0];
  const start = ph.deload ? 0 : (ph.wib - 1) * 2;
  const combos = Array.from({ length: ph.deload ? 3 : 4 }, (_, i) => b.combos[(start + i) % b.combos.length]);
  return { theme: b.name, goal: b.goal, combos, spar: b.spar };
}

/** Cardio levels for a phase (index into CARDIO[kind].levels); null = the session is skipped that week. */
export function cardioLevels(ph) {
  if (ph.deload) return { sprint: 0, ana: null, mlss: 0, nt: 0, z2: 0, lsd: 0 };
  if (ph.block === 4) return { sprint: ph.wib === 3 ? 3 : 2, ana: 1, mlss: 0, nt: 0, z2: 0, lsd: 0 };
  if (ph.block === 1 && ph.cycle === 1) return { sprint: 0, ana: 0, mlss: 0, nt: 0, z2: 0, lsd: 0 };
  return { sprint: 1, ana: 0, mlss: 1, nt: 1, z2: 1, lsd: 1 };
}

const S = (id, x) => ({ id, ...x });

/** The week for a macrocycle position ph = { cycle, block, week, wib, deload }. */
export function buildWeek(ph) {
  const me = meScheme(ph.wib, ph.deload); const de = deScheme(ph.wib, ph.deload);
  const hs = ph.deload || ph.block === 4 ? 2 : 3;
  const hyp = (id, min, max, x = {}) => S(id, { type: 'hyp', sets: hs, min, max, rpe: 9, ...x });
  const lv = cardioLevels(ph);
  const cardio = (kind, machine, x = {}) => (lv[kind] == null ? null : { type: 'cardio', key: `c-${kind}`, kind, machine, level: lv[kind], ...x });
  const fp = fightPlan(ph);
  const fight = (kind) => ({ type: 'fight', key: `f-${kind}`, kind, theme: fp.theme, goal: fp.goal, combos: fp.combos, ...(kind === 'spar' && !ph.deload
    ? { label: 'Kickboxing · sparring', rounds: ph.block === 1 ? 4 : 6, work: 180, rest: 60, rpe: '8', min: 60, restrict: fp.spar,
      how: ['10 min încălzire, footwork în afara distanței lui', `2 reprize de sparring cu restricții (${fp.theme.toLowerCase()})`, `${ph.block === 1 ? 2 : 4} reprize de sparring liber la ~80%, cu combinațiile săptămânii`, '3 min lucru / 1 min pauză'] }
    : { label: 'Kickboxing · tehnică', rounds: ph.deload ? 4 : 6, work: 180, rest: 60, rpe: '7', min: ph.deload ? 45 : 60,
      how: ['10 min footwork: intri și ieși din distanța jab-ului, pivoți pe unghi', 'Reprize la sac sau palmare: o combinație pe repriză (cronometrul ți-o arată), la viteză maximă, revii în gardă', 'Ultima repriză: liber, alegi tu combinațiile', 'Fără circuite de epuizare la final'] }) });
  const lifts = (label, list, rest) => ({ type: 'lifts', key: 'lifts', label, list, rest });
  const bw = (...ids) => ({ type: 'bw', key: 'bw', ids });
  const drills = (kind, min) => ({ type: 'drills', key: `d-${kind}`, kind, min });
  const clean = (a) => a.filter(Boolean);
  const sprintLv = lv.sprint;
  return {
    mon: { title: 'Viteză + Jos (șold)', keystone: true, focus: 'Sprinturi și pliometrie proaspete, apoi forță maximă pe lanțul posterior. Seara intervale anaerobe.',
      am: [drills('speed', 10), cardio('sprint', 'air', { level: sprintLv }), lifts('Forță · jos (șold)', [
        S('trapDl', { ...me, tm: true }),
        hyp('backExt', 8, 12, { ss: 'A' }), hyp('legPress', 8, 12, { ss: 'A' }),
        hyp('hamCurl', 10, 12),
        S('slLegPress', { type: 'de', sets: ph.deload ? 2 : 4, min: 4, max: 6, rpe: 7 }),
      ], 180), bw('pullup', 'situp')],
      pm: clean([cardio('ana', 'air')]) },
    tue: { title: 'Sus (împins) + Kickboxing', focus: 'Împins greu și exploziv dimineața. Seara tehnică de kickboxing, apoi MLSS+ pe rower.',
      am: [lifts('Forță · sus (împins)', [
        S('pushPress', { ...me, tm: true }),
        S('chestPress', { ...de, tm: true }),
        hyp('inclineHammer', 8, 12),
        hyp('biCurl', 10, 12, { ss: 'A' }), hyp('triPush', 10, 12, { ss: 'A' }),
        hyp('cableLat', 12, 15),
      ], 150), bw('pushup')],
      pm: clean([fight('tech'), cardio('mlss', 'row')]) },
    wed: { title: 'Agilitate + Prag', keystone: true, focus: 'Dimineața pliometrie, agilitate și mobilitate. Seara intervalele aproape de prag: sesiunea-cheie de anduranță.',
      am: [drills('agility', 15), bw('squatBw', 'situp'), { type: 'mobility', key: 'mob', min: 10 }],
      pm: clean([cardio('nt', ph.week % 2 ? 'row' : 'air')]) },
    thu: { title: 'Sus (tras) + Sparring', focus: 'Spate și brațe dimineața. Seara sparring, apoi Zona 2 ușoară pe bicicletă.',
      am: [lifts('Forță · sus (tras)', [
        S('machRow', { ...me, tm: true }),
        hyp('nLatPull', 8, 12),
        hyp('inclineCurl', 10, 12, { ss: 'A' }), hyp('triRope', 10, 12, { ss: 'A' }),
        hyp('rearDelt', 12, 15),
      ], 150), bw('pullup')],
      pm: clean([fight('spar'), cardio('z2', 'bike')]) },
    fri: { title: 'Jos (genunchi)', focus: 'Forță maximă pe Hack Squat, hipertrofie pe picioare. O singură sesiune.',
      am: [lifts('Forță · jos (genunchi)', [
        S('hackSquat', { ...me, tm: true }),
        hyp('hipThrust', 8, 12, { ss: 'A' }), hyp('legPress', 10, 12, { ss: 'A' }),
        hyp('legExt', 10, 15),
        S('bulgSplit', { type: 'skill', sets: ph.deload ? 2 : 3, min: 5, max: 8, rpe: 7 }),
      ], 180), bw('pushup', 'situp')],
      pm: [] },
    sat: { title: 'Efort lung', focus: 'Efort lung și ușor: drumeție pe deal, bandă înclinată sau, sub 120 kg, alergare.',
      am: [bw('squatBw')],
      pm: clean([cardio('lsd', 'auto')]) },
    sun: { title: 'Odihnă', rest: true, focus: 'Fără antrenament: somn, mâncare, mobilitate ușoară dacă vrei.',
      am: [{ type: 'recovery', key: 'rec', items: ['walk', 'flow', 'stretch', 'roll', 'breath'] }], pm: [] },
  };
}

/** The easy day that replaces a hard one when the morning heart rate is up two days running. */
export const EASY_DAY = { title: 'Zona 2 ușoară', easy: true, focus: 'Pulsul de dimineață e crescut două zile la rând: corpul nu s-a refăcut. Azi doar Zona 2 pe bicicletă.',
  am: [], pm: [{ type: 'cardio', key: 'c-z2', kind: 'z2', machine: 'bike', level: 0 }] };

export const RULES = [
  ['Ordinea zilei', 'viteza, pliometria și tehnica primele, cât ești proaspăt; forța înainte de cardio; Zona 2 ultima (p209–217).'],
  ['Dimineața și seara', 'forța dimineața, kickboxing-ul și cardio seara, la 6–8 ore și o masă distanță (p214).'],
  ['Forța', 'efort maxim (ME) pe valuri de 4 săptămâni 85 → 88 → 92% din TM, efort dinamic (DE) la 70–76% cu viteză maximă, niciodată până la grind. TM-ul crește la începutul blocului doar dacă ai făcut toate seriile la RPE-ul țintă (p165–166).'],
  ['Hipertrofia', '8–12 serii pe grupă pe săptămână, la 1–2 repetări în rezervă, pe aparate. Întâi repetări, apoi greutate (p129–130).'],
  ['Cardio', 'tot spectrul: sprinturi, intervale anaerobe, MLSS+, aproape de prag, Zona 2 și efort lung. Ce e greu să fie greu, ce e ușor să fie ușor (p445). Pragul pe fiecare aparat crește singur când intervalele devin ușoare.'],
  ['Pliometria', 'întâi viteza picioarelor și echilibrul, apoi sărituri mici, apoi sărituri dinamice (p133–134). Peste 120 kg sau cu dureri la genunchi, fără aterizări.'],
  ['Greutatea corporală', 'fiecare săptămână are un nivel la flotări, tracțiuni, abdomene și genuflexiuni. Seriile sunt la 55–70% din nivel, fără cedare. În săptămânile 4, 8, 12 și 16 verifici maximul, iar ritmul de creștere se ajustează după rezultat.'],
  ['Descărcarea', 'săptămânile 4, 8, 12, 16: SKILL în loc de ME, mai puține serii, cardio la nivelul 1 (p444).'],
  ['Volumul', 'nicio categorie nu crește cu mai mult de 5–10% pe săptămână (p223).'],
  ['Pulsul de dimineață', 'dacă e cu cel puțin 5 bpm peste media ta pe 7 zile două dimineți la rând, ziua grea devine Zona 2 ușoară.'],
  ['Peste 120 kg', 'fără alergare și fără aterizări: sprinturile pe AirBike, efortul lung pe bandă înclinată sau pe deal.'],
];

export const SOURCE = 'Alex Viada, „The Ultimate Hybrid Athlete” (2025): programul „The All Rounder” (p443–446), pivotul „The Speed Solution” (p447–450), regulile din capitolele 4–5 și pretestele din capitolul 8. Adaptat pentru tine: Hack Squat în loc de genuflexiuni cu bara, aparat de piept în loc de împins cu bara, pushdown în loc de skull crushers, fără sanie, fără alergare și aterizări peste 120 kg.';
