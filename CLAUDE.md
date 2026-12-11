# Sistemul Solar AR — manual interactiv în realitate augmentată

Acest fișier descrie proiectul pentru Claude Code. Citește-l în întregime înainte de orice modificare.

## Contextul proiectului

Proiect de laborator pentru cursul de Realitate Augmentată (master, USV).

Cerința laboratorului: o aplicație funcțională care **implementează și demonstrează concepte, algoritmi și/sau tehnici de interacțiune specifice AR**. Tehnologia este la alegere. Aplicația va fi prezentată live la laborator.

Ideea: un **manual interactiv despre sistemul solar**. Utilizatorul îndreaptă camera (laptop sau telefon) spre o pagină tipărită din manual, iar deasupra paginii apare un model 3D al corpului ceresc descris pe acea pagină. Modelul poate fi rotit, mărit și atins pentru a afla informații despre componentele lui.

Autoarea proiectului este front-end developer (React), dar este nouă în AR și 3D. Explică deciziile tehnice în limbaj simplu, în română.

## Tehnologii

- **A-Frame 1.5.0** — scena 3D descrisă cu etichete asemănătoare HTML (construit peste Three.js).
- **MindAR 1.2.5 (image tracking)** — recunoaște și urmărește imaginile tipărite.
- **JavaScript simplu**, fără framework și fără pas de build. Librăriile se încarcă din CDN.
- Modelele 3D, dacă se adaugă, sunt în format **glTF/GLB**.

Librăriile se încarcă din **jsDelivr**:
- `https://cdn.jsdelivr.net/npm/aframe@1.5.0/dist/aframe-v1.5.0.min.js`
- `https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-aframe.prod.js`

Ordinea contează: întâi A-Frame, apoi MindAR, apoi scripturile proprii. Altfel apare eroarea `AFRAME is not defined`.

Nu schimba librăriile și nu adăuga un framework (React, Vite etc.) fără să întrebi mai întâi. Simplitatea este intenționată: proiectul trebuie să poată fi explicat la prezentare.

## Starea actuală

Există un prototip funcțional într-un singur fișier: `manual-ar.html`. Conține:

- 4 pagini recunoscute (`targetIndex` 0–3): Pământul, Marte, Saturn, Soarele.
- Modele construite din forme simple (`a-sphere`, `a-ring`) cu culori, fără texturi.
- Sateliți care orbitează (animație pe un „pivot” rotit).
- Panou de informații care se schimbă când apare o pagină (evenimentele MindAR `targetFound` / `targetLost`).
- Componenta `interactive-model`: rotire prin tragere (mouse și atingere), zoom cu rotița și cu două degete (pinch), limitat între 0.5x și 2.5x, resetare prin butonul „Resetează”.
- Componenta `part-info`: atingerea unei componente afișează date despre ea (raycasting prin `cursor="rayOrigin: mouse"` și `raycaster="objects: .clickable"`), cu un efect de puls.
- Variabila `pointerMoved` deosebește o tragere (rotire) de o atingere (selecție).

