// HYBRID: three of the book's programs (All Rounder by default, Selection, The Runner pivot), built from Alex Viada, "The Ultimate Hybrid Athlete" (2025).
// Base: "The All Rounder" (p443–446); speed pivot from "The Speed Solution" (p447–450); rules from ch. 4–5.
// Athlete restrictions: no barbell squats, no bench press, no skull crushers, no landings while knees hurt
// or at 120 kg and above, dumbbells up to 30 kg, no sled. Running at any weight since 2026-12-14 (the athlete's
// choice), entered as run/walk the way Viada asks a big athlete to start a new sport: small, then 10% a week.
// Strength and plyometrics in the morning, fighting and cardio in the evening (the athlete's choice).

export const LAND_MAX_KG = 120;
export const DB_MAX_KG = 30;

// kind: bb barbell, db dumbbells (kg per hand), mc machine, cb cable, bw bodyweight reps
export const EX = {
  trapDl: { grp: 'hinge', tier: 'p', reg: 'lo', name: 'Trap Bar Deadlift', kind: 'bb', inc: 5, muscle: 'lanț posterior', cue: 'Mânerele înalte, stai în centrul barei. Spatele neutru, împingi podeaua cu picioarele, termini cu fesierii strânși. Fără grind.' },
  hackSquat: { grp: 'knee', tier: 'b', reg: 'lo', name: 'Hack Squat', kind: 'mc', inc: 5, muscle: 'cvadricepși', cue: 'Picioarele la lățimea umerilor, genunchii pe direcția vârfurilor. Coboară adânc și controlat, spatele lipit de spătar.' },
  pushPress: { grp: 'pushU', tier: 'p', reg: 'up', name: 'Push Press', kind: 'bb', inc: 2.5, muscle: 'umeri, putere', cue: 'Mic dip din genunchi, extensie explozivă, bara urcă deasupra mijlocului tălpii. Coborâre controlată pe clavicule.' },
  machRow: { grp: 'pullU', tier: 'b', reg: 'up', name: 'Ramat la aparat cu pieptul sprijinit', kind: 'mc', inc: 5, muscle: 'spate', cue: 'Pieptul lipit de suport. Trage cu coatele spre șolduri, pauză 1 s sus, coborâre controlată. Fără smucituri.' },
  chestPress: { grp: 'pushU', tier: 'b', reg: 'up', name: 'Machine Chest Press', kind: 'mc', inc: 5, muscle: 'piept', cue: 'În locul împinsului la piept. Coborâre controlată, împins cât mai rapid; când viteza scade vizibil, oprești seria.' },
  slLegPress: { grp: 'knee', tier: 'b', reg: 'lo', name: 'Leg Press pe un picior', kind: 'mc', inc: 5, muscle: 'picioare, unilateral', cue: 'Un picior pe mijlocul platformei. Coborâre controlată, împins exploziv, fără să blochezi genunchiul.' },
  backExt: { grp: 'hinge', tier: 'b', reg: 'lo', name: 'Extensii lombare la 45°', kind: 'db', inc: 2, muscle: 'femurali, fesieri, lombari', cue: 'Șoldurile pe pernă, cobori din șold cu spatele neutru, urci strângând fesierii. Greutatea: o gantera la piept.' },
  legPress: { grp: 'knee', tier: 'b', reg: 'lo', name: 'Leg Press', kind: 'mc', inc: 10, muscle: 'picioare', cue: 'Bazinul rămâne lipit de spătar jos. Nu bloca genunchii sus.' },
  hamCurl: { grp: 'ham', tier: 'f', reg: 'lo', name: 'Hamstring Curl', kind: 'mc', inc: 2.5, muscle: 'femurali', cue: 'Fără să ridici șoldurile, coborâre în 2–3 s.' },
  hipThrust: { grp: 'ham', tier: 'f', reg: 'lo', name: 'Hip Thrust', kind: 'bb', inc: 5, muscle: 'fesieri', cue: 'Bărbia în piept, bazinul retrovertit sus, pauză 1 s.' },
  legExt: { grp: 'quad', tier: 'f', reg: 'lo', name: 'Leg Extension', kind: 'mc', inc: 5, muscle: 'cvadricepși', cue: 'Extensie completă, pauză 1 s sus, coborâre în 2–3 s.' },
  bulgSplit: { grp: 'knee', tier: 's', reg: 'lo', name: 'Fandare bulgară cu gantere', kind: 'db', inc: 2, muscle: 'picioare, echilibru', cue: 'Piciorul din spate pe bancă. Coborâre controlată în 3 s, trunchiul ușor înclinat, urcare din călcâiul din față.' },
  inclineHammer: { grp: 'pushU', tier: 'b', reg: 'up', name: 'Incline Chest Press (aparat)', kind: 'mc', inc: 5, muscle: 'piept sus', cue: 'Spatele lipit de spătar, omoplații strânși. Coboară până simți întinderea, împinge fără să blochezi coatele.' },
  cableLat: { grp: 'delt', tier: 'f', reg: 'up', name: 'Ridicări laterale la cablu', kind: 'cb', inc: 2.5, muscle: 'umeri', cue: 'Cablul din partea opusă. Ridică în lateral până la nivelul umărului, coborâre în 2 s.' },
  biCurl: { grp: 'bi', tier: 'f', reg: 'up', name: 'Bicep Curl cu gantere', kind: 'db', inc: 1, muscle: 'biceps', cue: 'Coatele fixe, supinație sus, coborâre în 2–3 s.' },
  triPush: { grp: 'tri', tier: 'f', reg: 'up', name: 'Tricep Pushdown', kind: 'cb', inc: 2.5, muscle: 'triceps', cue: 'Coatele lipite de corp, extensie completă, revenire lentă.' },
  nLatPull: { grp: 'pullU', tier: 'b', reg: 'up', name: 'Lat Pulldown priză neutră', kind: 'cb', inc: 2.5, muscle: 'spate', cue: 'Pieptul sus, coatele spre buzunare, urcare controlată până la întinderea completă.' },
  inclineCurl: { grp: 'bi', tier: 'f', reg: 'up', name: 'Incline Dumbbell Curl', kind: 'db', inc: 1, muscle: 'biceps', cue: 'Banca la 45–60°, brațele atârnă în spatele corpului. Coborâre în 3 s.' },
  triRope: { grp: 'tri', tier: 'f', reg: 'up', name: 'Tricep Rope Pushdown', kind: 'cb', inc: 2.5, muscle: 'triceps', cue: 'Desfaci frânghia jos și ții 1 s.' },
  rearDelt: { grp: 'delt', tier: 'f', reg: 'up', name: 'Rear Delt Fly la cablu', kind: 'cb', inc: 2.5, muscle: 'umeri spate', cue: 'Brațele aproape întinse, deschizi în lateral la nivelul umerilor, fără să ridici umerii spre urechi.' },
  pushup: { reg: 'up', name: 'Flotări', kind: 'bw', muscle: 'piept, triceps', cue: 'Corp rigid, pieptul atinge solul, coatele la ~45°. O repetare urâtă nu se numără.' },
  situp: { reg: 'up', name: 'Abdomene (sit-ups)', kind: 'bw', muscle: 'abdomen', cue: 'Tălpile pe sol, urci vertebră cu vertebră, fără să tragi de gât.' },
  pullup: { reg: 'up', name: 'Tracțiuni', kind: 'bw', muscle: 'spate, biceps', cue: 'Din atârnare completă, bărbia peste bară, fără balans.' },
  squatBw: { reg: 'lo', name: 'Genuflexiuni (greutatea corpului)', kind: 'bw', muscle: 'picioare', cue: 'Călcâiele pe sol, genunchii pe direcția vârfurilor, coborâre până unde genunchii nu dor.' },
  // Calves (2026-12-14, the athlete asked what Viada says): the book lists freestanding barbell calf raises among
  // the secondary lower lifts (p336) and seated calf raises among the focused ones (p339), loaded and in sets.
  calfBb: { grp: 'calf', tier: 's', reg: 'lo', name: 'Ridicări pe vârfuri în picioare, cu bara', kind: 'bb', inc: 5, muscle: 'gambe', cue: 'Bara pe spate, fără sprijin. Urci complet pe vârfuri, ții 1 s sus, cobori în 2–3 s până la călcâie. Fără să sari.' },
  calfDb: { grp: 'calf', tier: 's', reg: 'lo', name: 'Ridicări pe vârfuri pe treaptă, cu gantera', kind: 'db', inc: 2, muscle: 'gambe', cue: 'Vârful pe treaptă, mâna liberă pe perete. Cobori 3 s sub nivelul treptei, ții 1 s jos, urci exploziv. Greutatea: gantera la șold.' },
  calfSeat: { grp: 'calf', tier: 'f', reg: 'lo', name: 'Ridicări pe vârfuri din șezut', kind: 'mc', inc: 5, muscle: 'gambe (solear)', cue: 'Genunchii la 90°, greutatea pe coapse. Cobori complet, ții 1 s jos, urci până sus. Lucrează solearul, mușchiul care duce alergarea.' },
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
  dl: { grp: 'hinge', tier: 'p', reg: 'lo', name: 'Deadlift (îndreptări)', kind: 'bb', inc: 5, muscle: 'lanț posterior', cue: 'Bara deasupra mijlocului tălpii, umerii puțin în fața barei. Împingi podeaua, bara rămâne lipită de picioare.' },
  sumoDl: { grp: 'hinge', tier: 'p', reg: 'lo', name: 'Deadlift sumo', kind: 'bb', inc: 5, muscle: 'fesieri, adductori, spate', cue: 'Picioarele larg, vârfurile în afară, genunchii împinși peste vârfuri. Trunchiul mai drept decât la deadlift clasic.' },
  pauseDl: { grp: 'hinge', tier: 'p', reg: 'lo', name: 'Deadlift cu pauză sub genunchi', kind: 'bb', inc: 5, muscle: 'lanț posterior, poziție', cue: 'Pauză de 2 s cu bara chiar sub genunchi, spatele neutru, apoi termini ridicarea.' },
  rdl: { grp: 'hinge', tier: 's', reg: 'lo', name: 'Romanian Deadlift', kind: 'bb', inc: 5, muscle: 'femurali, fesieri', cue: 'Genunchii ușor îndoiți și ficși, împingi șoldurile înapoi până simți întinderea în femurali, bara aproape de picioare.' },
  goodMorning: { grp: 'hinge', tier: 's', reg: 'lo', name: 'Good morning', kind: 'bb', inc: 2.5, muscle: 'femurali, lombari', cue: 'Bara pe spate, genunchii moi, apleci trunchiul din șold cu spatele neutru. Greutate mică, control total.' },
  kbSwing: { grp: 'hinge', tier: 's', reg: 'lo', name: 'Kettlebell swing', kind: 'db', inc: 2, muscle: 'fesieri, putere', cue: 'Mișcare din șold, nu din genunchi. Brațele sunt doar frânghii, fesierii trimit greutatea până la piept.' },
  revHyper: { grp: 'hinge', tier: 'b', reg: 'lo', name: 'Reverse hyper la aparat', kind: 'mc', inc: 5, muscle: 'fesieri, lombari', cue: 'Trunchiul fix pe pernă, ridici picioarele din fesieri până la orizontală, cobori controlat.' },
  machBackExt: { grp: 'hinge', tier: 'b', reg: 'lo', name: 'Extensii lombare la aparat', kind: 'mc', inc: 5, muscle: 'lombari, fesieri', cue: 'Mișcare lentă, fără să arcuiești peste linia corpului sus.' },
  leverSquat: { grp: 'knee', tier: 'b', reg: 'lo', name: 'Lever / pendulum squat', kind: 'mc', inc: 5, muscle: 'cvadricepși, fesieri', cue: 'Spatele lipit de pernă, coborâre adâncă și controlată, genunchii pe direcția vârfurilor.' },
  splitSquat: { grp: 'knee', tier: 's', reg: 'lo', name: 'Split squat cu gantere', kind: 'db', inc: 2, muscle: 'picioare, echilibru', cue: 'Ambele picioare pe sol, cobori vertical până aproape de genunchiul din spate, urci din călcâiul din față.' },
  lunge: { grp: 'knee', tier: 's', reg: 'lo', name: 'Fandări înapoi cu gantere', kind: 'db', inc: 2, muscle: 'picioare, fesieri', cue: 'Pas înapoi, cobori controlat, revii împingând din piciorul din față. Fără sărituri.' },
  milPress: { grp: 'pushU', tier: 'p', reg: 'up', name: 'Military press', kind: 'bb', inc: 2.5, muscle: 'umeri, triceps', cue: 'Fesierii și abdomenul strânși, fără dip din genunchi. Bara urcă pe lângă față și se termină deasupra capului.' },
  smithPress: { grp: 'pushU', tier: 'b', reg: 'up', name: 'Împins înclinat la Smith', kind: 'mc', inc: 5, muscle: 'piept sus, umeri', cue: 'Banca la 30°, omoplații strânși, bara coboară spre partea de sus a pieptului.' },
  dipMach: { grp: 'pushU', tier: 'b', reg: 'up', name: 'Dip la aparat', kind: 'mc', inc: 5, muscle: 'piept, triceps', cue: 'Umerii jos, coborâre până la 90° în cot, împingi fără să blochezi brusc.' },
  seatedDb: { grp: 'pushU', tier: 's', reg: 'up', name: 'Împins cu gantere din șezut', kind: 'db', inc: 2, muscle: 'umeri', cue: 'Spătarul aproape vertical, gantere la nivelul urechilor, împingi până aproape de blocare.' },
  arnold: { grp: 'pushU', tier: 's', reg: 'up', name: 'Arnold press', kind: 'db', inc: 2, muscle: 'umeri', cue: 'Pornești cu palmele spre tine, rotești în timp ce împingi, termini cu palmele înainte.' },
  bbRow: { grp: 'pullU', tier: 'p', reg: 'up', name: 'Ramat cu bara', kind: 'bb', inc: 2.5, muscle: 'spate', cue: 'Trunchiul la ~45°, spatele neutru, tragi bara spre buric fără să ridici trunchiul.' },
  highRow: { grp: 'pullU', tier: 'b', reg: 'up', name: 'High row la aparat', kind: 'mc', inc: 5, muscle: 'spate sus', cue: 'Pieptul pe pernă, tragi coatele în jos și înapoi, pauză 1 s.' },
  latPull: { grp: 'pullU', tier: 'b', reg: 'up', name: 'Lat pulldown priză largă', kind: 'cb', inc: 2.5, muscle: 'spate', cue: 'Bara spre partea de sus a pieptului, coatele în jos, fără balans din trunchi.' },
  krocRow: { grp: 'pullU', tier: 's', reg: 'up', name: 'Ramat cu gantera, un braț', kind: 'db', inc: 2, muscle: 'spate', cue: 'Mâna liberă sprijinită, tragi gantera spre șold, coborâre completă la fiecare repetare.' },
  tbar: { grp: 'pullU', tier: 's', reg: 'up', name: 'T-bar row', kind: 'bb', inc: 2.5, muscle: 'spate', cue: 'Pieptul sus, spatele neutru, tragi mânerul spre piept fără smucituri.' },
  meadows: { grp: 'pullU', tier: 's', reg: 'up', name: 'Meadows row', kind: 'bb', inc: 2.5, muscle: 'spate', cue: 'Capătul barei prins lateral, tragi cu cotul sus și în afară.' },
  dbPullover: { grp: 'pullU', tier: 's', reg: 'up', name: 'Pullover cu gantera', kind: 'db', inc: 2, muscle: 'dorsali, piept', cue: 'Coatele ușor îndoite și fixe, cobori gantera în spatele capului până simți întinderea.' },
  tate: { grp: 'tri', tier: 'f', reg: 'up', name: 'Tate press', kind: 'db', inc: 1, muscle: 'triceps', cue: 'Pe bancă, coatele în afară, gantere coborâte spre piept, extensie din cot.' },
  ohExt: { grp: 'tri', tier: 'f', reg: 'up', name: 'Extensii triceps peste cap cu gantera', kind: 'db', inc: 1, muscle: 'triceps', cue: 'Coatele aproape de cap, cobori gantera în spate, extensie completă.' },
  preacher: { grp: 'bi', tier: 'f', reg: 'up', name: 'Preacher curl', kind: 'mc', inc: 2.5, muscle: 'biceps', cue: 'Brațele lipite de pernă, coborâre completă în 3 s.' },
  spider: { grp: 'bi', tier: 'f', reg: 'up', name: 'Spider curl', kind: 'db', inc: 1, muscle: 'biceps', cue: 'Pieptul pe banca înclinată, brațele atârnă vertical, ridici fără să miști coatele.' },
  dragCurl: { grp: 'bi', tier: 'f', reg: 'up', name: 'Drag curl cu gantere', kind: 'db', inc: 1, muscle: 'biceps', cue: 'Coatele merg înapoi, ganterele urcă lipite de corp.' },
  dbLat: { grp: 'delt', tier: 'f', reg: 'up', name: 'Ridicări laterale cu gantere', kind: 'db', inc: 1, muscle: 'umeri', cue: 'Coatele ușor îndoite, ridici până la nivelul umerilor, coborâre în 2 s.' },
  rearMach: { grp: 'delt', tier: 'f', reg: 'up', name: 'Rear delt la aparat', kind: 'mc', inc: 2.5, muscle: 'umeri spate', cue: 'Brațele aproape întinse, deschizi până în linie cu umerii.' },
  adductor: { grp: 'quad', tier: 'f', reg: 'lo', name: 'Adductor la aparat', kind: 'mc', inc: 5, muscle: 'adductori', cue: 'Închizi controlat, pauză 1 s, revii lent.' },
  sissyLeg: { grp: 'quad', tier: 'f', reg: 'lo', name: 'Leg extension pe un picior', kind: 'mc', inc: 2.5, muscle: 'cvadricepși', cue: 'Un picior pe rând, pauză 1 s sus, coborâre în 3 s.' },
  hamSeat: { grp: 'ham', tier: 'f', reg: 'lo', name: 'Hamstring curl din șezut', kind: 'mc', inc: 2.5, muscle: 'femurali', cue: 'Trunchiul ușor aplecat înainte, coborâre lentă.' },
  smithHip: { grp: 'ham', tier: 'f', reg: 'lo', name: 'Hip thrust la Smith', kind: 'mc', inc: 5, muscle: 'fesieri', cue: 'Bărbia în piept, bazinul retrovertit sus, pauză 1 s.' },
  kickback: { grp: 'ham', tier: 'f', reg: 'lo', name: 'Kickback la cablu', kind: 'cb', inc: 2.5, muscle: 'fesieri', cue: 'Trunchiul fix, împingi piciorul înapoi din fesier, fără să arcuiești spatele.' },
  // carries (Viada, ch. 9, axial loading/carry variants); repetitions are 20 m lengths, never with a sled
  farmer: { grp: 'carry', tier: 's', reg: 'lo', name: 'Farmer carry', kind: 'db', inc: 2, muscle: 'prindere, trunchi, trapez', unit: '× 20 m', cue: 'Ganterele lângă corp, umerii jos, pași scurți și rapizi. O repetare = 20 m.' },
  suitcase: { grp: 'carry', tier: 's', reg: 'lo', name: 'Suitcase carry (o mână)', kind: 'db', inc: 2, muscle: 'oblici, prindere', unit: '× 20 m', cue: 'O gantera într-o mână, trunchiul drept, nu te apleci spre ea. Schimbi mâna la fiecare 20 m.' },
  sandbag: { grp: 'carry', tier: 's', reg: 'lo', name: 'Sac de nisip la piept', kind: 'bb', inc: 5, muscle: 'trunchi, picioare, spate', unit: '× 20 m', cue: 'Sacul strâns la piept (bear hug), coatele închise, pași scurți. O repetare = 20 m.' },
};

