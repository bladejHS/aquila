// HYBRID: three of the book's programs (All Rounder by default, Selection, The Runner pivot), built from Alex Viada, "The Ultimate Hybrid Athlete" (2025).
// Base: "The All Rounder" (p443–446); speed pivot from "The Speed Solution" (p447–450); rules from ch. 4–5.
// 2026-12-16, the athlete: everything follows Viada's book; of their own rules only three stay: no barbell squats,
// no bench press, no skull crushers (or overhead triceps extensions). Strength and plyometrics in the morning,
// fighting and cardio in the evening.

// kind: bb barbell, db dumbbells (kg per hand), mc machine, cb cable, bw bodyweight reps
export const EX = {
  trapDl: { grp: 'hinge', tier: 'p', reg: 'lo', name: 'Trap Bar Deadlift', kind: 'bb', inc: 5, muscle: 'lanț posterior', cue: 'Mânerele înalte, stai în centrul barei. Spatele neutru, împingi podeaua cu picioarele, termini cu fesierii strânși. Fără grind.' },
  hackSquat: { grp: 'knee', tier: 'b', reg: 'lo', name: 'Hack Squat', kind: 'mc', inc: 5, muscle: 'cvadricepși', cue: 'Picioarele la lățimea umerilor, genunchii pe direcția vârfurilor. Coboară adânc și controlat, spatele lipit de spătar.' },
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
  // Calves (2026-12-14, the athlete asked what Viada says): the book lists freestanding barbell calf raises among
  // the secondary lower lifts (p336) and seated calf raises among the focused ones (p339), loaded and in sets.
  calfBb: { grp: 'calf', tier: 's', reg: 'lo', name: 'Standing Barbell Calf Raise', kind: 'bb', inc: 5, muscle: 'gambe', cue: 'Bara pe spate, fără sprijin. Urci complet pe vârfuri, ții 1 s sus, cobori în 2–3 s până la călcâie. Fără să sari.' },
  calfDb: { grp: 'calf', tier: 's', reg: 'lo', name: 'Single-Leg Dumbbell Calf Raise', kind: 'db', inc: 2, muscle: 'gambe', cue: 'Vârful pe treaptă, mâna liberă pe perete. Cobori 3 s sub nivelul treptei, ții 1 s jos, urci exploziv. Greutatea: gantera la șold.' },
  calfSeat: { grp: 'calf', tier: 'f', reg: 'lo', name: 'Seated Calf Raise', kind: 'mc', inc: 5, muscle: 'gambe (solear)', cue: 'Genunchii la 90°, greutatea pe coapse. Cobori complet, ții 1 s jos, urci până sus. Lucrează solearul, mușchiul care duce alergarea.' },
  // Hybrid365's upper days (2026-12-15, the athlete: "pune în ziua de upper și lower ce era în Hybrid365")
  wPull: { grp: 'pullU', tier: 'p', reg: 'up', name: 'Weighted Pull Up', kind: 'cb', inc: 2.5, muscle: 'spate', cue: 'Greutatea = lestul (centură sau gantera între picioare); fără lest, tracțiuni simple. Bărbia peste bară, coborâre completă.' },
  declinePress: { grp: 'pushU', tier: 'b', reg: 'up', name: 'Decline Chest Press', kind: 'mc', inc: 5, muscle: 'piept jos', cue: 'Fixează picioarele, omoplații strânși. Coboară controlat spre partea de jos a pieptului, împinge exploziv.' },
  hammerPress: { grp: 'pushU', tier: 'b', reg: 'up', name: 'Hammer Chest Press', kind: 'mc', inc: 5, muscle: 'piept', cue: 'Spatele lipit de spătar, omoplații strânși. Împinge până aproape de extensie, fără să blochezi coatele; coborâre în 2 s.' },
  csRow: { grp: 'pullU', tier: 's', reg: 'up', name: 'Chest Supported Row', kind: 'db', inc: 2, muscle: 'spate', cue: 'Pieptul lipit de banca înclinată. Trage cu coatele, pauză 1 s sus, fără balans.' },
  pecDeck: { grp: 'pushU', tier: 'f', reg: 'up', name: 'Pec Deck', kind: 'mc', inc: 5, muscle: 'piept', cue: 'Coatele ușor îndoite și la nivelul umerilor. Strânge pieptul la mijloc 1 s, revino lent până simți întinderea.' },
  facePull: { grp: 'delt', tier: 'f', reg: 'up', name: 'Cable Face Pull', kind: 'cb', inc: 2.5, muscle: 'umeri spate', cue: 'Frânghia spre frunte, coatele sus, rotație externă la final.' },
  altCurl: { grp: 'bi', tier: 'f', reg: 'up', name: 'Alternating Dumbbell Curl', kind: 'db', inc: 1, muscle: 'biceps', cue: 'Un braț pe rând, fără balans din trunchi.' },
  bbCurl: { grp: 'bi', tier: 'f', reg: 'up', name: 'Barbell Curl', kind: 'bb', inc: 2.5, muscle: 'biceps', cue: 'Fără leagăn din spate, coborâre controlată.' },
  cableCrunch: { grp: 'core', tier: 'f', reg: 'up', name: 'Cable Crunch', kind: 'cb', inc: 2.5, muscle: 'abdomen', cue: 'În genunchi, frânghia lângă tâmple, șoldurile fixe. Rulează coloana în jos, coatele spre coapse; strânge abdomenul 1 s, urcă lent.' },
  // Movement key (Viada, ch. 9): the alternatives in each pattern, without the athlete's banned lifts
  // (back/front/box squat, bench press, skull crushers, sled).
  dl: { grp: 'hinge', tier: 'p', reg: 'lo', name: 'Deadlift', kind: 'bb', inc: 5, muscle: 'lanț posterior', cue: 'Bara deasupra mijlocului tălpii, umerii puțin în fața barei. Împingi podeaua, bara rămâne lipită de picioare.' },
  sumoDl: { grp: 'hinge', tier: 'p', reg: 'lo', name: 'Sumo Deadlift', kind: 'bb', inc: 5, muscle: 'fesieri, adductori, spate', cue: 'Picioarele larg, vârfurile în afară, genunchii împinși peste vârfuri. Trunchiul mai drept decât la deadlift clasic.' },
  pauseDl: { grp: 'hinge', tier: 'p', reg: 'lo', name: 'Paused Deadlift', kind: 'bb', inc: 5, muscle: 'lanț posterior, poziție', cue: 'Pauză de 2 s cu bara chiar sub genunchi, spatele neutru, apoi termini ridicarea.' },
  rdl: { grp: 'hinge', tier: 's', reg: 'lo', name: 'Romanian Deadlift', kind: 'bb', inc: 5, muscle: 'femurali, fesieri', cue: 'Genunchii ușor îndoiți și ficși, împingi șoldurile înapoi până simți întinderea în femurali, bara aproape de picioare.' },
  goodMorning: { grp: 'hinge', tier: 's', reg: 'lo', name: 'Good Morning', kind: 'bb', inc: 2.5, muscle: 'femurali, lombari', cue: 'Bara pe spate, genunchii moi, apleci trunchiul din șold cu spatele neutru. Greutate mică, control total.' },
  kbSwing: { grp: 'hinge', tier: 's', reg: 'lo', name: 'Kettlebell Swing', kind: 'db', inc: 2, muscle: 'fesieri, putere', cue: 'Mișcare din șold, nu din genunchi. Brațele sunt doar frânghii, fesierii trimit greutatea până la piept.' },
  revHyper: { grp: 'hinge', tier: 'b', reg: 'lo', name: 'Machine Reverse Hyper', kind: 'mc', inc: 5, muscle: 'fesieri, lombari', cue: 'Trunchiul fix pe pernă, ridici picioarele din fesieri până la orizontală, cobori controlat.' },
  machBackExt: { grp: 'hinge', tier: 'b', reg: 'lo', name: 'Machine Back Extension', kind: 'mc', inc: 5, muscle: 'lombari, fesieri', cue: 'Mișcare lentă, fără să arcuiești peste linia corpului sus.' },
  leverSquat: { grp: 'knee', tier: 'b', reg: 'lo', name: 'Lever / Pendulum Squat', kind: 'mc', inc: 5, muscle: 'cvadricepși, fesieri', cue: 'Spatele lipit de pernă, coborâre adâncă și controlată, genunchii pe direcția vârfurilor.' },
  splitSquat: { grp: 'knee', tier: 's', reg: 'lo', name: 'Dumbbell Split Squat', kind: 'db', inc: 2, muscle: 'picioare, echilibru', cue: 'Ambele picioare pe sol, cobori vertical până aproape de genunchiul din spate, urci din călcâiul din față.' },
  lunge: { grp: 'knee', tier: 's', reg: 'lo', name: 'Dumbbell Reverse Lunge', kind: 'db', inc: 2, muscle: 'picioare, fesieri', cue: 'Pas înapoi, cobori controlat, revii împingând din piciorul din față. Fără sărituri.' },
  milPress: { grp: 'pushU', tier: 'p', reg: 'up', name: 'Military Press', kind: 'bb', inc: 2.5, muscle: 'umeri, triceps', cue: 'Fesierii și abdomenul strânși, fără dip din genunchi. Bara urcă pe lângă față și se termină deasupra capului.' },
  smithPress: { grp: 'pushU', tier: 'b', reg: 'up', name: 'Smith Machine Incline Press', kind: 'mc', inc: 5, muscle: 'piept sus, umeri', cue: 'Banca la 30°, omoplații strânși, bara coboară spre partea de sus a pieptului.' },
  dipMach: { grp: 'pushU', tier: 'b', reg: 'up', name: 'Machine Dip', kind: 'mc', inc: 5, muscle: 'piept, triceps', cue: 'Umerii jos, coborâre până la 90° în cot, împingi fără să blochezi brusc.' },
  seatedDb: { grp: 'pushU', tier: 's', reg: 'up', name: 'Seated Dumbbell Shoulder Press', kind: 'db', inc: 2, muscle: 'umeri', cue: 'Spătarul aproape vertical, gantere la nivelul urechilor, împingi până aproape de blocare.' },
  arnold: { grp: 'pushU', tier: 's', reg: 'up', name: 'Arnold Press', kind: 'db', inc: 2, muscle: 'umeri', cue: 'Pornești cu palmele spre tine, rotești în timp ce împingi, termini cu palmele înainte.' },
  bbRow: { grp: 'pullU', tier: 'p', reg: 'up', name: 'Barbell Row', kind: 'bb', inc: 2.5, muscle: 'spate', cue: 'Trunchiul la ~45°, spatele neutru, tragi bara spre buric fără să ridici trunchiul.' },
  highRow: { grp: 'pullU', tier: 'b', reg: 'up', name: 'Machine High Row', kind: 'mc', inc: 5, muscle: 'spate sus', cue: 'Pieptul pe pernă, tragi coatele în jos și înapoi, pauză 1 s.' },
  latPull: { grp: 'pullU', tier: 'b', reg: 'up', name: 'Wide-Grip Lat Pulldown', kind: 'cb', inc: 2.5, muscle: 'spate', cue: 'Bara spre partea de sus a pieptului, coatele în jos, fără balans din trunchi.' },
  krocRow: { grp: 'pullU', tier: 's', reg: 'up', name: 'One-Arm Dumbbell Row', kind: 'db', inc: 2, muscle: 'spate', cue: 'Mâna liberă sprijinită, tragi gantera spre șold, coborâre completă la fiecare repetare.' },
  tbar: { grp: 'pullU', tier: 's', reg: 'up', name: 'T-Bar Row', kind: 'bb', inc: 2.5, muscle: 'spate', cue: 'Pieptul sus, spatele neutru, tragi mânerul spre piept fără smucituri.' },
  meadows: { grp: 'pullU', tier: 's', reg: 'up', name: 'Meadows Row', kind: 'bb', inc: 2.5, muscle: 'spate', cue: 'Capătul barei prins lateral, tragi cu cotul sus și în afară.' },
  dbPullover: { grp: 'pullU', tier: 's', reg: 'up', name: 'Dumbbell Pullover', kind: 'db', inc: 2, muscle: 'dorsali, piept', cue: 'Coatele ușor îndoite și fixe, cobori gantera în spatele capului până simți întinderea.' },
  tate: { grp: 'tri', tier: 'f', reg: 'up', name: 'Tate Press', kind: 'db', inc: 1, muscle: 'triceps', cue: 'Pe bancă, coatele în afară, gantere coborâte spre piept, extensie din cot.' },
  ohExt: { grp: 'tri', tier: 'f', reg: 'up', name: 'Overhead Dumbbell Triceps Extension', kind: 'db', inc: 1, muscle: 'triceps', cue: 'Coatele aproape de cap, cobori gantera în spate, extensie completă.' },
  preacher: { grp: 'bi', tier: 'f', reg: 'up', name: 'Preacher Curl', kind: 'mc', inc: 2.5, muscle: 'biceps', cue: 'Brațele lipite de pernă, coborâre completă în 3 s.' },
  spider: { grp: 'bi', tier: 'f', reg: 'up', name: 'Spider Curl', kind: 'db', inc: 1, muscle: 'biceps', cue: 'Pieptul pe banca înclinată, brațele atârnă vertical, ridici fără să miști coatele.' },
  dragCurl: { grp: 'bi', tier: 'f', reg: 'up', name: 'Dumbbell Drag Curl', kind: 'db', inc: 1, muscle: 'biceps', cue: 'Coatele merg înapoi, ganterele urcă lipite de corp.' },
  dbLat: { grp: 'delt', tier: 'f', reg: 'up', name: 'Dumbbell Lateral Raise', kind: 'db', inc: 1, muscle: 'umeri', cue: 'Coatele ușor îndoite, ridici până la nivelul umerilor, coborâre în 2 s.' },
  rearMach: { grp: 'delt', tier: 'f', reg: 'up', name: 'Machine Rear Delt Fly', kind: 'mc', inc: 2.5, muscle: 'umeri spate', cue: 'Brațele aproape întinse, deschizi până în linie cu umerii.' },
  adductor: { grp: 'quad', tier: 'f', reg: 'lo', name: 'Adductor Machine', kind: 'mc', inc: 5, muscle: 'adductori', cue: 'Închizi controlat, pauză 1 s, revii lent.' },
  sissyLeg: { grp: 'quad', tier: 'f', reg: 'lo', name: 'Single-Leg Leg Extension', kind: 'mc', inc: 2.5, muscle: 'cvadricepși', cue: 'Un picior pe rând, pauză 1 s sus, coborâre în 3 s.' },
  hamSeat: { grp: 'ham', tier: 'f', reg: 'lo', name: 'Seated Hamstring Curl', kind: 'mc', inc: 2.5, muscle: 'femurali', cue: 'Trunchiul ușor aplecat înainte, coborâre lentă.' },
  smithHip: { grp: 'ham', tier: 'f', reg: 'lo', name: 'Smith Machine Hip Thrust', kind: 'mc', inc: 5, muscle: 'fesieri', cue: 'Bărbia în piept, bazinul retrovertit sus, pauză 1 s.' },
  kickback: { grp: 'ham', tier: 'f', reg: 'lo', name: 'Cable Kickback', kind: 'cb', inc: 2.5, muscle: 'fesieri', cue: 'Trunchiul fix, împingi piciorul înapoi din fesier, fără să arcuiești spatele.' },
  // carries (Viada, ch. 9, axial loading/carry variants); repetitions are 20 m lengths, never with a sled
  farmer: { grp: 'carry', tier: 's', reg: 'lo', name: 'Farmer Carry', kind: 'db', inc: 2, muscle: 'prindere, trunchi, trapez', unit: '× 20 m', cue: 'Ganterele lângă corp, umerii jos, pași scurți și rapizi. O repetare = 20 m.' },
  suitcase: { grp: 'carry', tier: 's', reg: 'lo', name: 'Suitcase Carry', kind: 'db', inc: 2, muscle: 'oblici, prindere', unit: '× 20 m', cue: 'O gantera într-o mână, trunchiul drept, nu te apleci spre ea. Schimbi mâna la fiecare 20 m.' },
  sandbag: { grp: 'carry', tier: 's', reg: 'lo', name: 'Sandbag Bear Hug Carry', kind: 'bb', inc: 5, muscle: 'trunchi, picioare, spate', unit: '× 20 m', cue: 'Sacul strâns la piept (bear hug), coatele închise, pași scurți. O repetare = 20 m.' },
  // The contest program's own lifts (js/data/m2.js). `only`: never offered as a swap in the movement key. `m` says what a
  // set's first number means when it is not a load: help (kg of assistance), cm, s; rep and sec have no first number.
  pullHelp: { only: 1, grp: 'pullU', tier: 'p', reg: 'up', name: 'Pull-ups, cu ajutor', kind: 'cb', m: 'help', inc: 2.5, muscle: 'spate, biceps', cue: 'Din atârnat, brațele întinse, bărbia peste bară. Ajutorul vine de la aparat sau de la o bandă; 0 înseamnă fără ajutor.' },
  dipHelp: { only: 1, grp: 'pushU', tier: 'p', reg: 'up', name: 'Dips, cu ajutor', kind: 'cb', m: 'help', inc: 2.5, muscle: 'piept, triceps', cue: 'Cobori până când brațul e paralel cu podeaua. Umărul te doare în față? Scurtezi cursa. 0 înseamnă fără ajutor.' },
  wDip: { only: 1, grp: 'pushU', tier: 'p', reg: 'up', name: 'Weighted Dips', kind: 'cb', inc: 2.5, muscle: 'piept, triceps', cue: 'Greutatea = lestul de la brâu; fără lest, dips simple. Brațul paralel cu podeaua jos, brațele întinse sus.' },
  pushSet: { only: 1, grp: 'pushU', reg: 'up', name: 'Push-ups, ca la probă', kind: 'bw', m: 'rep', muscle: 'piept, triceps', cue: 'Cotul la 90° jos, brațele întinse complet sus. Filmezi o serie pe săptămână: o jumătate de flotare nu se numără.' },
  bench50: { only: 1, grp: 'pushU', reg: 'up', name: 'Bench Press, 50 kg', kind: 'bb', fix: 50, inc: 0, muscle: 'piept', cue: 'Apare doar fiindcă e probă. Ritm egal, bara atinge ușor pieptul, tălpile înfipte. Pauza se face sus, cu brațele întinse.' },
  towel90: { only: 1, grp: 'pullU', reg: 'up', name: 'Ținut la 90° pe prosoape', kind: 'bw', m: 'sec', muscle: 'priză, spate', cue: 'Câte un prosop peste bară în fiecare mână, coatele la 90°. Nu ții? Sprijini vârfurile pe sol. E priza de pe funie.' },
  hang: { only: 1, grp: 'pullU', reg: 'up', name: 'Dead Hang', kind: 'bw', m: 'sec', muscle: 'priză', cue: 'Bara adânc în palmă, umerii activi, picioarele liniștite, respirații scurte. Bara e joasă? Genunchii îndoiți.' },
  nordic: { only: 1, grp: 'ham', reg: 'lo', name: 'Nordic, asistat cu bandă', kind: 'bw', m: 'rep', muscle: 'femurali', cue: 'Gleznele prinse sub o bară grea, banda fixată sus și trecută pe sub brațe. Frânezi căderea cât poți, revii cu ajutorul mâinilor.' },
  calfStand: { only: 1, grp: 'calf', reg: 'lo', name: 'Standing Calf Raise', kind: 'mc', inc: 5, muscle: 'gambe', cue: 'O secundă sus, trei la coborâre, călcâiul sub nivelul treptei.' },
  inclineDb: { only: 1, grp: 'pushU', tier: 's', reg: 'up', name: 'Incline Dumbbell Press', kind: 'db', inc: 2, muscle: 'piept sus', cue: 'Bancă la 30°, coborâre în 3 secunde.' },
  hlr: { only: 1, grp: 'core', reg: 'up', name: 'Hanging Leg Raise', kind: 'bw', m: 'rep', muscle: 'abdomen', cue: 'Bazinul se ridică la final, fără balans.' },
  copen: { only: 1, grp: 'quad', reg: 'lo', name: 'Copenhagen Plank', kind: 'bw', m: 'sec', muscle: 'adductori', cue: 'Sprijin pe genunchi, apoi pe gleznă când devine ușor.' },
  neckIso: { only: 1, reg: 'up', name: 'Gât în 4 direcții', kind: 'bw', m: 'sec', muscle: 'gât', cue: 'Izometric, cu mâna sau banda, fără smucituri.' },
  snap: { only: 1, jump: 1, reg: 'lo', name: 'Snap-down, fără desprindere', kind: 'bw', m: 'rep', muscle: 'aterizare', cue: 'De pe vârfuri cobori brusc în poziția de aterizare și îngheți. Tălpile întregi, genunchii pe direcția vârfurilor.' },
  slj80: { only: 1, jump: 1, reg: 'lo', name: 'Standing Long Jump, controlat', kind: 'bw', m: 'cm', muscle: 'putere', cue: 'Brațele pornesc primele. Sari înainte, nu în sus, și ții aterizarea două secunde.' },
  slj: { only: 1, jump: 1, test: 'jump', reg: 'lo', name: 'Standing Long Jump, maxim', kind: 'bw', m: 'cm', muscle: 'putere', cue: 'Vârfurile la linie, brațele de sus în jos și iar în sus. Călcâiele departe în față, corpul cade înainte. Notezi distanța în cm.' },
  boxJump: { only: 1, jump: 1, reg: 'lo', name: 'Box Jump 30–40 cm', kind: 'bw', m: 'rep', muscle: 'putere', cue: 'Sus aterizezi fără zgomot, jos cobori cu pasul.' },
  backToss: { only: 1, reg: 'lo', name: 'Medicine Ball Back Toss', kind: 'bw', m: 'rep', muscle: 'putere, șold', cue: 'O minge de 4–5 kg, aruncată peste cap, cât mai departe în spate. Aceeași extensie ca la săritură, fără aterizare.' },
  cmj: { only: 1, jump: 1, reg: 'lo', name: 'Countermovement Jump', kind: 'bw', m: 'rep', muscle: 'putere', cue: 'Atingi tavanul, aterizezi fără zgomot.' },
  latBound: { only: 1, jump: 1, reg: 'lo', name: 'Lateral Bound, ții aterizarea', kind: 'bw', m: 'rep', muscle: 'putere, echilibru', cue: 'Două secunde pe un picior, genunchiul peste vârf.' },
  mbRot: { only: 1, grp: 'core', reg: 'up', name: 'Medicine Ball Rotational Toss', kind: 'bw', m: 'rep', muscle: 'oblici, putere', cue: 'Spargi peretele cu o minge de 4–5 kg. Șoldul din spate pornește primul.' },
  mbChest: { only: 1, reg: 'up', name: 'Medicine Ball Chest Pass', kind: 'bw', m: 'rep', muscle: 'putere', cue: 'Arunci prin perete, nu în el.' },
  landPunch: { only: 1, grp: 'pushU', reg: 'up', name: 'Landmine Punch', kind: 'bb', inc: 2.5, muscle: 'putere, umeri', cue: 'Trimiți capătul barei prin țintă, cu piciorul din spate.' },
  brake: { only: 1, jump: 1, reg: 'lo', name: 'Accelerare 10 m, oprire în 3 pași', kind: 'bw', m: 'rep', muscle: 'frânare', cue: 'Oprești cu șoldul jos, nu cu genunchiul întins.' },
  shuffle: { only: 1, reg: 'lo', name: 'Lateral Shuffle 4–5 m, stop în gardă', kind: 'bw', m: 'rep', muscle: 'agilitate', cue: 'Te oprești dintr-un pas, șoldul jos.' },
  proAg: { only: 1, jump: 1, reg: 'lo', name: '5-10-5', kind: 'bw', m: 's', muscle: 'agilitate', cue: '5 m la dreapta, 10 m la stânga, 5 m înapoi. Atingi linia cu mâna, șoldul jos la fiecare întoarcere. Notezi timpul.' },
  reactCut: { only: 1, jump: 1, reg: 'lo', name: 'Reacție cu 2–3 variante', kind: 'bw', m: 'sec', muscle: 'agilitate', cue: 'Partenerul arată direcția în ultima clipă, tu pleci.' },
  mirrorG: { only: 1, reg: 'lo', name: 'Oglinda, cu partener', kind: 'bw', m: 'sec', muscle: 'agilitate', cue: 'Ții distanța de un jab în timp ce el se mișcă liber.' },
  pivotOut: { only: 1, reg: 'lo', name: 'Intrare oprită, apoi pivot', kind: 'bw', m: 'sec', muscle: 'agilitate', cue: 'El intră, tu îl oprești cu jab sau teep și ieși în unghi.' },
};

