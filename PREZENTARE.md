# Sistemul Solar AR — prezentare

Un manual interactiv despre Sistemul Solar, în **realitate augmentată (AR)**.
Arăți camerei imaginea unei planete, iar deasupra ei apare planeta în 3D: o poți roti, mări și atinge ca să afli mai multe.

---

## Ce este realitatea augmentată?

Realitatea augmentată adaugă obiecte virtuale peste imaginea lumii reale, văzută prin cameră.
Spre deosebire de realitatea virtuală, nu te scoate din lumea reală: obiectul virtual pare că stă **pe** un obiect real, aici pe imaginea din manual.

Ca să pară real, aplicația trebuie să rezolve trei probleme:
1. **Ce** obiect real vede camera? (recunoaștere)
2. **Unde** este el și cum e înclinat? (estimarea poziției)
3. Cum **lipesc** obiectul virtual de el, la fiecare mișcare? (ancorare)

---

## Conceptele AR demonstrate

### 1. Image tracking — recunoașterea și urmărirea imaginii

**Ce vede publicul:** când pui imaginea cu Saturn în fața camerei, apare Saturn, nu altă planetă.

**Cum funcționează, pe scurt:**
- Înainte de folosire, fiecare imagine e transformată într-o „amprentă”: o listă de puncte caracteristice, adică colțuri și detalii cu contrast mare. Toate amprentele stau într-un singur fișier, `targets.mind`.
- În fiecare cadru al camerei, aplicația caută aceleași puncte și le compară cu amprentele. Dacă se potrivesc destule, imaginea e recunoscută.
- Din felul în care apar punctele (mai apropiate, mai depărtate, deformate), aplicația calculează **poziția și înclinarea** imaginii față de cameră.

**De ce contează designul imaginilor:** o imagine cu multe detalii și contrast mare are multe puncte de recunoscut. Am observat asta în practică: Uranus, Neptun și Mercur, cu suprafețe aproape netede, erau recunoscute prost sau confundate. Problema a dispărut după ce am adăugat în jurul planetei detalii proprii fiecărei pagini.

### 2. Ancorarea conținutului virtual pe obiectul real

**Ce vede publicul:** planeta „stă” deasupra imaginii. Dacă înclini sau muți telefonul, planeta se înclină și se mută odată cu ea.

**Cum funcționează:** imaginea recunoscută devine un **punct de ancorare**. Planeta 3D e legată de ancoră și se desenează mereu în raport cu ea, puțin deasupra paginii, ca și cum ar ieși din manual.

**Problema tremuratului:** poziția estimată are un mic „zgomot” de la un cadru la altul, așa că planeta tremura. Am adăugat o **netezire a mișcării**:
- la mișcări mici, care sunt zgomot, planeta se deplasează doar puțin, deci stă liniștită;
- la mișcări mari, adică atunci când chiar muți imaginea, planeta te urmărește repede.

### 3. Ocluzia — fundalul cosmic în jurul imaginii reale

**Ce vede publicul:** în jurul imaginii, camera e înlocuită de un fundal cosmic care arată locul planetei în Sistemul Solar. Imaginea reală rămâne totuși vizibilă.

**Cum funcționează:** peste imaginea reală punem un dreptunghi **invizibil**, care nu are culoare, dar „ocupă loc” în scena 3D. Fundalul cosmic, aflat în spate, nu se mai desenează acolo, așa că prin dreptunghi se vede camera. Același principiu, numit **ocluzie**, e folosit în AR ca obiectele reale să poată acoperi obiecte virtuale.

### 4. Raycasting — atingerea obiectelor 3D

**Ce vede publicul:** atingi Titan pe ecran și apare informația despre Titan, nu despre Saturn.

**Cum funcționează:** din punctul atins pe ecran, aplicația „trage” o rază invizibilă în scena 3D. Primul obiect lovit de rază este obiectul selectat. Așa se pot alege obiecte mici, chiar și în timp ce se mișcă pe orbită.

### 5. Gesturi de interacțiune

| Gest | Efect |
|---|---|
| Tragere cu un deget (sau mouse-ul) | rotește planeta |
| Două degete depărtate sau apropiate (pinch), rotița mouse-ului | mărește sau micșorează planeta (între 0,5x și 2,5x) |
| Atingere scurtă | afișează informații despre obiectul atins |
| Butonul „Resetează” | readuce planeta la poziția inițială |

Aplicația deosebește o **tragere** de o **atingere** după distanța parcursă de deget: dacă degetul s-a mișcat mai mult de câțiva pixeli, e rotire, nu selecție.

### 6. Ghidarea utilizatorului

O aplicație AR trebuie să-i spună utilizatorului ce să facă:
- un **cadru de încadrare** în centrul ecranului, în proporția imaginilor;
- mesajul „Poziționează o imagine din Sistemul Solar în fața camerei”;
- **cadrul devine roșu** dacă în el se află ceva ce aplicația nu recunoaște. Recunoașterea nu poate spune „aceasta e o imagine străină”, așa că aplicația estimează: dacă vede multe detalii în cadru câteva secunde și nu recunoaște nimic, afișează avertismentul.

---

## Quiz-ul

Un mod de joc pentru verificarea cunoștințelor:
1. Apeși **„Quiz”**.
2. Arăți o imagine și primești o întrebare despre planeta de pe ea, de exemplu *„Care este cel mai mare satelit al lui Saturn?”*.
3. Alegi răspunsul din trei variante: verde înseamnă corect, roșu greșit.
4. La final vezi scorul, de exemplu „7 din 9”, și timpul.

---

## Tehnologii

- **A-Frame**: descrie scena 3D cu etichete asemănătoare HTML.
- **MindAR**: recunoașterea și urmărirea imaginilor.
- **JavaScript simplu**, fără framework, rulat direct în browser.
- Texturi: **Solar System Scope**, derivate din date NASA (licență CC BY 4.0).
- Date științifice: **NASA Planetary Fact Sheet**.

Aplicația rulează în browser, pe laptop, fără instalare. Camera funcționează doar pe `localhost`.

---

## Scenariu de demonstrație (circa 5 minute)

1. **Pornirea:** deschide aplicația și apasă „Pornește camera”. Arată cadrul de încadrare și mesajul de ghidare.
2. **Recunoașterea:** arată imaginea **Pământului**. Apare planeta cu nori și Luna pe orbită, plus fundalul cosmic. Explică pe scurt *image tracking* și *ancorarea*.
3. **Mișcarea:** înclină și mișcă imaginea, ca publicul să vadă că planeta o urmărește.
4. **Gesturile:** rotește planeta prin tragere și mărește-o. Apasă „Resetează”.
5. **Raycasting-ul:** treci la **Saturn** și atinge pe rând planeta, inelele și Titan. Explică raza invizibilă.
6. **Ocluzia:** arată cum imaginea reală rămâne vizibilă, iar în jurul ei apare cosmosul.
7. **Ghidarea:** pune în cadru o imagine oarecare, de exemplu o fotografie de pe telefon. Cadrul devine roșu.
8. **Quiz-ul:** răspunde la 2–3 întrebări, apoi închide quiz-ul ca să apară scorul.

