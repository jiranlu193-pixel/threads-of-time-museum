// ============================================================
// The Jewelry Universe — an immersive 3D hall of light.
// Two ways to see it: ORBIT — drag to turn the whole hall in
// your hand and zoom at will; WALK — first-person, WASD and a
// mouse for the eyes. Classical music on request, fireworks
// for the curious, old masters upon the walls.
// ============================================================

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { findItem, itemNo } from './data.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ---- The hanging: ten masterworks across eight centuries ----
const EXHIBITS = [
  { id: 'm1', ang: 0.35, dist: 6.2, h: 2.05, shape: 'round' },
  { id: 'm2', ang: 1.15, dist: 7.6, h: 1.35, shape: 'box'   },
  { id: 'm3', ang: 1.95, dist: 6.6, h: 1.75, shape: 'round' },
  { id: 'r1', ang: 2.75, dist: 8.2, h: 1.15, shape: 'box'   },
  { id: 'r2', ang: 3.55, dist: 6.4, h: 2.25, shape: 'round' },
  { id: 'b1', ang: 4.30, dist: 7.8, h: 1.55, shape: 'box'   },
  { id: 'g1', ang: 5.05, dist: 6.8, h: 1.95, shape: 'round' },
  { id: 'v1', ang: 5.75, dist: 8.4, h: 1.30, shape: 'box'   },
  { id: 'v2', ang: 0.00, dist: 4.4, h: 1.60, shape: 'round' },
  { id: 'g2', ang: 3.14, dist: 4.6, h: 1.20, shape: 'box'   }
];

// ---- Old masters upon the walls (one per wall) ----
const PAINTINGS = [
  { src: 'images/paintings/renaissance.jpg', label: 'A Lady with the Ship Pendant · c. 1550', x: -8.8, z: -23.42, ry: 0 },
  { src: 'images/paintings/baroque.jpg',     label: 'A Gentleman with the Hat Jewel · c. 1660', x: 23.42, z: -8.8, ry: -Math.PI / 2 },
  { src: 'images/paintings/georgian.jpg',    label: 'A Lady of the Grand Tour · c. 1785', x: -8.8, z: 23.42, ry: Math.PI },
  { src: 'images/paintings/victorian.jpg',   label: 'A Widow and her Serpent Ring · c. 1860', x: -23.42, z: -8.8, ry: Math.PI / 2 }
];

// ---------- HTML view ----------
export function viewUniverse() {
  return `
  <section class="universe-page mode-orbit" id="universe-page" aria-label="The Jewelry Universe — immersive 3D hall">
    <div class="uv-canvas" id="uv-canvas"></div>

    <div class="uv-loading" id="uv-loading" role="status" aria-label="Preparing the hall">
      <span class="uvl-mono">MVJE</span>
      <span class="uvl-title">THE JEWELRY UNIVERSE</span>
      <span class="uvl-line"><i id="uvl-bar"></i></span>
      <span class="uvl-text" id="uvl-text">HANGING THE COLLECTION · 0%</span>
    </div>

    <header class="uv-hud">
      <a class="uv-back" href="#/chronicle" aria-label="Return to the Chronicle">
        <span aria-hidden="true">&#8592;</span> Back to the Chronicle
      </a>
      <span class="uv-brand">THE JEWELRY UNIVERSE</span>
      <span class="uv-count">TEN MASTERWORKS</span>
    </header>

    <div class="uv-tools">
      <button type="button" class="uv-tool" id="uv-mode" aria-label="Switch view mode">
        <span class="uvt-ico" id="uvm-ico" aria-hidden="true">&#9678;</span>
        <span class="uvt-text"><span class="uvt-k" id="uvm-key">ORBIT VIEW</span><em>V — switch view</em></span>
      </button>
      <button type="button" class="uv-tool" id="uv-music" aria-label="Toggle background music">
        <span class="uvt-ico" id="uvs-ico" aria-hidden="true">&#9834;</span>
        <span class="uvt-text"><span class="uvt-k" id="uvs-key">MUSIC OFF</span><em>M — Viennese grand waltz</em></span>
      </button>
    </div>

    <p class="uv-hint" id="uv-hint">Drag to orbit the hall · Scroll / pinch to zoom · Click a jewel for its story</p>

    <div class="uv-tooltip" id="uv-tooltip" aria-hidden="true"></div>

    <aside class="uv-panel" id="uv-panel" aria-hidden="true"></aside>

    <div class="uv-movepad" id="uv-movepad" aria-hidden="true">
      <button type="button" data-k="w" class="uvp up" aria-label="Walk forward">&#9650;</button>
      <button type="button" data-k="a" class="uvp left" aria-label="Step left">&#9664;</button>
      <button type="button" data-k="s" class="uvp down" aria-label="Walk backward">&#9660;</button>
      <button type="button" data-k="d" class="uvp right" aria-label="Step right">&#9654;</button>
    </div>
  </section>`;
}

