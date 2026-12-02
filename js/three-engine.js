// ============================================================
// 3D 展示引擎 — Three.js 程序化珠宝建模 + 交互控制
// 拖动旋转 · 滚轮/双指缩放 · 右键/双指平移 · 闲置自动旋转
// ============================================================

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// ---------- 材质工具 ----------
function metalMat(hex) {
  return new THREE.MeshStandardMaterial({ color: hex, metalness: 1, roughness: 0.26, envMapIntensity: 1.5 });
}
function gemMat(hex) {
  return new THREE.MeshPhysicalMaterial({
    color: hex, metalness: 0, roughness: 0.03,
    transmission: 0.92, thickness: 2.4, ior: 2.3,
    clearcoat: 1, clearcoatRoughness: 0.06,
    envMapIntensity: 2.4, specularIntensity: 1,
    flatShading: true
  });
}
function gemLite(hex) {
  return new THREE.MeshPhysicalMaterial({
    color: hex, metalness: 0.05, roughness: 0.05,
    clearcoat: 1, clearcoatRoughness: 0.05,
    transparent: true, opacity: 0.85,
    envMapIntensity: 2.6
  });
}
function enamelMat(hex) {
  return new THREE.MeshPhysicalMaterial({
    color: hex, metalness: 0, roughness: 0.18,
    transmission: 0.55, thickness: 0.6, ior: 1.6,
    clearcoat: 1, envMapIntensity: 1.6, transparent: true, opacity: 0.92
  });
}
function pearlMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: 0xf6ead8, metalness: 0, roughness: 0.22,
    clearcoat: 1, clearcoatRoughness: 0.2,
    iridescence: 0.9, iridescenceIOR: 1.35, envMapIntensity: 1.1
  });
}
function onyxMat() {
  return new THREE.MeshPhysicalMaterial({ color: 0x14141a, metalness: 0.1, roughness: 0.16, clearcoat: 1, envMapIntensity: 1.3 });
}
function hairMat() {
  return new THREE.MeshStandardMaterial({ color: 0x5a4128, metalness: 0.2, roughness: 0.75 });
}

// ---------- 几何工具（缓存） ----------
const _geoCache = new Map();
function cached(key, make) {
  if (!_geoCache.has(key)) _geoCache.set(key, make());
  return _geoCache.get(key);
}

// 圆多面形宝石（八边形腰棱 + 桌面 + 亭部）
function gemGeo(r = 0.3, h = 0.62) {
  return cached(`gem${r.toFixed(3)}_${h.toFixed(3)}`, () => {
    const crown = new THREE.CylinderGeometry(r * 0.55, r, h * 0.38, 8, 1);
    crown.translate(0, h * 0.19, 0);
    const pav = new THREE.CylinderGeometry(r, 0.0001, h * 0.62, 8, 1);
    pav.translate(0, -h * 0.31, 0);
    return mergeGeometries([crown, pav]);
  });
}
// 梨形宝石（上窄下宽水滴）
function pearGeo(r = 0.3, h = 0.66) {
  return cached(`pear${r.toFixed(3)}_${h.toFixed(3)}`, () => {
    const prof = [[0, 0.52], [0.14, 0.44], [0.4, 0.24], [0.52, -0.02], [0.42, -0.3], [0.2, -0.46], [0, -0.52]];
    const pts = prof.map(([x, y]) => new THREE.Vector2(x * r, y * h));
    return new THREE.LatheGeometry(pts, 20);
  });
}

// ---------- 组装工具 ----------
function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}
function gem(parent, mat, x, y, z, r = 0.22, h = 0.5) {
  const m = mesh(gemGeo(r, h), mat, x, y, z);
  parent.add(m);
  return m;
}
function gemL(parent, mat, x, y, z, r = 0.12) {
  const m = mesh(gemGeo(r, r * 2), mat, x, y, z);
  parent.add(m);
  return m;
}
function pearl(parent, mat, x, y, z, r = 0.12) {
  const m = mesh(cached('sph' + r.toFixed(3), () => new THREE.SphereGeometry(r, 20, 14)), mat, x, y, z);
  parent.add(m);
  return m;
}
function ell(parent, mat, x, y, z, rx, ry, rz, rotX = 0, rotY = 0, rotZ = 0) {
  const g = cached(`ell${rx.toFixed(2)}_${ry.toFixed(2)}_${rz.toFixed(2)}`, () => new THREE.SphereGeometry(1, 24, 18));
  const m = mesh(g, mat, x, y, z);
  m.scale.set(rx, ry, rz);
  m.rotation.set(rotX, rotY, rotZ);
  parent.add(m);
  return m;
}
function bar(parent, mat, x, y, z, w, h, d, rotX = 0, rotY = 0, rotZ = 0) {
  const g = cached(`box${w.toFixed(2)}_${h.toFixed(2)}_${d.toFixed(2)}`, () => new THREE.BoxGeometry(w, h, d));
  const m = mesh(g, mat, x, y, z);
  m.rotation.set(rotX, rotY, rotZ);
  parent.add(m);
  return m;
}
function ringBand(parent, mat, R = 1.05, tube = 0.15) {
  const m = mesh(cached(`band${R.toFixed(2)}_${tube.toFixed(2)}`, () => new THREE.TorusGeometry(R, tube, 22, 60)), mat);
  parent.add(m);
  return m;
}

// ---------- 建模器 ----------
const BUILDERS = {};

