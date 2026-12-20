// HYBRID: the combat hybrid athlete's week, built from the evidence review "Performanță maximă pentru sportivul hibrid și
// de luptă" (studies and consensus statements up to December 2026): concurrent training with weekly undulation off-camp,
// sequential blocks toward a date, strength dosed with small velocity loss, polarised conditioning, neck, hamstring and
// adductor prevention, tapering 8–14 days. Nutrition, sleep, steps and supplements live in NUTRIX, not here.
// 2026-12-20, the athlete: the program also prepares the push-up, sit-up and pull-up tests. Their own rules stay:
// no barbell squats, no bench press, no skull crushers, no sled.

// kind: bb barbell, db dumbbells (kg per hand), mc machine, cb cable, bw bodyweight reps
export const EX = {
  trapDl: { grp: 'hinge', tier: 'p', reg: 'lo', name: 'Trap Bar Deadlift', kind: 'bb', inc: 5, muscle: 'lanț posterior', cue: 'Mânerele înalte, stai în centrul barei. Spatele neutru, împingi podeaua cu picioarele, termini cu fesierii strânși. Fără grind.' },
  hackSquat: { grp: 'knee', tier: 'b', reg: 'lo', name: 'Hack Squat', kind: 'mc', inc: 5, muscle: 'cvadricepși', cue: 'Picioarele la lățimea umerilor, genunchii pe direcția vârfurilor. Coboară controlat, urcă cât mai rapid; când viteza scade vizibil, seria s-a terminat.' },
  pushPress: { grp: 'pushU', tier: 'p', reg: 'up', name: 'Push Press', kind: 'bb', inc: 2.5, muscle: 'umeri, putere', cue: 'Mic dip din genunchi, extensie explozivă, bara urcă deasupra mijlocului tălpii. Coborâre controlată pe clavicule.' },
  machRow: { grp: 'pullU', tier: 'b', reg: 'up', name: 'Chest Supported Machine Row', kind: 'mc', inc: 5, muscle: 'spate', cue: 'Pieptul lipit de suport. Trage cu coatele spre șolduri, pauză 1 s sus, coborâre controlată. Fără smucituri.' },
  chestPress: { grp: 'pushU', tier: 'b', reg: 'up', name: 'Machine Chest Press', kind: 'mc', inc: 5, muscle: 'piept', cue: 'În locul împinsului la piept. Coborâre controlată, împins cât mai rapid; când viteza scade vizibil, oprești seria.' },
  slLegPress: { grp: 'knee', tier: 'b', reg: 'lo', name: 'Single-Leg Leg Press', kind: 'mc', inc: 5, muscle: 'picioare, unilateral', cue: 'Un picior pe mijlocul platformei. Coborâre controlată, împins exploziv, fără să blochezi genunchiul.' },
  backExt: { grp: 'hinge', tier: 'b', reg: 'lo', name: '45° Back Extension', kind: 'db', inc: 2, muscle: 'femurali, fesieri, lombari', cue: 'Șoldurile pe pernă, cobori din șold cu spatele neutru, urci strângând fesierii. Greutatea: o gantera la piept.' },
  legPress: { grp: 'knee', tier: 'b', reg: 'lo', name: 'Leg Press', kind: 'mc', inc: 10, muscle: 'picioare', cue: 'Bazinul rămâne lipit de spătar jos. Nu bloca genunchii sus.' },
  hamCurl: { grp: 'ham', tier: 'f', reg: 'lo', name: 'Hamstring Curl', kind: 'mc', inc: 2.5, muscle: 'femurali', cue: 'Fără să ridici șoldurile, coborâre în 2–3 s.' },
  hipThrust: { grp: 'ham', tier: 'f', reg: 'lo', name: 'Hip Thrust', kind: 'bb', inc: 5, muscle: 'fesieri', cue: 'Bărbia în piept, bazinul retrovertit sus, pauză 1 s.' },
  legExt: { grp: 'quad', tier: 'f', reg: 'lo', name: 'Leg Extension', kind: 'mc', inc: 5, muscle: 'cvadricepși', cue: 'Extensie completă, pauză 1 s sus, coborâre în 2–3 s.' },
  bulgSplit: { grp: 'knee', tier: 's', reg: 'lo', name: 'Dumbbell Bulgarian Split Squat', kind: 'db', inc: 2, muscle: 'picioare, echilibru', cue: 'Piciorul din spate pe bancă. Coborâre controlată în 3 s, trunchiul ușor înclinat, urcare din călcâiul din față.' },
  inclineHammer: { grp: 'pushU', tier: 'b', reg: 'up', name: 'Incline Machine Chest Press', kind: 'mc', inc: 5, muscle: 'piept sus', cue: 'Spatele lipit de spătar, omoplații strânși. Coboară până simți întinderea, împinge fără să blochezi coatele.' },
  cableLat: { grp: 'delt', tier: 'f', reg: 'up', name: 'Cable Lateral Raise', kind: 'cb', inc: 2.5, muscle: 'umeri', cue: 'Cablul din partea opusă. Ridică în lateral până la nivelul umărului, coborâre în 2 s.' },
  biCurl: { grp: 'bi', tier: 'f', reg: 'up', name: 'Dumbbell Bicep Curl', kind: 'db', inc: 1, muscle: 'biceps', cue: 'Coatele fixe, supinație sus, coborâre în 2–3 s.' },
  triPush: { grp: 'tri', tier: 'f', reg: 'up', name: 'Tricep Pushdown', kind: 'cb', inc: 2.5, muscle: 'triceps', cue: 'Coatele lipite de corp, extensie completă, revenire lentă.' },
  nLatPull: { grp: 'pullU', tier: 'b', reg: 'up', name: 'Neutral-Grip Lat Pulldown', kind: 'cb', inc: 2.5, muscle: 'spate', cue: 'Pieptul sus, coatele spre buzunare, urcare controlată până la întinderea completă.' },
  inclineCurl: { grp: 'bi', tier: 'f', reg: 'up', name: 'Incline Dumbbell Curl', kind: 'db', inc: 1, muscle: 'biceps', cue: 'Banca la 45–60°, brațele atârnă în spatele corpului. Coborâre în 3 s.' },
  triRope: { grp: 'tri', tier: 'f', reg: 'up', name: 'Tricep Rope Pushdown', kind: 'cb', inc: 2.5, muscle: 'triceps', cue: 'Desfaci frânghia jos și ții 1 s.' },
  rearDelt: { grp: 'delt', tier: 'f', reg: 'up', name: 'Cable Rear Delt Fly', kind: 'cb', inc: 2.5, muscle: 'umeri spate', cue: 'Brațele aproape întinse, deschizi în lateral la nivelul umerilor, fără să ridici umerii spre urechi.' },
  pushup: { reg: 'up', name: 'Push-ups', kind: 'bw', muscle: 'piept, triceps', cue: 'Corp rigid, pieptul atinge solul, coatele la ~45°. O repetare urâtă nu se numără.' },
  situp: { reg: 'up', name: 'Sit-ups', kind: 'bw', muscle: 'abdomen', cue: 'Tălpile pe sol, urci vertebră cu vertebră, fără să tragi de gât.' },
  pullup: { reg: 'up', name: 'Pull-ups', kind: 'bw', muscle: 'spate, biceps', cue: 'Din atârnare completă, bărbia peste bară, fără balans.' },
  squatBw: { reg: 'lo', name: 'Bodyweight Squats', kind: 'bw', muscle: 'picioare', cue: 'Călcâiele pe sol, genunchii pe direcția vârfurilor, coborâre până unde genunchii nu dor.' },
  calfBb: { grp: 'calf', tier: 's', reg: 'lo', name: 'Standing Barbell Calf Raise', kind: 'bb', inc: 5, muscle: 'gambe', cue: 'Bara pe spate, fără sprijin. Urci complet pe vârfuri, ții 1 s sus, cobori în 2–3 s până la călcâie. Fără să sari.' },
  calfDb: { grp: 'calf', tier: 's', reg: 'lo', name: 'Single-Leg Dumbbell Calf Raise', kind: 'db', inc: 2, muscle: 'gambe', cue: 'Vârful pe treaptă, mâna liberă pe perete. Cobori 3 s sub nivelul treptei, ții 1 s jos, urci exploziv.' },
  calfSeat: { grp: 'calf', tier: 'f', reg: 'lo', name: 'Seated Calf Raise', kind: 'mc', inc: 5, muscle: 'gambe (solear)', cue: 'Genunchii la 90°, greutatea pe coapse. Cobori complet, ții 1 s jos, urci până sus.' },
  wPull: { grp: 'pullU', tier: 'p', reg: 'up', name: 'Weighted Pull Up', kind: 'cb', inc: 2.5, muscle: 'spate', cue: 'Greutatea = lestul (centură sau gantera între picioare). Bărbia peste bară, coborâre completă, urcare cât mai rapidă.' },
  declinePress: { grp: 'pushU', tier: 'b', reg: 'up', name: 'Decline Chest Press', kind: 'mc', inc: 5, muscle: 'piept jos', cue: 'Fixează picioarele, omoplații strânși. Coboară controlat spre partea de jos a pieptului, împinge exploziv.' },
  hammerPress: { grp: 'pushU', tier: 'b', reg: 'up', name: 'Hammer Chest Press', kind: 'mc', inc: 5, muscle: 'piept', cue: 'Spatele lipit de spătar, omoplații strânși. Împinge până aproape de extensie, fără să blochezi coatele; coborâre în 2 s.' },
  csRow: { grp: 'pullU', tier: 's', reg: 'up', name: 'Chest Supported Row', kind: 'db', inc: 2, muscle: 'spate', cue: 'Pieptul lipit de banca înclinată. Trage cu coatele, pauză 1 s sus, fără balans.' },
  pecDeck: { grp: 'pushU', tier: 'f', reg: 'up', name: 'Pec Deck', kind: 'mc', inc: 5, muscle: 'piept', cue: 'Coatele ușor îndoite și la nivelul umerilor. Strânge pieptul la mijloc 1 s, revino lent până simți întinderea.' },
  facePull: { grp: 'delt', tier: 'f', reg: 'up', name: 'Cable Face Pull', kind: 'cb', inc: 2.5, muscle: 'umeri spate', cue: 'Frânghia spre frunte, coatele sus, rotație externă la final.' },
  altCurl: { grp: 'bi', tier: 'f', reg: 'up', name: 'Alternating Dumbbell Curl', kind: 'db', inc: 1, muscle: 'biceps', cue: 'Un braț pe rând, fără balans din trunchi.' },
  bbCurl: { grp: 'bi', tier: 'f', reg: 'up', name: 'Barbell Curl', kind: 'bb', inc: 2.5, muscle: 'biceps', cue: 'Fără leagăn din spate, coborâre controlată.' },
  cableCrunch: { grp: 'core', tier: 'f', reg: 'up', name: 'Cable Crunch', kind: 'cb', inc: 2.5, muscle: 'abdomen', cue: 'În genunchi, frânghia lângă tâmple, șoldurile fixe. Rulează coloana în jos, strânge abdomenul 1 s, urcă lent.' },
  dl: { grp: 'hinge', tier: 'p', reg: 'lo', name: 'Deadlift', kind: 'bb', inc: 5, muscle: 'lanț posterior', cue: 'Bara deasupra mijlocului tălpii, umerii puțin în fața barei. Împingi podeaua, bara rămâne lipită de picioare.' },
  sumoDl: { grp: 'hinge', tier: 'p', reg: 'lo', name: 'Sumo Deadlift', kind: 'bb', inc: 5, muscle: 'fesieri, adductori, spate', cue: 'Picioarele larg, vârfurile în afară, genunchii împinși peste vârfuri. Trunchiul mai drept decât la deadlift clasic.' },
  rdl: { grp: 'hinge', tier: 's', reg: 'lo', name: 'Romanian Deadlift', kind: 'bb', inc: 5, muscle: 'femurali, fesieri', cue: 'Genunchii ușor îndoiți și ficși, împingi șoldurile înapoi până simți întinderea în femurali, bara aproape de picioare.' },
  kbSwing: { grp: 'hinge', tier: 's', reg: 'lo', name: 'Kettlebell Swing', kind: 'db', inc: 2, muscle: 'fesieri, putere', cue: 'Mișcare din șold, nu din genunchi. Brațele sunt doar frânghii, fesierii trimit greutatea până la piept. Fiecare repetare la viteză maximă.' },
  leverSquat: { grp: 'knee', tier: 'b', reg: 'lo', name: 'Lever / Pendulum Squat', kind: 'mc', inc: 5, muscle: 'cvadricepși, fesieri', cue: 'Spatele lipit de pernă, coborâre adâncă și controlată, genunchii pe direcția vârfurilor.' },
  splitSquat: { grp: 'knee', tier: 's', reg: 'lo', name: 'Dumbbell Split Squat', kind: 'db', inc: 2, muscle: 'picioare, echilibru', cue: 'Ambele picioare pe sol, cobori vertical până aproape de genunchiul din spate, urci din călcâiul din față.' },
  smithPress: { grp: 'pushU', tier: 'b', reg: 'up', name: 'Smith Machine Incline Press', kind: 'mc', inc: 5, muscle: 'piept sus, umeri', cue: 'Banca la 30°, omoplații strânși, bara coboară spre partea de sus a pieptului.' },
  seatedDb: { grp: 'pushU', tier: 's', reg: 'up', name: 'Seated Dumbbell Shoulder Press', kind: 'db', inc: 2, muscle: 'umeri', cue: 'Spătarul aproape vertical, gantere la nivelul urechilor, împingi până aproape de blocare.' },
  highRow: { grp: 'pullU', tier: 'b', reg: 'up', name: 'Machine High Row', kind: 'mc', inc: 5, muscle: 'spate sus', cue: 'Pieptul pe pernă, tragi coatele în jos și înapoi, pauză 1 s.' },
  latPull: { grp: 'pullU', tier: 'b', reg: 'up', name: 'Wide-Grip Lat Pulldown', kind: 'cb', inc: 2.5, muscle: 'spate', cue: 'Bara spre partea de sus a pieptului, coatele în jos, fără balans din trunchi.' },
  krocRow: { grp: 'pullU', tier: 's', reg: 'up', name: 'One-Arm Dumbbell Row', kind: 'db', inc: 2, muscle: 'spate', cue: 'Mâna liberă sprijinită, tragi gantera spre șold, coborâre completă la fiecare repetare.' },
  preacher: { grp: 'bi', tier: 'f', reg: 'up', name: 'Preacher Curl', kind: 'mc', inc: 2.5, muscle: 'biceps', cue: 'Brațele lipite de pernă, coborâre completă în 3 s.' },
  dbLat: { grp: 'delt', tier: 'f', reg: 'up', name: 'Dumbbell Lateral Raise', kind: 'db', inc: 1, muscle: 'umeri', cue: 'Coatele ușor îndoite, ridici până la nivelul umerilor, coborâre în 2 s.' },
  rearMach: { grp: 'delt', tier: 'f', reg: 'up', name: 'Machine Rear Delt Fly', kind: 'mc', inc: 2.5, muscle: 'umeri spate', cue: 'Brațele aproape întinse, deschizi până în linie cu umerii.' },
  hamSeat: { grp: 'ham', tier: 'f', reg: 'lo', name: 'Seated Hamstring Curl', kind: 'mc', inc: 2.5, muscle: 'femurali', cue: 'Trunchiul ușor aplecat înainte, coborâre lentă.' },
  adductor: { grp: 'quad', tier: 'f', reg: 'lo', name: 'Adductor Machine', kind: 'mc', inc: 5, muscle: 'adductori', cue: 'Închizi controlat, pauză 1 s, revii lent.' },
  arnold: { grp: 'pushU', tier: 's', reg: 'up', name: 'Arnold Press', kind: 'db', inc: 2, muscle: 'umeri', cue: 'Pornești cu palmele spre tine, rotești în timp ce împingi, termini cu palmele înainte.' },
  bbRow: { grp: 'pullU', tier: 'p', reg: 'up', name: 'Barbell Row', kind: 'bb', inc: 2.5, muscle: 'spate', cue: 'Trunchiul la ~45°, spatele neutru, tragi bara spre buric fără să ridici trunchiul.' },
  dbPullover: { grp: 'pullU', tier: 's', reg: 'up', name: 'Dumbbell Pullover', kind: 'db', inc: 2, muscle: 'dorsali, piept', cue: 'Coatele ușor îndoite și fixe, cobori gantera în spatele capului până simți întinderea.' },
  dipMach: { grp: 'pushU', tier: 'b', reg: 'up', name: 'Machine Dip', kind: 'mc', inc: 5, muscle: 'piept, triceps', cue: 'Umerii jos, coborâre până la 90° în cot, împingi fără să blochezi brusc.' },
  dragCurl: { grp: 'bi', tier: 'f', reg: 'up', name: 'Dumbbell Drag Curl', kind: 'db', inc: 1, muscle: 'biceps', cue: 'Coatele merg înapoi, ganterele urcă lipite de corp.' },
  farmer: { grp: 'carry', tier: 's', reg: 'lo', name: 'Farmer Carry', kind: 'db', inc: 2, muscle: 'prindere, trunchi, trapez', unit: '× 20 m', cue: 'Ganterele lângă corp, umerii jos, pași scurți și rapizi. O repetare = 20 m.' },
  goodMorning: { grp: 'hinge', tier: 's', reg: 'lo', name: 'Good Morning', kind: 'bb', inc: 2.5, muscle: 'femurali, lombari', cue: 'Bara pe spate, genunchii moi, apleci trunchiul din șold cu spatele neutru. Greutate mică, control total.' },
  kickback: { grp: 'ham', tier: 'f', reg: 'lo', name: 'Cable Kickback', kind: 'cb', inc: 2.5, muscle: 'fesieri', cue: 'Trunchiul fix, împingi piciorul înapoi din fesier, fără să arcuiești spatele.' },
  lunge: { grp: 'knee', tier: 's', reg: 'lo', name: 'Dumbbell Reverse Lunge', kind: 'db', inc: 2, muscle: 'picioare, fesieri', cue: 'Pas înapoi, cobori controlat, revii împingând din piciorul din față. Fără sărituri.' },
  machBackExt: { grp: 'hinge', tier: 'b', reg: 'lo', name: 'Machine Back Extension', kind: 'mc', inc: 5, muscle: 'lombari, fesieri', cue: 'Mișcare lentă, fără să arcuiești peste linia corpului sus.' },
  meadows: { grp: 'pullU', tier: 's', reg: 'up', name: 'Meadows Row', kind: 'bb', inc: 2.5, muscle: 'spate', cue: 'Capătul barei prins lateral, tragi cu cotul sus și în afară.' },
  milPress: { grp: 'pushU', tier: 'p', reg: 'up', name: 'Military Press', kind: 'bb', inc: 2.5, muscle: 'umeri, triceps', cue: 'Fesierii și abdomenul strânși, fără dip din genunchi. Bara urcă pe lângă față și se termină deasupra capului.' },
  pauseDl: { grp: 'hinge', tier: 'p', reg: 'lo', name: 'Paused Deadlift', kind: 'bb', inc: 5, muscle: 'lanț posterior, poziție', cue: 'Pauză de 2 s cu bara chiar sub genunchi, spatele neutru, apoi termini ridicarea.' },
  revHyper: { grp: 'hinge', tier: 'b', reg: 'lo', name: 'Machine Reverse Hyper', kind: 'mc', inc: 5, muscle: 'fesieri, lombari', cue: 'Trunchiul fix pe pernă, ridici picioarele din fesieri până la orizontală, cobori controlat.' },
  sandbag: { grp: 'carry', tier: 's', reg: 'lo', name: 'Sandbag Bear Hug Carry', kind: 'bb', inc: 5, muscle: 'trunchi, picioare, spate', unit: '× 20 m', cue: 'Sacul strâns la piept (bear hug), coatele închise, pași scurți. O repetare = 20 m.' },
  sissyLeg: { grp: 'quad', tier: 'f', reg: 'lo', name: 'Single-Leg Leg Extension', kind: 'mc', inc: 2.5, muscle: 'cvadricepși', cue: 'Un picior pe rând, pauză 1 s sus, coborâre în 3 s.' },
  smithHip: { grp: 'ham', tier: 'f', reg: 'lo', name: 'Smith Machine Hip Thrust', kind: 'mc', inc: 5, muscle: 'fesieri', cue: 'Bărbia în piept, bazinul retrovertit sus, pauză 1 s.' },
  spider: { grp: 'bi', tier: 'f', reg: 'up', name: 'Spider Curl', kind: 'db', inc: 1, muscle: 'biceps', cue: 'Pieptul pe banca înclinată, brațele atârnă vertical, ridici fără să miști coatele.' },
  suitcase: { grp: 'carry', tier: 's', reg: 'lo', name: 'Suitcase Carry', kind: 'db', inc: 2, muscle: 'oblici, prindere', unit: '× 20 m', cue: 'O gantera într-o mână, trunchiul drept, nu te apleci spre ea. Schimbi mâna la fiecare 20 m.' },
  tbar: { grp: 'pullU', tier: 's', reg: 'up', name: 'T-Bar Row', kind: 'bb', inc: 2.5, muscle: 'spate', cue: 'Pieptul sus, spatele neutru, tragi mânerul spre piept fără smucituri.' },
  // rate of force development: isometrics with maximal intent and ballistic throws, kept apart from the heavy volume
  imtp: { grp: 'iso', reg: 'lo', name: 'Isometric Mid-Thigh Pull', kind: 'bw', muscle: 'tot corpul, forță rapidă', unit: 's', cue: 'Bara în rack sau la Smith, blocată la mijlocul coapsei. Tragi cât de tare și cât de repede poți din prima milisecundă, 3 s, apoi te relaxezi complet.' },
  isoPress: { grp: 'iso', reg: 'up', name: 'Isometric Press (Smith)', kind: 'bw', muscle: 'piept, triceps, forță rapidă', unit: 's', cue: 'Bara Smith blocată la 5–10 cm deasupra pieptului. Împingi maximal și exploziv 3 s, apoi relaxare completă.' },
  mbRot: { grp: 'rot', reg: 'up', name: 'Standing Rotational Med Ball Throw', kind: 'db', inc: 1, muscle: 'trunchi, putere rotațională', cue: 'Din picioare, lateral față de perete, mingea de 10–15 kg. Rotația pornește din picioare și șold, brațele doar o lansează. Fiecare aruncare maximală, pe ambele părți.' },
  // prevention for contact sport: neck in four directions, Nordic hamstring, Copenhagen adductor
  neck4: { grp: 'neck', reg: 'up', name: 'Neck 4-Way', kind: 'bw', muscle: 'gât', unit: 'pe direcție', cue: 'Flexie, extensie și lateral pe ambele părți, cu bandă, ham sau rezistență manuală. Mișcare lentă și controlată, fără smucituri, fără durere.' },
  nordic: { grp: 'ham', reg: 'lo', name: 'Nordic Hamstring Curl', kind: 'bw', muscle: 'femurali', cue: 'Gleznele fixate, corpul drept de la genunchi la cap. Cobori cât de încet poți, frânând cu femuralii; prinzi căderea în mâini și te împingi înapoi sus. Cu bandă de asistență cât timp e prea greu.' },
  cae: { grp: 'add', reg: 'lo', name: 'Copenhagen Adductor', kind: 'bw', muscle: 'adductori', unit: 'pe parte', cue: 'Culcat lateral, piciorul de sus pe bancă (genunchiul pe bancă la început, apoi glezna). Ridici bazinul în linie dreaptă și cobori controlat.' },
};

