# AQUILA — antrenor hibrid

PWA de antrenament hibrid (alergare + forță) construită pe cadrul Hybrid365 (run-focused): 3 alergări, 3 sesiuni upper, 1 lower, 1 condiție hibridă.

- **Tracking complet:** serii (greutate × repetări × RPE), alergări (minute, km, puls, ritm), prag, condiție, abdomen, recuperare, greutate corporală.
- **Progresie automată:** progresie dublă la ridicări (repetări → greutate, reset −10% la stagnare), +5–10 min la alergări în Zona 2, scara de prag 4×6 → 5×8 / 60 s, Engine Builder pe densitate, Norvegianul 4×4 pe output la puls, AMRAP +5%, repetări maxime la abdomen și greutatea corpului (60% din maxim, +1/sesiune, retest la 4 săptămâni).
- **Antrenor:** readiness zilnic (somn, energie, febră, stres, dureri) care ajustează volumul, alerte de stagnare, descărcare la 6 săptămâni, regula de 10% la alergare, trend de greutate.
- **Cronometre:** prag, 4×4, EMOM, AMRAP cu numărător de runde, Engine Builder cu split-uri, pauză între serii, plank.
- Offline (service worker), datele rămân local; backup/import JSON din Setări.

Modificări față de programul original: Hack Squat în loc de Back Squat, Leg Extension în loc de Walking Lunge, bloc de abdomen (Hanging Leg Raise, Sit-ups, Plank), Norvegianul 4×4 în Opțiunea A, circuit Squats / Push-ups / Sit-ups / Pull-ups în Opțiunea B.

Teste: `npm test` (Node 20+).