/* The movement key (Viada, ch. 9): the four tiers and the patterns a lift can be swapped within. */
export const TIER = { p: 'Primar', s: 'Secundar', b: 'Sprijinit', f: 'Izolat' };
export const GRP = { carry: 'Cărat', hinge: 'Șold (hinge)', knee: 'Genunchi (împins jos)', pushU: 'Împins sus', pullU: 'Tras sus', tri: 'Triceps', bi: 'Biceps', delt: 'Umeri', quad: 'Cvadricepși', ham: 'Femurali, fesieri', calf: 'Gambe', core: 'Abdomen' };
/** What a slot may become: the same pattern; a heavy slot (training max) only to a primary or braced lift. */
export function swapOptions(id, heavy) {
  const g = EX[id]?.grp; if (!g) return [];
  return Object.keys(EX).filter((k) => k !== id && EX[k].grp === g && (!heavy || EX[k].tier === 'p' || EX[k].tier === 'b'));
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
  // "hard hard, easy easy": the book's All Rounder keeps each session at one level all year and moves the
  // thresholds instead (the FTP and the paces rise on their own). Only the very first block starts at level 1.
  if (ph.deload) return { sprint: 0, ana: null, mlss: 0, nt: 0, z2: 0, lsd: 0 };
  if (ph.block === 1 && ph.cycle === 1) return { sprint: 0, ana: 0, mlss: 0, nt: 0, z2: 0, lsd: 0 };
  return { sprint: 0, ana: 0, mlss: 1, nt: 1, z2: 0, lsd: 1 };
}

