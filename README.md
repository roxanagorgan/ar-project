# Sistemul Solar AR

Manual interactiv despre sistemul solar în realitate augmentată (proiect de laborator, master USV).
Camera recunoaște imaginea unei planete sau a Soarelui (tipărită sau afișată pe telefon), iar deasupra ei apare un model 3D care poate fi rotit, mărit și atins.

**Ce face aplicația:**
- recunoaște 9 imagini: Soarele și cele 8 planete;
- afișează modele 3D cu texturi reale, sateliți pe orbite și informații la atingere;
- arată în jurul imaginii un fundal cosmic cu locul planetei în Sistemul Solar;
- ghidează utilizatorul cu un cadru de încadrare, care devine roșu la o imagine nerecunoscută;
- are un quiz cu o întrebare pentru fiecare imagine, scor și cronometru.

Tehnologii: A-Frame 1.5.0 + MindAR 1.2.5 (image tracking), JavaScript simplu, fără pas de build.

## 1. Generarea `assets/targets.mind`

Fișierul cu „amprentele” imaginilor este deja în proiect. Trebuie refăcut doar dacă modifici sau adaugi o imagine.

Imaginile originale (`pages/0-pamantul.png` … `pages/8-neptun.png`) nu mai sunt în folderul proiectului, pentru că aplicația nu le folosește. Se pot recupera din istoricul git cu:

```bash
git checkout a4acb22 -- pages
```

Apoi:

1. Deschide compilatorul MindAR: https://hiukim.github.io/mind-ar-js-doc/tools/compile
2. Încarcă toate cele 9 imagini deodată, **exact în această ordine** (numele încep cu indexul): 0 = Pământ, 1 = Marte, 2 = Saturn, 3 = Soare, 4 = Mercur, 5 = Venus, 6 = Jupiter, 7 = Uranus, 8 = Neptun.
3. Apasă „Start”, apoi „Download compiled” și salvează fișierul ca `assets/targets.mind`.

Toate imaginile se compilează **deodată**, într-un singur fișier; compilatorul nu poate adăuga o imagine la un fișier existent.

Alege imagini cu multe detalii și contrast mare, fără zone uniforme mari (paginile doar cu text se recunosc prost).

## 2. Rularea

Camera funcționează doar pe HTTPS sau pe `localhost`; `file://` nu merge.

- **Laptop:** în folderul proiectului rulează `npx serve . -l 5173` (sau Live Server din VS Code), apoi deschide `http://localhost:5173`.
- **Telefon:** pune proiectul pe HTTPS (GitHub Pages, Netlify) sau folosește un tunel temporar.

Pentru reglarea detectării imaginilor nerecunoscute, deschide aplicația cu `?debug` în adresă (de exemplu `http://localhost:5173/?debug`): pe ecran apare valoarea măsurată a detaliilor din cadru.

## Structura

- `index.html` — scena și elementele de interfață
- `css/colors.css` — toate culorile interfeței, ca variabile (`--accent`, `--panel` etc.)
- `css/style.css` — stilurile (folosesc culorile din `colors.css`)
- `js/content.js` — textele (`PAGES`, `PARTS`, `QUIZ`)
- `js/ui.js` — ecranul de start, ghidarea, cadrul de încadrare, erorile camerei, panoul de informații
- `js/quiz.js` — modul quiz (întrebările sunt în `js/content.js`, în `QUIZ`)
- `js/components.js` — componentele A-Frame: `smooth-pose` (anti-tremur), `space-backdrop` (fundalul cosmic), `radial-ring-uv` (textura inelelor), `interactive-model`, `part-info`
- `assets/` — `targets.mind`, texturi (`textures/`), fundaluri cosmice (`backgrounds/`)

## Texturi și licențe

Texturile din `assets/textures/` (Pământ, nori, Lună, Marte, Saturn, inelele lui Saturn, Soare, Mercur, Venus, Jupiter, Uranus, Neptun) sunt de la
[Solar System Scope](https://www.solarsystemscope.com/textures/), derivate din date NASA, licență
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Atribuire: „Texture by Solar System Scope".
Sateliții Phobos, Deimos, Io, Europa, Ganymede, Callisto, Titania și Triton folosesc textura Lunii, colorată (nu sunt hărțile lor reale), iar Titan are doar culoare.
Fundalurile din `assets/backgrounds/` și imaginile de arătat camerei sunt generate procedural.
