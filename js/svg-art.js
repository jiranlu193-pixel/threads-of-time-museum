// ============================================================
// SVG 展品画作生成器 — 博物馆风格静物画
// 天鹅绒底 · 金工 · 宝石切面 · 闪光
// ============================================================

let _uid = 0;

function clamp255(v) { return Math.max(0, Math.min(255, Math.round(v))); }

function shade(hex, f) {
  // f > 0 向白靠拢, f < 0 向黑靠拢
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const t = f < 0 ? 0 : 255;
  const a = Math.abs(f);
  return '#' + [r, g, b].map(c => clamp255(c + (t - c) * a).toString(16).padStart(2, '0')).join('');
}

function gemRound(cx, cy, r, c, U) {
  const pts = [];
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI / 4) * i + Math.PI / 8;
    pts.push((cx + Math.cos(a) * r).toFixed(1) + ',' + (cy + Math.sin(a) * r).toFixed(1));
  }
  const P = pts.join(' ');
  const ir = r * 0.55;
  const inner = [];
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI / 4) * i + Math.PI / 8;
    inner.push((cx + Math.cos(a) * ir).toFixed(1) + ',' + (cy + Math.sin(a) * ir).toFixed(1));
  }
  const I = inner.join(' ');
  let facets = '';
  for (let i = 0; i < 8; i++) {
    const a1 = (Math.PI / 4) * i + Math.PI / 8;
    const a2 = (Math.PI / 4) * ((i + 1) % 8) + Math.PI / 8;
    facets += `<path d="M ${pts[i].split(',')[0]} ${pts[i].split(',')[1]} L ${inner[i].split(',')[0]} ${inner[i].split(',')[1]} L ${inner[(i + 1) % 8].split(',')[0]} ${inner[(i + 1) % 8].split(',')[1]} L ${pts[(i + 1) % 8].split(',')[0]} ${pts[(i + 1) % 8].split(',')[1]} Z" fill="${shade(c, 0.10)}" stroke="rgba(255,255,255,0.28)" stroke-width="0.8"/>`;
  }
  return `<polygon points="${P}" fill="url(#${U}g)" stroke="rgba(255,255,255,0.4)" stroke-width="1.2"/>
    ${facets}
    <polygon points="${I}" fill="${shade(c, 0.32)}" opacity="0.9"/>
    <ellipse cx="${cx - r * 0.3}" cy="${cy - r * 0.32}" rx="${r * 0.26}" ry="${r * 0.13}" fill="rgba(255,255,255,0.65)" transform="rotate(-28 ${cx - r * 0.3} ${cy - r * 0.32})"/>`;
}

function gemPear(cx, cy, w, c, U) {
  const h = w * 1.45;
  const d = `M ${cx} ${cy - h / 2} C ${cx + w * 0.34} ${cy - h * 0.26} ${cx + w / 2} ${cy + h * 0.05} ${cx + w * 0.38} ${cy + h * 0.3} C ${cx + w * 0.24} ${cy + h / 2} ${cx - w * 0.24} ${cy + h / 2} ${cx - w * 0.38} ${cy + h * 0.3} C ${cx - w / 2} ${cy + h * 0.05} ${cx - w * 0.34} ${cy - h * 0.26} ${cx} ${cy - h / 2} Z`;
  return `<path d="${d}" fill="url(#${U}g)" stroke="rgba(255,255,255,0.38)" stroke-width="1.2"/>
    <path d="M ${cx} ${cy - h / 2} L ${cx + w * 0.3} ${cy} L ${cx} ${cy + h / 2} L ${cx - w * 0.3} ${cy} Z" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="0.8"/>
    <ellipse cx="${cx - w * 0.16}" cy="${cy + h * 0.05}" rx="${w * 0.2}" ry="${w * 0.34}" fill="rgba(255,255,255,0.4)" transform="rotate(18 ${cx - w * 0.16} ${cy + h * 0.05})"/>`;
}

function pearl(cx, cy, r, U) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${U}p)"/>
    <circle cx="${cx - r * 0.3}" cy="${cy - r * 0.32}" r="${r * 0.24}" fill="rgba(255,255,255,0.85)"/>`;
}

function sparkle(x, y, s, o) {
  return `<path d="M ${x} ${y - s} L ${x + s * 0.2} ${y - s * 0.2} L ${x + s} ${y} L ${x + s * 0.2} ${y + s * 0.2} L ${x} ${y + s} L ${x - s * 0.2} ${y + s * 0.2} L ${x - s} ${y} L ${x - s * 0.2} ${y - s * 0.2} Z" fill="#fff" opacity="${o}"/>`;
}

function link(x1, y1, x2, y2, w, col, o) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" opacity="${o === undefined ? 1 : o}" stroke-linecap="round"/>`;
}

// ============================================================
// 画作模板（viewBox 0 0 600 720，主体居中约 (300, 340)）
// ============================================================

const ART = {};