/* Patterns a lift can be swapped within; a main slot only to a primary or braced lift. */
export const TIER = { p: 'Primar', s: 'Secundar', b: 'Sprijinit', f: 'Izolat' };
export const GRP = { carry: 'Cărat', hinge: 'Șold (hinge)', knee: 'Genunchi (împins jos)', pushU: 'Împins sus', pullU: 'Tras sus', tri: 'Triceps', bi: 'Biceps', delt: 'Umeri', quad: 'Cvadricepși', ham: 'Femurali, fesieri', calf: 'Gambe', core: 'Abdomen' };
export function swapOptions(id, heavy) {
  const g = EX[id]?.grp; if (!g || !GRP[g]) return [];
  return Object.keys(EX).filter((k) => k !== id && EX[k].grp === g && (!heavy || EX[k].tier === 'p' || EX[k].tier === 'b'));
}

/* Slot types. str: sets × reps at a share of the estimated 1RM, stopped at ~20% velocity loss; top: the minimum effective
   dose, one heavy single plus back-off triples; hyp: functional hypertrophy; ball: ballistic; iso: isometric with
   maximal intent; neck, nordic, cae: prevention. */
export const MAIN_LIFTS = ['hackSquat', 'trapDl', 'chestPress', 'wPull', 'nLatPull'];
export const PREVENTION = new Set(['neck', 'nordic', 'cae']);

