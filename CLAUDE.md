# Sistemul Solar AR — manual interactiv în realitate augmentată

Acest fișier descrie proiectul pentru Claude Code. Citește-l în întregime înainte de orice modificare.

## Contextul proiectului

Proiect de laborator pentru cursul de Realitate Augmentată.

Cerința laboratorului: o aplicație funcțională care **implementează și demonstrează concepte, algoritmi și/sau tehnici de interacțiune specifice AR**. Tehnologia este la alegere. Aplicația va fi prezentată live la laborator.

Ideea: un **manual interactiv despre sistemul solar**. Utilizatorul îndreaptă camera spre o pagină tipărită din manual, iar deasupra paginii apare un model 3D al corpului ceresc descris pe acea pagină. Modelul poate fi rotit, mărit și atins pentru a afla informații despre componentele lui.

## Tehnologii

- **A-Frame 1.5.0** — scena 3D descrisă cu etichete asemănătoare HTML (construit peste Three.js).
- **MindAR 1.2.5 (image tracking)** — recunoaște și urmărește imaginile tipărite.
- **JavaScript simplu**, fără framework și fără pas de build. Librăriile se încarcă din CDN.
- Modelele 3D, dacă se adaugă, sunt în format **glTF/GLB**, în `assets/models/`.

Librăriile se încarcă din **jsDelivr**:
- `https://cdn.jsdelivr.net/npm/aframe@1.5.0/dist/aframe-v1.5.0.min.js`
- `https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-aframe.prod.js`

Ordinea contează: întâi A-Frame, apoi MindAR, apoi scripturile proprii. Altfel apare eroarea `AFRAME is not defined`.

Nu schimba librăriile și nu adăuga un framework (React, Vite etc.) fără să întrebi mai întâi. 

## Starea actuală

Aplicația pornește din `index.html`, iar codul ei este în folderele `css/` și `js/` (vezi „Structura”).

**Pagini recunoscute** (`targetIndex` 0–8; ordinea NU urmează distanța față de Soare, ca primele patru să nu se schimbe):
0 Pământul, 1 Marte, 2 Saturn, 3 Soarele, 4 Mercur, 5 Venus, 6 Jupiter, 7 Uranus, 8 Neptun.

**Funcționalități:**
- Ecran de start cu butonul „Pornește camera” (MindAR cu `autoStart: false`) și mesaje clare pentru camera refuzată, lipsă, ocupată sau pagină fără HTTPS.
- Ghidare cât timp nu e recunoscută nicio imagine: mesajul „Poziționează o imagine din Sistemul Solar în fața camerei” și un cadru de încadrare în proporția imaginilor (5:7).
- Imagine nerecunoscută: dacă în cadru sunt multe detalii 3 secunde și nimic nu e recunoscut, cadrul și mesajul devin roșii. Este o estimare (MindAR nu semnalează imaginile străine). Pragurile sunt în `js/ui.js` (`UNKNOWN`); cu `?debug` în adresă se afișează valoarea măsurată.
- Modele cu texturi reale (Solar System Scope, CC BY 4.0), rotație proprie, sateliți pe orbite, norii Pământului, inelele lui Saturn și Uranus, strălucirea Soarelui.
- Fundal cosmic în jurul imaginii reale (`space-backdrop`): un ocluder invizibil în locul paginii lasă să se vadă camera, iar în jur apare cosmosul. Fundalul e legat de cameră, nu de pagină, ca să nu tremure.
- Netezirea mișcării (`smooth-pose`) peste filtrul MindAR (`filterMinCF`, `filterBeta`), plus `warmupTolerance: 3; missTolerance: 3`.
- Componenta `interactive-model`: rotire prin tragere, zoom cu rotița și cu două degete (0.5x–2.5x), butonul „Resetează”.
- Componenta `part-info`: atingerea unei componente (raycasting) afișează informații despre ea, cu efect de puls. Variabila `pointerMoved` deosebește tragerea de atingere.
- Eticheta „Locul în Sistemul Solar” pentru fiecare pagină.
- Quiz: o întrebare cu butoane pentru fiecare imagine, scor (corecte din prima), cronometru fără limită și fereastră cu scorul final la închidere sau după 5 secunde fără imagine.

