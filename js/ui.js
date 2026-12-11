// =====================================================================
// PANOUL DE INFORMAȚII și reacția la apariția/dispariția paginilor
// Se încarcă după content.js (folosește PAGES) și înaintea components.js
// (care folosește showInfo și pointerMoved).
// =====================================================================

let visibleTargets = 0;   // câte pagini se văd acum în cameră
let pointerMoved = 0;     // cât s-a mișcat degetul/mouse-ul de la apăsare (în pixeli)

function showInfo(item, isPart) {
  const info = document.querySelector('#info');
  info.querySelector('h2').textContent = item.title;
  info.querySelector('p').textContent = item.text;
  info.querySelector('small').textContent = isPart
    ? 'Atinge alte părți ale modelului pentru detalii.'
    : 'Trage ca să rotești, folosește două degete sau rotița pentru zoom. Atinge o parte pentru detalii.';
  info.style.display = 'block';
  document.querySelector('#reset').style.display = 'block';
}

// Eticheta cu locul corpului ceresc în Sistemul Solar. Fundalul cosmic propriu-zis
// este desenat în scena 3D de componenta space-backdrop (components.js), în jurul paginii.
function setSpace(page) {
  const place = document.querySelector('#place');
  if (page) {
    place.textContent = page.place;
    place.style.display = 'block';
  } else {
    place.style.display = 'none';
  }
}

function hideInfo() {
  document.querySelector('#info').style.display = 'none';
  document.querySelector('#reset').style.display = 'none';
}

// =====================================================================
// ECRANUL DE START, GHIDAREA și ERORILE CAMEREI
// =====================================================================

// =====================================================================
// IMAGINE NERECUNOSCUTĂ
// =====================================================================
// MindAR anunță doar când RECUNOAȘTE o imagine; nu știe să spună „asta e o imagine străină".
// De aceea ghicim: dacă în interiorul cadrului sunt multe detalii (ceva este ținut acolo)
// câteva secunde la rând și nimic nu e recunoscut, cadrul devine roșu.
// Pragurile depind de fundalul din cameră. Deschide aplicația cu ?debug în adresă ca să
// vezi pe ecran valoarea măsurată și să le reglezi.

const UNKNOWN = {
  on: 0.12,      // peste această proporție de „margini" considerăm că e ceva în cadru
  off: 0.08,     // sub ea considerăm cadrul gol (două praguri, ca să nu pâlpâie)
  seconds: 3     // cât așteptăm recunoașterea înainte să afișăm eroarea
};
const GUIDE_TEXT = 'Poziționează o imagine din Sistemul Solar în fața camerei';
const UNKNOWN_TEXT = 'Nu recunosc imaginea. Folosește una dintre imaginile din Sistemul Solar și ține-o întreagă în cadru, fără reflexii.';

let detailSince = null;   // de când se văd detalii în cadru
const sample = document.createElement('canvas');
sample.width = 100;
sample.height = 140;

// Proporția de pixeli aflați pe o „margine" (diferență mare de luminozitate față de vecini)
function detailAmount(source, sx, sy, sw, sh) {
  const ctx = sample.getContext('2d', { willReadFrequently: true });
  const { width: w, height: h } = sample;
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, w, h);
  const px = ctx.getImageData(0, 0, w, h).data;
  const gray = (x, y) => {
    const i = (y * w + x) * 4;
    return 0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2];
  };
  let edges = 0;
  for (let y = 0; y < h - 1; y++) {
    for (let x = 0; x < w - 1; x++) {
      const g = gray(x, y);
      if (Math.abs(gray(x + 1, y) - g) + Math.abs(gray(x, y + 1) - g) > 30) edges++;
    }
  }
  return edges / ((w - 1) * (h - 1));
}

// Zona din imaginea camerei care se vede în interiorul cadrului de pe ecran
function detailInFrame() {
  const video = document.querySelector('video');
  if (!video || !video.videoWidth) return null;
  const frame = document.querySelector('#frame span').getBoundingClientRect();
  const shown = video.getBoundingClientRect();   // MindAR mărește și decupează video-ul pe ecran
  const scale = video.videoWidth / shown.width;
  return detailAmount(video, (frame.left - shown.left) * scale, (frame.top - shown.top) * scale,
    frame.width * scale, frame.height * scale);
}

function setUnknown(unknown) {
  document.querySelector('#frame').classList.toggle('unknown', unknown);
  const guide = document.querySelector('#guide');
  guide.classList.toggle('unknown', unknown);
  const text = unknown ? UNKNOWN_TEXT : GUIDE_TEXT;
  if (guide.textContent !== text) guide.textContent = text;
}