// —— 指环家族 ——
function buildRing(M, opt = {}) {
  const g = new THREE.Group();
  ringBand(g, M.metal, 1.05, opt.wide ? 0.18 : 0.15);
  const bez = mesh(cached('ringBez', () => new THREE.CylinderGeometry(0.3, 0.34, 0.16, 16)), M.metal, 0, 1.12, 0);
  g.add(bez);
  const gr = opt.bigGem ? 0.36 : 0.28;
  gem(g, M.gem, 0, 1.3, 0, gr, gr * 1.7);
  if (opt.sideGems) {
    [-0.52, 0.52].forEach(x => gem(g, M.gem2, x, 1.02, 0, 0.11, 0.2));
  }
  if (opt.bumps) {
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI / 4) * i;
      pearl(g, M.pearl, Math.cos(a) * 0.4, 1.22 + Math.sin(a) * 0.12, Math.sin(a) * 0.4, 0.045);
    }
  }
  if (opt.enamel) {
    const e = mesh(cached('bandEn', () => new THREE.TorusGeometry(1.05, 0.1, 16, 48)), M.dark, 0, 0, 0);
    e.scale.set(1, 1, 0.55);
    g.add(e);
  }
  return g;
}
BUILDERS.ring = M => buildRing(M, { sideGems: true });
BUILDERS.coronationRing = M => buildRing(M, { wide: true, bigGem: true, bumps: true });
BUILDERS.mourningRing = M => buildRing(M, { wide: true, enamel: true });
BUILDERS.ringBrooch = M => {
  const g = buildRing(M, {});
  g.children[0].scale.set(1.25, 1.25, 0.55);
  const bez = mesh(cached('broochBez', () => new THREE.CylinderGeometry(0.26, 0.3, 0.14, 16)), M.metal, 0, 1.32, 0);
  g.add(bez);
  gem(g, M.gem, 0, 1.48, 0, 0.24, 0.46);
  return g;
};

BUILDERS.serpentRing = M => {
  const g = new THREE.Group();
  ringBand(g, M.metal, 1.0, 0.17);
  const head = ell(g, M.metal, 0, 1.12, 0, 0.26, 0.18, 0.22);
  head.rotation.x = 0.2;
  gem(g, M.gem, 0, 1.24, 0.02, 0.15, 0.3);
  [-0.1, 0.1].forEach(x => gemL(g, M.gem2, x, 1.14, 0.17, 0.045));
  const tongue = bar(g, M.metal, 0, 1.1, 0.26, 0.03, 0.02, 0.16);
  tongue.rotation.x = -0.5;
  // 尾巴（沿环收细）
  const tail = mesh(cached('tail', () => new THREE.ConeGeometry(0.09, 0.5, 10)), M.metal, 0.45, -0.78, 0.08);
  tail.rotation.z = 2.2;
  g.add(tail);
  return g;
};

BUILDERS.doubleHeart = M => {
  const g = new THREE.Group();
  const mkHeart = () => {
    const s = new THREE.Shape();
    s.moveTo(0.25, 0.25);
    s.bezierCurveTo(0.25, 0.25, 0.2, 0, 0, 0);
    s.bezierCurveTo(-0.3, 0, -0.3, 0.35, -0.3, 0.35);
    s.bezierCurveTo(-0.3, 0.55, -0.15, 0.77, 0.25, 0.95);
    s.bezierCurveTo(0.6, 0.77, 0.8, 0.55, 0.8, 0.35);
    s.bezierCurveTo(0.8, 0.35, 0.8, 0, 0.5, 0);
    s.bezierCurveTo(0.35, 0, 0.25, 0.25, 0.25, 0.25);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2, curveSegments: 16 });
    geo.rotateZ(Math.PI);
    geo.center();
    return geo;
  };
  const h1 = mesh(mkHeart(), M.metal, -0.55, 0, 0);
  h1.scale.setScalar(1.5);
  const h2 = mesh(mkHeart(), M.metal2, 0.55, -0.08, 0.12);
  h2.scale.setScalar(1.5);
  g.add(h1, h2);
  gem(g, M.gem, -0.55, 0, 0.22, 0.2, 0.36);
  gem(g, M.gem2, 0.55, -0.08, 0.32, 0.17, 0.3);
  // 丝带结
  const knot = mesh(cached('knot', () => new THREE.SphereGeometry(0.16, 16, 12)), M.metal2, 0, 0.75, 0);
  g.add(knot);
  const r1 = mesh(cached('rib1', () => new THREE.TorusGeometry(0.3, 0.05, 10, 24, Math.PI)), M.metal2, 0, 0.75, 0);
  r1.rotation.set(Math.PI / 2, 0, 0.4);
  const r2 = mesh(cached('rib2', () => new THREE.TorusGeometry(0.3, 0.05, 10, 24, Math.PI)), M.metal2, 0, 0.75, 0);
  r2.rotation.set(Math.PI / 2, 0, -0.4 + Math.PI);
  g.add(r1, r2);
  return g;
};

// —— 吊坠家族 ——
function bail(g, M, y) {
  const b = mesh(cached('bail', () => new THREE.TorusGeometry(0.14, 0.05, 10, 20)), M.metal, 0, y, 0);
  g.add(b);
  return b;
}
function chainHint(g, M, y) {
  [-0.42, 0.42].forEach(x => {
    const c = mesh(cached('chainL', () => new THREE.CylinderGeometry(0.03, 0.03, 1.2, 8)), M.metal, x, y + 0.6, 0);
    c.rotation.z = x > 0 ? -0.5 : 0.5;
    g.add(c);
  });
}

BUILDERS.crossPendant = M => {
  const g = new THREE.Group();
  bail(g, M, 1.42);
  chainHint(g, M, 1.5);
  bar(g, M.metal, 0, 0.35, 0, 0.34, 2.0, 0.14);
  bar(g, M.metal, 0, 0.62, 0, 1.3, 0.34, 0.14);
  // 珐琅面
  bar(g, M.enamel, 0, 0.35, 0.05, 0.26, 1.9, 0.06);
  bar(g, M.enamel, 0, 0.62, 0.05, 1.2, 0.26, 0.06);
  gem(g, M.gem, 0, 0.62, 0.12, 0.24, 0.4);
  [0.35, -0.35, 1.0].forEach(y => { pearl(g, M.pearl, 0, y - 0.75, 0.06, 0.05); });
  pearl(g, M.pearl, 0, -0.75, 0, 0.09);
  return g;
};

