# Sistemul Solar AR

Manual interactiv despre sistemul solar în realitate augmentată (proiect de laborator, master USV).
Camera recunoaște o pagină tipărită, iar deasupra ei apare un model 3D care poate fi rotit, mărit și atins.

Tehnologii: A-Frame 1.5.0 + MindAR 1.2.5 (image tracking), JavaScript simplu, fără pas de build.

## 1. Generarea `assets/targets.mind`

Fișierul cu „amprentele” paginilor nu vine cu proiectul; îl creezi tu o singură dată:

1. Deschide compilatorul MindAR: https://hiukim.github.io/mind-ar-js-doc/tools/compile
2. Încarcă cele 9 imagini din `pages/`, **exact în această ordine** (numele încep cu indexul): 0 = Pământ, 1 = Marte, 2 = Saturn, 3 = Soare, 4 = Mercur, 5 = Venus, 6 = Jupiter, 7 = Uranus, 8 = Neptun.
3. Apasă „Start”, apoi „Download compiled” și salvează fișierul ca `assets/targets.mind`.

Alege imagini cu multe detalii și contrast mare, fără zone uniforme mari (paginile doar cu text se recunosc prost).

## 2. Rularea

Camera funcționează doar pe HTTPS sau pe `localhost`; `file://` nu merge.

- **Laptop:** în folderul proiectului rulează `npx serve .` (sau Live Server din VS Code), apoi deschide `http://localhost:<port>`.
- **Telefon:** pune proiectul pe HTTPS (GitHub Pages, Netlify) sau folosește un tunel temporar.

## Structura

- `index.html` — scena și elementele de interfață
- `css/style.css` — stilurile
- `js/content.js` — textele (`PAGES`, `PARTS`)
- `js/ui.js` — ecranul de start, ghidarea, panoul de informații și evenimentele de apariție/dispariție a paginilor
- `js/quiz.js` — modul quiz (întrebările sunt în `js/content.js`, în `QUIZ`)
- `js/components.js` — componentele A-Frame (`interactive-model`, `part-info`)
- `assets/` — `targets.mind`, texturi, modele
- `pages/` — imaginile paginilor pentru tipărit

## Texturi și licențe

Texturile din `assets/textures/` (Pământ, nori, Lună, Marte, Saturn, inelele lui Saturn, Soare, Mercur, Venus, Jupiter, Uranus, Neptun) sunt de la
[Solar System Scope](https://www.solarsystemscope.com/textures/), derivate din date NASA, licență
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Atribuire: „Texture by Solar System Scope".
Sateliții Phobos, Deimos, Io, Europa, Ganymede, Callisto, Titania și Triton folosesc textura Lunii, colorată (nu sunt hărțile lor reale), iar Titan are doar culoare.
Fundalurile din `assets/backgrounds/` și paginile din `pages/` sunt generate procedural.