/* The movement key (Viada, ch. 9): the four tiers and the patterns a lift can be swapped within. */
export const TIER = { p: 'Primar', s: 'Secundar', b: 'Sprijinit', f: 'Izolat' };
export const GRP = { carry: 'Cărat', hinge: 'Șold (hinge)', knee: 'Genunchi (împins jos)', pushU: 'Împins sus', pullU: 'Tras sus', tri: 'Triceps', bi: 'Biceps', delt: 'Umeri', quad: 'Cvadricepși', ham: 'Femurali, fesieri', calf: 'Gambe', core: 'Abdomen' };
/** What a slot may become: the same pattern; a heavy slot (training max) only to a primary or braced lift. */
export function swapOptions(id, heavy) {
  const g = EX[id]?.grp; if (!g || EX[id].only) return [];
  return Object.keys(EX).filter((k) => k !== id && !EX[k].only && EX[k].grp === g && (!heavy || EX[k].tier === 'p' || EX[k].tier === 'b'));
}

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
  sprint: { name: 'Sprints', short: 'Sprint', rpe: 9, levels: [{ n: 12, work: 8, rest: 60 }, { n: 12, work: 10, rest: 90 }, { n: 13, work: 10, rest: 90 }, { n: 15, work: 10, rest: 90 }],
    how: 'Pornire din oprire, 100% din prima secundă. Pauză completă: dacă puterea scade mult, te oprești.' },
  ana: { name: 'Anaerobic Intervals', short: 'AnA', rpe: 9, pct: [1.1, 1.15], levels: [{ n: 6, work: 45, rest: 240 }, { n: 6, work: 60, rest: 270 }, { n: 6, work: 90, rest: 300 }],
    how: 'Fiecare interval pornește la 110% din prag și urcă spre 125–130% până la final, apoi 4–6 min foarte ușor. Nivelurile cărții: 45 s, 1 min, 1 min 30 s.' },
  mlss: { name: 'MLSS+', short: 'MLSS+', rpe: 8, levels: [{ n: 6, sets: 1 }, { n: 8, sets: 2 }, { n: 12, sets: 3 }],
    how: 'Runde de 2 min: 15 s la 130%, 45 s la 105%, 60 s ușor (VT1). Înveți să revii din vârfuri de efort, ca între schimburile de lovituri.' },
  nt: { name: 'Near Threshold', short: 'NT', rpe: 7, pct: [0.9, 0.94], levels: [{ n: 4, work: 360, rest: 180 }, { n: 6, work: 360, rest: 180 }, { n: 8, work: 360, rest: 180 }, { n: 10, work: 360, rest: 180 }],
    how: 'Sub prag (90–94%), pauza cât jumătate din interval (cartea: 4, 6, apoi 10 × 1200 m la 90%). Ultimul interval la fel ca primul.' },
  z2: { name: 'Zone 2 (VT1)', short: 'Zone 2', levels: [{ min: 30 }, { min: 50 }, { min: 85 }],
    how: 'Poți vorbi în propoziții. Te oprești dacă pulsul urcă cu 10% la același wattaj (5% dacă mâine e sesiune-cheie).' },
  lsd: { name: 'Long Slow Distance', short: 'LSD', levels: [{ min: 45 }, { min: 60 }, { min: 90 }],
    how: 'Lung și ușor. Exersezi să estimezi ritmul și distanța. Ziua cu impact pe sol a săptămânii.' },
  // the contest program's sessions: their dose comes from js/data/m2.js, not from levels
  pace: { name: 'Ritmul probei', short: 'Ritm', rpe: 8, how: 'Ritmul e fix, crește doar distanța. Te oprești la prima repetare care iese cu 2 s mai lentă.' },
  vo2: { name: 'Intervale pe bicicletă', short: 'VO2', rpe: 9, how: 'Primul interval trebuie să pară prea ușor. La cel puțin 3 ore după sală.' },
  erg: { name: 'Rower', short: 'Rower', rpe: 8, how: 'Picioarele împing primele, brațele trag ultimele. Același ritm de la prima repetare la ultima.' },
};
// the rower and the AirBike are only at the gym (mornings); evening cardio is done at home, on the stationary bike
export const MACHINES = {
  air: { name: 'AirBike', power: true },
  row: { name: 'Rower', power: true },
  bike: { name: 'Stationary Bike', power: true },
  run: { name: 'Running', power: false },
  walk: { name: 'Incline Walk / Hill Hike', power: false },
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
  { n: 1, name: 'Fundație', focus: 'Pornești controlat: cardio la nivelurile din tabelul cărții, forța pe valuri 85 → 92%, calibrezi TM-urile și pragurile. Volumul crește cu cel mult 5–10% pe săptămână (p223).' },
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
  // "hard hard, easy easy": the book's All Rounder keeps each session at one level all year and moves the
  // thresholds instead (the FTP and the paces rise on their own)
  if (ph.deload) return { sprint: 0, ana: null, mlss: 0, nt: 0, z2: 0, lsd: 0 };
  return { sprint: 0, ana: 0, mlss: 1, nt: 1, z2: 0, lsd: 1 };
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
    ? { label: 'Kickboxing · Sparring', rounds: ph.block === 1 ? 4 : 6, work: 180, rest: 60, rpe: '8', min: 60, restrict: fp.spar,
      how: ['10 min încălzire, footwork în afara distanței lui', `2 reprize de sparring cu restricții (${fp.theme.toLowerCase()})`, `${ph.block === 1 ? 2 : 4} reprize de sparring liber la ~80%, cu combinațiile săptămânii`, '3 min lucru / 1 min pauză'] }
    : { label: 'Kickboxing · Technique', rounds: ph.deload ? 4 : 6, work: 180, rest: 60, rpe: '7', min: ph.deload ? 45 : 60,
      how: ['10 min footwork: intri și ieși din distanța jab-ului, pivoți pe unghi', 'Reprize la sac sau palmare: o combinație pe repriză (cronometrul ți-o arată), la viteză maximă, revii în gardă', 'Ultima repriză: liber, alegi tu combinațiile', 'Fără circuite de epuizare la final'] }) });
  const lifts = (label, list, rest) => ({ type: 'lifts', key: 'lifts', label, list, rest });
  const bw = (...ids) => ({ type: 'bw', key: 'bw', ids });
  const drills = (kind, min) => ({ type: 'drills', key: `d-${kind}`, kind, min });
  const clean = (a) => a.filter(Boolean);
  const sprintLv = lv.sprint;
  return {
    mon: { title: 'Speed · Lower Strength', keystone: true, focus: 'Sprinturi și pliometrie proaspete, apoi forță maximă pe lanțul posterior. Seara intervale anaerobe.',
      am: [drills('speed', 10), cardio('sprint', 'air', { level: sprintLv }), lifts('Forță · jos (șold)', [
        S('trapDl', { ...me, tm: true }),
        hyp('backExt', 8, 12, { ss: 'A' }), hyp('legPress', 8, 12, { ss: 'A' }),
        hyp('hamCurl', 10, 12),
        hyp('calfSeat', 15, 20),
        S('slLegPress', { type: 'de', sets: ph.deload ? 2 : 4, min: 4, max: 6, rpe: 7 }),
      ], 180), bw('pullup', 'situp')],
      pm: clean([cardio('ana', 'bike')]) },
    tue: { title: 'Upper Push · Kickboxing', focus: 'Împins greu și exploziv dimineața. Seara tehnică de kickboxing.',
      am: [lifts('Forță · sus (împins)', [
        S('pushPress', { ...me, tm: true }),
        S('chestPress', { ...de, tm: true }),
        hyp('inclineHammer', 8, 12),
        hyp('biCurl', 10, 12, { ss: 'A' }), hyp('triPush', 10, 12, { ss: 'A' }),
        hyp('cableLat', 12, 15),
      ], 150), bw('pushup')],
      pm: clean([fight('tech')]) },
    wed: { title: 'Agility · Zone 2', focus: 'Zi ușoară înaintea sparring-ului: agilitate, abdomen și mobilitate dimineața, Zona 2 seara.',
      am: [drills('agility', 15), bw('squatBw', 'situp'), { type: 'mobility', key: 'mob', min: 10 }],
      pm: clean([cardio('z2', 'auto')]) },
    thu: { title: 'Upper Pull · Sparring', keystone: true, focus: 'Spate și brațe dimineața. Seara sparring: sesiunea-cheie a săptămânii, o faci odihnit.',
      am: [lifts('Forță · sus (tras)', [
        S('machRow', { ...me, tm: true }),
        hyp('nLatPull', 8, 12),
        hyp('inclineCurl', 10, 12, { ss: 'A' }), hyp('triRope', 10, 12, { ss: 'A' }),
        hyp('rearDelt', 12, 15),
      ], 150), bw('pullup')],
      pm: clean([fight('spar')]) },
    fri: { title: 'Lower Strength · Threshold', focus: 'Forță maximă pe Hack Squat și hipertrofie dimineața. Seara intervale aproape de prag sau MLSS+, alternativ.',
      am: [lifts('Forță · jos (genunchi)', [
        S('hackSquat', { ...me, tm: true }),
        hyp('hipThrust', 8, 12, { ss: 'A' }), hyp('legPress', 10, 12, { ss: 'A' }),
        hyp('legExt', 10, 15),
        hyp('calfBb', 8, 12),
        S('bulgSplit', { type: 'skill', sets: ph.deload ? 2 : 3, min: 5, max: 8, rpe: 7 }),
      ], 180), bw('pushup', 'situp')],
      pm: clean([ph.week % 2 ? cardio('nt', 'bike') : cardio('mlss', 'bike')]) },
    sat: { title: 'Long Run', focus: 'Alergare ușoară și lungă, continuă, la pas de conversație. În primul bloc pornești de la 30 de minute; apoi minutele din tabelul cărții.',
      am: [bw('squatBw')],
      pm: clean([cardio('lsd', 'auto')]) },
    sun: { title: 'Rest Day', rest: true, focus: 'Fără antrenament: somn, mâncare, mobilitate ușoară dacă vrei.',
      am: [{ type: 'recovery', key: 'rec', items: ['walk', 'flow', 'stretch', 'roll', 'breath'] }], pm: [] },
  };
}