// ---- 指环家族 ----
function bandRing(U, p, w, extra) {
  return `<circle cx="300" cy="410" r="128" fill="none" stroke="url(#${U}m)" stroke-width="${w}"/>
    <circle cx="300" cy="410" r="${128 + w / 2 - 3}" fill="none" stroke="${shade(p.metal, -0.45)}" stroke-width="2.5" opacity="0.8"/>
    <circle cx="300" cy="410" r="${128 - w / 2 + 3}" fill="none" stroke="${shade(p.metal, 0.35)}" stroke-width="2.5" opacity="0.7"/>
    <ellipse cx="252" cy="360" rx="10" ry="46" fill="rgba(255,255,255,0.22)" transform="rotate(24 252 360)"/>
    ${extra || ''}`;
}

ART.ring = (U, p) => bandRing(U, p, 34,
  `<rect x="272" y="248" width="56" height="30" rx="8" fill="url(#${U}m)"/>` +
  gemRound(300, 232, 44, p.gem, U)) +
  sparkle(300, 190, 14, 0.9) + sparkle(340, 268, 9, 0.7) + sparkle(255, 275, 8, 0.6);

ART.coronationRing = (U, p) => bandRing(U, p, 42,
  `<rect x="264" y="240" width="72" height="36" rx="10" fill="url(#${U}m)"/>` +
  gemRound(300, 220, 54, p.gem, U) +
  [0, 1, 2, 3, 4, 5, 6, 7].map(i => {
    const a = (Math.PI / 4) * i;
    return `<circle cx="${300 + Math.cos(a) * 66}" cy="${220 + Math.sin(a) * 66}" r="6.5" fill="url(#${U}m)"/>`;
  }).join('')) +
  sparkle(300, 172, 15, 0.9) + sparkle(356, 262, 10, 0.7);

ART.ringBrooch = (U, p) => {
  let beads = '';
  for (let i = 0; i < 28; i++) {
    const a = (Math.PI * 2 / 28) * i;
    beads += `<circle cx="${300 + Math.cos(a) * 138}" cy="${380 + Math.sin(a) * 138}" r="4.2" fill="${shade(p.metal, i % 2 ? 0.3 : -0.1)}"/>`;
  }
  return `<circle cx="300" cy="380" r="138" fill="none" stroke="url(#${U}m)" stroke-width="20"/>
    ${beads}
    <rect x="276" y="218" width="48" height="26" rx="7" fill="url(#${U}m)"/>` +
    gemRound(300, 206, 32, p.gem, U) +
    sparkle(300, 164, 12, 0.85);
};

ART.mourningRing = (U, p) =>
  `<circle cx="300" cy="410" r="128" fill="none" stroke="url(#${U}m)" stroke-width="40"/>
    <circle cx="300" cy="410" r="128" fill="none" stroke="#17161c" stroke-width="22"/>
    <circle cx="300" cy="410" r="150" fill="none" stroke="url(#${U}m)" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round"/>
    <rect x="272" y="252" width="56" height="26" rx="7" fill="url(#${U}m)"/>` +
  gemRound(300, 238, 24, p.gem, U) +
  sparkle(338, 262, 9, 0.7) + sparkle(262, 300, 7, 0.55);

ART.serpent = (U, p) => {
  let scales = '';
  for (let i = 0; i < 34; i++) {
    const a = (Math.PI * 2 / 34) * i + 0.12;
    scales += `<ellipse cx="${300 + Math.cos(a) * 122}" cy="${400 + Math.sin(a) * 122}" rx="7" ry="4.5" fill="${shade(p.metal, -0.3)}" opacity="0.55" transform="rotate(${a * 180 / Math.PI + 90} ${300 + Math.cos(a) * 122} ${400 + Math.sin(a) * 122})"/>`;
  }
  return `<circle cx="300" cy="400" r="122" fill="none" stroke="url(#${U}m)" stroke-width="30"/>
    ${scales}
    <ellipse cx="300" cy="262" rx="34" ry="24" fill="url(#${U}m)"/>
    <path d="M 300 244 Q 316 218 334 226" fill="none" stroke="${shade(p.metal, -0.25)}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="286" cy="256" r="5.5" fill="${p.gem2}"/><circle cx="314" cy="256" r="5.5" fill="${p.gem2}"/>` +
    gemRound(300, 240, 15, p.gem, U) +
    sparkle(348, 240, 9, 0.7);
};

ART.heart = (U, p) => {
  const heart = (cx, cy, s, fill) => {
    return `<path d="M ${cx} ${cy + s * 0.9} C ${cx - s * 1.25} ${cy + s * 0.12} ${cx - s * 0.78} ${cy - s * 0.78} ${cx} ${cy - s * 0.18} C ${cx + s * 0.78} ${cy - s * 0.78} ${cx + s * 1.25} ${cy + s * 0.12} ${cx} ${cy + s * 0.9} Z" fill="${fill}" stroke="rgba(255,255,255,0.25)" stroke-width="1.5"/>`;
  };
  return heart(252, 360, 88, `url(#${U}m)`) +
    heart(352, 372, 88, `url(#${U}g)`) +
    `<path d="M 248 262 Q 300 226 352 254 Q 300 288 248 262 Z" fill="url(#${U}m)"/>` +
    gemRound(300, 258, 20, p.gem, U) +
    `<circle cx="252" cy="338" r="7" fill="${p.gem}"/><circle cx="352" cy="350" r="7" fill="#fff" opacity="0.85"/>` +
    sparkle(352, 452, 11, 0.8) + sparkle(252, 438, 9, 0.65) + sparkle(300, 232, 9, 0.7);
};