BUILDERS.shipPendant = M => {
  const g = new THREE.Group();
  bail(g, M, 1.45);
  chainHint(g, M, 1.5);
  // 船身（金）
  const hull = ell(g, M.metal, 0, 0, 0, 1.05, 0.32, 0.5);
  hull.scale.set(1.05, 0.32, 0.5);
  const deck = mesh(cached('deck', () => new THREE.CylinderGeometry(0.42, 0.5, 0.08, 24)), M.metal2, 0, 0.28, 0);
  g.add(deck);
  // 桅杆与帆
  [[-0.4, 1.0], [0, 1.3], [0.4, 0.8]].forEach(([x, h]) => {
    const mast = mesh(cached('mast', () => new THREE.CylinderGeometry(0.028, 0.035, 1, 8)), M.metal2, x, 0.3 + h / 2 - 0.3, 0);
    mast.scale.y = h;
    g.add(mast);
    const sail = mesh(cached('sail', () => new THREE.CylinderGeometry(0.3, 0.3, 0.62, 20, 1, true, 0, 1.5)), M.sail, x, 0.3 + h * 0.5 - 0.35, 0.12);
    sail.scale.set(h / 1.3, h / 1.3, 1);
    g.add(sail);
  });
  gem(g, M.gem, 0, 1.62, 0, 0.09, 0.2);
  // 珍珠垂坠
  [[0, -0.55], [-0.34, -0.48], [0.34, -0.48]].forEach(([x, y]) => pearl(g, M.pearl, x, y - 0.28, 0, 0.1));
  return g;
};

BUILDERS.monogramPendant = M => {
  const g = new THREE.Group();
  bail(g, M, 1.3);
  chainHint(g, M, 1.36);
  const t1 = mesh(cached('mono1', () => new THREE.TorusGeometry(0.62, 0.09, 12, 40)), M.metal, -0.32, 0.35, 0);
  t1.rotation.z = 0.32;
  const t2 = mesh(cached('mono2', () => new THREE.TorusGeometry(0.62, 0.09, 12, 40)), M.metal2, 0.32, 0.35, 0);
  t2.rotation.z = -0.32;
  g.add(t1, t2);
  gem(g, M.gem, 0, 0.35, 0.1, 0.26, 0.44);
  [0, -0.35, 0.35].forEach((x, i) => {
    const len = 0.5 + i * 0.14;
    const c = mesh(cached('monoD', () => new THREE.CylinderGeometry(0.022, 0.022, 1, 6)), M.metal, x * 0.9, -0.55 - len / 2, 0);
    c.scale.y = len;
    g.add(c);
    pearl(g, M.pearl, x * 0.9, -0.55 - len, 0, 0.11);
  });
  return g;
};

BUILDERS.swanPendant = M => {
  const g = new THREE.Group();
  bail(g, M, 1.55);
  chainHint(g, M, 1.6);
  // 水面
  const water = mesh(cached('water', () => new THREE.CylinderGeometry(1.05, 1.15, 0.07, 40)), M.metal2, 0, -0.55, 0);
  g.add(water);
  // 躯身（珍珠）
  ell(g, M.pearl, 0, -0.2, 0, 0.62, 0.44, 0.5);
  // 翅膀
  const w1 = ell(g, M.metal, -0.5, 0.05, -0.1, 0.55, 0.2, 0.34, 0, 0, 0.75);
  const w2 = ell(g, M.metal, 0.5, 0.05, -0.1, 0.55, 0.2, 0.34, 0, 0, -0.75);
  w1.rotation.x = -0.15; w2.rotation.x = -0.15;
  // 颈与头
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.18, -0.1, 0),
    new THREE.Vector3(0.5, 0.4, 0),
    new THREE.Vector3(0.58, 0.95, 0),
    new THREE.Vector3(0.42, 1.3, 0),
    new THREE.Vector3(0.28, 1.42, 0)
  ]);
  const neck = mesh(new THREE.TubeGeometry(curve, 32, 0.075, 10), M.metal);
  g.add(neck);
  const head = mesh(cached('swanHead', () => new THREE.SphereGeometry(0.13, 16, 12)), M.pearl, 0.24, 1.52, 0);
  g.add(head);
  const beak = mesh(cached('beak', () => new THREE.ConeGeometry(0.05, 0.18, 10)), M.metal2, 0.13, 1.5, 0);
  beak.rotation.z = Math.PI / 2 + 0.25;
  g.add(beak);
  // 水滴珍珠
  const c = mesh(cached('swanD', () => new THREE.CylinderGeometry(0.02, 0.02, 0.35, 6)), M.metal, 0, -0.92, 0);
  g.add(c);
  pearl(g, M.pearl, 0, -1.18, 0, 0.14);
  // 水波
  const r1 = mesh(cached('ripple1', () => new THREE.TorusGeometry(0.55, 0.02, 8, 36)), M.metal2, 0, -0.52, 0);
  r1.rotation.x = Math.PI / 2; r1.scale.set(1.4, 1.4, 1);
  g.add(r1);
  return g;
};

