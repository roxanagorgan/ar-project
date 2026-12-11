// Dacă A-Frame nu s-a încărcat (de exemplu fără internet), afișăm un mesaj clar.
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
// Netezirea mișcării (anti-tremur)
// =====================================================================
// Poziția imaginii estimată de MindAR tremură puțin la fiecare cadru, deci și modelul.
// Aici modelul se apropie doar treptat de poziția nouă:
//   - mișcare mică (tremur): se mișcă puțin, deci stă liniștit;
//   - mișcare mare (muți imaginea): se mișcă mult, deci te urmărește.

AFRAME.registerComponent('smooth-pose', {
  schema: {
    base: { default: 0.08 },    // cât urmărește la mișcări mici (mai mic = mai neted)
    gain: { default: 3 },       // cât crește urmărirea la mișcări mari
    max: { default: 0.8 }       // limita maximă
  },
  init: function () {
    const THREE = AFRAME.THREE;
    const d = this.data;
    const obj = this.el.object3D;
    const p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    const cp = new THREE.Vector3(), cq = new THREE.Quaternion(), cs = new THREE.Vector3();
    let has = false;

    // când imaginea reapare, pornim direct din poziția nouă
    this.el.addEventListener('targetFound', () => { has = false; });

    const original = obj.updateMatrixWorld.bind(obj);
    obj.updateMatrixWorld = function (force) {
      if (obj.visible) {
        obj.matrix.decompose(p, q, sc);
        if (!has) {
          cp.copy(p); cq.copy(q); cs.copy(sc); has = true;
        } else {
          const size = Math.max(cs.x, 1e-6);                 // lățimea imaginii
          const move = cp.distanceTo(p) / size;              // mutarea, raportată la lățimea imaginii
          const turn = cq.angleTo(q);                        // rotirea, în radiani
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
// Fundal cosmic în jurul imaginii
// =====================================================================
// În spatele scenei punem un plan mare cu imaginea cosmosului. Peste imaginea reală punem
// un dreptunghi invizibil (ocluder): el „ascunde" planul cosmic în dreptunghiul imaginii,
// deci acolo se vede camera, iar în jur se vede cosmosul.
// Planul cosmic e legat de cameră, nu de imagine, ca să nu tremure odată cu ea.

AFRAME.registerComponent('space-backdrop', {
  schema: {
    src: { type: 'string' },
    pageHeight: { default: 1.4 },   // imaginile sunt 1000x1400: înălțimea = 1,4 × lățimea
    size: { default: 110 }          // mărimea de bază a planului cosmic
  },
  init: function () {
    const THREE = AFRAME.THREE;
    const d = this.data;

    const occluder = new THREE.Mesh(
      new THREE.PlaneGeometry(1, d.pageHeight),
      new THREE.MeshBasicMaterial({ colorWrite: false })
    );
    occluder.renderOrder = -1;   // se desenează primul
    this.el.object3D.add(occluder);   // legat de imagine

    const tex = new THREE.TextureLoader().load(d.src);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(d.size, d.size),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    this.backdrop.visible = false;   // apare doar când imaginea e recunoscută

    // legat de cameră
    const camera = this.el.sceneEl.querySelector('a-camera');
    camera.object3D.add(this.backdrop);

    this.camera = camera;
    this.depth = null;   // distanța fundalului față de cameră
    this.el.addEventListener('targetFound', () => { this.backdrop.visible = true; this.depth = null; });
    this.el.addEventListener('targetLost', () => { this.backdrop.visible = false; });
  },

  // La fiecare cadru: măsurăm distanța până la imagine și punem fundalul de 3 ori mai
  // departe, ca să fie mereu în spatele planetei. Îl mărim proporțional, ca pe ecran
  // să arate la fel.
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
    // Mărim planul ca să acopere tot ecranul, indiferent de forma ferestrei
    // (ca background-size: cover). Câmpul vizual îl citim din matricea camerei.
    const proj = this.el.sceneEl.camera.projectionMatrix.elements;
    const w = (2 * this.depth) / proj[0];
    const h = (2 * this.depth) / proj[5];
    this.backdrop.scale.setScalar((Math.max(w, h) / this.data.size) * 1.05);
  }
});

// =====================================================================
// Textura inelelor lui Saturn
// =====================================================================
// Textura inelelor e o bandă îngustă. O întindem de la marginea interioară (0)
// la cea exterioară (1) a inelului.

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
// Rotire (tragere) și zoom (rotița mouse-ului sau două degete)
// =====================================================================

AFRAME.registerComponent('interactive-model', {
  init: function () {
    const obj = this.el.object3D;
    let lastX = null;      // poziția anterioară a degetului
    let lastDist = null;   // distanța anterioară dintre două degete
    let scale = 1;

    const setScale = (s) => {
      scale = Math.min(2.5, Math.max(0.5, s));   // zoom între 0.5x și 2.5x
      obj.scale.set(scale, scale, scale);
    };

    // --- Rotire ---
    const startDrag = (x) => { lastX = x; pointerMoved = 0; };
    const drag = (x) => {
      if (lastX === null) return;
      const dx = x - lastX;
      pointerMoved += Math.abs(dx);
      obj.rotation.y += dx * 0.01;   // mișcarea pe orizontală rotește modelul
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
        setScale(scale * (d / lastDist));   // degetele se depărtează: mărim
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
// Atingerea unei componente (raycasting)
// Din punctul atins pornește o rază; primul obiect „clickable" lovit primește un click.
// =====================================================================

AFRAME.registerComponent('part-info', {
  schema: { type: 'string' },
  init: function () {
    const el = this.el;
    el.classList.add('clickable');   // doar obiectele cu această clasă pot fi atinse

    // mic efect de „puls" la atingere
    el.setAttribute('animation__pulse',
      'property: scale; from: 1.3 1.3 1.3; to: 1 1 1; dur: 400; startEvents: pulse');

    el.addEventListener('click', () => {
      if (pointerMoved > 8) return;   // a fost tragere, nu atingere
      const part = PARTS[this.data];
      if (!part) return;
      el.emit('pulse');
      showInfo(part, true);
    });
  }
});
