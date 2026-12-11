// Dacă A-Frame nu s-a încărcat (fără internet, CDN blocat), afișăm un mesaj clar
// în loc de erori greu de înțeles în consolă.
if (typeof AFRAME === 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    document.body.innerHTML =
      '<p style="padding:20px;font-size:16px">Librăria A-Frame nu s-a putut încărca. ' +
      'Verifică conexiunea la internet și deschide pagina printr-un server local (localhost), ' +
      'într-un browser obișnuit (Chrome, Safari, Firefox).</p>';
  });
  throw new Error('A-Frame nu este încărcat');
}

// =====================================================================
// NETEZIREA MIȘCĂRII paginii (anti-tremur)
// =====================================================================
// MindAR estimează poziția paginii la fiecare cadru, iar estimarea are un mic zgomot, de
// aceea modelul tremură. Filtrul din MindAR nu e suficient, deci mai adăugăm unul al nostru:
// poziția, rotația și mărimea „afișate" ajung doar o fracțiune din drum spre valoarea nouă.
//   - mișcare mică (zgomot)  → fracțiune mică  → modelul stă liniștit
//   - mișcare mare (muți pagina) → fracțiune mare → modelul te urmărește fără să rămână în urmă
// Se aplică chiar înainte de desenare (updateMatrixWorld), ca să nu depindă de ordinea
// în care rulează componentele.

AFRAME.registerComponent('smooth-pose', {
  schema: {
    base: { default: 0.08 },    // cât de mult „urmărește" când mișcarea e mică (mai mic = mai neted)
    gain: { default: 3 },       // cât crește urmărirea când mișcarea e mare
    max: { default: 0.8 }       // limita superioară
  },
  init: function () {
    const THREE = AFRAME.THREE;
    const d = this.data;
    const obj = this.el.object3D;
    const p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    const cp = new THREE.Vector3(), cq = new THREE.Quaternion(), cs = new THREE.Vector3();
    let has = false;

    // la o nouă apariție a paginii pornim direct din poziția nouă, fără „alunecare" de la vechea poziție
    this.el.addEventListener('targetFound', () => { has = false; });

    const original = obj.updateMatrixWorld.bind(obj);
    obj.updateMatrixWorld = function (force) {
      if (obj.visible) {
        obj.matrix.decompose(p, q, sc);
        if (!has) {
          cp.copy(p); cq.copy(q); cs.copy(sc); has = true;
        } else {
          const size = Math.max(cs.x, 1e-6);                 // ~ lățimea paginii în unitățile lumii
          const move = cp.distanceTo(p) / size;              // mutare relativă la mărimea paginii
          const turn = cq.angleTo(q);                        // rotire, în radiani
          const aMove = Math.min(d.max, d.base + move * d.gain);
          const aTurn = Math.min(d.max, d.base + turn * d.gain * 3);
          cp.lerp(p, aMove);
          cs.lerp(sc, aMove);
          cq.slerp(q, aTurn);
        }
        obj.matrix.compose(cp, cq, cs);
      }
      original(force);
    };
  }
});

// =====================================================================
// FUNDAL COSMIC în jurul paginii reale
// =====================================================================
// Ideea: în spatele a tot ce se vede punem un plan mare cu imaginea cosmosului, iar în
// locul paginii tipărite punem un „ocluder": un dreptunghi invizibil care scrie doar în
// bufferul de adâncime (colorWrite: false). Planul cosmic, fiind mai în spate, nu se
// desenează în dreptunghiul paginii, deci acolo se vede camera (pagina reală), iar în jur
// se vede spațiul.
//
// De ce planul cosmic NU e legat de pagină: poziția paginii estimată de MindAR tremură
// ușor la fiecare cadru, iar un obiect mare și îndepărtat ar amplifica tremuratul (o mică
// rotație a paginii devine o mișcare mare la distanță). Îl legăm de cameră, care nu se
// mișcă în scenă, deci fundalul stă perfect liniștit. Doar marginea „ferestrei" urmărește
// pagina.