// ---- 吊坠家族 ----
function chainHint(U, p, y0) {
  return link(180, y0, 268, y0 + 54, 5, shade(p.metal, -0.05), 0.9) +
    link(420, y0, 332, y0 + 54, 5, shade(p.metal, -0.05), 0.9);
}

ART.cross = (U, p) => chainHint(U, p, 150) +
  `<rect x="272" y="196" width="56" height="30" rx="8" fill="url(#${U}m)"/>
   <path d="M 276 226 L 324 226 L 324 336 L 372 336 L 372 392 L 324 392 L 324 540 L 276 540 L 276 392 L 228 392 L 228 336 L 276 336 Z" fill="url(#${U}m)" stroke="${shade(p.metal, -0.4)}" stroke-width="2"/>
   <path d="M 286 236 L 314 236 L 314 346 L 362 346 L 362 382 L 314 382 L 314 530 L 286 530 L 286 382 L 238 382 L 238 346 L 286 346 Z" fill="${shade(p.gem2, -0.15)}" opacity="0.35"/>` +
  [0, 1, 2, 3, 4, 5, 6, 7].map(i => {
    const pts = [[300, 262], [258, 364], [342, 364], [300, 428], [300, 502]];
    const q = pts[i % 5];
    return `<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="${i % 2 ? p.gem2 : p.gem}" opacity="0.9"/>`;
  }).join('') +
  gemRound(300, 364, 30, p.gem, U) +
  pearl(300, 566, 11, U) +
  sparkle(300, 300, 10, 0.75) + sparkle(348, 336, 8, 0.6);

ART.ship = (U, p) => chainHint(U, p, 140) +
  `<path d="M 190 402 Q 300 452 410 402 L 384 458 Q 300 494 216 458 Z" fill="url(#${U}m)" stroke="${shade(p.metal, -0.4)}" stroke-width="2"/>
   <path d="M 226 416 Q 300 446 374 416 L 356 452 Q 300 476 244 452 Z" fill="${shade(p.gem2, -0.1)}" opacity="0.5"/>` +
  [252, 300, 348].map((x, i) => {
    const h = 168 - i * 26;
    return `<line x1="${x}" y1="402" x2="${x}" y2="${402 - h}" stroke="${shade(p.metal, -0.15)}" stroke-width="7"/>
      <path d="M ${x} ${402 - h + 12} Q ${x + 54} ${402 - h + 52} ${x} ${402 - h + 118} Z" fill="url(#${U}w)" stroke="${shade(p.metal, 0.1)}" stroke-width="1.5"/>`;
  }).join('') +
  gemRound(348, 208, 13, p.gem, U) +
  pearl(300, 520, 13, U) + pearl(266, 528, 10, U) + pearl(334, 528, 10, U) +
  sparkle(300, 300, 10, 0.7) + sparkle(360, 396, 9, 0.6);

ART.monogram = (U, p) => chainHint(U, p, 150) +
  `<rect x="274" y="200" width="52" height="28" rx="8" fill="url(#${U}m)"/>
   <ellipse cx="256" cy="342" rx="86" ry="104" fill="none" stroke="url(#${U}m)" stroke-width="16" transform="rotate(-20 256 342)"/>
   <ellipse cx="344" cy="342" rx="86" ry="104" fill="none" stroke="url(#${U}m)" stroke-width="16" transform="rotate(20 344 342)"/>` +
  gemRound(300, 320, 34, p.gem, U) +
  link(300, 448, 300, 486, 4, shade(p.metal, -0.1)) + pearl(300, 500, 13, U) +
  link(272, 452, 258, 486, 3.5, shade(p.metal, -0.1)) + pearl(256, 500, 10, U) +
  link(328, 452, 342, 486, 3.5, shade(p.metal, -0.1)) + pearl(344, 500, 10, U) +
  sparkle(300, 274, 11, 0.85) + sparkle(228, 300, 8, 0.6);

