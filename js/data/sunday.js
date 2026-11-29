// Sunday, Recovery & Mobility (2026-11-29, the user: animations for Sunday, and Wim Hof for the deep breathing).
// Each item of the day runs as a guided timer; the mobility, stretching and foam roll moves have animated figures
// (js/ui/figures.js). The program's own words: move with intention, not intensity; 45–60 s per stretch.

export const SUNDAY = {
  walk: {
    title: 'Mers ușor / bicicletă ușoară',
    moves: [{ name: 'Mers ușor', sec: 480, cue: 'Pas lejer sau bicicletă ușoară: sângele circulă și corpul se încălzește pentru mobilitate.' }],
  },
  flow: {
    title: 'Flow de mobilitate',
    moves: [
      { name: 'Cat-Cow', sec: 60, cue: 'În patru labe: arcuiești și rotunjești spatele odată cu respirația.' },
      { name: 'Thoracic Rotations', sec: 90, sides: true, cue: 'În patru labe, cu mâna la ceafă: deschizi cotul spre tavan.' },
      { name: "World's Greatest Stretch", sec: 120, sides: true, cue: 'Fandare adâncă, cotul spre sol, apoi rotești brațul spre tavan.' },
      { name: '90/90 Hip Switches', sec: 90, cue: 'Așezat, cu ambii genunchi la 90°: rotești genunchii dintr-o parte în alta.' },
      { name: 'Leg Swings (front-back)', sec: 60, sides: true, cue: 'Te ții de perete și balansezi piciorul înainte-înapoi.' },
      { name: 'Hip Circles', sec: 45, cue: 'Mâinile pe șolduri, cercuri mari în ambele sensuri.' },
      { name: 'Deep Squat Hold', sec: 60, cue: 'Ghemuit adânc, călcâiele jos, pieptul sus; te ții de ceva dacă e nevoie.' },
      { name: 'Arm Circles', sec: 45, cue: 'Cercuri mari cu brațele, înainte și înapoi.' },
      { name: 'Shoulder Dislocates', sec: 60, cue: 'Cu un prosop sau o bandă: brațele întinse trec peste cap, în spate, și revin.' },
      { name: 'Wrist & Ankle Circles', sec: 60, cue: 'Încheieturile și gleznele, cercuri lente în ambele sensuri.' },
    ],
  },
  stretch: {
    title: 'Stretching',
    moves: [
      { name: 'Hip Flexor Stretch', sec: 100, sides: true, cue: 'Genunchiul din spate pe sol, strângi fesierul și împingi șoldul înainte.' },
      { name: 'Hamstring Stretch', sec: 100, sides: true, cue: 'Călcâiul pe o treaptă joasă, spatele drept, te apleci din șold.' },
      { name: 'Calf Stretch', sec: 100, sides: true, cue: 'Mâinile pe perete, piciorul din spate întins, călcâiul pe sol.' },
      { name: 'Pigeon Stretch', sec: 100, sides: true, cue: 'Gamba în fața ta, piciorul din spate întins. Respiri și cobori.' },
      { name: 'Doorway Chest Stretch', sec: 60, cue: 'Antebrațul pe tocul ușii, pășești înainte până simți pieptul.' },
      { name: 'Lat Stretch', sec: 100, sides: true, cue: 'Te ții de tocul ușii și împingi șoldul în spate: se întinde dorsalul.' },
      { name: 'Cross-body Shoulder Stretch', sec: 100, sides: true, cue: 'Brațul întins trece prin fața pieptului, cealaltă mână îl apropie.' },
      { name: "Child's Pose", sec: 60, cue: 'Stai pe călcâie, brațele întinse înainte, fruntea jos. Respiri lent.' },
    ],
  },
  roll: {
    title: 'Foam roller / puncte trigger',
    moves: [
      { name: 'Foam Roll: Calves', sec: 60, cue: 'Gambele pe rolă, mâinile în spate; rulezi de la gleznă la genunchi.' },
      { name: 'Foam Roll: Quads', sec: 60, cue: 'Pe burtă, coapsele pe rolă; rulezi de deasupra genunchiului până la șold.' },
      { name: 'Foam Roll: Hamstrings', sec: 60, cue: 'Așezat, spatele coapselor pe rolă; rulezi lent.' },
      { name: 'Foam Roll: Glutes', sec: 60, cue: 'Așezat pe rolă, glezna pe genunchiul opus; te lași pe fesierul de sus.' },
      { name: 'Foam Roll: Upper Back', sec: 60, cue: 'Rola sub omoplați, mâinile la ceafă; rulezi doar spatele de sus, nu zona lombară.' },
      { name: 'Trigger Point: Chest & Shoulders', sec: 60, cue: 'O minge între piept și perete; ții câteva secunde pe punctele tensionate.' },
    ],
  },
};

/** A move as timer phases: the two sides of a "sides" move run one after the other. */
export function movePhases(m) {
  if (!m.sides) return [{ name: m.name, label: m.name, sec: m.sec, sub: m.cue }];
  const half = Math.round(m.sec / 2);
  return [
    { name: m.name, label: `${m.name} · stânga`, sec: half, sub: m.cue },
    { name: m.name, label: `${m.name} · dreapta`, sec: half, sub: m.cue },
  ];
}

/** Deep breathing, 4-7-8: in through the nose 4 s, hold 7 s, out through the mouth 8 s; four cycles. */
export function breath478(cycles = 4) {
  return Array.from({ length: cycles }, (_, i) => [
    { label: `Inspiră · ${i + 1}/${cycles}`, sec: 4, sub: 'Pe nas, liniștit.', breath: 'in' },
    { label: 'Ține', sec: 7, sub: 'Fără să strângi din gât.', breath: 'hold' },
    { label: 'Expiră', sec: 8, sub: 'Pe gură, lung, până golești plămânii.', breath: 'out' },
  ]).flat();
}

/**
 * Wim Hof, three rounds: 30 deep breaths at the pacer, then out and hold (tap "Sari" when you need to breathe; the
 * clock is a ceiling, not a target), then a full breath in held 15 s. Seated or lying only.
 */
export function wimHof(rounds = 3) {
  const holds = [60, 75, 90];
  return Array.from({ length: rounds }, (_, i) => [
    { label: `Runda ${i + 1}: 30 de respirații`, sec: 50, sub: 'Inspiră adânc pe nas sau pe gură, lasă aerul să iasă singur. Urmează cercul.', breath: 'wh' },
    { label: 'Expiră și ține', sec: holds[i] ?? 90, sub: 'Plămânii goi, relaxat. Apasă „Sari” când simți nevoia să respiri.', breath: 'hold-empty' },
    { label: 'Inspiră și ține 15 s', sec: 15, sub: 'Respirație plină, ții 15 secunde, apoi dai drumul.', breath: 'hold' },
  ]).flat();
}
