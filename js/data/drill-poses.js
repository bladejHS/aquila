// Key poses for the speed, plyometric and agility drills (2026-12-16, the athlete: "fă o animație pentru agility și
// plyometrics, eu nu știu să le fac"). Same skeleton and angle convention as poses.js, rendered by js/ui/figures.js.
// fast = quick foot contacts, loop = the sequence runs forward and starts over instead of playing back,
// ladder / marks = the agility ladder or a tape line on the floor, ball = the medicine ball between the hands.

const FLOOR = 78;
const LEG = 16;
const rad = (d) => (d * Math.PI) / 180;
const drop = ([th, sh]) => LEG * Math.cos(rad(th)) + LEG * Math.cos(rad(sh));
/** Puts the lowest foot on the floor, or `lift` units above it for the flight phase. */
const g = (x, pose, lift = 0) => ({ ...pose, p: [x, +(FLOOR - Math.max(drop(pose.l[0]), drop(pose.l[1])) - lift).toFixed(1)] });
const both = (u, f) => [[u, f], [u, f]];
const mirror = (u, f) => [[u, f], [-u, -f]];

const RUN_A = { t: 172, h: 175, a: [[-45, 40], [45, 135]], l: [[80, 0], [0, 0]] };
const RUN_B = { t: 172, h: 175, a: [[45, 135], [-45, 40]], l: [[0, 0], [80, 0]] };
const GUARD = [[20, 165], [-20, -165]];

export const DRILL_POSES = {
  'drill:ladder': { fast: true, ladder: true, k: [g(50, RUN_A), g(50, RUN_B)] },
  'drill:ickey': {
    front: true, fast: true, ladder: true,
    k: [
      g(42, { t: 180, a: mirror(14, 40), l: [[14, 14], [-4, -4]] }),
      g(50, { t: 180, a: mirror(14, 40), l: mirror(4, 4) }),
      g(58, { t: 180, a: mirror(14, 40), l: [[4, 4], [-14, -14]] }),
    ],
  },
  'drill:hopscotch': {
    front: true, fast: true, ladder: true,
    k: [g(50, { t: 180, a: mirror(12, 30), l: mirror(2, 2) }), g(50, { t: 180, a: mirror(16, 40), l: mirror(13, 13) })],
  },
  'drill:lines': {
    fast: true, marks: [50],
    k: [g(44, { t: 172, a: [[-30, 50], [30, 120]], l: [[12, -4], [-10, -18]] }), g(56, { t: 172, a: [[30, 120], [-30, 50]], l: [[10, 0], [-12, -20]] })],
  },
  'drill:pogo': {
    front: true, fast: true,
    k: [g(50, { t: 180, a: mirror(14, 30), l: mirror(5, -5) }), g(50, { t: 180, a: mirror(18, 40), l: mirror(3, 2) }, 7)],
  },
  'drill:skater': {
    front: true,
    k: [
      g(36, { t: 192, a: [[60, 85], [-20, -30]], l: [[-6, 8], [-28, -75]] }),
      g(50, { t: 180, a: mirror(30, 60), l: mirror(6, -6) }, 8),
      g(64, { t: 168, a: [[20, 30], [-60, -85]], l: [[28, 75], [6, -8]] }),
    ],
  },
  'drill:slhop': {
    fast: true,
    k: [g(50, { t: 168, a: [[-30, 40], [30, 120]], l: [[25, -15], [-40, -100]] }), g(50, { t: 175, a: [[-20, 50], [40, 140]], l: [[5, 0], [-40, -100]] }, 6)],
  },
  'drill:askip': {
    k: [
      g(50, { t: 176, h: 178, a: [[-50, 20], [60, 150]], l: [[95, 5], [0, 0]] }, 2),
      g(50, { t: 176, h: 178, a: [[60, 150], [-50, 20]], l: [[0, 0], [95, 5]] }, 2),
    ],
  },
  'drill:bskip': {
    k: [
      g(50, { t: 165, a: [[-55, 10], [70, 150]], l: [[75, 10], [-30, -20]] }, 6),
      g(50, { t: 165, a: [[70, 150], [-55, 10]], l: [[-30, -20], [75, 10]] }, 6),
    ],
  },
  'drill:broad': {
    loop: true,
    k: [
      g(30, { t: 180, a: both(0, 0), l: both(0, 0) }),
      g(30, { t: 128, h: 140, a: both(-70, -60), l: both(58, -25) }),
      g(50, { t: 150, a: both(150, 160), l: both(-15, -25) }, 12),
      g(68, { t: 138, a: both(80, 100), l: both(70, -30) }),
      g(68, { t: 180, a: both(0, 0), l: both(0, 0) }),
    ],
  },
  'drill:shuffle': {
    front: true,
    k: [
      g(40, { t: 180, a: GUARD, l: [[18, 8], [-18, -8]] }),
      g(50, { t: 180, a: GUARD, l: [[7, 3], [-7, -3]] }),
      g(60, { t: 180, a: GUARD, l: [[18, 8], [-18, -8]] }),
    ],
  },
  'drill:decel': {
    loop: true,
    k: [
      g(24, { ...RUN_A, t: 160 }),
      g(40, { ...RUN_B, t: 160 }),
      g(56, { t: 196, h: 190, a: [[40, 90], [15, 70]], l: [[45, -15], [5, -45]] }),
      g(56, { t: 172, a: [[35, 120], [20, 100]], l: both(35, -25) }),
    ],
  },
  'drill:agil': {
    front: true,
    k: [
      g(32, { t: 222, h: 210, a: [[-30, -10], [-55, -40]], l: [[30, -8], [-28, -12]] }),
      g(50, { t: 180, a: mirror(15, 150), l: [[10, -12], [-5, 5]] }),
      g(68, { t: 138, h: 150, a: [[55, 40], [30, 10]], l: [[28, 12], [-30, 8]] }),
    ],
  },
  'drill:bal': {
    slow: true,
    k: [
      g(50, { t: 186, a: both(25, 50), l: [[8, -6], [55, 65]] }),
      g(50, { t: 160, h: 165, a: both(70, 85), l: [[8, -6], [-55, -60]] }),
    ],
  },
  'drill:mb': {
    ball: true,
    k: [
      g(46, { t: 150, h: 160, a: both(25, 170), l: both(70, -30) }),
      g(50, { t: 178, a: both(160, 170), l: both(-5, 0) }, 3),
    ],
  },
};
DRILL_POSES['drill:mirror'] = DRILL_POSES['drill:shuffle'];
DRILL_POSES['drill:bal2'] = DRILL_POSES['drill:bal'];