// —— 框形胸针 ——
function ovalBrooch(M, centerMat, withPearls) {
  const g = new THREE.Group();
  const frame = mesh(cached('ovalF', () => new THREE.TorusGeometry(0.85, 0.11, 14, 44)), M.metal, 0, 0, 0);
  frame.scale.set(1.2, 1, 0.9);
  g.add(frame);
  const disc = mesh(cached('ovalD', () => new THREE.CylinderGeometry(0.84, 0.84, 0.07, 36)), centerMat, 0, 0, 0);
  disc.rotation.x = Math.PI / 2;
  disc.scale.set(1.2, 0.9, 1);
  g.add(disc);
  if (withPearls) {
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 / 8) * i;
      pearl(g, M.pearl, Math.cos(a) * 1.02, Math.sin(a) * 0.86, 0.05, 0.07);
    }
  }
  const top = mesh(cached('ovalT', () => new THREE.CylinderGeometry(0.2, 0.24, 0.12, 14)), M.metal, 0, 1.08, 0);
  g.add(top);
  gem(g, M.gem, 0, 1.2, 0, 0.17, 0.32);
  return g;
}
BUILDERS.mourningBrooch = M => {
  const g = ovalBrooch(M, M.dark, true);
  // 发丝编织（暗金棕环结）
  const braid = mesh(cached('braid', () => new THREE.TorusKnotGeometry(0.42, 0.05, 64, 10, 2, 3)), M.hair, 0, 0, 0.06);
  braid.scale.set(1.1, 0.8, 0.5);
  g.add(braid);
  return g;
};
BUILDERS.locketPendant = M => ovalBrooch(M, M.metal, true);

BUILDERS.mosaicBrooch = M => {
  const g = new THREE.Group();
  const frame = mesh(cached('mosF', () => new THREE.TorusGeometry(0.95, 0.11, 14, 44)), M.metal);
  g.add(frame);
  const base = mesh(cached('mosB', () => new THREE.CylinderGeometry(0.92, 0.92, 0.08, 36)), M.enamel, 0, 0, -0.02);
  base.rotation.x = Math.PI / 2;
  g.add(base);
  const cols = [M.gem, M.gem2, M.white, M.accent];
  // 环形微嵌
  for (let i = 0; i < 18; i++) {
    const a = (Math.PI * 2 / 18) * i;
    const b = bar(g, cols[i % 4], Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0.05, 0.1, 0.1, 0.05);
    b.rotation.z = a;
  }
  // 中央神庙立面
  bar(g, M.accent, 0, 0.05, 0.05, 0.72, 0.05, 0.05);
  [-0.28, -0.1, 0.1, 0.28].forEach(x => bar(g, M.accent, x, -0.14, 0.05, 0.07, 0.34, 0.05));
  const ped = mesh(cached('mosPed', () => new THREE.CylinderGeometry(0.02, 0.44, 0.14, 3)), M.white, 0, 0.24, 0.05);
  g.add(ped);
  return g;
};

// —— 冠冕 ——
function buildCrown(M) {
  const g = new THREE.Group();
  const band = mesh(cached('crBand', () => new THREE.CylinderGeometry(1.05, 1.05, 0.3, 40, 1, true)), M.metal);
  band.material = M.metal;
  g.add(band);
  const rim1 = mesh(cached('crRim', () => new THREE.TorusGeometry(1.05, 0.05, 10, 44)), M.metal, 0, 0.15, 0);
  rim1.rotation.x = Math.PI / 2;
  const rim2 = rim1.clone(); rim2.position.y = -0.15;
  g.add(rim1, rim2);
  // 花尖 + 珍珠
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 / 8) * i;
    const x = Math.cos(a) * 1.05, z = Math.sin(a) * 1.05;
    const spike = mesh(cached('crSpike', () => new THREE.ConeGeometry(0.12, 0.55, 10)), M.metal, x, 0.42, z);
    g.add(spike);
    pearl(g, M.pearl, x, 0.76, z, 0.09);
  }
  // 带上宝石
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 / 8) * i + Math.PI / 8;
    gemL(g, i % 2 ? M.gem : M.gem2, Math.cos(a) * 1.02, 0, Math.sin(a) * 1.02, 0.11);
  }
  // 十字拱
  const arch1 = mesh(cached('crArch', () => new THREE.TorusGeometry(0.9, 0.045, 10, 30, Math.PI)), M.metal);
  arch1.rotation.set(0, 0, 0);
  const arch2 = arch1.clone();
  arch2.rotation.y = Math.PI / 2;
  arch1.position.y = arch2.position.y = 0.15;
  g.add(arch1, arch2);
  const monde = mesh(cached('crMonde', () => new THREE.SphereGeometry(0.17, 18, 14)), M.gem2, 0, 1.12, 0);
  g.add(monde);
  bar(g, M.metal, 0, 1.42, 0, 0.045, 0.22, 0.045);
  bar(g, M.metal, 0, 1.44, 0, 0.14, 0.045, 0.045);
  gem(g, M.gem, 0, 1.32, 0, 0.07, 0.14);
  return g;
}
BUILDERS.crown = buildCrown;

BUILDERS.hero = M => {
  const g = new THREE.Group();
  const crown = buildCrown(M);
  crown.position.y = -0.7;
  g.add(crown);
  // 环绕的宝石与珍珠
  const orbit = new THREE.Group();
  const bobbers = [];
  const cols = [M.gem, M.gem2, M.white, M.accent];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * 2 / 6) * i;
    const gm = gem(orbit, cols[i % 4], Math.cos(a) * 1.9, 0.5 + (i % 3) * 0.55, Math.sin(a) * 1.9, 0.16, 0.34);
    bobbers.push({ m: gm, phase: i * 1.05, y: gm.position.y });
  }
  for (let i = 0; i < 5; i++) {
    const a = (Math.PI * 2 / 5) * i + 0.5;
    const p = pearl(orbit, M.pearl, Math.cos(a) * 2.15, -0.2 + (i % 2) * 0.7, Math.sin(a) * 2.15, 0.11);
    bobbers.push({ m: p, phase: i * 1.3 + 2, y: p.position.y });
  }
  g.add(orbit);
  g.userData.animate = t => {
    orbit.rotation.y = t * 0.22;
    bobbers.forEach(b => { b.m.position.y = b.y + Math.sin(t * 1.4 + b.phase) * 0.14; });
  };
  return g;
};