ART.swan = (U, p) => chainHint(U, p, 148) +
  `<rect x="276" y="190" width="48" height="24" rx="7" fill="url(#${U}m)"/>
   <path d="M 330 388 Q 372 332 356 284 Q 348 256 330 244 Q 322 238 316 246 Q 312 254 320 260 Q 336 274 340 296 Q 350 336 308 372 Z" fill="url(#${U}m)" stroke="${shade(p.metal, -0.35)}" stroke-width="1.5"/>
   <circle cx="320" cy="240" r="17" fill="url(#${U}p)"/>
   <path d="M 336 240 L 356 246 L 336 250 Z" fill="${shade(p.metal, -0.2)}"/>
   <circle cx="314" cy="234" r="3" fill="#233"/>
   <ellipse cx="272" cy="396" rx="82" ry="58" fill="url(#${U}p)"/>
   <path d="M 210 386 Q 250 344 296 360 Q 330 372 334 400 Q 300 380 258 386 Q 230 392 210 386 Z" fill="url(#${U}m)"/>
   <path d="M 168 448 Q 300 490 432 448" fill="none" stroke="url(#${U}m)" stroke-width="7" stroke-linecap="round" opacity="0.9"/>
   <path d="M 196 474 Q 300 508 404 474" fill="none" stroke="${shade(p.metal, 0.15)}" stroke-width="4" stroke-linecap="round" opacity="0.6"/>` +
  gemPear(300, 530, 30, p.gem, U) +
  link(300, 452, 300, 508, 3.5, shade(p.metal, -0.1)) +
  sparkle(352, 300, 10, 0.75) + sparkle(266, 368, 9, 0.6) + sparkle(300, 240, 8, 0.65);

// ---- 框形 / 圆形饰物 ----
ART.oval = (U, p) => {
  let pearls = '';
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * 2 / 10) * i;
    pearls += pearl(300 + Math.cos(a) * 128, 366 + Math.sin(a) * 104, 9, U);
  }
  return `<ellipse cx="300" cy="366" rx="132" ry="108" fill="#14131a" stroke="url(#${U}m)" stroke-width="16"/>
    <ellipse cx="300" cy="366" rx="114" ry="92" fill="none" stroke="${shade(p.metal, -0.25)}" stroke-width="2"/>
    <path d="M 214 352 Q 260 316 306 344 Q 352 372 390 344" fill="none" stroke="${p.gem2}" stroke-width="7" stroke-linecap="round" opacity="0.85"/>
    <path d="M 214 372 Q 264 340 310 366 Q 354 392 388 366" fill="none" stroke="${shade(p.gem2, -0.35)}" stroke-width="5" stroke-linecap="round" opacity="0.75"/>
    <path d="M 218 392 Q 268 362 312 388 Q 350 410 384 388" fill="none" stroke="${p.gem2}" stroke-width="4" stroke-linecap="round" opacity="0.6"/>
    <path d="M 216 412 Q 262 434 302 420 Q 342 406 384 418" fill="none" stroke="url(#${U}m)" stroke-width="6" stroke-linecap="round" opacity="0.9"/>
    ${pearls}
    <rect x="272" y="238" width="56" height="26" rx="7" fill="url(#${U}m)"/>` +
    gemRound(300, 226, 22, p.gem, U) +
    sparkle(388, 292, 9, 0.65);
};

ART.mosaic = (U, p) => {
  let squares = '';
  const cols = [p.gem, p.gem2, p.accent, '#d98fb8', '#8f5fd6', '#e8dcc2'];
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * 2 / 16) * i;
    squares += `<rect x="${-6}" y="${-6}" width="12" height="12" fill="${cols[i % cols.length]}" transform="translate(${300 + Math.cos(a) * 118} ${366 + Math.sin(a) * 118}) rotate(${a * 180 / Math.PI})"/>`;
  }
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * 2 / 10) * i + 0.3;
    squares += `<rect x="${-5}" y="${-5}" width="10" height="10" fill="${cols[(i + 3) % cols.length]}" transform="translate(${300 + Math.cos(a) * 92} ${366 + Math.sin(a) * 92}) rotate(${a * 180 / Math.PI + 30})"/>`;
  }
  return `<circle cx="300" cy="366" r="136" fill="#1d2a4a" stroke="url(#${U}m)" stroke-width="15"/>
    <circle cx="300" cy="366" r="120" fill="none" stroke="${shade(p.metal, -0.3)}" stroke-width="2"/>
    ${squares}
    <path d="M 252 396 L 348 396 L 336 360 L 264 360 Z" fill="${p.accent}"/>
    <rect x="262" y="316" width="10" height="42" fill="${p.accent}"/>
    <rect x="284" y="316" width="10" height="42" fill="${shade(p.accent, -0.15)}"/>
    <rect x="306" y="316" width="10" height="42" fill="${p.accent}"/>
    <rect x="328" y="316" width="10" height="42" fill="${shade(p.accent, -0.15)}"/>
    <path d="M 256 316 L 344 316 L 334 296 L 266 296 Z" fill="${shade(p.accent, 0.1)}"/>
    <circle cx="284" cy="336" r="5" fill="${p.gem}" opacity="0.85"/>
    <circle cx="316" cy="336" r="5" fill="${p.gem2}" opacity="0.85"/>
    <rect x="272" y="212" width="56" height="26" rx="7" fill="url(#${U}m)"/>` +
    gemRound(300, 200, 20, p.gem, U);
};