/* The four phases. Without a date: off-camp, weekly undulation. With a date: >12 weeks off-camp, 12–9 pre-camp,
   the last 8 the camp in minimum effective dose, the last 14 days the taper. */
export const PHASES = {
  off: { name: 'Off-camp', short: 'Acumulare', focus: 'Hipertrofie funcțională și forță pe ondulare săptămânală: o zi grea pe picioare, una pe partea de sus, una de doză minimă. Viteza și explozia în fiecare săptămână.' },
  pre: { name: 'Pre-camp', short: 'Transmutare', focus: 'Forță maximă: 3–5 repetări la 80–90%, cu serii back-off, 2–4 repetări în rezervă. Accesoriile scad, viteza rămâne.' },
  camp: { name: 'Camp', short: 'Realizare', focus: 'Forța în doză minimă (un single greu și 2 × 3 la 80%), condiția și probele pe primul loc. Probele se exersează specific.' },
  taper: { name: 'Taper', short: 'Vârf de formă', focus: 'Ultimele 14 zile: volumul scade cu ~50%, intensitatea și frecvența rămân. Ajungi proaspăt.' },
};

/** Main lift prescription for a phase. pct is a share of the estimated 1RM. */
export function mainScheme(mode, day) {
  if (mode === 'camp' || mode === 'taper' || day === 'fri') return { type: 'top', sets: 1, reps: 1, rpe: 9, back: { sets: mode === 'taper' ? 1 : 2, reps: 3, pct: 0.8 } };
  if (mode === 'pre') return { type: 'str', sets: 4, reps: 4, pct: 0.85, rpe: 7.5, back: { sets: 1, reps: 5, pct: 0.75 } };
  return day === 'mon' ? { type: 'str', sets: 4, reps: 5, pct: 0.8, rpe: 7.5 } : { type: 'str', sets: 4, reps: 6, pct: 0.75, rpe: 7.5 };
}
/** Accessory hypertrophy: 6–12 reps at 1–2 in reserve off-camp, fewer sets as the date nears. */
export function hypScheme(mode) {
  return { off: { sets: 3, min: 8, max: 12, rpe: 8.5 }, pre: { sets: 2, min: 6, max: 10, rpe: 8 }, camp: { sets: 2, min: 6, max: 10, rpe: 8 }, taper: { sets: 1, min: 6, max: 10, rpe: 7.5 } }[mode];
}