BUILDERS.tiara = M => {
  const g = new THREE.Group();
  const arc = mesh(cached('tiArc', () => new THREE.TorusGeometry(1.15, 0.06, 10, 44, Math.PI)), M.metal);
  g.add(arc);
  // 月桂叶
  for (let i = 0; i <= 12; i++) {
    const a = (Math.PI / 12) * i;
    const x = Math.cos(a) * 1.15, y = Math.sin(a) * 1.15;
    const s = 0.55 + Math.sin(a) * 0.7;
    const leaf = ell(g, M.metal, x, y, 0, 0.1 * s, 0.24 * s, 0.03, 0, 0, -a + Math.PI / 2);
    leaf.position.set(x - Math.sin(a) * 0.1, y + Math.cos(a) * 0.06, 0);
    if (i % 2 === 0) gemL(g, M.white, x * 0.94, y * 0.94 + 0.05, 0.06, 0.045);
  }
  // 中央花簇
  gem(g, M.gem, 0, 1.2, 0, 0.16, 0.34);
  const spike = mesh(cached('tiSpike', () => new THREE.ConeGeometry(0.05, 0.3, 8)), M.metal, 0, 1.5, 0);
  g.add(spike);
  pearl(g, M.pearl, 0, 1.72, 0, 0.09);
  [-0.24, 0.24].forEach(x => pearl(g, M.pearl, x, 1.32, 0, 0.06));
  // 底缘
  const hem = mesh(cached('tiHem', () => new THREE.TorusGeometry(1.15, 0.05, 10, 44, Math.PI)), M.metal, 0, 0, 0.06);
  g.add(hem);
  g.rotation.x = 0.5;
  return g;
};

// —— 项链 ——
function buildNecklace(M, opt = {}) {
  const g = new THREE.Group();
  const N = 22;
  const bezG = cached('nkBez', () => new THREE.CylinderGeometry(0.14, 0.16, 0.08, 12));
  for (let i = 0; i <= N; i++) {
    const a = -Math.PI / 2 + (Math.PI / N) * i;
    const x = Math.cos(a) * 1.45, y = Math.sin(a) * 1.45;
    const s = Math.pow(Math.abs(Math.sin(a)), 0.8);
    const bez = mesh(bezG, M.metal, x, y, 0);
    bez.rotation.z = a - Math.PI / 2;
    bez.rotation.x = Math.PI / 2;
    g.add(bez);
    if (s > 0.45 && i > 0 && i < N) {
      gem(g, M.gem, x * 0.97, y * 0.97, 0.02, 0.13 + s * 0.14, (0.13 + s * 0.14) * 2).rotation.z = a - Math.PI / 2;
    } else {
      pearl(g, M.pearl, x * 0.99, y * 0.99, 0.02, 0.1 + s * 0.05);
    }
    // 链节
    if (i > 0 && i < N && opt.pearlLinks) pearl(g, M.pearl, x * 1.08, y * 1.08, 0, 0.05);
  }
  if (opt.garland) {
    // 中央花环蝶结
    const knot = mesh(cached('nkKnot', () => new THREE.SphereGeometry(0.12, 14, 10)), M.metal, 0, -1.75, 0.08);
    g.add(knot);
    const l1 = mesh(cached('nkLoop', () => new THREE.TorusGeometry(0.24, 0.045, 8, 20)), M.metal, -0.3, -1.82, 0.08);
    l1.rotation.z = 0.5;
    const l2 = mesh(cached('nkLoop', () => new THREE.TorusGeometry(0.24, 0.045, 8, 20)), M.metal, 0.3, -1.82, 0.08);
    l2.rotation.z = -0.5;
    g.add(l1, l2);
    pearl(g, M.pearl, 0, -1.95, 0.1, 0.11);
  }
  g.rotation.x = -0.25;
  return g;
}
BUILDERS.riviere = M => buildNecklace(M, {});
BUILDERS.garlandNecklace = M => buildNecklace(M, { pearlLinks: true, garland: true });

// —— 耳环 ——
function girandoleUnit(M, cx) {
  const g = new THREE.Group();
  const hook = mesh(cached('grHook', () => new THREE.TorusGeometry(0.16, 0.04, 8, 18)), M.metal, cx, 1.35, 0);
  g.add(hook);
  const c1 = mesh(cached('grC', () => new THREE.CylinderGeometry(0.025, 0.025, 0.28, 8)), M.metal, cx, 1.15, 0);
  g.add(c1);
  gem(g, M.gem, cx, 0.95, 0, 0.24, 0.5);
  const k1 = mesh(cached('grK', () => new THREE.TorusGeometry(0.18, 0.05, 8, 18)), M.metal, cx, 0.62, 0);
  g.add(k1);
  const k2 = mesh(cached('grK', () => new THREE.TorusGeometry(0.18, 0.05, 8, 18)), M.metal, cx, 0.62, 0);
  k2.rotation.z = Math.PI / 2;
  g.add(k2);
  // 三滴
  [[-0.32, 0.2], [0, 0.4], [0.32, 0.2]].forEach(([dx, len]) => {
    const link = mesh(cached('grL', () => new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6)), M.metal, cx + dx, 0.42 - len / 2, 0);
    link.scale.y = len * 2;
    g.add(link);
    const drop = mesh(pearGeo(0.2, 0.42), M.gem, cx + dx, 0.42 - len - 0.24, 0);
    g.add(drop);
    pearl(g, M.pearl, cx + dx, 0.42 - len - 0.55, 0, 0.06);
  });
  return g;
}
BUILDERS.girandoleEarrings = M => {
  const g = new THREE.Group();
  g.add(girandoleUnit(M, -0.85), girandoleUnit(M, 0.85));
  return g;
};