// ---- 冠冕家族 ----
ART.crown = (U, p) => {
  let gems = '';
  const gc = [p.gem, p.gem2, p.accent];
  for (let i = 0; i < 7; i++) {
    gems += gemRound(206 + i * 32, 452, 11, gc[i % 3], U);
  }
  let spikes = '';
  const xs = [180, 240, 300, 360, 420];
  xs.forEach((x, i) => {
    const h = i === 2 ? 150 : 110;
    spikes += `<path d="M ${x - 26} 402 L ${x} ${402 - h} L ${x + 26} 402 Z" fill="url(#${U}m)" stroke="${shade(p.metal, -0.4)}" stroke-width="1.5"/>` +
      pearl(x, 402 - h - 12, 11, U);
  });
  return `<path d="M 168 402 Q 300 452 432 402 L 446 462 Q 300 512 154 462 Z" fill="url(#${U}m)" stroke="${shade(p.metal, -0.4)}" stroke-width="2"/>
    <path d="M 180 420 Q 300 464 420 420 L 428 456 Q 300 498 172 456 Z" fill="${shade(p.metal, -0.12)}" opacity="0.5"/>
    ${gems}
    ${spikes}
    <path d="M 180 396 Q 300 268 420 396" fill="none" stroke="url(#${U}m)" stroke-width="10"/>
    <path d="M 420 396 Q 300 268 180 396" fill="none" stroke="url(#${U}m)" stroke-width="10"/>
    <circle cx="300" cy="300" r="17" fill="url(#${U}g)"/>` +
    gemRound(300, 280, 9, p.gem, U) +
    `<rect x="296" y="248" width="8" height="26" fill="url(#${U}m)"/><rect x="286" y="256" width="28" height="8" fill="url(#${U}m)"/>` +
    sparkle(300, 220, 11, 0.85) + sparkle(180, 380, 9, 0.6) + sparkle(420, 380, 9, 0.6);
};

ART.tiara = (U, p) => {
  let deco = '';
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = 148 + t * 304;
    const y = 420 - Math.sin(t * Math.PI) * 150;
    const s = 0.5 + Math.sin(t * Math.PI) * 0.8;
    deco += `<ellipse cx="${x}" cy="${y - 16 * s}" rx="9" ry="20" fill="url(#${U}m)" transform="rotate(${(t - 0.5) * 50} ${x} ${y})" opacity="0.95"/>`;
    deco += `<ellipse cx="${x + 10}" cy="${y + 6}" rx="7" ry="14" fill="url(#${U}m)" transform="rotate(${(t - 0.5) * 50 + 40} ${x} ${y})" opacity="0.8"/>`;
  }
  let sparkles = '';
  for (let i = 1; i < 10; i++) {
    const t = i / 10;
    sparkles += `<circle cx="${148 + t * 304}" cy="${420 - Math.sin(t * Math.PI) * 150 - 2}" r="4.5" fill="#fff" opacity="0.85"/>`;
  }
  return `<path d="M 148 420 Q 300 240 452 420" fill="none" stroke="url(#${U}m)" stroke-width="12" stroke-linecap="round"/>
    ${deco}
    ${sparkles}
    <ellipse cx="300" cy="262" rx="26" ry="40" fill="url(#${U}g)" stroke="rgba(255,255,255,0.35)" stroke-width="1.5"/>
    <ellipse cx="300" cy="222" rx="10" ry="16" fill="url(#${U}g)" opacity="0.9"/>` +
    pearl(300, 196, 10, U) +
    `<ellipse cx="300" cy="448" rx="140" ry="14" fill="none" stroke="url(#${U}m)" stroke-width="7"/>` +
    sparkle(244, 330, 10, 0.8) + sparkle(356, 330, 10, 0.8);
};

// ---- 项链 ----
ART.necklace = (U, p) => {
  let out = '';
  const N = 15;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = (1 - t) * (1 - t) * 130 + 2 * (1 - t) * t * 300 + t * t * 470;
    const y = (1 - t) * (1 - t) * 160 + 2 * (1 - t) * t * 520 + t * t * 160;
    const s = Math.sin(t * Math.PI);
    const r = 10 + s * 22;
    if (i > 0 && i < N) {
      out += `<circle cx="${x}" cy="${y - r - 8}" r="4" fill="${shade(p.metal, -0.05)}"/>`;
    }
    if (s > 0.55) {
      out += gemRound(x, y, r, p.gem, U);
    } else {
      out += pearl(x, y, r * 0.75, U);
    }
  }
  return out +
    `<path d="M 130 160 Q 148 128 170 156" fill="none" stroke="url(#${U}m)" stroke-width="8" stroke-linecap="round"/>
     <path d="M 470 160 Q 452 128 430 156" fill="none" stroke="url(#${U}m)" stroke-width="8" stroke-linecap="round"/>` +
    sparkle(300, 470, 12, 0.85) + sparkle(216, 340, 9, 0.6) + sparkle(384, 340, 9, 0.6);
};