/* Conditioning protocols. Hard sessions by heart rate (share of HRmax) or RPE, easy sessions below LT1. */
export const CARDIO = {
  z2: { name: 'Zone 2', short: 'Zona 2', rpe: 3, how: 'Sub LT1, ritm de conversație. Construiește volumul sistolic și mitocondriile cu interferență minimă față de forță.' },
  n4x4: { name: 'Norwegian 4×4', short: '4×4', rpe: 8, how: '4 intervale de 4 min la 90–95% din pulsul maxim, 3 min revenire activă la 50–70%. Crește VO₂max mai mult decât efortul lung la același volum.' },
  buff: { name: 'Buffer Intervals', short: 'BUFF', rpe: 8, how: 'Intervale de 2 min la RPE 8 din 10, 3 min pauză. Capacitatea de tamponare pentru clinch și runde grele. Cel mult o dată pe săptămână alături de sparring.' },
  alactic: { name: 'Alactic Sprints', short: 'Alactic', rpe: 9, how: 'Eforturi de 6 s la maxim, 30 s pauză: puterea ATP-PC. Calitatea primează: dacă viteza scade mult, te oprești.' },
};
export const HARD_CARDIO = new Set(['n4x4', 'buff', 'alactic']);
export const MACHINES = {
  air: { name: 'AirBike', power: true },
  row: { name: 'Rower', power: true },
  bike: { name: 'Stationary Bike', power: true },
  run: { name: 'Running', power: false },
};