/* ───────── The book's Selection program (ch. 10), for military selection: carries, sprints from different starts,
   long runs that practise pace and distance. Squat and sled swapped out; the rucks are VT1 walks and runs, as the
   athlete does not ruck. ───────── */
export function buildSelection(ph) {
  const me = meScheme(ph.wib, ph.deload); const de = deScheme(ph.wib, ph.deload);
  const skill = { type: 'skill', sets: 3, reps: 3, pct: 0.75, rpe: 6 };
  const hs = ph.deload ? 2 : 3;
  const hyp = (id, min, max, x = {}) => S(id, { type: 'hyp', sets: hs, min, max, rpe: 9, ...x });
  const carry = (id, x = {}) => S(id, { type: 'de', sets: ph.deload ? 3 : 4, min: 2, max: 3, rpe: 7, ...x });
  const lv = cardioLevels(ph); const lvl = (k) => (ph.deload ? 0 : lv[k] ?? 0);
  const cardio = (kind, machine, x = {}) => ({ type: 'cardio', key: `c-${kind}`, kind, machine, level: lvl(kind), ...x });
  const lifts = (label, list, rest) => ({ type: 'lifts', key: 'lifts', label, list, rest });
  const bw = (...ids) => ({ type: 'bw', key: 'bw', ids });
  const drills = (kind, min) => ({ type: 'drills', key: `d-${kind}`, kind, min });
  return {
    mon: { title: 'Carry · Lower Strength', keystone: true, focus: 'Sprinturi din poziții diferite proaspete, apoi forță pe picioare și cărat.',
      am: [drills('speed', 10), cardio('sprint', 'air', { level: ph.deload ? 0 : 1, starts: true }), lifts('Cărat și jos', [
        S('trapDl', { ...skill, tm: true }), S('hackSquat', { ...(ph.deload ? skill : me), tm: true }),
        S('splitSquat', { type: 'de', sets: ph.deload ? 2 : 4, min: 4, max: 6, rpe: 7 }), carry('farmer'), hyp('hamCurl', 8, 12),
      ], 180)], pm: [] },
    tue: { title: 'Upper Strength · Capacity', focus: 'Împins și tras grele, superset cu greutatea corpului, cărat. Seara mers alert în pantă (VT1).',
      am: [lifts('Sus: forță și capacitate', [
        S('pushPress', { ...(ph.deload ? skill : me), tm: true }), S('machRow', { ...(ph.deload ? skill : me), tm: true }), carry('suitcase'),
      ], 150), bw('pullup', 'pushup')],
      pm: [cardio('z2', 'walk', { level: 0 })] },
    wed: { title: 'Accessory · Plyometrics', focus: 'Sesiune scurtă: șold tehnic, efort dinamic, abdomen și agilitate. Seara prag.',
      am: [drills('agility', 12), lifts('Accesorii', [S('kbSwing', { type: 'de', sets: 4, min: 8, max: 10, rpe: 7 }), S('rdl', { type: 'skill', sets: 3, min: 5, max: 8, rpe: 7 })], 120), bw('situp')],
      pm: [ph.deload ? cardio('mlss', 'bike', { level: 0 }) : cardio('nt', 'bike')] },
    thu: { title: 'Kickboxing Technique', focus: 'Ziua fără forță din Selection. Tehnică de luptă seara, fără epuizare.',
      am: [{ type: 'mobility', key: 'mob', min: 15 }],
      pm: [{ type: 'fight', key: 'f-tech', kind: 'tech', label: 'Kickboxing · Technique', rounds: 5, work: 180, rest: 60, rpe: '7', min: 50, theme: fightPlan(ph).theme, goal: fightPlan(ph).goal, combos: fightPlan(ph).combos,
        how: ['10 min footwork', 'Reprize la sac: o combinație pe repriză', 'Fără circuite de epuizare'] }] },
    fri: { title: 'Lower Hinge · Capacity', focus: 'Ridicare grea de jos, cărat cu sacul, hipertrofie. Seara Zona 2.',
      am: [drills('speed', 8), lifts('Șold și capacitate', [
        S('trapDl', { ...(ph.deload ? de : me), tm: true }), S('backExt', { type: 'de', sets: 4, min: 6, max: 8, rpe: 7 }), carry('sandbag'),
        hyp('legPress', 8, 12, { ss: 'A' }), hyp('machBackExt', 10, 12, { ss: 'A' }),
      ], 180)],
      pm: [cardio('z2', 'auto', { level: 0 })] },
    sat: { title: 'Long Run', focus: 'Alergare lungă ușoară, continuă. Exersezi estimarea ritmului și a distanței: ghicești, apoi verifici pe ceas.',
      am: [], pm: [cardio('lsd', 'auto', { level: ph.deload ? 0 : 1 })] },
    sun: { title: 'Rest Day', rest: true, focus: 'Fără antrenament: somn, mâncare, mobilitate ușoară dacă vrei.',
      am: [{ type: 'recovery', key: 'rec', items: ['walk', 'flow', 'stretch', 'roll', 'breath'] }], pm: [] },
  };
}