// ---- 耳环 ----
function girandoleUnit(U, p, cx) {
  return `<circle cx="${cx}" cy="196" r="20" fill="none" stroke="url(#${U}m)" stroke-width="7"/>
    ${link(cx, 216, cx, 240, 4, shade(p.metal, -0.1))}
    ${gemRound(cx, 258, 26, p.gem, U)}
    <path d="M ${cx - 36} 296 Q ${cx} 274 ${cx + 36} 296 Q ${cx} 318 ${cx - 36} 296 Z" fill="url(#${U}m)"/>
    ${link(cx, 314, cx - 44, 388, 3.5, shade(p.metal, -0.1))}${gemPear(cx - 44, 412, 26, p.gem, U)}
    ${link(cx, 314, cx, 404, 3.5, shade(p.metal, -0.1))}${gemPear(cx, 436, 32, p.gem, U)}
    ${link(cx, 314, cx + 44, 388, 3.5, shade(p.metal, -0.1))}${gemPear(cx + 44, 412, 26, p.gem, U)}
    ${pearl(cx - 44, 448, 8, U)}${pearl(cx, 478, 9, U)}${pearl(cx + 44, 448, 8, U)}`;
}

ART.earrings = (U, p) => girandoleUnit(U, p, 178) + girandoleUnit(U, p, 422) +
  sparkle(178, 258, 9, 0.7) + sparkle(422, 258, 9, 0.7) + sparkle(422, 452, 8, 0.6);

ART.earringsBw = (U, p) => {
  const unit = (cx) =>
    `<circle cx="${cx}" cy="210" r="16" fill="none" stroke="url(#${U}m)" stroke-width="6"/>
     <polygon points="${cx},238 ${cx + 34},272 ${cx},306 ${cx - 34},272" fill="#17161c" stroke="url(#${U}m)" stroke-width="4"/>
     ${gemRound(cx, 272, 16, p.gem, U)}
     <rect x="${cx - 22}" y="318" width="44" height="12" fill="url(#${U}m)"/>
     <polygon points="${cx},340 ${cx + 30},380 ${cx},420 ${cx - 30},380" fill="url(#${U}g)" stroke="url(#${U}m)" stroke-width="3"/>
     <polygon points="${cx},362 ${cx + 14},380 ${cx},398 ${cx - 14},380" fill="#17161c"/>
     <rect x="${cx - 10}" y="432" width="20" height="20" fill="url(#${U}m)" transform="rotate(45 ${cx} 442)"/>`;
  return unit(178) + unit(422) + sparkle(422, 380, 9, 0.7) + sparkle(178, 306, 8, 0.6);
};

// ---- 胸针家族 ----
ART.bow = (U, p) => {
  const loop = (cx, flip) => `<path d="M 300 360 Q ${cx + flip * 130} 296 ${cx + flip * 152} 360 Q ${cx + flip * 130} 424 300 360 Z" fill="url(#${U}m)" stroke="${shade(p.metal, -0.35)}" stroke-width="2"/>
    <path d="M ${300 + flip * 30} 348 Q ${cx + flip * 118} 306 ${cx + flip * 134} 356" fill="none" stroke="${shade(p.metal, 0.3)}" stroke-width="3" opacity="0.8"/>
    <circle cx="${cx + flip * 60}" cy="330" r="6" fill="#fff" opacity="0.8"/>
    <circle cx="${cx + flip * 108}" cy="372" r="5" fill="#fff" opacity="0.7"/>`;
  return loop(288, -1) + loop(312, 1) +
    `<path d="M 282 344 L 318 344 L 318 380 L 282 380 Z" rx="4" fill="url(#${U}m)" stroke="${shade(p.metal, -0.35)}" stroke-width="2"/>
     <rect x="282" y="344" width="36" height="36" fill="url(#${U}m)" stroke="${shade(p.metal, -0.35)}" stroke-width="2"/>` +
    gemRound(300, 362, 17, p.gem, U) +
    `<path d="M 288 380 Q 272 440 244 470 Q 266 468 284 442 Z" fill="url(#${U}m)" opacity="0.95"/>
     <path d="M 312 380 Q 328 440 356 470 Q 334 468 316 442 Z" fill="url(#${U}m)" opacity="0.95"/>
     <path d="M 288 380 Q 272 440 244 470" fill="none" stroke="${shade(p.metal, -0.3)}" stroke-width="2"/>
     <path d="M 312 380 Q 328 440 356 470" fill="none" stroke="${shade(p.metal, -0.3)}" stroke-width="2"/>` +
    pearl(300, 404, 9, U) +
    sparkle(206, 320, 10, 0.75) + sparkle(394, 320, 10, 0.75) + sparkle(300, 316, 9, 0.7);
};