const S = (id, x) => ({ id, ...x });
/** Triceps, biceps and shoulders, overhead presses included: the lifts that keep Hybrid365's volume. */
export const armsOrShoulders = (id) => ['tri', 'bi', 'delt'].includes(EX[id]?.grp) || /^umeri\b/.test(EX[id]?.muscle ?? '');

/** The week for a macrocycle position ph = { cycle, block, week, wib, deload }. */
export function buildWeek(ph) {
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
  // Hybrid365's exercises with Viada's low-set dosing (the athlete, 2026-12-15): heavy lifts 3 sets without grind,
  // hypertrophy 2 hard sets at 8–10 reps inside the session cap (p129–130). Triceps, biceps and shoulders keep
  // Hybrid365's own sets and reps, outside the cap, by the athlete's choice. The deload week halves the sets.
  const h = (id, sets, min, max, main = false) => {
    const full = armsOrShoulders(id);
    const n = full ? sets : main ? 3 : 2;
    return S(id, { type: main ? 'str' : 'hyp', ...(full ? { h365: true } : {}), sets: ph.deload ? Math.max(2, Math.ceil(n / 2)) : n, min, max, rpe: main ? 8 : 9 });
  };
  const h365Lower = (calf) => [
    h('hackSquat', 4, 4, 6, true), h('legPress', 4, 6, 8, true), h('rdl', 4, 6, 8, true), h('legExt', 3, 8, 10),
    h('hipThrust', 3, 8, 10), h('hamCurl', 3, 10, 12), h(calf, 3, 12, 15),
  ];
  return {
    mon: { title: 'Speed · Lower Body', keystone: true, focus: 'Sprinturi și pliometrie proaspete, apoi Lower Body din Hybrid365: Hack Squat și RDL grele, apoi hipertrofie. Seara intervale anaerobe.',
      am: [drills('speed', 10), cardio('sprint', 'air', { level: sprintLv }), lifts('Lower Body (Hybrid365)', h365Lower('calfSeat'), 90), bw('pullup', 'situp')],
      pm: clean([cardio('ana', 'air')]) },
    tue: { title: 'Upper Strength + Power · Kickboxing', focus: 'Upper Body din Hybrid365 dimineața: Decline Press, Weighted Pull Up și Push Press grele și explozive. Seara tehnică de kickboxing.',
      am: [lifts('Upper Body · Strength + Power (Hybrid365)', [
        h('declinePress', 5, 3, 5, true), h('wPull', 4, 4, 6, true), h('hammerPress', 4, 6, 8), h('pecDeck', 4, 12, 15), h('csRow', 4, 6, 8),
        h('pushPress', 4, 3, 5, true), h('triPush', 3, 10, 12), h('bbCurl', 3, 8, 10), h('triRope', 3, 10, 12),
      ], 90), bw('pushup')],
      pm: clean([fight('tech')]) },
    wed: { title: 'Agility · Zone 2', focus: 'Zi ușoară înaintea sparring-ului: agilitate, abdomen și mobilitate dimineața, Zona 2 seara.',
      am: [drills('agility', 15), bw('squatBw', 'situp'), { type: 'mobility', key: 'mob', min: 10 }],
      pm: clean([cardio('z2', 'auto')]) },
    thu: { title: 'Upper Body · Sparring', keystone: true, focus: 'Upper Body din Hybrid365 dimineața: tracțiuni cu lest, piept, spate, umeri, brațe și abdomen. Seara sparring, sesiunea-cheie a săptămânii.',
      am: [lifts('Upper Body (Hybrid365)', [
        h('wPull', 4, 5, 8, true), h('hammerPress', 4, 6, 8), h('pecDeck', 4, 12, 15), h('csRow', 4, 8, 10), h('seatedDb', 3, 8, 10),
        h('facePull', 3, 12, 15), h('dbLat', 3, 12, 15), h('triRope', 3, 10, 12), h('altCurl', 3, 10, 12),
        h('cableCrunch', 3, 12, 15),
      ], 90), bw('pullup')],
      pm: clean([fight('spar')]) },
    fri: { title: 'Lower Body · Threshold', focus: 'Lower Body din Hybrid365 dimineața. Seara intervale aproape de prag sau MLSS+, alternativ.',
      am: [lifts('Lower Body (Hybrid365)', h365Lower('calfBb'), 90), bw('pushup', 'situp')],
      pm: clean([ph.week % 2 ? cardio('nt', 'row') : cardio('mlss', 'air')]) },
    sat: { title: 'Long Run', focus: 'Alergare ușoară și lungă. Intri în alergare cu pași mici: alternezi alergarea cu mersul, iar porțiunile alergate cresc la 2 săptămâni fără dureri.',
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
      pm: [ph.deload ? cardio('mlss', 'row', { level: 0 }) : cardio('nt', 'row')] },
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
    sat: { title: 'Long Run', focus: 'Alergare lungă ușoară (alternată cu mers la început). Exersezi estimarea ritmului și a distanței: ghicești, apoi verifici pe ceas.',
      am: [], pm: [cardio('lsd', 'auto', { level: ph.deload ? 0 : 1 })] },
    sun: { title: 'Rest Day', rest: true, focus: 'Fără antrenament: somn, mâncare, mobilitate ușoară dacă vrei.',
      am: [{ type: 'recovery', key: 'rec', items: ['walk', 'flow', 'stretch', 'roll', 'breath'] }], pm: [] },
  };
}