function checkUnknownImage() {
  if (document.querySelector('#frame').hidden) return;   // o imagine e deja recunoscută
  const detail = detailInFrame();
  if (detail === null) return;

  if (detail < UNKNOWN.off) { detailSince = null; setUnknown(false); }
  else if (detail > UNKNOWN.on && detailSince === null) detailSince = Date.now();

  if (detailSince !== null && Date.now() - detailSince >= UNKNOWN.seconds * 1000) setUnknown(true);

  if (location.search.includes('debug')) showDebug(detail);
}

// Doar cu ?debug în adresă: o casetă separată cu valoarea măsurată și starea
function showDebug(detail) {
  let box = document.querySelector('#debug');
  if (!box) {
    box = document.createElement('div');
    box.id = 'debug';
    box.style.cssText = 'position:fixed;left:12px;top:50%;z-index:200;padding:8px 12px;background:#000;color:#0f0;font:16px monospace';
    document.body.appendChild(box);
  }
  const seconds = detailSince === null ? '-' : Math.round((Date.now() - detailSince) / 1000) + ' s';
  box.textContent = `detalii: ${detail.toFixed(3)} | prag: ${UNKNOWN.on} | timp: ${seconds}`;
}

function setGuide(visible) {
  document.querySelector('#guide').hidden = !visible;
  document.querySelector('#frame').hidden = !visible;   // cadrul apare și dispare odată cu mesajul
  detailSince = null;
  setUnknown(false);   // de fiecare dată o luăm de la zero (cadru alb, mesajul obișnuit)
}

// MindAR spune doar că „video a eșuat". Ca să explicăm DE CE, cerem noi camera încă o dată:
// browserul răspunde cu numele erorii.
async function cameraErrorMessage() {
  // pe adrese care nu sunt HTTPS sau localhost, browserul nu oferă deloc acces la cameră
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    return 'Browserul nu permite folosirea camerei aici. Deschide aplicația prin HTTPS sau pe localhost, în Chrome, Safari sau Firefox.';
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    stream.getTracks().forEach((track) => track.stop());   // eliberăm camera imediat
  } catch (error) {
    if (error.name === 'NotAllowedError' || error.name === 'SecurityError') {
      return 'Accesul la cameră a fost refuzat. Permite camera din setările browserului (sau ale sistemului), apoi încearcă din nou.';
    }
    if (error.name === 'NotFoundError' || error.name === 'OverconstrainedError') {
      return 'Nu am găsit nicio cameră. Conectează o cameră sau folosește un telefon, apoi încearcă din nou.';
    }
    if (error.name === 'NotReadableError') {
      return 'Camera este folosită de altă aplicație. Închide aplicația respectivă, apoi încearcă din nou.';
    }
  }
  return 'A apărut o problemă la pornirea camerei. Încearcă din nou.';
}

function setupStart() {
  const scene = document.querySelector('a-scene');
  const button = document.querySelector('#start-button');

  // butonul devine activ abia când scena 3D (și deci MindAR) e pregătită
  const enable = () => { button.disabled = false; button.textContent = 'Pornește camera'; };
  if (scene.renderStarted) enable();
  else scene.addEventListener('renderstart', enable);

  button.addEventListener('click', () => {
    document.querySelector('#start').hidden = true;
    scene.systems['mindar-image-system'].start();
  });

  scene.addEventListener('arReady', () => {
    setGuide(visibleTargets === 0);
    setInterval(checkUnknownImage, 500);
  });

  scene.addEventListener('arError', async () => {
    setGuide(false);
    const box = document.querySelector('#error');
    box.querySelector('p').textContent = await cameraErrorMessage();
    box.hidden = false;
  });

  document.querySelector('#retry-button').addEventListener('click', () => location.reload());
}

// Când o pagină apare sau dispare din cameră (evenimentele MindAR)
window.addEventListener('DOMContentLoaded', () => {
  // Dacă A-Frame nu s-a încărcat, components.js a înlocuit deja pagina cu un mesaj de eroare
  if (typeof AFRAME === 'undefined') return;

  setupStart();

  document.querySelectorAll('[mindar-image-target]').forEach((target) => {
    const page = PAGES[Number(target.dataset.page)];
    target.addEventListener('targetFound', () => { visibleTargets++; setGuide(false); showInfo(page, false); setSpace(page); });
    target.addEventListener('targetLost', () => {
      visibleTargets = Math.max(0, visibleTargets - 1);
      if (visibleTargets === 0) { hideInfo(); setSpace(null); setGuide(true); }
    });
  });

  document.querySelector('#reset').addEventListener('click', () => {
    window.dispatchEvent(new Event('reset-models'));
  });
});