ART.sunburst = (U, p) => {
  let rays = '';
  const R1 = 150, R2 = 196;
  for (let i = 0; i < 24; i++) {
    const a = (Math.PI * 2 / 24) * i;
    const long = i % 2 === 0;
    const r2 = long ? R2 : R1;
    const w = long ? 7 : 4;
    const x1 = 300 + Math.cos(a) * 62, y1 = 360 + Math.sin(a) * 62;
    const x2 = 300 + Math.cos(a) * r2, y2 = 360 + Math.sin(a) * r2;
    rays += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="url(#${U}m)" stroke-width="${w}" stroke-linecap="round"/>`;
    if (long) rays += `<circle cx="${x2}" cy="${y2}" r="6" fill="#fff" opacity="0.85"/>`;
  }
  return rays +
    `<circle cx="300" cy="360" r="58" fill="${shade(p.gem2, -0.1)}" stroke="url(#${U}m)" stroke-width="7"/>` +
    gemRound(300, 360, 40, p.gem, U) +
    sparkle(300, 296, 12, 0.85) + sparkle(400, 296, 9, 0.6) + sparkle(200, 424, 9, 0.6);
};

ART.rosette = (U, p) => {
  let out = `<circle cx="300" cy="366" r="150" fill="none" stroke="url(#${U}m)" stroke-width="13"/>`;
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 / 12) * i;
    out += gemRound(300 + Math.cos(a) * 104, 366 + Math.sin(a) * 104, 15, p.gem, U);
  }
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 / 8) * i + Math.PI / 8;
    out += gemRound(300 + Math.cos(a) * 64, 366 + Math.sin(a) * 64, 17, p.gem, U);
  }
  return out + gemRound(300, 366, 30, p.gem, U) +
    sparkle(300, 296, 11, 0.8) + sparkle(404, 440, 9, 0.6);
};

ART.aigrette = (U, p) => {
  let barbs = '';
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const y = 340 - t * 190;
    const x = 300 + Math.sin(t * 2.4) * 34;
    const len = 44 - t * 26;
    barbs += `<path d="M ${x} ${y} Q ${x + len} ${y - 12} ${x + len * 0.9} ${y - 34}" fill="none" stroke="${shade(p.metal, 0.18)}" stroke-width="3" opacity="0.75"/>`;
    barbs += `<path d="M ${x} ${y} Q ${x - len} ${y - 12} ${x - len * 0.9} ${y - 34}" fill="none" stroke="${shade(p.metal, 0.18)}" stroke-width="3" opacity="0.75"/>`;
    barbs += `<circle cx="${x}" cy="${y}" r="4.5" fill="#fff" opacity="0.85"/>`;
  }
  return `<path d="M 196 452 A 116 116 0 0 0 404 452" fill="none" stroke="url(#${U}m)" stroke-width="14" stroke-linecap="round"/>
    <circle cx="234" cy="446" r="6" fill="#fff" opacity="0.8"/>
    <circle cx="300" cy="468" r="6" fill="#fff" opacity="0.8"/>
    <circle cx="366" cy="446" r="6" fill="#fff" opacity="0.8"/>
    <path d="M 300 344 Q 268 250 300 148" fill="none" stroke="url(#${U}m)" stroke-width="8" stroke-linecap="round"/>
    ${barbs}
    ${gemRound(300, 148, 16, p.gem, U)}
    ${pearl(300, 116, 9, U)}` +
    sparkle(348, 260, 10, 0.75) + sparkle(252, 300, 9, 0.65);
};

ART.dragonfly = (U, p) => {
  const wing = (cx, cy, rx, ry, rot, col) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${col}" opacity="0.55" stroke="url(#${U}m)" stroke-width="2.5" transform="rotate(${rot} ${cx} ${cy})"/>
     <ellipse cx="${cx}" cy="${cy}" rx="${rx * 0.6}" ry="${ry * 0.5}" fill="${shade(col, 0.3)}" opacity="0.5" transform="rotate(${rot} ${cx} ${cy})"/>`;
  let body = '';
  for (let i = 0; i < 7; i++) {
    body += `<ellipse cx="300" cy="${318 + i * 24}" rx="${11 - i * 1.1}" ry="13" fill="url(#${U}m)"/>`;
  }
  return wing(178, 286, 108, 34, -22, p.wing) + wing(422, 286, 108, 34, 22, p.wing) +
    wing(196, 356, 88, 27, -48, p.wing2) + wing(404, 356, 88, 27, 48, p.wing2) +
    `<line x1="300" y1="470" x2="300" y2="560" stroke="url(#${U}m)" stroke-width="5"/>
     <line x1="292" y1="500" x2="308" y2="500" stroke="${shade(p.metal, 0.2)}" stroke-width="3"/>` +
    body +
    `<circle cx="300" cy="286" r="22" fill="url(#${U}p)"/>
     <circle cx="290" cy="278" r="6" fill="${p.gem2}"/><circle cx="310" cy="278" r="6" fill="${p.gem2}"/>` +
    gemRound(300, 268, 9, p.gem, U) +
    sparkle(178, 250, 10, 0.75) + sparkle(422, 250, 10, 0.75) + sparkle(300, 540, 8, 0.6);
};

// ---- 手镯 / 发梳 ----
ART.bracelet = (U, p) => {
  let out = `<ellipse cx="300" cy="386" rx="168" ry="128" fill="none" stroke="url(#${U}m)" stroke-width="42"/>
    <ellipse cx="300" cy="386" rx="168" ry="128" fill="none" stroke="${shade(p.metal, -0.35)}" stroke-width="3" opacity="0.7"/>
    <ellipse cx="252" cy="330" rx="12" ry="52" fill="rgba(255,255,255,0.18)" transform="rotate(28 252 330)"/>`;
  for (let i = 0; i < 9; i++) {
    const a = (Math.PI / 8) * i + Math.PI / 16; // front arc
    const x = 300 + Math.cos(a) * 168;
    const y = 386 + Math.sin(a) * 128;
    if (i % 2 === 0) {
      out += `<rect x="${x - 20}" y="${y - 8}" width="40" height="16" rx="3" fill="url(#${U}g)" transform="rotate(${a * 180 / Math.PI - 90} ${x} ${y})" stroke="rgba(255,255,255,0.4)" stroke-width="1"/>`;
    } else {
      out += `<rect x="${x - 12}" y="${y - 12}" width="24" height="24" rx="3" fill="${p.gem2}" transform="rotate(${a * 180 / Math.PI - 90} ${x} ${y})"/>`;
    }
  }
  return out + sparkle(300, 516, 11, 0.8) + sparkle(420, 470, 9, 0.6) + sparkle(180, 470, 9, 0.6);
};

ART.comb = (U, p) => {
  let teeth = '';
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const x = 190 + t * 220;
    const y = 428 - Math.sin(t * Math.PI) * 36;
    teeth += `<line x1="${x}" y1="${y}" x2="${x}" y2="560" stroke="url(#${U}m)" stroke-width="7" stroke-linecap="round"/>`;
  }
  let petals = '';
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    const px = 300 + Math.cos(a) * 52;
    const py = 330 + Math.sin(a) * 44;
    petals += `<ellipse cx="${px}" cy="${py}" rx="26" ry="38" fill="url(#${U}g)" opacity="0.92" stroke="${shade(p.gem, -0.25)}" stroke-width="1.5" transform="rotate(${a * 180 / Math.PI + 90} ${px} ${py})"/>`;
  }
  return `<path d="M 186 428 Q 300 372 414 428" fill="none" stroke="url(#${U}m)" stroke-width="14" stroke-linecap="round"/>
    ${teeth}
    ${petals}
    ${gemRound(300, 330, 22, p.gem2, U)}
    <ellipse cx="238" cy="392" rx="20" ry="9" fill="url(#${U}m)" transform="rotate(-24 238 392)"/>
    <ellipse cx="362" cy="392" rx="20" ry="9" fill="url(#${U}m)" transform="rotate(24 362 392)"/>` +
    pearl(300, 296, 9, U) +
    sparkle(300, 262, 10, 0.8) + sparkle(210, 320, 8, 0.6);
};