BUILDERS.bwEarrings = M => {
  const unit = M2 => {
    const g = new THREE.Group();
    const hook = mesh(cached('bwHook', () => new THREE.TorusGeometry(0.14, 0.035, 8, 16)), M2.metal, 0, 1.3, 0);
    g.add(hook);
    const d1 = mesh(cached('bwD1', () => new THREE.CylinderGeometry(0.3, 0.3, 0.09, 6)), M2.dark, 0, 1.02, 0);
    g.add(d1);
    const f1 = mesh(cached('bwF1', () => new THREE.TorusGeometry(0.32, 0.035, 8, 24)), M2.metal, 0, 1.02, 0);
    f1.rotation.x = Math.PI / 2;
    g.add(f1);
    gem(g, M2.gem, 0, 1.02, 0.08, 0.13, 0.26);
    bar(g, M2.metal, 0, 0.78, 0, 0.4, 0.08, 0.2);
    const d2 = mesh(cached('bwD2', () => new THREE.CylinderGeometry(0.24, 0.24, 0.08, 6)), M2.dark, 0, 0.52, 0);
    g.add(d2);
    gem(g, M2.gem, 0, 0.52, 0.07, 0.1, 0.2);
    bar(g, M2.metal, 0, 0.26, 0, 0.2, 0.22, 0.12, 0, 0, Math.PI / 4);
    return g;
  };
  const g = new THREE.Group();
  const u1 = unit(M); u1.position.x = -0.7;
  const u2 = unit(M); u2.position.x = 0.7;
  g.add(u1, u2);
  return g;
};

// —— 径向胸针（旭日 / 帽徽）——
function radialBrooch(M, opt) {
  const g = new THREE.Group();
  const n = opt.rays;
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 / n) * i;
    const long = i % 2 === 0;
    const len = long ? opt.long : opt.short;
    const ray = mesh(cached(`ray${len}`, () => new THREE.BoxGeometry(0.07, 1, 0.05)), M.metal, Math.cos(a) * (0.4 + len / 2), Math.sin(a) * (0.4 + len / 2), 0);
    ray.scale.y = len;
    ray.rotation.z = a - Math.PI / 2;
    g.add(ray);
    if (long && opt.tipGems) {
      gemL(g, M.white, Math.cos(a) * (0.4 + len + 0.1), Math.sin(a) * (0.4 + len + 0.1), 0, 0.055);
    }
  }
  if (opt.innerRing) {
    const ring = mesh(cached('radRing', () => new THREE.TorusGeometry(0.46, 0.07, 10, 28)), M.gem2Mat || M.metal);
    g.add(ring);
  }
  gem(g, M.gem, 0, 0, 0.06, opt.centerR, opt.centerR * 2);
  return g;
}
BUILDERS.sunburstBrooch = M => radialBrooch(M, { rays: 16, long: 0.72, short: 0.5, tipGems: true, innerRing: true, centerR: 0.34 });
BUILDERS.hatJewel = M => radialBrooch(M, { rays: 12, long: 0.56, short: 0.34, tipGems: false, centerR: 0.3 });

BUILDERS.rosetteBrooch = M => {
  const g = new THREE.Group();
  const bezG = cached('rosBez', () => new THREE.CylinderGeometry(0.13, 0.15, 0.07, 10));
  const rings = [
    { n: 6, r: 0.42, s: 0.9 },
    { n: 12, r: 0.72, s: 1 },
    { n: 16, r: 0.98, s: 0.8 }
  ];
  rings.forEach(({ n, r, s }) => {
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 / n) * i;
      const bez = mesh(bezG, M.metal, Math.cos(a) * r, Math.sin(a) * r, 0);
      bez.rotation.x = Math.PI / 2;
      bez.rotation.z = a;
      g.add(bez);
      gemL(g, M.gem, Math.cos(a) * r, Math.sin(a) * r, 0.03, 0.115 * s);
    }
  });
  gem(g, M.gem, 0, 0, 0.08, 0.26, 0.5);
  return g;
};

BUILDERS.aigrette = M => {
  const g = new THREE.Group();
  const cres = mesh(cached('aiCres', () => new THREE.TorusGeometry(0.72, 0.06, 10, 30, Math.PI * 1.15)), M.metal, 0, -0.15, 0);
  cres.rotation.z = Math.PI * 0.93;
  g.add(cres);
  for (let i = 0; i < 7; i++) {
    const a = (Math.PI / 6) * i + 0.2;
    gemL(g, M.white, Math.cos(a) * 0.72, Math.sin(a) * 0.72 - 0.15, 0.04, 0.05);
  }
  // 羽毛
  const spine = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.2, 0),
    new THREE.Vector3(0.1, 0.4, 0.05),
    new THREE.Vector3(-0.05, 1.0, 0.05),
    new THREE.Vector3(0.15, 1.5, 0)
  ]);
  const sp = mesh(new THREE.TubeGeometry(spine, 32, 0.045, 8), M.metal);
  g.add(sp);
  for (let i = 0; i < 7; i++) {
    const t = (i + 1) / 8;
    const pos = spine.getPoint(t);
    const len = 0.55 - t * 0.3;
    [[1, 1], [-1, 1]].forEach(([side]) => {
      const barb = ell(g, M.metal, pos.x + side * len * 0.42, pos.y + 0.06, 0, len * 0.5, 0.045, 0.16, 0, 0, side * 0.5);
      barb.position.x = pos.x + side * len * 0.42;
    });
    gemL(g, M.white, pos.x, pos.y + 0.07, 0.05, 0.04);
  }
  gem(g, M.gem, 0.12, 1.62, 0, 0.12, 0.26);
  return g;
};