AFRAME.registerComponent('space-backdrop', {
  schema: {
    src: { type: 'string' },
    pageHeight: { default: 1.4 },   // imaginile paginilor sunt 1000x1400 → înălțimea = 1.4 × lățimea
    size: { default: 110 },         // mărimea planului cosmic
    depth: { default: 50 }          // cât de departe în fața camerei stă (mult mai departe decât pagina)
  },
  init: function () {
    const THREE = AFRAME.THREE;
    const d = this.data;

    const occluder = new THREE.Mesh(
      new THREE.PlaneGeometry(1, d.pageHeight),
      new THREE.MeshBasicMaterial({ colorWrite: false })
    );
    occluder.renderOrder = -1;   // se desenează primul, ca adâncimea lui să fie deja scrisă
    this.el.object3D.add(occluder);   // legat de pagină: urmărește pagina reală

    const tex = new THREE.TextureLoader().load(d.src);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(d.size, d.size),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    this.backdrop.position.z = -d.depth;
    this.backdrop.visible = false;   // apare doar cât timp pagina e recunoscută

    // legat de cameră (nu de pagină), ca să nu moștenească tremuratul
    const camera = this.el.sceneEl.querySelector('a-camera');
    camera.object3D.add(this.backdrop);

    this.camera = camera;
    this.depth = null;   // adâncimea curentă a fundalului (netezită)
    this.el.addEventListener('targetFound', () => { this.backdrop.visible = true; this.depth = null; });
    this.el.addEventListener('targetLost', () => { this.backdrop.visible = false; });
  },

  // MindAR nu garantează ce înseamnă „o unitate" în lume (depinde de cameră), așa că un
  // fundal pus la o distanță fixă putea ajunge ÎN FAȚA paginii și a planetei. De aceea
  // măsurăm cât de departe e pagina de cameră și punem fundalul de 3 ori mai departe.
  // Îl mărim proporțional cu distanța, ca pe ecran să arate mereu la fel (nu se vede
  // nicio schimbare, doar ordinea de adâncime e corectă).
  tick: function () {
    if (!this.backdrop.visible) return;
    const THREE = AFRAME.THREE;
    this._a = this._a || new THREE.Vector3();
    this._b = this._b || new THREE.Vector3();
    this.el.object3D.getWorldPosition(this._a);
    this.camera.object3D.getWorldPosition(this._b);
    const target = this._a.distanceTo(this._b) * 3;
    if (!(target > 0)) return;
    this.depth = this.depth === null ? target : this.depth + (target - this.depth) * 0.05;
    this.backdrop.position.z = -this.depth;
    // Mărimea „la acoperire" (ca background-size: cover): planul trebuie să umple ecranul
    // pe orice formă ar avea fereastra (laptop lat, telefon înalt). Citim câmpul vizual din
    // matricea de proiecție a camerei: elements[0] și [5] = 1 / tangenta jumătății de unghi.
    const proj = this.el.sceneEl.camera.projectionMatrix.elements;
    const w = (2 * this.depth) / proj[0];
    const h = (2 * this.depth) / proj[5];
    this.backdrop.scale.setScalar((Math.max(w, h) / this.data.size) * 1.05);
    if (!this._logged) { console.log('[space-backdrop] distanța paginii față de cameră:', this._a.distanceTo(this._b)); this._logged = true; }
  }
});

// =====================================================================
// Textură pentru inelele lui Saturn
// =====================================================================
// a-ring își calculează singur coordonatele texturii „în plan", ca pe un pătrat, ceea ce
// ar strica imaginea inelelor (o bandă îngustă, de la interior spre exterior). Aici
// recalculăm: u = cât de departe de centru e punctul (0 la marginea interioară, 1 la cea
// exterioară), deci banda se desfășoară radial, ca pe inelele reale.

AFRAME.registerComponent('radial-ring-uv', {
  schema: { inner: { default: 0.25 }, outer: { default: 0.45 } },
  init: function () {
    this.fix = () => {
      const mesh = this.el.getObject3D('mesh');
      if (!mesh || !mesh.geometry) return;
      const pos = mesh.geometry.attributes.position;
      const uv = mesh.geometry.attributes.uv;
      for (let i = 0; i < pos.count; i++) {
        const r = Math.hypot(pos.getX(i), pos.getY(i));
        uv.setXY(i, (r - this.data.inner) / (this.data.outer - this.data.inner), 0.5);
      }
      uv.needsUpdate = true;
    };
    this.el.addEventListener('object3dset', (e) => { if (e.detail.type === 'mesh') this.fix(); });
    this.fix();
  }
});

// =====================================================================
// INTERACȚIUNE: rotire prin tragere + zoom (rotiță sau două degete)
// =====================================================================

