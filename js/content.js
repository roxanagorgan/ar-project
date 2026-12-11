// =====================================================================
// CONȚINUTUL: textul pentru fiecare pagină și pentru fiecare componentă
// Textele sunt ținute separat de logică, ca să le poți modifica fără să atingi codul.
// =====================================================================

// Ordinea paginilor = ordinea imaginilor încărcate în compilatorul MindAR
// bg = fundalul cosmic afișat în locul camerei cât timp pagina e recunoscută
// place = „locul” corpului ceresc în Sistemul Solar (distanțe medii față de Soare, conform NASA)
const PAGES = [
  { title: 'Pământul',
    text: 'A treia planetă de la Soare și singura despre care știm că are viață. Are un singur satelit natural, Luna.',
    bg: 'assets/backgrounds/0-pamant.jpg',
    place: 'Locul în Sistemul Solar: a 3-a planetă, la 1 UA (circa 150 milioane km) de Soare' },
  { title: 'Marte',
    text: 'A patra planetă de la Soare, numită „planeta roșie”. Are doi sateliți mici: Phobos și Deimos.',
    bg: 'assets/backgrounds/1-marte.jpg',
    place: 'Locul în Sistemul Solar: a 4-a planetă, la circa 1,5 UA (228 milioane km) de Soare' },
  { title: 'Saturn',
    text: 'A șasea planetă de la Soare, o planetă gazoasă uriașă, cunoscută pentru inelele sale.',
    bg: 'assets/backgrounds/2-saturn.jpg',
    place: 'Locul în Sistemul Solar: a 6-a planetă, la circa 9,5 UA (1,43 miliarde km) de Soare' },
  { title: 'Soarele',
    text: 'Steaua din centrul Sistemului Solar. Toate planetele se rotesc în jurul lui.',
    bg: 'assets/backgrounds/3-soare.jpg',
    place: 'Locul în Sistemul Solar: centrul lui. 1 UA = distanța medie Pământ–Soare' },
  // Paginile 4-8: date din NASA Planetary Fact Sheet (nssdc.gsfc.nasa.gov/planetary/factsheet/)
  { title: 'Mercur',
    text: 'Cea mai apropiată planetă de Soare și cea mai mică. Nu are sateliți.',
    bg: 'assets/backgrounds/4-mercur.jpg',
    place: 'Locul în Sistemul Solar: prima planetă, la circa 0,39 UA (57,9 milioane km) de Soare' },
  { title: 'Venus',
    text: 'A doua planetă de la Soare și cea mai fierbinte. Se rotește în sens invers față de majoritatea planetelor.',
    bg: 'assets/backgrounds/5-venus.jpg',
    place: 'Locul în Sistemul Solar: a 2-a planetă, la circa 0,72 UA (108,2 milioane km) de Soare' },
  { title: 'Jupiter',
    text: 'A cincea planetă de la Soare și cea mai mare din Sistemul Solar, o planetă gazoasă uriașă.',
    bg: 'assets/backgrounds/6-jupiter.jpg',
    place: 'Locul în Sistemul Solar: a 5-a planetă, la circa 5,2 UA (778,5 milioane km) de Soare' },
  { title: 'Uranus',
    text: 'A șaptea planetă de la Soare. Axa ei este atât de înclinată, încât se rotește aproape „culcată”.',
    bg: 'assets/backgrounds/7-uranus.jpg',
    place: 'Locul în Sistemul Solar: a 7-a planetă, la circa 19 UA (2,87 miliarde km) de Soare' },
  { title: 'Neptun',
    text: 'A opta și cea mai îndepărtată planetă de Soare, de un albastru intens.',
    bg: 'assets/backgrounds/8-neptun.jpg',
    place: 'Locul în Sistemul Solar: a 8-a planetă, la circa 30 UA (4,5 miliarde km) de Soare' }
];