BUILDERS.bowBrooch = M => {
  const g = new THREE.Group();
  const mkLoop = side => {
    const loop = mesh(cached('bowLoop', () => new THREE.TorusGeometry(0.42, 0.13, 12, 26)), M.metal, side * 0.52, 0.12, 0);
    loop.scale.set(1, 0.68, 0.5);
    loop.rotation.z = side * 0.18;
    g.add(loop);
    return loop;
  };
  mkLoop(-1); mkLoop(1);
  // 蕾丝镂空感：环内细框
  [[-0.52, 0.12], [0.52, 0.12]].forEach(([x, y]) => {
    const inner = mesh(cached('bowIn', () => new THREE.TorusGeometry(0.28, 0.02, 6, 20)), M.metal, x, y, 0.08);
    inner.scale.set(1, 0.68, 1);
    g.add(inner);
    gemL(g, M.gem, x - 0.1, y + 0.12, 0.1, 0.045);
    gemL(g, M.gem, x + 0.1, y - 0.05, 0.1, 0.045);
  });
  const knot = mesh(cached('bowKnot', () => new THREE.BoxGeometry(0.3, 0.3, 0.24)), M.metal, 0, 0.1, 0);
  knot.rotation.z = Math.PI / 4;
  g.add(knot);
  gem(g, M.gem, 0, 0.1, 0.14, 0.14, 0.3);
  // 飘带
  const s1 = mesh(cached('bowS', () => new THREE.BoxGeometry(0.13, 0.7, 0.05)), M.metal, -0.22, -0.5, -0.05);
  s1.rotation.z = 0.35;
  const s2 = mesh(cached('bowS', () => new THREE.BoxGeometry(0.13, 0.7, 0.05)), M.metal, 0.22, -0.5, -0.05);
  s2.rotation.z = -0.35;
  g.add(s1, s2);
  pearl(g, M.pearl, 0, -0.95, 0, 0.09);
  return g;
};

BUILDERS.dragonfly = M => {
  const g = new THREE.Group();
  // 翅膀（透窗珐琅）
  const wingMat1 = enamelMat(M.palette.wing || '#8fd8c8');
  const wingMat2 = enamelMat(M.palette.wing2 || '#f2c179');
  const wings = [
    [-0.95, 0.62, 0.55, 0.16, -0.35, wingMat1],
    [0.95, 0.62, 0.55, 0.16, 0.35, wingMat1],
    [-0.8, 0.15, 0.45, 0.12, -0.75, wingMat2],
    [0.8, 0.15, 0.45, 0.12, 0.75, wingMat2]
  ];
  wings.forEach(([x, y, rx, ry, rz, mat]) => {
    const w = mesh(cached(`wing${rx}`, () => new THREE.SphereGeometry(1, 22, 14)), mat, x, y, -0.08);
    w.scale.set(rx, ry, 0.04);
    w.rotation.z = rz;
    g.add(w);
    const vein = mesh(cached(`vein${rx}`, () => new THREE.TorusGeometry(0.9, 0.014, 6, 30)), M.metal, x, y, -0.06);
    vein.scale.set(rx, ry, 1);
    vein.rotation.z = rz;
    g.add(vein);
  });
  // 身躯（金）
  for (let i = 0; i < 6; i++) {
    ell(g, M.metal, 0, 0.42 - i * 0.24, 0, 0.085 - i * 0.008, 0.13, 0.08);
  }
  const tail = mesh(cached('dfTail', () => new THREE.ConeGeometry(0.05, 0.9, 8)), M.metal, 0, -1.15, 0);
  tail.rotation.x = Math.PI;
  g.add(tail);
  // 头（月光石）
  const head = mesh(cached('dfHead', () => new THREE.SphereGeometry(0.16, 18, 14)), M.pearl, 0, 0.68, 0.04);
  g.add(head);
  gemL(g, M.gem, -0.09, 0.74, 0.1, 0.05);
  gemL(g, M.gem, 0.09, 0.74, 0.1, 0.05);
  return g;
};

BUILDERS.orchidComb = M => {
  const g = new THREE.Group();
  // 梳背弧
  const spine = mesh(cached('ocSpine', () => new THREE.TorusGeometry(1.0, 0.09, 10, 40, Math.PI)), M.metal2, 0, 0, 0);
  spine.rotation.set(0, 0, 0);
  g.add(spine);
  // 梳齿
  for (let i = 0; i < 9; i++) {
    const a = (Math.PI / 8) * i;
    const x = Math.cos(a) * 1.0, y = Math.sin(a) * 1.0;
    const tooth = mesh(cached('ocTooth', () => new THREE.ConeGeometry(0.03, 0.7, 6)), M.metal2, x, y - 0.3, 0);
    tooth.rotation.z = a - Math.PI / 2 + Math.PI;
    tooth.scale.y = 1;
    g.add(tooth);
  }
  // 兰花（牛角色花瓣）
  const petalMat = M.enamel;
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    const petal = ell(g, petalMat, Math.cos(a) * 0.34, 0.25 + Math.sin(a) * 0.3, 0.06, 0.16, 0.3, 0.05, 0, 0, a + Math.PI / 2);
    petal.rotation.x = 0.4;
  }
  gem(g, M.gem, 0, 0.28, 0.14, 0.15, 0.3);
  pearl(g, M.pearl, 0, 0.1, 0.12, 0.06);
  g.rotation.x = -0.3;
  return g;
};

BUILDERS.decoBracelet = M => {
  const g = new THREE.Group();
  const bangle = mesh(cached('dcBand', () => new THREE.TorusGeometry(1.25, 0.17, 18, 60)), M.metal);
  bangle.rotation.x = Math.PI / 2 - 0.15;
  g.add(bangle);
  const bezG = cached('dcBez', () => new THREE.BoxGeometry(0.24, 0.09, 0.3));
  const gemG = cached('dcGem', () => new THREE.BoxGeometry(0.19, 0.09, 0.24));
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (Math.PI / 9) * i + Math.PI / 18;
    const x = Math.cos(a) * 1.25;
    const z = Math.sin(a) * 1.25;
    const bez = mesh(bezG, M.metal, x, 0.19, z * 0.97);
    bez.rotation.y = -a + Math.PI / 2;
    g.add(bez);
    if (i % 3 === 1) {
      const sq = mesh(gemG, M.gem2, x, 0.2, z * 0.97);
      sq.rotation.y = -a + Math.PI / 2;
      g.add(sq);
    } else {
      const bg = mesh(gemG, M.gem, x, 0.2, z * 0.97);
      bg.rotation.y = -a + Math.PI / 2;
      bg.scale.set(1, 1, 1.6);
      g.add(bg);
    }
  }
  return g;
};