// ---------- Classical music engine (WebAudio, self-contained) ----------
// A Viennese grand waltz — three beats to the bar, one beat of heart
// and two of lace. Oom-pah-pah in the strings, a soaring legato song above.
function createMusicEngine() {
  let ctx = null, master = null, wet = null;
  let playing = false, schedTimer = 0, bar = 0, beat = 0, nextTime = 0;
  const BPM = 156, BEAT = 60 / BPM;              // Viennese lilt
  const midi = m => 440 * Math.pow(2, (m - 69) / 12);

  // Harmonic plan — C major with borrowed-colour turns (iv, VI7)
  // tones: [bass, chord...]; song: melody notes as [midi, beats] per bar
  const PROG = [
    { bass: 36, tones: [60, 64, 67], song: [[76, 2], [79, 1]] },   // C
    { bass: 31, tones: [59, 62, 67], song: [[74, 3]] },            // G7
    { bass: 36, tones: [60, 64, 67], song: [[72, 2], [76, 1]] },   // C
    { bass: 31, tones: [59, 62, 67], song: [[74, 1], [71, 2]] },   // G7
    { bass: 29, tones: [60, 65, 69], song: [[69, 2], [72, 1]] },   // F
    { bass: 29, tones: [60, 65, 68], song: [[68, 2], [72, 1]] },   // Fm
    { bass: 36, tones: [60, 64, 67], song: [[67, 3]] },            // C
    { bass: 31, tones: [59, 62, 67], song: [[71, 2], [74, 1]] },   // G7
    { bass: 36, tones: [60, 64, 67], song: [[79, 2], [76, 1]] },   // C
    { bass: 33, tones: [61, 64, 73], song: [[76, 2], [73, 1]] },   // A7
    { bass: 38, tones: [62, 65, 69], song: [[74, 3]] },            // Dm
    { bass: 31, tones: [59, 62, 67], song: [[71, 2], [74, 1]] },   // G7
    { bass: 36, tones: [60, 64, 67], song: [[72, 2], [76, 1]] },   // C
    { bass: 31, tones: [59, 62, 67], song: [[79, 2], [77, 1]] },   // G7
    { bass: 36, tones: [60, 64, 67], song: [[76, 2], [74, 1]] },   // C
    { bass: 31, tones: [59, 62, 67], song: [[72, 3]] }             // G7 → home
  ];

  function voice(freq, t, dur, type, gain, dest) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + dur + 0.05);
  }

  // String-like lead: two slightly detuned voices, warm and legato
  function songVoice(freq, t, dur, gain, dest) {
    for (const det of [0, 3.5]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = freq;
      o.detune.value = det;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain * (det ? 0.55 : 1), t + 0.05);
      g.gain.setValueAtTime(gain * (det ? 0.55 : 1), t + dur * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(dest);
      o.start(t); o.stop(t + dur + 0.08);
    }
  }

  function scheduleBar(barIdx, t0) {
    const ch = PROG[barIdx % PROG.length];
    // Beat 1 — the heart: cello root
    voice(midi(ch.bass), t0, BEAT * 0.9, 'sine', 0.17, master);
    voice(midi(ch.bass + 12), t0, BEAT * 0.8, 'triangle', 0.05, master);
    // Beats 2 & 3 — the lace: soft strummed chord (slightly spread)
    for (const b of [1, 2]) {
      ch.tones.forEach((n, i) => {
        voice(midi(n), t0 + BEAT * b + i * 0.012, BEAT * 0.4, 'triangle', 0.045, i === 2 ? wet : master);
      });
    }
    // Melody — a lilting song above the dance floor
    let tb = 0;
    for (const [n, dur] of ch.song) {
      songVoice(midi(n), t0 + BEAT * tb, BEAT * dur * 0.98, 0.11, wet);
      songVoice(midi(n), t0 + BEAT * tb, BEAT * dur * 0.98, 0.05, master);
      tb += dur;
    }
    // Harp glissando sparkle at the start of every 8-bar phrase
    if (barIdx % 8 === 0) {
      [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => {
        voice(midi(n), t0 + i * 0.05, 0.5, 'triangle', 0.035, wet);
      });
    }
  }

  const tick = () => {
    const BAR = BEAT * 3;
    while (nextTime < ctx.currentTime + 0.5) {
      scheduleBar(bar, nextTime);
      bar++;
      nextTime += BAR;
    }
  };

  return {
    toggle() {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        master = ctx.createGain();
        master.gain.value = 0.85;
        master.connect(ctx.destination);
        wet = ctx.createGain();
        wet.gain.value = 0.5;
        const delay = ctx.createDelay(1);
        delay.delayTime.value = 0.26;           // hall bloom under the waltz
        const fb = ctx.createGain();
        fb.gain.value = 0.3;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2800;
        wet.connect(delay);
        delay.connect(lp);
        lp.connect(fb);
        fb.connect(delay);
        lp.connect(master);
      }
      if (!playing) {
        ctx.resume().catch(() => {});
        // Some browsers need one more gesture to unlock audio — retry on
        // the next interaction so the waltz never stays silent by accident.
        if (ctx.state !== 'running') {
          const unlock = () => { if (playing) ctx.resume().catch(() => {}); };
          window.addEventListener('pointerdown', unlock, { once: true });
          window.addEventListener('keydown', unlock, { once: true });
        }
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(0.85, ctx.currentTime);
        bar = 0; beat = 0;
        nextTime = ctx.currentTime + 0.12;
        schedTimer = setInterval(tick, 110);
        playing = true;
      } else {
        clearInterval(schedTimer);
        playing = false;
        master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12);
        setTimeout(() => { if (!playing && ctx.state === 'running') ctx.suspend(); }, 500);
      }
      return playing;
    },
    stop() {
      if (playing) this.toggle();
      clearInterval(schedTimer);
      if (ctx) { ctx.close(); ctx = null; }
    }
  };
}