// Textul afișat când atingi o componentă (cheia = valoarea din part-info="...")
const PARTS = {
  pamant:  { title: 'Pământul',
             text: 'Diametru: aproximativ 12.742 km. Circa 71% din suprafață este acoperită de apă.' },
  luna:    { title: 'Luna',
             text: 'Diametru: aproximativ 3.474 km. Se află în medie la 384.400 km de Pământ și ne arată mereu aceeași față.' },
  marte:   { title: 'Marte',
             text: 'Diametru: aproximativ 6.779 km. Culoarea roșie vine de la oxidul de fier (rugina) din sol. Aici se află Olympus Mons, cel mai înalt vulcan cunoscut din Sistemul Solar.' },
  phobos:  { title: 'Phobos',
             text: 'Cel mai mare dintre cei doi sateliți ai lui Marte, cu un diametru mediu de circa 22 km. Are o formă neregulată, ca un cartof.' },
  deimos:  { title: 'Deimos',
             text: 'Cel mai mic satelit al lui Marte, cu un diametru mediu de circa 12 km.' },
  saturn:  { title: 'Saturn',
             text: 'Diametru la ecuator: aproximativ 120.500 km. Densitatea medie este mai mică decât a apei.' },
  inele:   { title: 'Inelele lui Saturn',
             text: 'Sunt formate din miliarde de bucăți de gheață și rocă, de la fire de praf până la blocuri cât o casă.' },
  titan:   { title: 'Titan',
             text: 'Cel mai mare satelit al lui Saturn (diametru circa 5.150 km) și singurul satelit cu o atmosferă densă, formată mai ales din azot.' },
  soare:   { title: 'Soarele',
             text: 'Diametru: aproximativ 1,39 milioane km. Conține circa 99,8% din masa întregului Sistem Solar. Lumina lui ajunge la noi în circa 8 minute.' },
  pata:    { title: 'Pată solară',
             text: 'Zonă mai rece și mai întunecată de pe suprafața Soarelui, produsă de câmpul magnetic puternic din acel loc.' },
  coroana: { title: 'Coroana solară',
             text: 'Stratul exterior al atmosferei Soarelui. Este mult mai fierbinte decât suprafața: peste un milion de grade.' },
  mercur:  { title: 'Mercur',
             text: 'Diametru: aproximativ 4.879 km. O rotație în jurul axei durează circa 59 de zile pământești.' },
  venus:   { title: 'Venus',
             text: 'Diametru: aproximativ 12.104 km. Temperatura medie este de circa 464 °C.' },
  jupiter: { title: 'Jupiter',
             text: 'Diametru: aproximativ 142.984 km. Se rotește foarte repede: o zi durează circa 10 ore.' },
  marea_pata: { title: 'Marea Pată Roșie',
             text: 'O furtună uriașă din atmosfera lui Jupiter, observată de foarte mult timp.' },
  io:      { title: 'Io',
             text: 'Satelit al lui Jupiter cu diametrul de circa 3.643 km. Are vulcani activi.' },
  europa:  { title: 'Europa',
             text: 'Satelit al lui Jupiter cu diametrul de circa 3.122 km. Sub scoarța de gheață se crede că există un ocean.' },
  ganymede: { title: 'Ganymede',
             text: 'Cel mai mare satelit din Sistemul Solar, cu un diametru de circa 5.262 km.' },
  callisto: { title: 'Callisto',
             text: 'Satelit al lui Jupiter cu diametrul de circa 4.821 km, acoperit de cratere.' },
  uranus:  { title: 'Uranus',
             text: 'Diametru: aproximativ 51.118 km. Temperatura medie este de circa -195 °C.' },
  inele_uranus: { title: 'Inelele lui Uranus',
             text: 'Uranus are un sistem de inele înguste și întunecate, mult mai greu de văzut decât cele ale lui Saturn.' },
  titania: { title: 'Titania',
             text: 'Cel mai mare satelit al lui Uranus, cu un diametru de circa 1.578 km.' },
  neptun:  { title: 'Neptun',
             text: 'Diametru: aproximativ 49.528 km. Temperatura medie este de circa -200 °C.' },
  triton:  { title: 'Triton',
             text: 'Cel mai mare satelit al lui Neptun, cu un diametru de circa 2.707 km. Se rotește în jurul planetei în sens invers.' }
};

// =====================================================================
// QUIZ: o întrebare pentru fiecare pagină, în aceeași ordine ca PAGES.
// options[0] este MEREU răspunsul corect; butoanele sunt amestecate la afișare.
// Răspunsurile se bazează pe informațiile din PAGES și PARTS și nu sunt scrise pe imagini.
// =====================================================================
const QUIZ = [
  { question: 'Ce satelit natural are Pământul?', options: ['Luna', 'Titan', 'Phobos'] },
  { question: 'Câți sateliți are Marte?', options: ['Doi', 'Unul', 'Patru'] },
  { question: 'Care este cel mai mare satelit al lui Saturn?', options: ['Titan', 'Io', 'Triton'] },
  { question: 'În cât timp ajunge lumina Soarelui la noi?', options: ['Circa 8 minute', 'Circa 8 secunde', 'Circa 8 ore'] },
  { question: 'Câți sateliți are Mercur?', options: ['Niciunul', 'Unul', 'Doi'] },
  { question: 'Cum se rotește Venus față de majoritatea planetelor?', options: ['În sens invers', 'În același sens', 'Nu se rotește deloc'] },
  { question: 'Ce este Marea Pată Roșie de pe Jupiter?', options: ['O furtună uriașă', 'Un ocean', 'Un crater'] },
  { question: 'Care este cel mai mare satelit al lui Uranus?', options: ['Titania', 'Triton', 'Ganymede'] },
  { question: 'Care este cel mai mare satelit al lui Neptun?', options: ['Triton', 'Titan', 'Europa'] }
];