/* ───────── The Runner (ch. 10): the pivot program for a month before a running race. Lifting supports the
   running: plyometrics and dynamic balance first, then short strength. ───────── */
export function buildRunner(ph) {
  const skill = { type: 'skill', sets: 2, min: 4, max: 6, rpe: 7 };
  const hyp = (id, min, max, x = {}) => S(id, { type: 'hyp', sets: 2, min, max, rpe: 8, ...x });
  const lv = cardioLevels(ph); const lvl = (k, d = 1) => (ph.deload ? 0 : Math.min(d, lv[k] ?? 0));
  const cardio = (kind, machine, x = {}) => ({ type: 'cardio', key: `c-${kind}`, kind, machine, level: lvl(kind), ...x });
  const lifts = (label, list, rest) => ({ type: 'lifts', key: 'lifts', label, list, rest });
  const drills = (kind, min) => ({ type: 'drills', key: `d-${kind}`, kind, min });
  return {
    mon: { title: 'MLSS+', focus: 'Sesiune scurtă de prag cu vârfuri.', am: [], pm: [cardio('mlss', 'auto')] },
    tue: { title: 'Balance · Power', focus: 'Două exerciții de pliometrie, apoi picioare pe un picior, tehnic și rapid. Seara Zona 2.',
      am: [drills('speed', 12), lifts('Echilibru dinamic', [S('bulgSplit', skill), S('slLegPress', { type: 'de', sets: 3, min: 4, max: 6, rpe: 7 }), S('rdl', { type: 'de', sets: 3, min: 5, max: 6, rpe: 7 })], 120)],
      pm: [cardio('z2', 'auto')] },
    wed: { title: 'Upper Body · Double Threshold', keystone: true, focus: 'Două sesiuni scurte de prag (~30 min fiecare), dimineața și seara: calitate, nu volum.',
      am: [drills('agility', 8), cardio('nt', 'auto', { level: 0 }), lifts('Sus și abdomen', [hyp('seatedDb', 8, 10, { ss: 'A' }), hyp('krocRow', 8, 10, { ss: 'A' }), hyp('chestPress', 8, 12, { ss: 'B' }), hyp('nLatPull', 8, 12, { ss: 'B' })], 90), { type: 'bw', key: 'bw', ids: ['situp'] }],
      pm: [cardio('nt', 'bike', { level: 0 })] },
    thu: { title: 'Zone 2 · Technique', focus: 'Alergare ușoară; seara kickboxing tehnic, scurt.',
      am: [cardio('z2', 'auto')], pm: [{ type: 'fight', key: 'f-tech', kind: 'tech', label: 'Kickboxing · Technique', rounds: 4, work: 180, rest: 60, rpe: '6', min: 40, theme: fightPlan(ph).theme, goal: fightPlan(ph).goal, combos: fightPlan(ph).combos.slice(0, 3), how: ['Doar tehnică, fără sparring în luna de alergare'] }] },
    fri: { title: 'Full Body', focus: 'Pliometrie, picioare tehnic în superset, apoi brațe și umeri.',
      am: [drills('speed', 10), lifts('Corp întreg', [S('splitSquat', { ...skill, ss: 'A' }), S('backExt', { ...skill, ss: 'A' }), hyp('cableLat', 12, 15, { ss: 'B' }), hyp('rearDelt', 12, 15, { ss: 'B' })], 90)], pm: [] },
    sat: { title: 'Long Run', focus: 'Efortul lung al săptămânii, ușor.', am: [], pm: [cardio('lsd', 'auto', { level: ph.deload ? 0 : 2 })] },
    sun: { title: 'Rest Day', rest: true, focus: 'Fără antrenament.', am: [{ type: 'recovery', key: 'rec', items: ['walk', 'flow', 'stretch', 'roll', 'breath'] }], pm: [] },
  };
}
export const PROGRAMS = {
  allround: { name: 'The All Rounder', short: 'All Rounder', lead: 'Pentru progres peste tot: forță, masă, viteză, anduranță și luptă. Programul de bază, tot anul.', build: buildWeek },
  selection: { name: 'Selection', short: 'Selection', lead: 'Pentru selecții militare: cărat, sprinturi din poziții diferite, alergare lungă cu estimarea ritmului, circuite de cărat aproape de selecție.', build: buildSelection },
  runner: { name: 'The Runner (pivot)', short: 'The Runner', lead: 'O lună înaintea unei curse de alergare: alergarea pe primul loc, forța doar o susține.', build: buildRunner },
};
/* The contest program is not one of the book's weeks: js/engine/m2.js builds its days from the contest date. */
export const M2_PROGRAM = { name: 'Programul de 2 metri', short: '2 metri', lead: 'Concursul de probe fizice întâi, apoi restul anului: forță, viteză, luptă. Se așază pe turele tale și pornește de la ultimele tale teste.' };
export const buildProgram = (ph, id) => (PROGRAMS[id] || PROGRAMS.allround).build(ph);