AFRAME.registerComponent('interactive-model', {
  init: function () {
    const obj = this.el.object3D;
    let lastX = null;      // poziția anterioară a degetului, pentru rotire
    let lastDist = null;   // distanța anterioară dintre două degete, pentru zoom
    let scale = 1;

    const setScale = (s) => {
      scale = Math.min(2.5, Math.max(0.5, s));   // limităm zoom-ul între 0.5x și 2.5x
      obj.scale.set(scale, scale, scale);
    };

    // --- Rotire ---
    const startDrag = (x) => { lastX = x; pointerMoved = 0; };
    const drag = (x) => {
      if (lastX === null) return;
      const dx = x - lastX;
      pointerMoved += Math.abs(dx);
      obj.rotation.y += dx * 0.01;   // mișcarea pe orizontală devine rotație
      lastX = x;
    };
    const endDrag = () => { lastX = null; };

    window.addEventListener('mousedown', (e) => startDrag(e.clientX));
    window.addEventListener('mousemove', (e) => drag(e.clientX));
    window.addEventListener('mouseup', endDrag);

    // --- Atingere: un deget = rotire, două degete = zoom (pinch) ---
    const touchDistance = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);

    window.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) startDrag(e.touches[0].clientX);
      if (e.touches.length === 2) { lastDist = touchDistance(e.touches); lastX = null; pointerMoved = 99; }
    });
    window.addEventListener('touchmove', (e) => {
      if (e.touches.length === 1) drag(e.touches[0].clientX);
      if (e.touches.length === 2 && lastDist) {
        const d = touchDistance(e.touches);
        setScale(scale * (d / lastDist));   // degetele se depărtează → mărim
        lastDist = d;
      }
    });
    window.addEventListener('touchend', () => { endDrag(); lastDist = null; });

    // --- Rotița mouse-ului ---
    window.addEventListener('wheel', (e) => setScale(scale * (e.deltaY < 0 ? 1.1 : 0.9)));

    // --- Butonul "Resetează" ---
    window.addEventListener('reset-models', () => { obj.rotation.set(0, 0, 0); setScale(1); });
  }
});

// =====================================================================
// ATINGEREA UNEI COMPONENTE (raycasting)
// Din punctul atins pornește o rază; primul obiect "clickable" lovit
// de rază primește evenimentul 'click'.
// =====================================================================

// =====================================================================
// EVIDENȚIEREA componentei selectate
// =====================================================================
// Peste obiectul atins desenăm un contur: o „plasă" de linii pentru sfere, două cercuri
// pentru inele. Rămâne până la următoarea selecție. Conturul e copil al obiectului, deci
// se mișcă odată cu el (de exemplu odată cu un satelit care orbitează).

let selection = null;   // conturul afișat acum

function clearSelection() {
  if (!selection) return;
  selection.parent.remove(selection);
  selection.traverse((node) => {
    if (node.isMesh) { node.geometry.dispose(); node.material.dispose(); }
  });
  selection = null;
}

function selectPart(el, color = '#ffd84d') {
  clearSelection();
  const THREE = AFRAME.THREE;
  const mesh = el.getObject3D('mesh');
  if (!mesh) return;
  const params = mesh.geometry.parameters;
  const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8 });
  selection = new THREE.Group();

  if (params.innerRadius !== undefined) {            // inel
    [params.innerRadius, params.outerRadius].forEach((radius) => {
      selection.add(new THREE.Mesh(new THREE.TorusGeometry(radius, 0.005, 8, 96), material));
    });
  } else {                                           // sferă
    material.wireframe = true;
    selection.add(new THREE.Mesh(new THREE.SphereGeometry(params.radius * 1.1, 14, 10), material));
  }
  // raza de atingere trebuie să ignore conturul, altfel ar „fura" atingerile obiectelor de lângă
  selection.traverse((node) => { node.raycast = () => {}; });
  el.object3D.add(selection);
}

AFRAME.registerComponent('part-info', {
  schema: { type: 'string' },
  init: function () {
    const el = this.el;
    el.classList.add('clickable');   // doar obiectele cu această clasă sunt testate de rază

    // mic efect de "puls" ca să se vadă ce ai atins
    el.setAttribute('animation__pulse',
      'property: scale; from: 1.3 1.3 1.3; to: 1 1 1; dur: 400; startEvents: pulse');

    el.addEventListener('click', () => {
      if (pointerMoved > 8) return;   // a fost tragere pentru rotire, nu atingere
      const part = PARTS[this.data];
      if (!part) return;
      el.emit('pulse');
      selectPart(el);
      showInfo(part, true);
    });
  }
});