Fișierul `targets.mind` (amprentele imaginilor) **nu este generat de cod**. Autoarea îl creează manual cu compilatorul online MindAR (https://hiukim.github.io/mind-ar-js-doc/tools/compile), din 4 imagini, în ordinea: 0 Pământ, 1 Marte, 2 Saturn, 3 Soare. Nu încerca să-l generezi; dacă lipsește, spune-i autoarei ce să facă.

## Structura dorită

Prima sarcină este împărțirea prototipului în fișiere separate, **fără să schimbi comportamentul**:

```
/
├── index.html          scena A-Frame și elementele de interfață
├── css/
│   └── style.css       stilurile panoului, butoanelor, ecranului de start
├── js/
│   ├── content.js      PAGES și PARTS (textele), separate de logică
│   ├── ui.js           panoul de informații (showInfo, hideInfo)
│   └── components.js   componentele A-Frame (interactive-model, part-info etc.)
├── assets/
│   ├── targets.mind    generat manual (vezi mai sus)
│   ├── textures/       texturi pentru planete
│   └── models/         modele .glb, dacă se adaugă
├── pages/              imaginile paginilor de manual, pentru tipărit
├── README.md
└── CLAUDE.md
```

Componentele A-Frame trebuie înregistrate **înainte** ca `<a-scene>` să fie parsată, deci scripturile proprii se încarcă în `<head>`, după A-Frame și MindAR, fără `defer` și fără `type="module"`.

## Convenții

- Tot textul vizibil pentru utilizator este în **română**, cu diacritice corecte (ă, â, î, ș, ț — cu virgulă, nu cu sedilă).
- Comentariile din cod sunt în română și explică *de ce*, pe înțelesul unui începător în 3D.
- Cheile din `PARTS` și valorile `part-info` sunt fără diacritice (`pamant`, `luna`, `coroana`).
- Unitatea de măsură în scenă: **1 = lățimea imaginii tipărite**. Modelele stau la `z ≈ 0.3`, adică „ies” din pagină spre cameră.
- Orice obiect care trebuie să fie atins primește componenta `part-info`, care adaugă singură clasa `.clickable`.

## Exactitatea științifică

Textele din `PARTS` și `PAGES` sunt date reale despre corpuri cerești și vor fi prezentate ca atare.

- Nu inventa cifre. Dacă adaugi sau modifici o valoare (diametru, distanță, temperatură, număr de sateliți), verific-o într-o sursă de încredere (NASA, ESA) și menționează sursa în mesajul tău.
- Numărul de sateliți se schimbă pe măsură ce se descoperă alții noi; preferă formulări care nu se învechesc rapid sau verifică valoarea curentă.
- Folosește formatul românesc pentru numere: punct pentru mii (12.742 km), virgulă pentru zecimale (1,39 milioane km).

## Cum se rulează

Camera funcționează în browser doar pe **HTTPS** sau pe **localhost**.

- **Laptop:** un server local în folderul proiectului, de exemplu `npx serve .` sau extensia Live Server din VS Code, apoi `http://localhost:<port>`.
- **Telefon:** proiectul trebuie să fie pe HTTPS, de exemplu prin GitHub Pages sau Netlify. Alternativ, un tunel temporar.

Deschiderea directă a fișierului (`file://`) nu funcționează.

## Testare

Nu ai acces la o cameră, deci nu poți testa recunoașterea imaginilor. După fiecare modificare:

1. Verifică sintaxa JavaScript (de exemplu cu `node --check` pe fișierele din `js/`).
2. Verifică că `index.html` încarcă toate fișierele în ordinea corectă și că nu există referințe la fișiere inexistente.
3. Spune clar ce trebuie testat manual de autoare cu camera și ce comportament ar trebui să vadă.

Nu afirma că o funcție „merge” dacă nu a putut fi testată; spune că a fost verificată doar sintaxa.

## Plan de lucru

Lucrează pe etape, în ordine. După fiecare etapă, oprește-te, rezumă ce s-a schimbat și ce trebuie testat manual, apoi așteaptă confirmarea înainte de etapa următoare.

### Etapa 1 — Restructurare
Împarte `manual-ar.html` în structura de mai sus, fără schimbări de comportament. Adaugă un `README.md` cu pașii de rulare și de generare a `targets.mind`.

### Etapa 2 — Ecran de start și ghidare
- Ecran de start cu titlul aplicației și un buton „Pornește camera” (MindAR cu `autoStart: false`, pornit din buton).
- Mesaj vizibil cât timp nu este recunoscută nicio pagină: „Îndreaptă camera spre o pagină din manual”.
- Mesaj clar dacă accesul la cameră este refuzat sau camera lipsește.

### Etapa 3 — Aspect mai realist
- Texturi pentru planete și sateliți, puse local în `assets/textures/`. Folosește doar texturi cu licență care permite utilizarea (de exemplu domeniu public sau CC) și notează sursa și licența în `README.md`.
- Rotația proprie a planetelor (separat de orbita sateliților).
- Strălucire pentru Soare.

### Etapa 4 — Interacțiuni suplimentare
- **Quiz**: un mod în care aplicația cere „Atinge satelitul cel mai mare al lui Saturn” și verifică răspunsul. Întrebările stau în `content.js`.
- **Evidențierea componentei selectate** (contur sau culoare), păstrată până la următoarea selecție.
- Opțional: comparație de mărime între planete, la scară.

### Etapa 5 — Pagini noi (opțional)
Jupiter și Venus, după același model. Imaginile noi trebuie adăugate în compilatorul MindAR **după** cele existente, ca indicii 0–3 să nu se schimbe.

### Etapa 6 — Materiale pentru prezentare
- Pagini de manual gata de tipărit în `pages/` (sau instrucțiuni pentru alegerea imaginilor: multe detalii, contrast mare, fără zone uniforme mari — paginile doar cu text se recunosc prost).
- Un document scurt `PREZENTARE.md` care explică, pe înțelesul unui public neinițiat, conceptele AR demonstrate:
  - **image tracking** (recunoașterea imaginii și estimarea poziției ei față de cameră);
  - **ancorarea** conținutului virtual pe obiectul real;
  - **raycasting** pentru selectarea componentelor;
  - **gesturi** de interacțiune: tragere pentru rotire, pinch pentru zoom.

## Ce să nu faci

- Nu șterge funcționalități existente fără să întrebi.
- Nu schimba ordinea paginilor (`targetIndex`), pentru că ar strica legătura cu `targets.mind`.
- Nu adăuga dependențe noi, servicii externe sau chei de API fără acord.
- Nu genera date științifice neverificate.