/** The easy day that replaces a hard one when the morning heart rate is up two days running. */
export const EASY_DAY = { title: 'Easy Zone 2', easy: true, focus: 'Pulsul de dimineață e crescut două zile la rând: corpul nu s-a refăcut. Azi doar Zona 2 pe bicicletă.',
  am: [], pm: [{ type: 'cardio', key: 'c-z2', kind: 'z2', machine: 'bike', level: 0 }] };

export const RULES = [
  ['Ordinea zilei', 'viteza, pliometria și tehnica primele, cât ești proaspăt; forța înainte de cardio; Zona 2 ultima (p209–217).'],
  ['Dimineața și seara', 'forța dimineața, kickboxing-ul și cardio seara, la 6–8 ore și o masă distanță (p214).'],
  ['Forța', 'efort maxim (ME) pe valuri de 4 săptămâni 85 → 88 → 92% din TM, efort dinamic (DE) la 70–76% cu viteză maximă, niciodată până la grind. TM-ul crește la începutul blocului doar dacă ai făcut toate seriile la RPE-ul țintă (p165–166).'],
  ['Hipertrofia', '8–12 serii pe grupă pe săptămână, la 1–2 repetări în rezervă, pe aparate. Întâi repetări, apoi greutate (p129–130).'],
  ['Cardio', 'tot spectrul: sprinturi, intervale anaerobe, MLSS+, aproape de prag, Zona 2 și efort lung. Ce e greu să fie greu, ce e ușor să fie ușor (p445). Pragul pe fiecare aparat crește singur când intervalele devin ușoare.'],
  ['Pliometria', 'întâi viteza picioarelor și echilibrul, apoi sărituri mici, apoi sărituri dinamice (p133–134). Urci un nivel după 4 săptămâni fără dureri; o durere te duce înapoi la viteza picioarelor.'],
  ['Potențarea', 'ce e exploziv se face primul, proaspăt; dacă vrei potențare după forță: 2–3 serii de 5–6 la ~80%, apoi 6–8 minute pauză înainte de sprint sau aruncări.'],
  ['Calitatea seriei', 'la efort maxim și dinamic, oprești exercițiul când viteza sau forma cad, chiar dacă mai erau serii. Oboseala nu e scopul la forță; la hipertrofie, da.'],
  ['Greutatea corporală', 'fiecare săptămână are un nivel la flotări, tracțiuni, abdomene și genuflexiuni. Seriile sunt la 55–70% din nivel, fără cedare. În săptămânile 4, 8, 12 și 16 verifici maximul, iar ritmul de creștere se ajustează după rezultat.'],
  ['Descărcarea', 'săptămânile 4, 8, 12, 16: SKILL în loc de ME, mai puține serii, cardio la nivelul 1 (p444).'],
  ['Volumul', 'nicio categorie nu crește cu mai mult de 5–10% pe săptămână (p223).'],
  ['Pulsul de dimineață', 'dacă e cu cel puțin 5 bpm peste media ta pe 7 zile două dimineți la rând, ziua grea devine Zona 2 ușoară.'],
  ['Alergarea', 'un sport nou se începe de unde ești: minutele dintr-o categorie cresc cu mai puțin de 10% pe săptămână. Creșterile prea rapide sunt cea mai des întâlnită cauză de eșec a unui program hibrid.'],
  ['Bugetul săptămânii', 'Viada urmărește 5 găleți: minute sub VT1, minute aproape de prag, minute peste prag, serii de intensitate mare și repetări eficiente de hipertrofie. Niciuna nu crește cu peste 10% pe săptămână.'],
  ['Ordinea în sesiune', 'încălzire doar cât trebuie; tehnica și ce e exploziv primele; apoi ce ajută direct tehnica; abdomenul după exercițiul principal, înaintea izolărilor; cardio ușor ultimul. Când forma se strică, te oprești.'],
  ['Cardio după picioare', 'Zona 2 făcută după o zi grea de picioare poate fi cu ~⅓ mai scurtă: mușchiul obosit face aceeași adaptare cu mai puțin volum.'],
  ['Doza de forță', 'fiecare mișcare de cel puțin 2 ori pe săptămână: o zi grea (4–6 repetări peste 90%) și una de viteză (15–20 de repetări la 70–85%). Dacă tolerezi mai mult, adaugi serii de viteză și grele în raport de 3 la 1.'],
  ['Hipertrofia, socoteala', 'o serie la 1 repetare în rezervă are ~4 repetări eficiente. Ținta: 32–48 pe grupă pe săptămână, maximum 70–80. 6–8 serii pe sesiune, 8–10 repetări.'],
  ['Menținerea', 'când crește alt sport (o cursă, o selecție), ~⅓ din volumul de forță, o dată pe săptămână, ajunge ca să păstrezi; viteza și tehnica rămân.'],
  ['Accidentările', 'dacă alergarea doare, schimbi pe bicicletă sau rower: aceeași inimă, alt impact.'],
  ['Greul greu, ușorul ușor', 'nivelul fiecărei sesiuni de cardio rămâne cel din tabel; progresul vine din praguri (wați și ritmuri), nu din mai multe intervale sau minute.'],
  ['Pliometria', 'cel mult 3–4 exerciții pe zi, din trei familii: sărituri și skipping, contact cu solul, viteza picioarelor. La mijlocul săptămânii 1–3, schimbate de la o săptămână la alta.'],
  ['Masă și forță', 'aparatele și exercițiile sprijinite pentru masă musculară, exercițiile compuse pentru forță.'],
];

/* What HYBRID adds on top of the book: thresholds and schedules the book leaves open. Shown apart, so nothing
   here passes for Viada's words. */
export const ADDED = [
  ['Săptămâna ușoară', 'propusă la două semne de oboseală; pragurile sunt ale aplicației.'],
  ['Taperul', 'ultimele 7 zile dinaintea unui test devin descărcare.'],
  ['Medley-ul', 'în ultimele 6 săptămâni dinaintea unei selecții, miercuri primește un circuit de cărat. Cartea spune doar „aproape de selecție”.'],
];

export const SOURCE = 'Alex Viada, „The Ultimate Hybrid Athlete” (2025): programele „The All Rounder” (p443–446), „Selection” și „The Runner”, pivotul „The Speed Solution” (p447–450), regulile din capitolele 4–5 și pretestele din capitolul 8. Adaptat pentru tine: Hack Squat în loc de genuflexiuni cu bara, aparat de piept în loc de împins cu bara, pushdown în loc de skull crushers, fără sanie.';