/* ───────── The Runner (ch. 10): the pivot program for a month before a running race. Lifting supports the
   running: plyometrics (footspeed only at 120 kg and above) and dynamic balance first, then short strength. ───────── */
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
      pm: [cardio('nt', 'row', { level: 0 })] },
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
  ['Pliometria', 'întâi viteza picioarelor și echilibrul, apoi sărituri mici, apoi sărituri dinamice (p133–134). Peste 120 kg sau cu dureri la genunchi, fără aterizări.'],
  ['Potențarea', 'ce e exploziv se face primul, proaspăt; dacă vrei potențare după forță: 2–3 serii de 5–6 la ~80%, apoi 6–8 minute pauză înainte de sprint sau aruncări.'],
  ['Calitatea seriei', 'la efort maxim și dinamic, oprești exercițiul când viteza sau forma cad, chiar dacă mai erau serii. Oboseala nu e scopul la forță; la hipertrofie, da.'],
  ['Greutatea corporală', 'fiecare săptămână are un nivel la flotări, tracțiuni, abdomene și genuflexiuni. Seriile sunt la 55–70% din nivel, fără cedare. În săptămânile 4, 8, 12 și 16 verifici maximul, iar ritmul de creștere se ajustează după rezultat.'],
  ['Descărcarea', 'săptămânile 4, 8, 12, 16: SKILL în loc de ME, mai puține serii, cardio la nivelul 1 (p444).'],
  ['Volumul', 'nicio categorie nu crește cu mai mult de 5–10% pe săptămână (p223).'],
  ['Pulsul de dimineață', 'dacă e cu cel puțin 5 bpm peste media ta pe 7 zile două dimineți la rând, ziua grea devine Zona 2 ușoară.'],
  ['Alergarea', 'un sport nou se începe mic: alternezi alergarea cu mersul, porțiunile alergate cresc la 2 săptămâni fără dureri, iar minutele alergate cresc cu cel mult 10% pe săptămână. Sprinturile se fac la deal.'],
  ['Bugetul săptămânii', 'Viada urmărește 5 găleți: minute sub VT1, minute aproape de prag, minute peste prag, serii de intensitate mare și repetări eficiente de hipertrofie. Niciuna nu crește cu peste 10% pe săptămână.'],
  ['Peste 120 kg', 'fără aterizări: pliometria rămâne la viteza picioarelor și echilibru.'],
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
  ['Treptele de alergare', '6 trepte de alergare alternată cu mers, o treaptă la 2 săptămâni fără dureri.'],
  ['Sesiunea de referință', '3 × 10 min la 95% din prag; pragul ±3% după puls și RPE. Cartea dă doar ideea.'],
  ['Căldura', 'cardio la 60/75/90% în primele 14 zile de căldură.'],
  ['Săptămâna ușoară', 'propusă la două semne de oboseală; pragurile sunt ale aplicației.'],
  ['Taperul', 'ultimele 7 zile dinaintea unui test devin descărcare.'],
  ['HRV', 'media pe 4 dimineți, sub 90% scade pregătirea cu 6 puncte.'],
  ['Calitatea seriei', 'antrenorul semnalează 2 repetări pierdute sau RPE +2 între prima și ultima serie grea.'],
  ['Primul bloc', 'cardio la nivelul 1 în primele 4 săptămâni, apoi nivelurile din tabelul cărții.'],
  ['Menținerea o dată pe săptămână', 'în ultimele ~6 săptămâni dinaintea cursei, hipertrofia rămâne doar în prima zi de sus și prima de jos.'],
  ['Ritmul la greutatea țintă', 'estimat cu aceeași putere aerobă: viteza crește invers proporțional cu greutatea. Calculul e al aplicației.'],
  ['Medley-ul', 'în ultimele 6 săptămâni dinaintea unei selecții, miercuri primește un circuit de cărat. Cartea spune doar „aproape de selecție”.'],  ['Menținerea automată', 'hipertrofia scade spre ⅓ în ultimele 12 săptămâni dinaintea unei curse sau selecții.'],
];

export const SOURCE = 'Alex Viada, „The Ultimate Hybrid Athlete” (2025): programele „The All Rounder” (p443–446), „Selection” și „The Runner”, pivotul „The Speed Solution” (p447–450), regulile din capitolele 4–5 și pretestele din capitolul 8. Adaptat pentru tine: Hack Squat în loc de genuflexiuni cu bara, aparat de piept în loc de împins cu bara, pushdown în loc de skull crushers, fără sanie, fără aterizări peste 120 kg; alergarea intră treptat, cu mers.';