/* The tests: push-ups, sit-ups and pull-ups. Weekly level = the clean max to reach that week; the rate adapts at every
   check. Training sets stay submaximal, never to failure. */
export const BW = {
  pushup: { rate: 0.05, minStep: 1, cap: 120, sets: 5, rest: 60 },
  situp: { rate: 0.05, minStep: 1, cap: 120, sets: 4, rest: 60 },
  pullup: { rate: 0.06, minStep: 0.25, cap: 30, sets: 5, rest: 90 },
  squatBw: { rate: 0.06, minStep: 2, cap: 150, sets: 4, rest: 60 },
};
export const BW_IDS = ['pushup', 'situp', 'pullup'];
export const PROBE_DEF = { pushup: 70, situp: 60, pullup: 10 };
export const BW_WAVE = [0.55, 0.62, 0.7];

export const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
export const DAY_NAMES = { mon: 'Luni', tue: 'Marți', wed: 'Miercuri', thu: 'Joi', fri: 'Vineri', sat: 'Sâmbătă', sun: 'Duminică' };
export const dayKeyOf = (date) => DAY_KEYS[(date.getDay() + 6) % 7];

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
  { name: 'Viteză și unghiuri', goal: 'Lovituri scurte și explozive, ieșire imediată.',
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

/** The week's combinations: a theme for 4 weeks, four combos per session, rotating so each repeats two weeks running. */
export function fightPlan(ph) {
  const b = TALL_BLOCKS[Math.floor(ph.idx / 4) % TALL_BLOCKS.length];
  const wib = ph.idx % 4;
  const start = wib * 2;
  const combos = Array.from({ length: ph.taper ? 3 : 4 }, (_, i) => b.combos[(start + i) % b.combos.length]);
  return { theme: b.name, goal: b.goal, combos, spar: b.spar };
}

/** Nordic hamstring progression: 1 set in week 1, 2 sets in weeks 2–4, 3 from week 5; +2 reps a week until week 6;
 *  the lowering slows from 2 s to 5 s; 2 min between sets. */
export function nordicDose(week, taper) {
  const w = Math.max(1, week);
  const sets = taper ? 1 : w === 1 ? 1 : w <= 4 ? 2 : 3;
  return { sets, reps: 2 + 2 * (Math.min(w, 6) - 1), ecc: Math.min(5, 2 + Math.floor((Math.min(w, 6) - 1) * 0.6 + 0.4)) };
}
export function caeDose(week, taper) {
  const long = week > 4;
  return { sets: taper ? 1 : long ? 3 : 2, reps: long ? 8 : 6, lever: long ? 'glezna pe bancă (pârghie lungă)' : 'genunchiul pe bancă (pârghie scurtă)' };
}

const S = (id, x) => ({ id, ...x });

/**
 * The week for a phase ph = { idx, mode, taper, ... } and the athlete's context ctx = { pullLevel, kg }.
 * Monday heavy legs and Tuesday sparring sit 30–36 h apart; Monday and the Thursday intervals 72 h apart; two sessions
 * on a day at least 6 h apart.
 */
export function buildWeek(ph, ctx = {}) {
  const m = ph.mode; const half = ph.taper;
  const H = hypScheme(m);
  const hyp = (id, x = {}) => S(id, { type: 'hyp', ...H, ...x });
  const iso = (id) => S(id, { type: 'iso', sets: half ? 3 : 5, reps: 3, rest: 60, fixed: true, rpe: 8 });
  const ball = (id, reps) => S(id, { type: 'ball', sets: half ? 2 : 4, reps, rest: 90, fixed: true, rpe: 7 });
  const neck = () => S('neck4', { type: 'neck', sets: half ? 1 : 2, reps: 15, rest: 45, fixed: true, rpe: 7 });
  const nordic = () => S('nordic', { type: 'nordic', sets: nordicDose(ph.idx + 1, half).sets, rest: 120, fixed: true, rpe: 8 });
  const cae = () => S('cae', { type: 'cae', sets: caeDose(ph.idx + 1, half).sets, rest: 60, fixed: true, rpe: 7 });
  // weighted pull-ups once 8 clean pull-ups are there; before that the pulldown carries the heavy pulling
  const pullMain = (ctx.pullLevel || 0) >= 8 ? 'wPull' : 'nLatPull';
  const cardio = (kind, machine) => ({ type: 'cardio', key: `c-${kind}`, kind, machine });
  const fp = fightPlan(ph);
  const rounds = (n) => (half ? Math.max(2, Math.round(n / 2)) : n);
  const fight = (kind, label, n, rpe, min, how, x = {}) => ({ type: 'fight', key: `f-${kind}`, kind, label, rounds: rounds(n), work: 180, rest: 60, rpe, min: half ? Math.round(min * 0.6) : min, theme: fp.theme, goal: fp.goal, combos: fp.combos, how, ...x });
  const lifts = (label, list, rest) => ({ type: 'lifts', key: 'lifts', label, list, rest });
  const bw = (...ids) => ({ type: 'bw', key: 'bw', ids });
  const drills = (kind, min) => ({ type: 'drills', key: `d-${kind}`, kind, min: half ? Math.round(min * 0.6) : min });
  return {
    mon: { title: 'Lower Strength · RFD', focus: 'Dimineața: forță rapidă proaspătă (sărituri sau aruncări, izometrie), apoi picioarele grele oprite la ~20% pierdere de viteză. Seara tehnică de lovire, intensitate joasă–medie.',
      am: [drills('speed', 10), lifts('Forță · jos', [
        iso('imtp'),
        S('hackSquat', { ...mainScheme(m, 'mon'), main: true }),
        hyp('rdl', { min: 5, max: 8, rpe: 8, sets: Math.min(3, H.sets) }),
        hyp('hamCurl'),
        nordic(),
      ], 180), bw('situp', 'pullup')],
      pm: [fight('tech', 'Kickboxing · Striking Technique', 6, '6–7', 70, ['10 min footwork: intri și ieși din distanța jab-ului, pivoți pe unghi', 'Reprize la sac sau palmare: o combinație pe repriză, la viteză maximă, revii în gardă', 'Ultimele 2 reprize: flow ușor cu partenerul', 'Fără circuite de epuizare la final'])] },
    tue: { title: 'Zone 2 · Sparring', keystone: true, focus: 'Dimineața Zona 2 pe bicicletă, gât și adductori. Seara sparring intens: sesiunea-cheie, la 30–36 de ore după picioarele grele.',
      am: [cardio('z2', 'bike'), lifts('Prevenție', [neck(), cae()], 60), bw('pushup')],
      pm: [fight('spar', 'Kickboxing · Sparring', 6, '8', 60, ['10 min încălzire, footwork în afara distanței lui', `2 reprize cu restricții (${fp.theme.toLowerCase()})`, 'Restul reprizelor liber, cu combinațiile săptămânii', '3 min lucru / 1 min pauză'], { restrict: fp.spar })] },
    wed: { title: 'Upper Strength · Rotational Power', focus: 'Aruncări rotaționale din picioare, apoi împins și tras greu oprite la ~20% pierdere de viteză, apoi umeri, spate și brațe. Seara clinch și tehnică, fără epuizare.',
      am: [lifts('Forță · sus', [
        ball('mbRot', 5),
        S('chestPress', { ...mainScheme(m, 'wed'), main: true }),
        S(pullMain, { ...mainScheme(m, 'wed'), main: true }),
        hyp('seatedDb'),
        hyp('csRow'),
        hyp('cableLat', { min: 12, max: 15, rpe: 9.5 }),
        hyp('triRope', { min: 10, max: 15, rpe: 9.5 }),
      ], 150), bw('situp')],
      pm: [fight('clinch', 'Kickboxing · Clinch & Defense', 6, '6–7', 60, ['Clinch: control al capului, genunchi, ieșire pe unghi', 'Apărare: blocaje, parări, ieșiri după combinațiile lui', 'Ritm controlat, fără epuizare'])] },
    thu: { title: 'Speed · Norwegian 4×4', focus: 'Agilitate și sprinturi alactice proaspete, aruncări balistice, apoi 4 × 4 min aproape de pulsul maxim. Seara liberă: mobilitate.',
      am: [drills('agility', 12), cardio('alactic', ctx.kg >= 120 ? 'air' : 'run'), lifts('Balistic', [ball('kbSwing', 6), iso('isoPress')], 90), cardio('n4x4', 'air'), bw('pushup', 'pullup')],
      pm: [{ type: 'mobility', key: 'mob', min: 15 }] },
    fri: { title: 'Full Body · Hard Sparring', keystone: true, focus: 'Dimineața doza minimă: un single greu și 2 × 3 la ridicarea din șold, apoi spate, umeri și brațe la 1–2 repetări în rezervă, gât și Nordic. Seara sparring dur cu clinch.',
      am: [lifts('Corp întreg', [
        S('trapDl', { ...mainScheme(m, 'fri'), main: true }),
        hyp('machRow'),
        hyp('rearDelt', { min: 12, max: 15, rpe: 9.5 }),
        hyp('inclineCurl', { min: 10, max: 12, rpe: 9.5 }),
        neck(),
        nordic(),
      ], 180), bw('situp')],
      pm: [fight('hard', 'Kickboxing · Hard Sparring', 7, '8–9', 60, ['Încălzire 10 min', 'Reprize intense cu clinch și lupta la corp', 'Stimulul glicolitic specific al săptămânii'])] },
    sat: { title: 'Buffer · Open Session', optional: true, focus: 'Doar dacă te-ai refăcut: 6 × 2 min BUFF la RPE 8 și Copenhagen. Seara tehnică liberă, moderat.',
      am: [cardio('buff', 'row'), lifts('Prevenție', [cae()], 60), bw('pushup', 'pullup')],
      pm: [fight('open', 'Kickboxing · Open Session', 5, '6', 60, ['Tehnică liberă sau open mat, moderat', 'Lucrezi ce n-a ieșit în sparring'])] },
    sun: { title: 'Rest Day', rest: true, focus: 'Odihnă totală. Mers ușor și mobilitate dacă vrei.',
      am: [{ type: 'recovery', key: 'rec', items: ['walk', 'flow', 'stretch', 'roll', 'breath'] }], pm: [] },
  };
}

export const RULES = [
  ['Interferența', 'cardio nu anulează masa musculară sau forța maximă (Schumann 2022, 43 de studii). Costul apare la explozie, la forța picioarelor la bărbații antrenați și când le faci în aceeași sesiune.'],
  ['Separarea', 'forța dimineața, lupta și cardio seara, la cel puțin 6 ore distanță; picioarele grele la 30–36 de ore de sparringul dur; luni greu și intervalele de joi la 72 de ore.'],
  ['Ordinea', 'explozia și izometria primele, proaspete; apoi forța grea; hipertrofia; prevenția la final. Sprinturile înaintea intervalelor.'],
  ['Viteza barei', 'seria se oprește la ~20% pierdere de viteză, cam la jumătate din repetările posibile: aceeași forță ca până la eșec, oboseală mult mai mică. Fără eșec pe exercițiile compuse.'],
  ['Forța pe faze', 'off-camp 6–12 repetări pentru masă și o zi grea pe picioare; pre-camp 3–5 repetări la 80–90% cu back-off; în camp doza minimă: un single la RPE 8,5–9,5 și 2 × 3 la 80%.'],
  ['Hipertrofia', '12–20 de serii pe grupă pe săptămână în off-camp, 6–12 repetări, 1–2 în rezervă; 0–1 doar la izolări. O serie contează întreg pentru mușchiul principal, pe jumătate pentru cel care ajută.'],
  ['Explozia', 'aruncări și balistice la 30–40%, izometrii de 3 s cu intenție maximă, separate de volumul greu. Rotațiile cu mingea din picioare, nu șezând.'],
  ['Condiția', 'polarizat: cea mai mare parte ușor (Zona 2, sub LT1), puțin tare. Norvegianul 4 × 4 o dată pe săptămână; BUFF cel mult o dată alături de sparring; sprinturile fără BUFF în aceeași zi.'],
  ['Slăbirea', 'HIIT nu arde grăsime mai bine decât efortul continuu; avantajul lui e timpul.'],
  ['Prevenția', 'gât în 4 direcții de 2 ori pe săptămână; Nordic de 2 ori (înjumătățește accidentările la femurali); Copenhagen pentru adductori. Gâtul puternic nu te face imun la loviturile pe care nu le vezi.'],
  ['Probele', 'flotări, abdomene și tracțiuni de 3 ori pe săptămână fiecare, departe de eșec. Nivelul crește în fiecare săptămână; la 4 săptămâni verifici maximul și ritmul se ajustează. În camp le exersezi specific.'],
  ['Taperul', '8–14 zile, volumul cu 41–60% mai mic, intensitatea și frecvența la fel: sesiuni mai scurte, nu mai rare.'],
  ['Autoreglarea', 'starea de refacere (0–10) înainte și efortul sesiunii (RPE × minute) după. Când refacerea scade susținut sau pulsul de dimineață urcă, sparringul dur devine tehnică și volumul zilei scade.'],
  ['Viteza se pierde repede', 'forța și anduranța rezistă cam o lună fără stimul maxim, viteza în ~5 zile: de aceea viteza și explozia sunt în fiecare săptămână.'],
  ['Apa rece', 'imersia după forță sau hipertrofie frânează masa musculară: doar în turnee sau după sparring foarte greu, nu de rutină.'],
];

/* What HYBRID decides where the review leaves a number open. Shown apart, so nothing here passes for the evidence. */
export const ADDED = [
  ['Pragurile fazelor', 'peste 12 săptămâni până la dată: off-camp; 12–9: pre-camp; ultimele 8: camp; ultimele 14 zile: taper.'],
  ['Maximul estimat', 'din seriile tale: greutate × (1 + (repetări + repetări în rezervă) / 30), media ultimelor două sesiuni.'],
  ['Reprizele de kickboxing', 'combinațiile pentru un luptător de 2 m și temele de câte 4 săptămâni.'],
  ['Pliometria', 'urci un nivel după 4 săptămâni fără dureri; o durere te duce înapoi. Peste 120 kg, sprinturile se fac pe AirBike.'],
  ['Probele în camp', 'trei feluri de sesiuni pe săptămână: volum (5 × 60%), serii lungi (3 × 75%) și simulare (o serie la 90%, apoi 2 ușoare).'],
  ['Gâtul și adductorii', '2 × 15 pe direcție la gât; Copenhagen 2–3 serii pe parte, cu genunchiul pe bancă în primele 4 săptămâni, apoi cu glezna.'],
];

export const SOURCE = 'Sinteza „Performanță maximă pentru sportivul hibrid și de luptă” (dovezi până în decembrie 2026): meta-analizele Schumann 2022, Lundberg 2022, Petré 2021, Huiberts 2023 (interferență), Pelland 2026 și Robinson 2024 (volum, aproape de eșec), Androulakis-Korakakis (doza minimă), Jukic 2022 și Pareja-Blanco 2020 (pierderea de viteză), Helgerud 2007 (4 × 4), Oliveira 2024 (polarizat), BJSM 2019 (Nordic), Bosquet 2007 (taper), consensul ISSN 2025 pentru sporturi de contact. Adaptat pentru tine: Hack Squat în loc de genuflexiuni cu bara, aparat de piept în loc de împins cu bara, fără skull crushers, fără sanie.';
