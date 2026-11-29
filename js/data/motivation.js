// Mesajele motivaționale ale antrenorului: directe, scurte, fără clișee copilărești.
// {n} = numele utilizatorului. Alegerea depinde de context; în aceeași zi și context mesajul rămâne același.
export const MOTIVATION = {
  // înainte de antrenament, după tipul zilei
  lift: [
    'Fierul nu minte, {n}. Ori l-ai ridicat, ori nu. Azi îl ridici.',
    'Forța nu se cere, se construiește. Serie cu serie, kilogram cu kilogram.',
    'Nimeni nu vine să te salveze. Bara e acolo. Tu ești acolo. Începe.',
    'Greutatea de azi e încălzirea de peste trei luni. Muncește pentru omul ăla.',
    'Corpul se adaptează doar la ce îl obligi. Azi îl obligi.',
    'Fiecare repetare curată e un vot pentru omul care vrei să devii.',
    'Nu antrenezi mușchi azi. Antrenezi caracterul care nu se oprește la a treia serie.',
  ],
  run: [
    'Fiecare kilometru pe care îl termini e o promisiune ținută față de tine.',
    'Plămânii ard, picioarele cer pauză. Mintea decide. Mintea ta nu se oprește.',
    'Motorul se construiește în minutele pe care alții le sar. Nu sări niciunul.',
    'Nu trebuie să fie rapid. Trebuie să fie făcut. Ieși și termină.',
    'Ritmul ușor de azi e viteza de mâine. Răbdare și disciplină.',
    'Distanța nu te întreabă cum te simți. Te întreabă dacă vii. Vino.',
  ],
  mix: [
    'Hibrid înseamnă că nu ai scuze pentru nicio zi. Azi faci tot ce scrie.',
    'Forță și motor în aceeași zi. Așa se construiește un atlet complet.',
    'Ce faci azi când nu te vede nimeni decide cine ești când contează.',
    'Disciplina e să faci ce trebuie chiar și când nu ai chef. Mai ales atunci.',
    'Nu negocia cu tine. Planul e scris. Execută-l.',
    'Oboseala e reală. Și scuzele sunt reale. Doar una dintre ele te face mai puternic.',
  ],
  test: [
    'Săptămâna de test arată adevărul. Nu te ascunde de el. Dă tot.',
    'Azi afli cât valorezi acum. Peste opt săptămâni bați cifra asta.',
    'Un test e o fotografie, nu un verdict. Fă-o cât mai clară. Maxim curat.',
  ],
  rest: [
    'Odihna face parte din plan. Mușchii cresc azi, nu ieri în sală.',
    'Recuperarea e antrenament. Dormi, mănâncă bine, mișcă-te ușor. Mâine atacăm.',
    'Războinicii se odihnesc ca să lupte din nou. Încarcă bateriile.',
  ],
  // după ce ai terminat azi
  done: [
    'Bifat. Asta e diferența dintre a vrea și a face. Tu ai făcut, {n}.',
    'Încă o zi câștigată. Nimeni nu ți-o mai poate lua.',
    'Ai ales disconfortul în locul scuzei. Respect. Acum recuperare.',
    'Treabă grea, făcută bine. Mănâncă, dormi, revino mai puternic.',
    'Cineva a stat azi pe canapea. Tu ai muncit. Diferența se vede în timp.',
  ],
  // ziua marcată ca ratată
  missed: [
    'O zi ratată nu te definește. Două la rând devin un obicei. Mâine revii.',
    'Ai căzut azi. Bine. Acum te ridici. Asta e singura regulă.',
    'Nu te pedepsi. Nu compensa. Revino la plan mâine, exact cum e scris.',
  ],
  // ultima sesiune programată a fost ratată / pauză de câteva zile
  comeback: [
    'Ai lipsit câteva zile. Nu contează. Contează ce faci azi. Începe.',
    'Cel mai greu antrenament e cel de după pauză. Fă-l și ai câștigat din nou.',
    'Nu aștepta motivația. Disciplina te aduce înapoi, motivația vine după.',
  ],
  // serie bună: 3+ săptămâni la rând cu 4+ sesiuni
  streak: [
    '{w} săptămâni la rând fără să cedezi. Asta nu e noroc, e caracter.',
    'Seria ta de {w} săptămâni spune tot. Nu o rupe azi.',
    'Constanța ta bate talentul altora. {w} săptămâni. Continuă.',
  ],
  // readiness roșu
  red: [
    'Corpul cere recuperare azi. Ascultă-l. Un atlet inteligent știe când să tragă de frână.',
    'Azi mai ușor nu înseamnă mai slab. Înseamnă că vei fi aici și peste un an.',
  ],
  first: [
    'Bine ai venit, {n}. Primul antrenament stabilește ritmul pentru tot ce urmează. Fă-l exact cum e scris.',
    'Fiecare atlet a avut o zi unu. Asta e a ta, {n}. Fă-o să conteze.',
    'Nu trebuie să fii pregătit. Trebuie doar să începi. Restul vine din disciplină.',
    'Azi pui prima cărămidă. Peste un an te uiți înapoi la ziua asta. Fă-o solidă.',
  ],
};

// replici scurte pentru fereastra de final și eticheta de sub mesaj
export const CLOSERS = ['Hai să-i dăm!', 'Fără scuze.', 'Doar progres.', 'Execută.', 'Nu te opri.', 'Încă o dată.', 'Disciplina câștigă.'];

export function pickMotivation(ctx, seed = 0) {
  const list = MOTIVATION[ctx] || MOTIVATION.mix;
  const day = Math.floor(Date.now() / 86400000);
  return list[(day + seed) % list.length];
}