// ---------- Mount ----------
export function mountUniverse() {
  const root = document.getElementById('universe-page');
  const host = document.getElementById('uv-canvas');
  const tooltip = document.getElementById('uv-tooltip');
  const panel = document.getElementById('uv-panel');
  const hint = document.getElementById('uv-hint');
  const loading = document.getElementById('uv-loading');
  const bar = document.getElementById('uvl-bar');
  const barText = document.getElementById('uvl-text');
  if (!root || !host) return () => {};

  document.body.classList.add('uv-open');

  let disposed = false;
  let renderer, scene, camera, pmrem, envTex;
  let raf = 0;
  const disposers = [];
  const exhibitGroups = [];   // { proxy, holder, mats:[{m, emissive, intensity}], item, period, index }
  const loadQueue = [];       // GLB jobs, drained a few at a time
  let hovered = null;

  try {
    // ---------- Renderer / scene ----------
    const w = host.clientWidth || window.innerWidth;
    const h = host.clientHeight || window.innerHeight;
    const isCoarse = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isCoarse ? 1.6 : 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0xb9a99a, 1);
    renderer.domElement.classList.add('uv-gl');
    host.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xb9a99a);
    scene.fog = new THREE.Fog(0xb9a99a, 8, 46);

    camera = new THREE.PerspectiveCamera(52, w / h, 0.1, 90);
    camera.rotation.order = 'YXZ';

    pmrem = new THREE.PMREMGenerator(renderer);
    envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const PLASTER = 0xc8b9ab, PLASTER_D = 0xbfb0a2;

    // Mottled plaster floor texture
    const fc = document.createElement('canvas');
    fc.width = fc.height = 512;
    const fx = fc.getContext('2d');
    fx.fillStyle = '#b3a294';
    fx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 240; i++) {
      const x = Math.random() * 512, y = Math.random() * 512, r = 12 + Math.random() * 60;
      const g = fx.createRadialGradient(x, y, 0, x, y, r);
      const light = Math.random() > 0.5;
      g.addColorStop(0, light ? 'rgba(214,199,182,0.10)' : 'rgba(150,134,118,0.10)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      fx.fillStyle = g;
      fx.beginPath(); fx.arc(x, y, r, 0, Math.PI * 2); fx.fill();
    }
    const floorTex = new THREE.CanvasTexture(fc);
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(7, 7);
    floorTex.colorSpace = THREE.SRGBColorSpace;

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(72, 72),
      new THREE.MeshStandardMaterial({ map: floorTex, color: 0xffffff, roughness: 0.94, metalness: 0 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);
    disposers.push(() => floorTex.dispose());

    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(72, 72),
      new THREE.MeshStandardMaterial({ color: 0xd6c9ba, roughness: 0.96 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 11.5;
    scene.add(ceiling);

    // Walls + arched niches
    const wallMat = new THREE.MeshStandardMaterial({ color: PLASTER, roughness: 0.9 });
    const nicheMat = new THREE.MeshStandardMaterial({ color: PLASTER_D, roughness: 0.92, side: THREE.DoubleSide });
    const archShape = (ww, hh) => {
      const s = new THREE.Shape();
      const r = ww / 2;
      s.moveTo(-ww / 2, 0);
      s.lineTo(-ww / 2, hh - r);
      s.absarc(0, hh - r, r, Math.PI, 0, true);
      s.lineTo(ww / 2, 0);
      s.closePath();
      return s;
    };
    const walls = new THREE.Group();
    const wallSpecs = [
      { x: 0, z: -24, ry: 0 }, { x: 0, z: 24, ry: Math.PI },
      { x: -24, z: 0, ry: Math.PI / 2 }, { x: 24, z: 0, ry: -Math.PI / 2 }
    ];
    for (const ws of wallSpecs) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(48, 11.5, 1), wallMat);
      wall.position.set(ws.x, 5.75, ws.z);
      wall.rotation.y = ws.ry;
      walls.add(wall);
      for (let i = -1; i <= 1; i++) {
        const arch = new THREE.Mesh(new THREE.ExtrudeGeometry(archShape(4.6, 7.6), { depth: 0.7, bevelEnabled: false }), nicheMat);
        arch.position.set(i * 13 - 2.3, 0.4, ws.z === -24 ? 0.65 : ws.z === 24 ? -0.05 : 0);
        if (ws.ry === Math.PI / 2 || ws.ry === -Math.PI / 2) {
          arch.rotation.y = Math.PI / 2;
          arch.position.set(ws.x + (ws.x < 0 ? 0.65 : -0.05), 0.4, i * 13 - 2.3);
        } else {
          arch.position.x = i * 13 - 2.3;
          arch.position.z = ws.z === -24 ? 0.65 : -0.65;
        }
        walls.add(arch);
      }
    }
    scene.add(walls);

    // ---------- Old masters on the walls ----------
    const manager = new THREE.LoadingManager();
    manager.onProgress = (url, loaded, total) => {
      const pct = Math.round((loaded / total) * 100);
      if (bar) bar.style.width = pct + '%';
      if (barText) barText.textContent = `HANGING THE COLLECTION · ${pct}%`;
    };
    manager.onLoad = () => {
      if (loading) {
        loading.classList.add('done');
        setTimeout(() => loading.remove(), 900);
      }
    };
    const texLoader = new THREE.TextureLoader(manager);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.9, roughness: 0.32, envMapIntensity: 1.2 });
    const plaqueMat = new THREE.MeshStandardMaterial({ color: 0x2e2013, roughness: 0.5, metalness: 0.2 });

    for (const P of PAINTINGS) {
      const tex = texLoader.load(P.src);
      tex.colorSpace = THREE.SRGBColorSpace;
      const pw = 2.75, ph = 4.12;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.34, ph + 0.34, 0.14), frameMat);
      frame.position.set(P.x, 5.4, P.z);
      frame.rotation.y = P.ry;
      scene.add(frame);
      const canvas = new THREE.Mesh(
        new THREE.PlaneGeometry(pw, ph),
        new THREE.MeshStandardMaterial({
          map: tex, roughness: 0.85, metalness: 0,
          emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.65
        })
      );
      canvas.position.set(P.x, 5.4, P.z);
      canvas.rotation.y = P.ry;
      canvas.translateZ(0.078);
      scene.add(canvas);
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.24, 0.05), plaqueMat);
      plaque.position.set(P.x, 3.05, P.z);
      plaque.rotation.y = P.ry;
      plaque.translateZ(0.06);
      scene.add(plaque);
      disposers.push(() => tex.dispose());
    }

    // ---------- Lights ----------
    const hemi = new THREE.HemisphereLight(0xf6ead8, 0x8a7a6a, 0.85);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff0dc, 0.7);
    sun.position.set(6, 12, 8);
    scene.add(sun);

    const shaftMat = new THREE.MeshBasicMaterial({
      color: 0xfff3dd, transparent: true, opacity: 0.042,
      side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const discGeo = new THREE.CircleGeometry(0.16, 16);
    const discMat = new THREE.MeshBasicMaterial({ color: 0xfff6e6 });
    const lightDiscs = new THREE.InstancedMesh(discGeo, discMat, 96);
    const dummy = new THREE.Object3D();
    let di = 0;
    for (let gx = -3; gx <= 3; gx++)
      for (let gz = -3; gz <= 3; gz++) {
        dummy.position.set(gx * 5.4 + (Math.random() - 0.5) * 1.4, 11.42, gz * 5.4 + (Math.random() - 0.5) * 1.4);
        dummy.rotation.x = Math.PI / 2;
        dummy.updateMatrix();
        lightDiscs.setMatrixAt(di++, dummy.matrix);
      }
    lightDiscs.count = di;
    scene.add(lightDiscs);

    // ---------- Pedestals + exhibits ----------
    const plinthMats = [0xc9baa9, 0xbfb0a0, 0xd0c1b1].map(c =>
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.88, metalness: 0 }));
    const topMat = new THREE.MeshStandardMaterial({ color: 0xdbcdbd, roughness: 0.8 });
    const loader = new GLTFLoader(manager);

    const spotCount = isCoarse ? 6 : 10;
    EXHIBITS.forEach((ex, i) => {
      const res = findItem(ex.id);
      if (!res) return;
      const { item, period, index } = res;
      const x = Math.sin(ex.ang) * ex.dist;
      const z = Math.cos(ex.ang) * ex.dist;

      const pm = plinthMats[i % plinthMats.length];
      const plinth = ex.shape === 'round'
        ? new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, ex.h, 26), pm)
        : new THREE.Mesh(new THREE.BoxGeometry(1.15, ex.h, 1.15), pm);
      plinth.position.set(x, ex.h / 2, z);
      scene.add(plinth);
      const cap = new THREE.Mesh(
        ex.shape === 'round'
          ? new THREE.CylinderGeometry(0.72, 0.72, 0.07, 26)
          : new THREE.BoxGeometry(1.3, 0.07, 1.3),
        topMat);
      cap.position.set(x, ex.h + 0.035, z);
      scene.add(cap);

      if (i < spotCount) {
        const spot = new THREE.SpotLight(0xfff1de, 340, 30, 0.36, 0.55, 1.35);
        spot.position.set(x, 11.1, z);
        spot.target.position.set(x, ex.h, z);
        scene.add(spot, spot.target);
        const shaft = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 1.05, 11.1 - ex.h, 20, 1, true), shaftMat);
        shaft.position.set(x, ex.h + (11.1 - ex.h) / 2, z);
        scene.add(shaft);
      }

      const holder = new THREE.Group();
      holder.position.set(x, ex.h + 0.5, z);
      scene.add(holder);

      const proxyMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
      const proxy = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.3, 12), proxyMat);
      proxy.position.set(x, ex.h + 0.55, z);
      scene.add(proxy);

      const rec = { proxy, holder, item, period, index, mats: [], ex };
      proxy.userData.rec = rec;
      exhibitGroups.push(rec);

      loadQueue.push({ holder, rec });
    });

    // ---------- Resilient staggered model loading ----------
    // Ten multi-megabyte replicas fetched at once can choke mobile networks
    // and memory, leaving the plain fallback gems on the pedestals. Queue a
    // few at a time, retry failures, and only then fall back.
    const applyModel = (gltf, rec) => {
      if (disposed) return;
      const m = gltf.scene;
      const mats = [];
      m.traverse(o => {
        if (o.isMesh && o.material) {
          (Array.isArray(o.material) ? o.material : [o.material]).forEach(mt => {
            if (mt.envMapIntensity !== undefined) mt.envMapIntensity = 1.4;
            mt.side = THREE.DoubleSide;
            mats.push({ m: mt, e: mt.emissive ? mt.emissive.clone() : null, i: mt.emissiveIntensity });
          });
        }
      });
      const box = new THREE.Box3().setFromObject(m);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      m.position.sub(center);
      const inner = new THREE.Group();
      inner.add(m);
      inner.scale.setScalar(0.8 / Math.max(size.x, size.y, size.z, 0.001));
      rec.holder.add(inner);
      rec.mats = mats;
      rec.inner = inner;
    };
    const applyFallback = rec => {
      if (disposed) return;
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.3, 0.075, 18, 48),
        new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 1, roughness: 0.26 }));
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.16, 0),
        new THREE.MeshPhysicalMaterial({ color: 0xd1224a, metalness: 0, roughness: 0.05, clearcoat: 1, envMapIntensity: 2.2 }));
      gem.position.y = 0.38;
      const inner = new THREE.Group();
      inner.add(band, gem);
      rec.holder.add(inner);
      rec.mats = [band.material, gem.material].map(mt => ({ m: mt, e: mt.emissive ? mt.emissive.clone() : null, i: mt.emissiveIntensity }));
      rec.inner = inner;
    };
    const LOAD_CONC = isCoarse ? 2 : 4;
    let qActive = 0, qNext = 0;
    const pump = () => {
      while (qActive < LOAD_CONC && qNext < loadQueue.length) {
        const job = loadQueue[qNext++];
        qActive++;
        const url = `models/${job.rec.ex.id}.glb?v=2`;
        const attempt = triesLeft => {
          loader.load(url, gltf => {
            qActive--;
            applyModel(gltf, job.rec);
            pump();
          }, undefined, () => {
            if (triesLeft > 0) {
              setTimeout(() => attempt(triesLeft - 1), 900);
            } else {
              qActive--;
              applyFallback(job.rec);
              pump();
            }
          });
        };
        attempt(2);
      }
    };
    pump();

    // Dust motes
    const moteCount = isCoarse ? 120 : 240;
    const moteGeo = new THREE.BufferGeometry();
    const mpos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      mpos[i * 3] = (Math.random() - 0.5) * 40;
      mpos[i * 3 + 1] = Math.random() * 9 + 0.4;
      mpos[i * 3 + 2] = (Math.random() - 0.5) * 40;
    }
    moteGeo.setAttribute('position', new THREE.BufferAttribute(mpos, 3));
    const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({
      color: 0xfff2da, size: 0.035, transparent: true, opacity: 0.5,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
    }));
    scene.add(motes);

    // ---------- Fireworks ----------
    const fwTexCanvas = document.createElement('canvas');
    fwTexCanvas.width = fwTexCanvas.height = 64;
    const fwx = fwTexCanvas.getContext('2d');
    const fwg = fwx.createRadialGradient(32, 32, 0, 32, 32, 32);
    fwg.addColorStop(0, 'rgba(255,255,255,1)');
    fwg.addColorStop(0.35, 'rgba(255,240,200,0.85)');
    fwg.addColorStop(1, 'rgba(255,220,150,0)');
    fwx.fillStyle = fwg;
    fwx.fillRect(0, 0, 64, 64);
    const fwTexture = new THREE.CanvasTexture(fwTexCanvas);
    disposers.push(() => fwTexture.dispose());

    const FW_COLORS = [0xf6e27a, 0xd1224a, 0xfff4dc, 0xe8b84f, 0x8fb7e8];
    const bursts = [];
    function spawnFirework(worldPos) {
      if (disposed) return;
      const n = 150;
      const geo = new THREE.BufferGeometry();
      const p = new Float32Array(n * 3);
      const c = new Float32Array(n * 3);
      const vel = new Float32Array(n * 3);
      const col = new THREE.Color();
      for (let i = 0; i < n; i++) {
        p[i * 3] = worldPos.x; p[i * 3 + 1] = worldPos.y; p[i * 3 + 2] = worldPos.z;
        // slightly biased upward sphere
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        const sp = 1.6 + Math.random() * 3.4;
        vel[i * 3] = Math.sin(ph) * Math.cos(th) * sp;
        vel[i * 3 + 1] = Math.abs(Math.cos(ph)) * sp * 0.9 + 0.6;
        vel[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * sp;
        col.setHex(FW_COLORS[(Math.random() * FW_COLORS.length) | 0]);
        c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b;
      }
      geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
      const mat = new THREE.PointsMaterial({
        size: 0.14, map: fwTexture, vertexColors: true, transparent: true,
        opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
      });
      const points = new THREE.Points(geo, mat);
      scene.add(points);
      bursts.push({ points, vel, life: 0, dur: 1.7 });
    }
    function updateFireworks(dt) {
      for (let b = bursts.length - 1; b >= 0; b--) {
        const bu = bursts[b];
        bu.life += dt;
        const arr = bu.points.geometry.attributes.position.array;
        const damp = Math.pow(0.32, dt);
        for (let i = 0; i < arr.length / 3; i++) {
          bu.vel[i * 3] *= damp;
          bu.vel[i * 3 + 1] = bu.vel[i * 3 + 1] * damp - 2.4 * dt;
          bu.vel[i * 3 + 2] *= damp;
          arr[i * 3] += bu.vel[i * 3] * dt;
          arr[i * 3 + 1] += bu.vel[i * 3 + 1] * dt;
          arr[i * 3 + 2] += bu.vel[i * 3 + 2] * dt;
        }
        bu.points.geometry.attributes.position.needsUpdate = true;
        const k = bu.life / bu.dur;
        bu.points.material.opacity = Math.max(0, 1 - k) * (1 - k * 0.4);
        bu.points.material.size = 0.14 * (1 - k * 0.45);
        if (bu.life >= bu.dur) {
          scene.remove(bu.points);
          bu.points.geometry.dispose();
          bu.points.material.dispose();
          bursts.splice(b, 1);
        }
      }
    }
    function celebrate(rec) {
      const wp = rec.holder.getWorldPosition(new THREE.Vector3());
      wp.y += 0.55;
      spawnFirework(wp);
      setTimeout(() => {
        if (!disposed) spawnFirework(wp.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.4, 0.9, (Math.random() - 0.5) * 1.4)));
      }, 180);
      setTimeout(() => {
        if (!disposed) spawnFirework(wp.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.8, 1.6, (Math.random() - 0.5) * 1.8)));
      }, 360);
    }

    // ---------- Dual view mode: ORBIT / WALK ----------
    const BOUND = 20.5, EYE = 1.62;
    const orbitTarget = new THREE.Vector3(0, 2.4, 0);
    const walk = { yaw: 0, pitch: -0.02 };
    const orbitS = { theta: 0, phi: 1.32, radius: 15 };
    let mode = 'orbit';
    let trans = null; // { t, dur, fromPos, fromLook, toPos, toLook, next }

    const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    function walkDir(yaw, pitch, out) {
      return out.set(-Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch), -Math.cos(pitch) * Math.cos(yaw));
    }
    function orbitPos(out) {
      out.set(
        orbitTarget.x + orbitS.radius * Math.sin(orbitS.phi) * Math.sin(orbitS.theta),
        orbitTarget.y + orbitS.radius * Math.cos(orbitS.phi),
        orbitTarget.z + orbitS.radius * Math.sin(orbitS.phi) * Math.cos(orbitS.theta)
      );
      return out;
    }

    camera.position.copy(orbitPos(new THREE.Vector3()));
    camera.lookAt(orbitTarget);

    const updateModeUI = () => {
      root.classList.toggle('mode-orbit', mode === 'orbit');
      root.classList.toggle('mode-walk', mode === 'walk');
      const ico = document.getElementById('uvm-ico');
      const key = document.getElementById('uvm-key');
      if (key) key.textContent = mode === 'orbit' ? 'ORBIT VIEW' : 'WALK VIEW';
      if (ico) ico.innerHTML = mode === 'orbit' ? '&#9678;' : '&#9935;';
      if (hint) hint.innerHTML = mode === 'orbit'
        ? 'Drag to orbit the hall in full 360&deg; &middot; Scroll / pinch to zoom &middot; Click a jewel for its story &amp; fireworks'
        : 'Drag to look around &middot; W A S D or arrows to walk &middot; Click a jewel for its story &amp; fireworks';
    };

    function setMode(next) {
      if (next === mode || trans) return;
      const fromPos = camera.position.clone();
      const fromLook = mode === 'walk'
        ? fromPos.clone().add(walkDir(walk.yaw, walk.pitch, new THREE.Vector3()))
        : orbitTarget.clone();
      let toPos, toLook;
      if (next === 'orbit') {
        toPos = orbitPos(new THREE.Vector3());
        toLook = orbitTarget.clone();
      } else {
        const xz = new THREE.Vector3(clamp(fromPos.x, -BOUND, BOUND), EYE, clamp(fromPos.z, -BOUND, BOUND));
        const d = orbitTarget.clone().sub(fromPos);
        const hd = Math.hypot(d.x, d.z) || 1;
        walk.yaw = Math.atan2(-d.x, -d.z);
        walk.pitch = clamp(Math.asin(clamp(d.y / fromPos.distanceTo(orbitTarget), -1, 1)), -0.72, 0.6);
        toPos = xz;
        toLook = xz.clone().add(walkDir(walk.yaw, walk.pitch, new THREE.Vector3()));
      }
      trans = { t: 0, dur: 1.2, fromPos, fromLook, toPos, toLook, next };
    }

    // ---------- Input ----------
    const keys = { w: false, a: false, s: false, d: false };
    const dom = renderer.domElement;
    let dragging = false, px0 = 0, py0 = 0, moved = 0, downT = 0;
    let pinchDist = 0;
    const pointers = new Map();

    const onDown = e => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2 && mode === 'orbit' && !trans) {
        const [a, b] = [...pointers.values()];
        pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
        dragging = false;
        return;
      }
      dragging = true; moved = 0; downT = performance.now();
      px0 = e.clientX; py0 = e.clientY;
      try { dom.setPointerCapture?.(e.pointerId); } catch (err) { /* synthetic pointer */ }
    };
    const onMove = e => {
      if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2 && mode === 'orbit' && !trans) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchDist > 0) orbitS.radius = clamp(orbitS.radius * (pinchDist / d), 5.5, 26);
        pinchDist = d;
        return;
      }
      if (dragging && !trans) {
        const dx = e.clientX - px0, dy = e.clientY - py0;
        px0 = e.clientX; py0 = e.clientY;
        moved += Math.abs(dx) + Math.abs(dy);
        if (mode === 'orbit') {
          orbitS.theta -= dx * 0.005;
          orbitS.phi = clamp(orbitS.phi - dy * 0.004, 0.15, 1.52);
        } else {
          walk.yaw -= dx * 0.0042;
          walk.pitch = clamp(walk.pitch - dy * 0.0034, -0.72, 0.6);
        }
      }
      if (!trans) updateHover(e);
    };
    const onUp = e => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinchDist = 0;
      if (dragging && moved < 7 && performance.now() - downT < 420 && hovered && !trans) {
        celebrate(hovered);
        openPanel(hovered);
      }
      dragging = false;
    };
    const onCancel = e => { pointers.delete(e.pointerId); dragging = false; };
    dom.addEventListener('pointerdown', onDown);
    dom.addEventListener('pointermove', onMove);
    dom.addEventListener('pointerup', onUp);
    dom.addEventListener('pointercancel', onCancel);

    const onWheel = e => {
      e.preventDefault();
      if (trans) return;
      if (mode === 'orbit') {
        orbitS.radius = clamp(orbitS.radius + e.deltaY * 0.012, 5.5, 26);
      } else {
        const fwd = walkDir(walk.yaw, 0, new THREE.Vector3());
        camera.position.addScaledVector(fwd, e.deltaY > 0 ? -0.9 : 0.9);
        camera.position.x = clamp(camera.position.x, -BOUND, BOUND);
        camera.position.z = clamp(camera.position.z, -BOUND, BOUND);
        camera.position.y = EYE;
      }
    };
    dom.addEventListener('wheel', onWheel, { passive: false });

    const keymap = { KeyW: 'w', ArrowUp: 'w', KeyS: 's', ArrowDown: 's', KeyA: 'a', ArrowLeft: 'a', KeyD: 'd', ArrowRight: 'd' };
    const onKeyDown = e => {
      if (e.code === 'KeyV') { setMode(mode === 'orbit' ? 'walk' : 'orbit'); return; }
      if (e.code === 'KeyM') { toggleMusic(); return; }
      if (e.code === 'Escape') {
        if (panel.classList.contains('open')) closePanel();
        else location.hash = '#/chronicle';
        return;
      }
      const k = keymap[e.code];
      if (k) { keys[k] = true; e.preventDefault(); }
    };
    const onKeyUp = e => { const k = keymap[e.code]; if (k) keys[k] = false; };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // on-screen move pad (touch, walk mode only)
    const pad = document.getElementById('uv-movepad');
    const padDown = e => {
      const b = e.target.closest('[data-k]');
      if (b) keys[b.dataset.k] = true;
    };
    const padUp = e => {
      const b = e.target.closest('[data-k]');
      if (b) keys[b.dataset.k] = false;
    };
    pad?.addEventListener('pointerdown', padDown);
    pad?.addEventListener('pointerup', padUp);
    pad?.addEventListener('pointerleave', padUp);
    pad?.addEventListener('pointercancel', padUp);

    // ---------- Hover / tooltip ----------
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    function updateHover(e) {
      const r = dom.getBoundingClientRect();
      ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(exhibitGroups.map(g => g.proxy), false);
      const rec = hits.length ? hits[0].object.userData.rec : null;
      if (rec !== hovered) {
        if (hovered) setHighlight(hovered, false);
        hovered = rec;
        if (hovered) setHighlight(hovered, true);
        dom.style.cursor = hovered ? 'pointer' : 'grab';
        root.classList.toggle('uv-hovering', !!hovered);
      }
      if (hovered) {
        tooltip.innerHTML = `<strong>${esc(hovered.item.name)}</strong><em>Click to learn more</em>`;
        const rr = root.getBoundingClientRect();
        tooltip.style.left = (e.clientX - rr.left + 16) + 'px';
        tooltip.style.top = (e.clientY - rr.top + 12) + 'px';
        tooltip.classList.add('on');
      } else {
        tooltip.classList.remove('on');
      }
    }
    function setHighlight(rec, on) {
      rec.mats.forEach(({ m, e, i }) => {
        if (!m.emissive) return;
        if (on) { m.emissive.setHex(0x8a5c14); m.emissiveIntensity = 0.6; }
        else { if (e) m.emissive.copy(e); m.emissiveIntensity = i ?? 1; }
      });
    }

    // ---------- Detail panel ----------
    function openPanel(rec) {
      const { item, period, index } = rec;
      panel.innerHTML = `
        <button type="button" class="uvp-close" id="uvp-close" aria-label="Close">&times;</button>
        <p class="uvp-mono">THE JEWELRY UNIVERSE · ${esc(itemNo(period, index))}</p>
        <h2 class="uvp-title">${esc(item.name)}</h2>
        <p class="uvp-line">${esc(item.oneLine)}</p>
        <p class="uvp-meta">${esc(item.date)} · ${esc(item.origin)}</p>
        <p class="uvp-chips">${item.materials.map(mt => `<span>${esc(mt)}</span>`).join('')}</p>
        <div class="uvp-body">
          <section><h3><span>I</span>Historical Context</h3><p>${esc(item.story.bg)}</p></section>
          <section><h3><span>II</span>Design &amp; Materials</h3><p>${esc(item.story.craft)}</p></section>
          <section><h3><span>III</span>Legacy</h3><p>${esc(item.story.legacy)}</p></section>
        </div>
        <a class="uvp-link" href="#/item/${item.id}">View the full exhibit <span aria-hidden="true">&#8594;</span></a>`;
      panel.classList.add('open');
      panel.setAttribute('aria-hidden', 'false');
      panel.querySelector('#uvp-close').addEventListener('click', closePanel);
      panel.scrollTop = 0;
    }
    function closePanel() {
      panel.classList.remove('open');
      panel.setAttribute('aria-hidden', 'true');
      panel.innerHTML = '';
    }
    disposers.push(() => closePanel());

    // ---------- Music ----------
    const music = createMusicEngine();
    function toggleMusic() {
      const on = music.toggle();
      const key = document.getElementById('uvs-key');
      const ico = document.getElementById('uvs-ico');
      if (key) key.textContent = on ? 'MUSIC ON' : 'MUSIC OFF';
      if (ico) ico.innerHTML = on ? '&#9835;' : '&#9834;';
      root.classList.toggle('music-on', on);
    }
    document.getElementById('uv-mode')?.addEventListener('click', () => setMode(mode === 'orbit' ? 'walk' : 'orbit'));
    document.getElementById('uv-music')?.addEventListener('click', toggleMusic);
    disposers.push(() => music.stop());

    // ---------- Resize ----------
    const onResize = () => {
      const cw = host.clientWidth || window.innerWidth;
      const ch = host.clientHeight || window.innerHeight;
      renderer.setSize(cw, ch);
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(host);
    window.addEventListener('resize', onResize);

    // ---------- Loop ----------
    const clock = new THREE.Clock();
    const _v1 = new THREE.Vector3();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      if (trans) {
        trans.t += dt;
        const k = ease(Math.min(1, trans.t / trans.dur));
        camera.position.lerpVectors(trans.fromPos, trans.toPos, k);
        _v1.lerpVectors(trans.fromLook, trans.toLook, k);
        camera.lookAt(_v1);
        if (trans.t >= trans.dur) {
          mode = trans.next;
          trans = null;
          updateModeUI();
        }
      } else if (mode === 'walk') {
        const speed = 3.1 * dt;
        const fwd = walkDir(walk.yaw, 0, _v1);
        const right = new THREE.Vector3(Math.cos(walk.yaw), 0, -Math.sin(walk.yaw));
        if (keys.w) camera.position.addScaledVector(fwd, speed);
        if (keys.s) camera.position.addScaledVector(fwd, -speed);
        if (keys.d) camera.position.addScaledVector(right, speed);
        if (keys.a) camera.position.addScaledVector(right, -speed);
        camera.position.x = clamp(camera.position.x, -BOUND, BOUND);
        camera.position.z = clamp(camera.position.z, -BOUND, BOUND);
        camera.position.y = EYE;
        camera.rotation.set(walk.pitch, walk.yaw, 0);
      } else {
        camera.position.copy(orbitPos(_v1));
        camera.lookAt(orbitTarget);
      }

      exhibitGroups.forEach((rec, i) => {
        if (rec.inner) rec.inner.rotation.y = t * 0.35 + i * 1.3;
        rec.holder.position.y = (rec.ex.h + 0.5) + Math.sin(t * 0.8 + i * 1.7) * 0.035;
        rec.proxy.position.y = rec.holder.position.y;
      });
      motes.rotation.y = t * 0.006;
      updateFireworks(dt);

      renderer.render(scene, camera);
    };
    updateModeUI();
    animate();

    const hintTimer = setTimeout(() => hint?.classList.add('fade'), 9000);

    // ---------- Disposer ----------
    return function dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      clearTimeout(hintTimer);
      ro.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      disposers.forEach(fn => { try { fn(); } catch (e) { /* noop */ } });
      try {
        scene.traverse(o => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) {
            (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => {
              if (m.map) m.map.dispose();
              m.dispose();
            });
          }
        });
        pmrem.dispose();
        envTex.dispose();
        renderer.dispose();
      } catch (e) { /* noop */ }
      document.body.classList.remove('uv-open');
    };
  } catch (err) {
    console.warn('Jewelry Universe failed:', err);
    host.innerHTML = '<p class="uv-fallback">The immersive hall could not open on this device — please enjoy the galleries in their photographic rooms.</p>';
    document.body.classList.remove('uv-open');
    return () => {};
  }
}