Fișierul `targets.mind` (amprentele imaginilor) **nu este generat de cod**. A fost creat manual cu compilatorul online MindAR (https://hiukim.github.io/mind-ar-js-doc/tools/compile), din cele 9 imagini de arătat camerei, compilate deodată, în ordinea numelor (0–8). Nu încerca să-l generezi; dacă lipsește sau trebuie refăcut. Orice modificare a unei imagini cere recompilarea tuturor celor 9. Imaginile nu mai sunt în folder (aplicația nu le folosește); se recuperează cu `git checkout a4acb22 -- pages`.

## Structura

```
/
├── index.html          scena A-Frame și elementele de interfață
├── css/
│   ├── colors.css      culorile interfeței, ca variabile CSS (--accent, --panel etc.)
│   └── style.css       stilurile panourilor, butoanelor, ecranelor, cadrului
├── js/
│   ├── content.js      PAGES, PARTS și QUIZ (textele), separate de logică
│   ├── ui.js           ecranul de start, ghidarea, erorile camerei, imaginea nerecunoscută, panoul de informații
│   ├── quiz.js         modul quiz
│   └── components.js   componentele A-Frame (smooth-pose, space-backdrop, radial-ring-uv, interactive-model, part-info)
├── assets/
│   ├── targets.mind    generat manual (vezi mai sus)
│   ├── textures/       texturi pentru planete
│   └── backgrounds/    fundalurile cosmice, câte unul pentru fiecare pagină
├── README.md
└── CLAUDE.md
```

Componentele A-Frame trebuie înregistrate **înainte** ca `<a-scene>` să fie parsată, deci scripturile proprii se încarcă în `<head>`, după A-Frame și MindAR, fără `defer` și fără `type="module"`.

## Convenții

- Tot textul vizibil pentru utilizator este în **română**, cu diacritice corecte (ă, â, î, ș, ț — cu virgulă, nu cu sedilă).
- Comentariile din cod sunt în engleză, scurte, în limbaj simplu, și explică *de ce*, pe înțelesul unui începător în 3D. Textul vizibil pentru utilizator rămâne în română.
- Cheile din `PARTS` și valorile `part-info` sunt fără diacritice (`pamant`, `luna`, `coroana`).
- Unitatea de măsură în scenă: **1 = lățimea imaginii tipărite**. Modelele stau la `z ≈ 0.3`, adică „ies” din pagină spre cameră.
- Orice obiect care trebuie să fie atins primește componenta `part-info`, care adaugă singură clasa `.clickable`.

## Exactitatea științifică

Textele din `PARTS` și `PAGES` sunt date reale despre corpuri cerești și vor fi prezentate ca atare.

- Nu inventa cifre. Dacă adaugi sau modifici o valoare (diametru, distanță, temperatură, număr de sateliți), verific-o într-o sursă de încredere (NASA, ESA) și menționează sursa în mesajul tău.
- Numărul de sateliți se schimbă pe măsură ce se descoperă alții noi; preferă formulări care nu se învechesc rapid sau verifică valoarea curentă.
- Folosește formatul românesc pentru numere: punct pentru mii (12.742 km), virgulă pentru zecimale (1,39 milioane km).

## Cum se rulează

Camera funcționează în browser doar pe **localhost**.

- **Laptop:** un server local în folderul proiectului, de exemplu `npx serve .` sau extensia Live Server din VS Code, apoi `http://localhost:<port>`.

Deschiderea directă a fișierului (`file://`) nu funcționează.

## Testare

Nu ai acces la o cameră, deci nu poți testa recunoașterea imaginilor. După fiecare modificare:

1. Verifică sintaxa JavaScript (de exemplu cu `node --check` pe fișierele din `js/`).
2. Verifică că `index.html` încarcă toate fișierele în ordinea corectă și că nu există referințe la fișiere inexistente.
3. Spune clar ce trebuie testat manual cu camera și ce comportament ar trebui să vadă.

Nu afirma că o funcție „merge” dacă nu a putut fi testată; spune că a fost verificată doar sintaxa.

## Ce să nu faci

- Nu șterge funcționalități existente fără să întrebi.
- Nu schimba ordinea paginilor (`targetIndex`), pentru că ar strica legătura cu `targets.mind`.
- Nu adăuga dependențe noi, servicii externe sau chei de API fără acord.
- Nu genera date științifice neverificate.