// ============================================================
// 场景管理
// ============================================================

export function createShowcase(container, modelType, palette, opts = {}) {
  const w = container.clientWidth || 600;
  const h = container.clientHeight || 420;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(w, h);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x2a0808, 1);
  renderer.domElement.classList.add('showcase-canvas');
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
  camera.position.set(0, 1.0, 6.6);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const key = new THREE.DirectionalLight(0xfff0d8, 1.1);
  key.position.set(3, 5, 4);
  const rimA = new THREE.DirectionalLight(0xff5a44, 0.85);
  rimA.position.set(-4, 2, -3);
  const rimB = new THREE.DirectionalLight(0xffd28a, 0.5);
  rimB.position.set(4, -2, -4);
  scene.add(key, rimA, rimB);

  // 材质组
  const M = {
    metal: metalMat(palette.metal),
    metal2: metalMat(palette.metal2 || palette.metal),
    gem: gemMat(palette.gem),
    gem2: gemMat(palette.gem2 || palette.gem),
    white: gemLite('#f2f5ff'),
    accent: gemLite(palette.accent || '#f4f6ff'),
    pearl: pearlMaterial(),
    dark: onyxMat(),
    hair: hairMat(),
    enamel: enamelMat(palette.gem),
    sail: new THREE.MeshStandardMaterial({ color: 0xf2ead8, metalness: 0.1, roughness: 0.5, side: THREE.DoubleSide }),
    palette
  };

  const builder = BUILDERS[modelType] || BUILDERS.ring;
  const model = builder(M);

  // 归一化：居中 + 等比缩放
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  let holder = new THREE.Group();
  model.position.sub(center);
  holder.add(model);
  const s = (opts.fit || 3.5) / Math.max(size.x, size.y, size.z, 0.001);
  holder.scale.setScalar(s);
  if (model.userData.animate) holder.userData.animate = model.userData.animate;
  scene.add(holder);

  // ---- GLB 数字复刻：加载后替换程序化模型（失败则保留程序化后备） ----
  let disposedFlag = false;
  const swapIn = (gltfScene) => {
    const m = gltfScene;
    m.traverse(o => {
      if (o.isMesh) {
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach(mt => {
            if (mt.envMapIntensity !== undefined) mt.envMapIntensity = 1.35;
            mt.side = THREE.DoubleSide;
          });
        }
      }
    });
    const b2 = new THREE.Box3().setFromObject(m);
    const sz2 = b2.getSize(new THREE.Vector3());
    const ct2 = b2.getCenter(new THREE.Vector3());
    const holder2 = new THREE.Group();
    m.position.sub(ct2);
    holder2.add(m);
    const s2 = (opts.fit || 3.5) / Math.max(sz2.x, sz2.y, sz2.z, 0.001);
    holder2.scale.setScalar(s2);
    if (!disposedFlag) {
      scene.remove(holder);
      disposeObject(holder);
      holder = holder2;
      scene.add(holder);
    }
  };
  if (opts.glb) {
    fetch(opts.glb, { method: 'HEAD' }).then(res => {
      if (!res.ok) return; // replica not generated yet — procedural model stays
      new GLTFLoader().load(opts.glb, gltf => {
        if (disposedFlag) return;
        swapIn(gltf.scene);
      }, undefined, err => {
        console.warn('GLB replica failed, procedural fallback kept:', err);
      });
    }).catch(() => { /* network probe failed — keep procedural */ });
  }

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = true;
  controls.panSpeed = 0.6;
  controls.rotateSpeed = 0.75;
  controls.zoomSpeed = 0.7;
  controls.autoRotate = opts.autoRotate !== false;
  controls.autoRotateSpeed = 1.3;
  controls.minDistance = 2.2;
  controls.maxDistance = 16;
  controls.target.set(0, 0, 0);

  let idleTimer = null;
  const wake = () => {
    controls.autoRotate = false;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { controls.autoRotate = opts.autoRotate !== false; }, 4500);
  };
  renderer.domElement.addEventListener('pointerdown', wake);
  renderer.domElement.addEventListener('wheel', wake, { passive: true });

  const ro = new ResizeObserver(() => {
    const cw = container.clientWidth, ch = container.clientHeight;
    if (!cw || !ch) return;
    renderer.setSize(cw, ch);
    camera.aspect = cw / ch;
    camera.updateProjectionMatrix();
  });
  ro.observe(container);

  const clock = new THREE.Clock();
  let raf = 0;
  const animate = () => {
    raf = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    if (holder.userData.animate) holder.userData.animate(t);
    controls.update();
    renderer.render(scene, camera);
  };
  animate();

  return {
    dispose() {
      disposedFlag = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      clearTimeout(idleTimer);
      controls.dispose();
      pmrem.dispose();
      envTex.dispose();
      scene.traverse(o => {
        if (o.geometry && !isCachedGeo(o.geometry)) o.geometry.dispose();
        if (o.material) {
          (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}

function isCachedGeo(geo) {
  for (const g of _geoCache.values()) if (g === geo) return true;
  return false;
}

function disposeObject(root) {
  root.traverse(o => {
    if (o.geometry && !isCachedGeo(o.geometry)) o.geometry.dispose();
    if (o.material) {
      (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose());
    }
  });
}