// ============================================================
// 主入口
// ============================================================

export function jewelSVG(item) {
  const p = Object.assign({ metal: '#d9a441', gem: '#2b58d8', gem2: '#f4f6ff', accent: '#f4f6ff', wing: '#8fd8c8', wing2: '#f2c179' }, item.palette || {});
  const U = 'u' + (_uid++);
  const drawer = ART[item.art] || ART.pendant;

  const defs = `
    <radialGradient id="${U}v" cx="50%" cy="40%" r="75%">
      <stop offset="0%" stop-color="#6d1a1a"/><stop offset="55%" stop-color="#471010"/><stop offset="100%" stop-color="#260606"/>
    </radialGradient>
    <radialGradient id="${U}s" cx="50%" cy="46%" r="42%">
      <stop offset="0%" stop-color="rgba(255,206,150,0.16)"/><stop offset="100%" stop-color="rgba(255,206,150,0)"/>
    </radialGradient>
    <linearGradient id="${U}m" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${shade(p.metal, 0.45)}"/><stop offset="38%" stop-color="${p.metal}"/>
      <stop offset="62%" stop-color="${shade(p.metal, -0.35)}"/><stop offset="100%" stop-color="${shade(p.metal, 0.25)}"/>
    </linearGradient>
    <radialGradient id="${U}g" cx="42%" cy="34%" r="75%">
      <stop offset="0%" stop-color="${shade(p.gem, 0.55)}"/><stop offset="45%" stop-color="${p.gem}"/><stop offset="100%" stop-color="${shade(p.gem, -0.4)}"/>
    </radialGradient>
    <radialGradient id="${U}p" cx="38%" cy="32%" r="75%">
      <stop offset="0%" stop-color="#fffdf6"/><stop offset="55%" stop-color="#efe4cd"/><stop offset="100%" stop-color="#c7b598"/>
    </radialGradient>
    <linearGradient id="${U}w" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fdf8ea"/><stop offset="100%" stop-color="#d9cbaa"/>
    </linearGradient>`;

  const body = drawer(U, p);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 720" role="img" aria-label="${item.name}" preserveAspectRatio="xMidYMid meet">
    <defs>${defs}</defs>
    <rect width="600" height="720" fill="url(#${U}v)"/>
    <rect width="600" height="720" fill="url(#${U}s)"/>
    <rect width="600" height="720" fill="none" stroke="rgba(212,175,55,0.22)" stroke-width="10"/>
    <ellipse cx="300" cy="628" rx="170" ry="26" fill="rgba(0,0,0,0.5)"/>
    ${body}
    <rect width="600" height="720" fill="none" stroke="rgba(0,0,0,0.55)" stroke-width="60" opacity="0.35"/>
  </svg>`;
}
