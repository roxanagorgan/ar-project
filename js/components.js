// If A-Frame did not load (for example, no internet), show a clear message.
if (typeof AFRAME === 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    document.body.innerHTML =
      '<p style="padding:20px;font-size:16px">Librăria A-Frame nu s-a putut încărca. ' +
      'Verifică conexiunea la internet și deschide pagina printr-un server local (localhost), ' +
      'într-un browser obișnuit (Chrome, Safari, Firefox).</p>';
  });
  throw new Error('A-Frame nu este încărcat');
}


// Motion smoothing (anti-jitter)

AFRAME.registerComponent('smooth-pose', {
  schema: {
    base: { default: 0.08 },    // how closely it follows small movements (lower = smoother)
    gain: { default: 3 },       // how much the following grows for large movements
    max: { default: 0.8 }       // upper limit
  },
  init: function () {
    const THREE = AFRAME.THREE;
    const d = this.data;
    const obj = this.el.object3D;
    const p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    const cp = new THREE.Vector3(), cq = new THREE.Quaternion(), cs = new THREE.Vector3();
    let has = false;

    // when the image reappears, start directly from the new position
    this.el.addEventListener('targetFound', () => { has = false; });

    const original = obj.updateMatrixWorld.bind(obj);
    obj.updateMatrixWorld = function (force) {
      if (obj.visible) {
        obj.matrix.decompose(p, q, sc);
        if (!has) {
          cp.copy(p); cq.copy(q); cs.copy(sc); has = true;
        } else {
          const size = Math.max(cs.x, 1e-6);                 // image width
          const move = cp.distanceTo(p) / size;              // movement, relative to the image width
          const turn = cq.angleTo(q);                        // rotation, in radians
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


// Cosmic background around the image

AFRAME.registerComponent('space-backdrop', {
  schema: {
    src: { type: 'string' },
    pageHeight: { default: 1.4 },   // the images are 1000x1400: height = 1.4 × width
    size: { default: 110 }          // base size of the cosmic plane
  },
  init: function () {
    const THREE = AFRAME.THREE;
    const d = this.data;

    const occluder = new THREE.Mesh(
      new THREE.PlaneGeometry(1, d.pageHeight),
      new THREE.MeshBasicMaterial({ colorWrite: false })
    );
    occluder.renderOrder = -1;   // drawn first
    this.el.object3D.add(occluder);   // attached to the image

    const tex = new THREE.TextureLoader().load(d.src);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(d.size, d.size),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    this.backdrop.visible = false;   // visible only while the image is recognized

    // attached to the camera
    const camera = this.el.sceneEl.querySelector('a-camera');
    camera.object3D.add(this.backdrop);

    this.camera = camera;
    this.depth = null;   // distance of the background from the camera
    this.el.addEventListener('targetFound', () => { this.backdrop.visible = true; this.depth = null; });
    this.el.addEventListener('targetLost', () => { this.backdrop.visible = false; });
  },

  // Every frame: measure the distance to the image and place the background 3 times
  // farther, so it is always behind the planet. We scale it proportionally, so it
  // looks the same on screen.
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
    // Scale the plane to cover the whole screen, whatever the window shape
    // (like background-size: cover). The field of view is read from the camera matrix.
    const proj = this.el.sceneEl.camera.projectionMatrix.elements;
    const w = (2 * this.depth) / proj[0];
    const h = (2 * this.depth) / proj[5];
    this.backdrop.scale.setScalar((Math.max(w, h) / this.data.size) * 1.05);
  }
});

// Rotation (drag) and zoom (mouse wheel or two fingers)

AFRAME.registerComponent('interactive-model', {
  init: function () {
    const obj = this.el.object3D;
    let lastX = null;      // previous finger position
    let lastDist = null;   // previous distance between two fingers
    let scale = 1;

    const setScale = (s) => {
      scale = Math.min(2.5, Math.max(0.5, s));   // zoom between 0.5x and 2.5x
      obj.scale.set(scale, scale, scale);
    };

    // --- Rotation ---
    const startDrag = (x) => { lastX = x; pointerMoved = 0; };
    const drag = (x) => {
      if (lastX === null) return;
      const dx = x - lastX;
      pointerMoved += Math.abs(dx);
      obj.rotation.y += dx * 0.01;   // horizontal movement rotates the model
      lastX = x;
    };
    const endDrag = () => { lastX = null; };

    window.addEventListener('mousedown', (e) => startDrag(e.clientX));
    window.addEventListener('mousemove', (e) => drag(e.clientX));
    window.addEventListener('mouseup', endDrag);

    // --- Touch: one finger = rotation, two fingers = zoom (pinch) ---
    const touchDistance = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);

    window.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) startDrag(e.touches[0].clientX);
      if (e.touches.length === 2) { lastDist = touchDistance(e.touches); lastX = null; pointerMoved = 99; }
    });
    window.addEventListener('touchmove', (e) => {
      if (e.touches.length === 1) drag(e.touches[0].clientX);
      if (e.touches.length === 2 && lastDist) {
        const d = touchDistance(e.touches);
        setScale(scale * (d / lastDist));   // fingers move apart: zoom in
        lastDist = d;
      }
    });
    window.addEventListener('touchend', () => { endDrag(); lastDist = null; });

    // --- Mouse wheel ---
    window.addEventListener('wheel', (e) => setScale(scale * (e.deltaY < 0 ? 1.1 : 0.9)));

    // --- Reset button ---
    window.addEventListener('reset-models', () => { obj.rotation.set(0, 0, 0); setScale(1); });
  }
});

// Touching a component (raycasting)

AFRAME.registerComponent('part-info', {
  schema: { type: 'string' },
  init: function () {
    const el = this.el;
    el.classList.add('clickable');   // only objects with this class can be touched

    // small "pulse" effect on touch
    el.setAttribute('animation__pulse',
      'property: scale; from: 1.3 1.3 1.3; to: 1 1 1; dur: 400; startEvents: pulse');

    el.addEventListener('click', () => {
      if (pointerMoved > 8) return;   // it was a drag, not a touch
      const part = PARTS[this.data];
      if (!part) return;
      el.emit('pulse');
      showInfo(part, true);
    });
  }
});



// Rings of Saturn and Uranus (radial-ring-uv).
// The ring texture is a narrow strip. We stretch it from the inner edge (0)
// to the outer edge (1) of the ring, so the bands look right.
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
