// Short lines for the home screen, one a day. Written for HYBRID.
export const QUOTES = [
  'Nimeni nu te vede la 5 dimineața. Exact de-asta contează.',
  'Corpul ține minte tot ce mintea a vrut să uite.',
  'Disciplina e promisiunea pe care ți-o ții când nu te aude nimeni.',
  'Nu ai nevoie de motivație. Ai nevoie de o oră și de o decizie.',
  'Liniștea de după efort e singura pe care n-o poți cumpăra.',
  'Greutatea nu minte. Nici pulsul. Doar tu poți.',
  'Fiecare repetare e un vot pentru omul care vrei să devii.',
  'Ce eviți azi te așteaptă mâine, mai greu.',
  'Oboseala trece. Faptul că ai renunțat rămâne.',
  'Forța adevărată e să faci și ziua plictisitoare.',
  'Ești suma lucrurilor mici pe care nu le-ai sărit.',
  'Nu concurezi cu nimeni. Doar cu varianta ta comodă.',
  'Durerea de azi e o scrisoare către tine de peste un an.',
  'Respiră. Apoi încă o serie.',
  'Muntele nu se mută. Tu urci.',
  'Răbdarea e forța care nu se vede în oglindă.',
  'Cine stăpânește dimineața stăpânește ziua.',
  'Nu aștepta să fii gata. Devii gata făcând.',
  'Liniștea din tine se câștigă cu zgomotul din sală.',
  'Când nu mai poți, abia atunci afli cine ești.',
  'Nimic din ce merită nu vine repede.',
  'Ritmul bate talentul în fiecare an.',
  'Nu te opri când e greu. Oprește-te când e gata.',
  'Pasul mic de azi e drumul lung de mâine.',
  'Ai ales asta. Alege din nou.',
  'Frica scade cu fiecare lucru greu pe care îl termini.',
  'Mintea cedează înaintea corpului. Antreneaz-o și pe ea.',
  'Nu ai pierdut ziua cât timp n-ai pierdut obiceiul.',
  'Fă-o bine. Apoi fă-o din nou.',
  'Omul calm din fața furtunii s-a antrenat pe ploaie.',
  'Nu e despre azi. E despre cine ești peste zece ani.',
  'Tăcerea și munca. Restul e zgomot.',
  'Te construiești în orele pe care nimeni nu le aplaudă.',
  'Oricât de încet, înainte e înainte.',
  'Corpul face ce i se cere. Cere mai mult de la tine.',
  'Nu căuta ziua perfectă. Fă ziua de azi.',
  'Ce faci când e greu e cine ești de fapt.',
  'Odihna face parte din luptă.',
  'Puterea vine din ce repeți, nu din ce speri.',
  'Ultima serie e cea care te schimbă.',
];

export const quoteFor = (isoDate) => {
  let h = 0;
  for (const c of isoDate) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return QUOTES[h % QUOTES.length];
};
