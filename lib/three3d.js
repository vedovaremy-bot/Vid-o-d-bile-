// Moteur 3D (Three.js r158) pour les vidéos : rendu WebGL hors écran, recopié sur le canvas 2D de engine.js,
// donc sous-titres, fiches (spec), popText et miniatures marchent comme avant.
// Dans scene.html : <script src="../lib/vendor/three.min.js"></script><script src="../lib/three3d.js"></script>
// puis dans chaque scène : G3.cam([x,y,z],[cx,cy,cz]) ; G3.draw(); puis les overlays 2D.
window.G3 = (function () {
  const W = 1080, H = 1920;
  const glc = document.createElement('canvas'); glc.width = W; glc.height = H;
  const R = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true, alpha: true });
  R.setSize(W, H, false);
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(38, W / H, .1, 600);
  const hemi = new THREE.HemisphereLight(0xe3f0ff, 0x9a8f86, 1.15); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.7); sun.position.set(9, 16, 11); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 });
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; scene.add(sun); scene.add(sun.target);

  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? .55, metalness: o.m ?? 0, ...(o.x || {}) });
  const mesh = (geo, mat, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; };
  const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
  // boîte aux arêtes arrondies
  function rbox(w, h, d, r, mat) {
    r = Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001);
    const s = new THREE.Shape(), x = -(w / 2 - r), y = -(h / 2 - r), ww = w - 2 * r, hh = h - 2 * r, c = Math.min(ww, hh) * .15;
    s.moveTo(x + c, y); s.lineTo(x + ww - c, y); s.quadraticCurveTo(x + ww, y, x + ww, y + c); s.lineTo(x + ww, y + hh - c);
    s.quadraticCurveTo(x + ww, y + hh, x + ww - c, y + hh); s.lineTo(x + c, y + hh); s.quadraticCurveTo(x, y + hh, x, y + hh - c);
    s.lineTo(x, y + c); s.quadraticCurveTo(x, y, x + c, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 4, curveSegments: 6 });
    g.center(); return mesh(g, mat);
  }
  const sph = (r, mat, sx = 1, sy = 1, sz = 1) => { const m = mesh(new THREE.SphereGeometry(r, 32, 20), mat); m.scale.set(sx, sy, sz); return m; };
  const cyl = (r1, r2, h, mat, seg = 32) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat);
  const caps = (r, l, mat) => mesh(new THREE.CapsuleGeometry(r, l, 8, 20), mat);
  function textTex(text, o = {}) {
    const c = document.createElement('canvas'); c.width = o.w || 512; c.height = o.h || 128; const x = c.getContext('2d');
    if (o.bg) { x.fillStyle = o.bg; x.fillRect(0, 0, c.width, c.height); }
    x.font = `${o.size || 90}px ${o.font || 'Anton'}`; x.fillStyle = o.col || '#222'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(text, c.width / 2, c.height / 2 + 4);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function label(text, w, h, o = {}) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: textTex(text, o), transparent: !o.bg, roughness: .6 }));
    return m;
  }
  // ciel en dégradé
  function skyGrad(top, bot) {
    const c = document.createElement('canvas'); c.width = 4; c.height = 512; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, top); g.addColorStop(1, bot); x.fillStyle = g; x.fillRect(0, 0, 4, 512);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t;
  }

  // ---------- personnage (style figurine 3D) ----------
  function person(o = {}) {
    const g = new THREE.Group();
    const skin = M(o.skin || 0xf2c6a0, { r: .6 }), shirt = M(o.shirt || 0xf5f5f2, { r: .8 }), pants = M(o.pants || 0x2f5aa8, { r: .8 });
    for (const sx of [-.15, .15]) { g.add(at(caps(.13, .5, pants), sx, .45, 0)); g.add(at(rbox(.26, .14, .4, .06, M(0x222222, { r: .5 })), sx, .07, .06)); }
    g.add(at(caps(.32, .38, shirt), 0, 1.12, 0));
    const arm = side => {
      const p = new THREE.Group(); p.position.set(side * .4, 1.42, 0);
      p.add(at(caps(.1, .42, shirt), 0, -.28, 0)); p.add(at(sph(.11, skin), 0, -.6, 0)); g.add(p); return p;
    };
    const armL = arm(-1), armR = arm(1);
    const head = new THREE.Group(); head.position.set(0, 1.98, 0); g.add(head);
    head.add(sph(.45, skin, 1, 1.04, 1));
    for (const sx of [-1, 1]) head.add(at(sph(.09, skin), sx * .44, 0, 0));
    const eyes = [], lids = [], pupils = [];
    for (const sx of [-1, 1]) {
      const e = at(sph(.12, M(0xffffff, { r: .2 }), 1, 1.15, .55), sx * .16, .06, .38); head.add(e); eyes.push(e);
      const p = at(sph(.058, M(0x111111, { r: .15 })), sx * .16, .05, .45); head.add(p); pupils.push(p);
      const l = new THREE.Mesh(new THREE.SphereGeometry(.125, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), skin); l.scale.set(1, 1.15, .6); l.position.set(sx * .16, .06, .385); head.add(l); lids.push(l);
      const b = at(rbox(.18, .04, .04, .015, M(0x3a2618)), sx * .17, .22, .41); head.add(b); eyes.push(b);
    }
    const mouthO = at(sph(.085, M(0x5a1e1e, { r: .4 }), 1.2, 1, .5), 0, -.2, .41); head.add(mouthO);
    const smile = new THREE.Mesh(new THREE.TorusGeometry(.11, .022, 8, 24, Math.PI), M(0x3a1a1a)); smile.rotation.z = Math.PI; smile.position.set(0, -.13, .42); head.add(smile);
    const kiss = at(sph(.075, M(0xe84a5f, { r: .3 }), 1.1, 1, .7), 0, -.2, .43); head.add(kiss);
    if (o.cap !== false) {
      const capM = M(o.cap || 0xe33b2e, { r: .5 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(.47, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), capM); dome.castShadow = true; dome.position.y = .26; dome.scale.set(1, .8, 1); head.add(dome);
      head.add(at(rbox(.62, .05, .42, .02, capM), 0, .27, .45));
    }
    if (o.mustache) head.add(at(rbox(.34, .07, .08, .03, M(0x3a2618)), 0, -.08, .43));
    if (o.bald === false || o.hair) head.add(at(sph(.46, M(o.hair || 0x3a2618), 1, .6, 1), 0, .18, -.04));
    const api = {
      g, head, armL, armR,
      face(f = {}) { // f: { mouth: 0-1 (parle), shock, kiss, lids: 0-1, look: [x,y] }
        const m = f.mouth || 0;
        mouthO.visible = !!(f.shock || m > .05) && !f.kiss; mouthO.scale.set(f.shock ? 1.2 : 1.3, f.shock ? 1.6 : .4 + m * 1.2, .5);
        smile.visible = !mouthO.visible && !f.kiss; kiss.visible = !!f.kiss;
        const lid = f.lids ?? 0; lids.forEach(l => { l.visible = lid > .02; l.rotation.x = -Math.PI / 2 + lid * 1.6; });
        const [lx, ly] = f.look || [0, 0]; pupils.forEach((p, i) => { p.position.x = (i ? 1 : -1) * .16 + lx * .05; p.position.y = .05 + ly * .05; });
        const big = f.shock ? 1.25 : 1; eyes.forEach((e, i) => { if (i % 2 === 0) e.scale.set(big, 1.15 * big, .55); });
      },
    };
    api.face({}); return api;
  }

  // ---------- chargeuse sur pneus (Volvo L120H) ----------
  function loader() {
    const g = new THREE.Group();
    const Y = M(0xf2b705, { r: .35, m: .15 }), D = M(0x2b2b2b, { r: .6 }), rub = M(0x1b1b1b, { r: .9 }), glass = new THREE.MeshPhysicalMaterial({ color: 0x2b4a63, roughness: .05, metalness: .2, transmission: 0, transparent: true, opacity: .75, clearcoat: 1 });
    // châssis arrière + capot
    g.add(at(rbox(3.0, 1.5, 2.3, .18, Y), -1.6, 1.75, 0));
    g.add(at(rbox(.12, 1.1, 1.9, .04, D), -3.12, 1.75, 0)); // grille
    for (let i = 0; i < 5; i++) g.add(at(rbox(.14, .08, 1.7, .03, Y), -3.15, 1.35 + i * .2, 0));
    g.add(at(rbox(2.2, .25, 2.4, .1, D), -1.6, 2.6, 0));
    // cabine
    const cab = new THREE.Group(); cab.position.set(-.35, 3.45, 0); g.add(cab);
    cab.add(at(rbox(1.7, .18, 1.95, .08, Y), 0, 1.08, 0));
    for (const [x, z] of [[-.8, -.92], [-.8, .92], [.8, -.92], [.8, .92]]) cab.add(at(rbox(.1, 2.1, .1, .04, D), x, 0, z));
    cab.add(at(rbox(1.55, 1.9, 1.75, .05, glass), 0, 0, 0));
    cab.add(at(rbox(1.6, .3, 1.9, .06, D), 0, -.95, 0));
    // siège + conducteur (pantin simple)
    const eyesG = new THREE.Group(); eyesG.position.set(.86, .25, 0); cab.add(eyesG);
    for (const z of [-.38, .38]) { const e = at(sph(.28, M(0xffffff, { r: .2 }), .35, 1, 1), 0, 0, z); eyesG.add(e); eyesG.add(at(sph(.13, M(0x111111, { r: .1 }), .3, 1, 1), .08, -.02, z)); }
    eyesG.visible = false;
    // châssis avant (articulé)
    g.add(at(rbox(1.9, 1.0, 1.7, .15, Y), .9, 1.35, 0));
    g.add(at(rbox(.5, .6, .9, .08, D), -.25, 1.45, 0)); // articulation
    // roues
    const wheels = [];
    const wheel = (x, z) => {
      const w = new THREE.Group(); w.position.set(x, .98, z); g.add(w);
      const t = cyl(.98, .98, .72, rub, 40); t.rotation.x = Math.PI / 2; w.add(t);
      for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, b = rbox(.22, .12, .74, .03, rub); b.position.set(Math.cos(a) * .98, Math.sin(a) * .98, 0); b.rotation.z = a; w.add(b); }
      const h = cyl(.52, .52, .76, Y, 28); h.rotation.x = Math.PI / 2; w.add(h);
      const c = cyl(.18, .18, .8, D, 16); c.rotation.x = Math.PI / 2; w.add(c);
      wheels.push(w);
    };
    for (const z of [-1.18, 1.18]) { wheel(-1.9, z); wheel(1.15, z); }
    // garde-boue
    for (const z of [-1.18, 1.18]) { g.add(at(rbox(1.2, .1, .85, .04, D), 1.15, 2.05, z)); }
    // bras de levage + godet
    const arm = new THREE.Group(); arm.position.set(.55, 2.35, 0); g.add(arm);
    for (const z of [-.72, .72]) { const a = rbox(3.0, .34, .22, .08, Y); a.position.set(1.4, -.2, z); a.rotation.z = -.12; arm.add(a); }
    arm.add(at(rbox(.25, .3, 1.5, .06, Y), 1.2, -.08, 0));
    const bucketP = new THREE.Group(); bucketP.position.set(2.85, -.55, 0); arm.add(bucketP);
    const bucket = new THREE.Group(); bucketP.add(bucket);
    const BM = M(0x3a3a3a, { r: .45, m: .4 });
    bucket.add(at(rbox(1.5, .1, 2.8, .04, BM), .55, -.75, 0));
    bucket.add(at(rbox(.1, 1.3, 2.8, .04, BM), -.15, -.15, 0));
    const lip = rbox(.6, .1, 2.8, .04, BM); lip.position.set(-.05, .45, 0); lip.rotation.z = -.9; bucket.add(lip);
    for (const z of [-1.38, 1.38]) { const s = new THREE.Shape(); s.moveTo(-.2, -.8); s.lineTo(1.3, -.8); s.lineTo(-.2, .55); s.lineTo(-.2, -.8); const sg = new THREE.ExtrudeGeometry(s, { depth: .08, bevelEnabled: false }); const sm = mesh(sg, BM); sm.position.z = z - .04; bucket.add(sm); }
    for (let i = 0; i < 7; i++) bucket.add(at(rbox(.22, .08, .14, .02, M(0x777777, { m: .7, r: .3 })), 1.35, -.76, -1.2 + i * .4));
    const content = new THREE.Group(); content.position.set(.5, -.68, 0); bucket.add(content);
    // marquage
    const lv = label('VOLVO', 1.6, .4, { col: '#1d1d1b', size: 100 }); lv.position.set(-1.6, 1.95, 1.17); g.add(lv);
    const lv2 = lv.clone(); lv2.position.z = -1.17; lv2.rotation.y = Math.PI; g.add(lv2);
    const lm = label('L120H', 1.0, .3, { col: '#1d1d1b', size: 100 }); lm.position.set(-1.6, 1.5, 1.17); g.add(lm);
    const lm2 = lm.clone(); lm2.position.z = -1.17; lm2.rotation.y = Math.PI; g.add(lm2);
    // gyrophare
    const beacon = at(sph(.14, M(0xff8c00, { x: { emissive: 0xff6a00, emissiveIntensity: 1.2 } })), -.8, 4.65, 0); g.add(beacon);
    return {
      g, arm, bucket, content, wheels, eyes: eyesG, beacon,
      pose(p = {}) { // p: { lift: 0-1, tilt: rad, roll: rad }
        arm.rotation.z = -.15 + (p.lift || 0) * 1.05;
        bucket.rotation.z = (p.tilt ?? 0) - arm.rotation.z;
        wheels.forEach(w => w.rotation.z = -(p.roll || 0));
        beacon.material.emissiveIntensity = .6 + Math.abs(Math.sin((p.t || 0) * 8)) * 1.4;
      },
    };
  }

  // ---------- sapin de Noël ----------
  function xmasTree(h = 1.6, o = {}) {
    const g = new THREE.Group(); const green = M(0x1f7a46, { r: .85 });
    g.add(at(cyl(.08 * h, .1 * h, .25 * h, M(0x6b4423, { r: .9 }), 12), 0, .12 * h, 0));
    const tiers = [[.42, .45, .35], [.34, .38, .58], [.25, .32, .8]];
    for (const [r, hh, y] of tiers) g.add(at(mesh(new THREE.ConeGeometry(r * h, hh * h, 24), green), 0, y * h, 0));
    const star = mesh(new THREE.OctahedronGeometry(.09 * h, 0), M(0xffd700, { m: .4, r: .2, x: { emissive: 0xffc400, emissiveIntensity: .9 } })); star.position.y = 1.0 * h; star.scale.set(1, 1.3, .5); g.add(star);
    const cols = [0xe74c3c, 0xf1c40f, 0x3498db, 0xecf0f1, 0x9b59b6];
    const balls = [];
    for (let i = 0; i < (o.n || 16); i++) {
      const y = .25 + (i / (o.n || 16)) * .62, r = (.42 - (y - .25) * .45) * h * .92, a = i * 2.4;
      const b = sph(.045 * h, M(cols[i % cols.length], { m: .5, r: .15, x: { emissive: cols[i % cols.length], emissiveIntensity: .25 } })); b.position.set(Math.cos(a) * r, y * h, Math.sin(a) * r); g.add(b); balls.push(b);
    }
    return { g, star, balls };
  }
  function house() {
    const g = new THREE.Group();
    g.add(at(rbox(5, 3.4, 4, .08, M(0xf6e1c3, { r: .9 })), 0, 1.7, 0));
    const roof = new THREE.Shape(); roof.moveTo(-2.9, 0); roof.lineTo(0, 2); roof.lineTo(2.9, 0); roof.lineTo(-2.9, 0);
    const rg = new THREE.ExtrudeGeometry(roof, { depth: 4.6, bevelEnabled: false }); const r = mesh(rg, M(0xb03a2e, { r: .7 })); r.position.set(0, 3.4, -2.3); g.add(r);
    const snowR = mesh(rg.clone(), M(0xffffff, { r: .9 })); snowR.scale.set(1.02, .35, 1.01); snowR.position.set(0, 4.55, -2.32); g.add(snowR);
    const win = M(0xffd27a, { x: { emissive: 0xffb347, emissiveIntensity: .9 } });
    for (const x of [-1.5, 1.5]) g.add(at(rbox(1, 1, .1, .03, win), x, 2.1, 2.02));
    g.add(at(rbox(1, 1.8, .1, .03, M(0x7a4a2a)), 0, .9, 2.02));
    return g;
  }
  function snowman() {
    const g = new THREE.Group(), w = M(0xffffff, { r: .9 });
    g.add(at(sph(.5, w), 0, .5, 0)); g.add(at(sph(.36, w), 0, 1.25, 0)); g.add(at(sph(.25, w), 0, 1.78, 0));
    const n = mesh(new THREE.ConeGeometry(.05, .3, 12), M(0xff7f11)); n.rotation.x = Math.PI / 2; n.position.set(0, 1.78, .38); g.add(n);
    for (const x of [-.08, .08]) g.add(at(sph(.035, M(0x111111)), x, 1.86, .22));
    g.add(at(cyl(.2, .2, .3, M(0x222222), 20), 0, 2.08, 0));
    return g;
  }
  function gnome() {
    const g = new THREE.Group();
    g.add(at(cyl(.18, .22, .4, M(0x2e86de), 16), 0, .2, 0)); g.add(at(sph(.14, M(0xf2c6a0)), 0, .52, 0));
    g.add(at(sph(.16, M(0xffffff), 1, .9, 1), 0, .42, .06));
    g.add(at(mesh(new THREE.ConeGeometry(.16, .42, 16), M(0xe74c3c)), 0, .82, 0));
    return g;
  }
  function pine(h = 4) { const g = new THREE.Group(); g.add(at(cyl(.15, .2, h * .2, M(0x5b3a1e), 10), 0, h * .1, 0)); for (let i = 0; i < 3; i++) g.add(at(mesh(new THREE.ConeGeometry(h * (.3 - i * .07), h * .4, 14), M(0x24553a, { r: .9 })), 0, h * (.35 + i * .22), 0)); const s = mesh(new THREE.ConeGeometry(h * .1, h * .12, 14), M(0xffffff)); s.position.y = h * .93; g.add(s); return g; }
  // flocons
  let snow = null;
  function snowfall(n = 900) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), seed = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { seed[i * 3] = (Math.random() - .5) * 40; seed[i * 3 + 1] = Math.random() * 20; seed[i * 3 + 2] = (Math.random() - .5) * 40; }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    snow = new THREE.Points(geo, new THREE.PointsMaterial({ size: .12, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    snow.userData.seed = seed; scene.add(snow); return snow;
  }
  function updateSnow(t) {
    if (!snow) return; const p = snow.geometry.attributes.position.array, s = snow.userData.seed;
    for (let i = 0; i < p.length; i += 3) { p[i] = s[i] + Math.sin(t * .8 + i) * .4; p[i + 1] = ((s[i + 1] - t * 1.2) % 20 + 20) % 20; p[i + 2] = s[i + 2]; }
    snow.geometry.attributes.position.needsUpdate = true;
  }
  const ground = (col = 0xf3f6fb) => { const m = mesh(new THREE.CircleGeometry(80, 64), M(col, { r: .95 }), false); m.rotation.x = -Math.PI / 2; scene.add(m); return m; };

  let lastT = 0;
  const api = {
    THREE, R, scene, cam, sun, hemi, M, mesh, at, rbox, sph, cyl, caps, label, textTex, skyGrad,
    person, loader, xmasTree, house, snowman, gnome, pine, snowfall, ground,
    add(o) { scene.add(o.g || o); return o; },
    cam(pos, look, fov) { cam.position.set(...pos); if (fov) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.lookAt(...look); },
    // caméra entre deux plans, avec easing doux
    camMove(a, b, k, fov) { const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; const L = (u, v) => u.map((x, i) => x + (v[i] - x) * e); api.cam(L(a[0], b[0]), L(a[1], b[1]), fov); },
    setT(t) { lastT = t; updateSnow(t); },
    // rend la 3D et la colle sur le canvas 2D. only = liste d'objets à garder visibles (fond transparent) pour les miniatures.
    // draw('noSky') : tout sauf le ciel (fond transparent), pour poser des rayons derrière le décor dans les miniatures
    draw(only) {
      let hidden = [], bg = scene.background;
      if (only === 'noSky') { scene.background = null; R.setClearColor(0x000000, 0); R.render(scene, cam); scene.background = bg; ctx.drawImage(glc, 0, 0, W, H); return; }
      if (only) { scene.background = null; scene.children.forEach(c => { if (!c.isLight && !only.includes(c) && c.visible) { c.visible = false; hidden.push(c); } }); R.setClearColor(0x000000, 0); }
      R.render(scene, cam);
      if (only) { hidden.forEach(c => c.visible = true); scene.background = bg; }
      ctx.drawImage(glc, 0, 0, W, H);
    },
    hiRes(on = true) { const s = on ? 2 : 1; glc.width = W * s; glc.height = H * s; R.setSize(W * s, H * s, false); },
  };
  return api;
})();
