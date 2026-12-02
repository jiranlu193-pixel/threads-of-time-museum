// ============================================================
// HalftoneReveal — vanilla WebGL2 port of the React Bits
// component (mono print model). The image is printed as a
// classical gold-ink halftone; the cursor carries a loupe
// that reveals the true photograph beneath the ink.
// ============================================================

const VERT = `#version 300 es
in vec2 position;
out vec2 vUv;
void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;

uniform sampler2D tMap;
uniform vec2 iResolution;
uniform vec2 uImageSize;
uniform vec2 uMouse;
uniform float uActivity;

uniform float uDotSize;
uniform float uDensity;
uniform float uAngle;
uniform int uShape;
uniform vec3 uInk;
uniform vec3 uPaper;
uniform float uContrast;
uniform float uInvert;

uniform float uRevealRadius;
uniform float uEdge;
uniform float uIdleReveal;
uniform int uTrigger;

in vec2 vUv;
out vec4 fragColor;

vec2 uAspect() {
  return vec2(iResolution.x / max(iResolution.y, 1.0), 1.0);
}

vec2 coverUv(vec2 uv) {
  float ia = uImageSize.x / max(uImageSize.y, 1.0);
  float pa = iResolution.x / max(iResolution.y, 1.0);
  vec2 s = pa > ia ? vec2(1.0, ia / pa) : vec2(pa / ia, 1.0);
  return (uv - 0.5) * s + 0.5;
}

vec3 gradeRGB(vec3 c) {
  c = clamp((c - 0.5) * uContrast + 0.5, 0.0, 1.0);
  return mix(c, 1.0 - c, uInvert);
}

float shapeDist(vec2 f) {
  if (uShape == 1) return max(abs(f.x), abs(f.y));
  if (uShape == 2) return abs(f.x) + abs(f.y);
  if (uShape == 3) return abs(f.y);
  return length(f);
}

mat2 rot(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

vec4 sampleCell(vec2 st, float dens, float ang) {
  vec2 rp = rot(ang) * st * dens;
  vec2 center = floor(rp) + 0.5;
  vec2 stC = rot(-ang) * (center / dens);
  vec2 uvC = stC / uAspect();
  return texture(tMap, clamp(coverUv(uvC), 0.0, 1.0));
}

float coverage(vec2 st, float dens, float ang, float ink, float rscale) {
  vec2 rp = rot(ang) * st * dens;
  vec2 f = fract(rp) - 0.5;
  float d = shapeDist(f);
  float r = sqrt(clamp(ink, 0.0, 1.0)) * 0.72 * rscale * uDotSize;
  float w = length(fwidth(rp)) * 0.6 + 1e-4;
  return smoothstep(r + w, r - w, d);
}

void main() {
  vec2 aspect = uAspect();
  vec2 st = vUv * aspect;
  float ang = radians(uAngle);

  vec2 duv = (vUv - uMouse) * aspect;
  float dist = length(duv);

  float act = uTrigger == 2 ? 1.0 : (uTrigger == 0 ? 0.0 : uActivity);
  float radius = max(uRevealRadius, 1e-4) * mix(0.4, 1.0, act);

  float px = 1.4 / max(iResolution.y, 1.0);
  float band = max(px, radius * (1.0 - clamp(uEdge, 0.0, 1.0)) * 0.45);
  float loupe = 1.0 - smoothstep(radius - band, radius + band, dist);
  float focus = clamp(max(loupe * act, uIdleReveal), 0.0, 1.0);

  float dens = uDensity;

  float lum = dot(gradeRGB(sampleCell(st, dens, ang).rgb), vec3(0.299, 0.587, 0.114));
  float cov = coverage(st, dens, ang, 1.0 - lum, 1.0);
  vec3 print = mix(uPaper, uInk, cov);

  float t = clamp(dist / radius, 0.0, 1.0);
  float bend = t * t * t * t;
  vec2 dir = dist > 1e-5 ? duv / dist : vec2(0.0);
  vec2 off = dir * bend * radius * 0.22 / aspect;
  vec2 ca = dir * bend * 0.0045 / aspect;
  vec3 sharp = gradeRGB(vec3(
    texture(tMap, clamp(coverUv(vUv - off - ca), 0.0, 1.0)).r,
    texture(tMap, clamp(coverUv(vUv - off), 0.0, 1.0)).g,
    texture(tMap, clamp(coverUv(vUv - off + ca), 0.0, 1.0)).b
  ));

  vec3 col = mix(print, sharp, focus);
  fragColor = vec4(col, 1.0);
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn('Halftone shader error:', gl.getShaderInfoLog(s));
    return null;
  }
  return s;
}

export function attachHalftone(container, src, opts = {}) {
  const o = Object.assign({
    inkColor: '#e8c975',
    paperColor: '#1a0505',
    dotSize: 1,
    dotDensity: 96,
    angle: 28,
    shape: 'circle',
    contrast: 1.12,
    invert: true,
    revealRadius: 0.34,
    edge: 0.82,
    follow: 0.3,
    idleReveal: 0,
    trigger: 'hover'
  }, opts);

  const SHAPES = { circle: 0, square: 1, diamond: 2, line: 3 };
  const TRIGGERS = { off: 0, hover: 1, always: 2 };
  const hexToRgb = hex => {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '');
    return m ? [parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255] : [0, 0, 0];
  };

  const canvas = document.createElement('canvas');
  canvas.className = 'halftone-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) { canvas.remove(); return () => {}; }

  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) { canvas.remove(); return () => {}; }
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('Halftone link error:', gl.getProgramInfoLog(prog));
    canvas.remove();
    return () => {};
  }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'position');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = {};
  for (const name of ['tMap', 'iResolution', 'uImageSize', 'uMouse', 'uActivity', 'uDotSize', 'uDensity',
    'uAngle', 'uShape', 'uInk', 'uPaper', 'uContrast', 'uInvert', 'uRevealRadius', 'uEdge', 'uIdleReveal', 'uTrigger']) {
    U[name] = gl.getUniformLocation(prog, name);
  }

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 5, 5, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  gl.uniform1i(U.tMap, 0);
  gl.uniform3fv(U.uInk, hexToRgb(o.inkColor));
  gl.uniform3fv(U.uPaper, hexToRgb(o.paperColor));
  gl.uniform1f(U.uDotSize, o.dotSize);
  gl.uniform1f(U.uDensity, o.dotDensity);
  gl.uniform1f(U.uAngle, o.angle);
  gl.uniform1i(U.uShape, SHAPES[o.shape] ?? 0);
  gl.uniform1f(U.uContrast, o.contrast);
  gl.uniform1f(U.uInvert, o.invert ? 1 : 0);
  gl.uniform1f(U.uRevealRadius, o.revealRadius);
  gl.uniform1f(U.uEdge, o.edge);
  gl.uniform1f(U.uIdleReveal, o.idleReveal);
  gl.uniform1i(U.uTrigger, TRIGGERS[o.trigger] ?? 1);
  gl.uniform2f(U.uImageSize, 1, 1);
  gl.uniform2f(U.uMouse, 0.5, 0.5);
  gl.uniform1f(U.uActivity, 0);

  let image = null;
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    image = img;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.uniform2f(U.uImageSize, img.naturalWidth, img.naturalHeight);
    asleep = false;
  };
  img.src = src;

  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  let visible = true;
  let asleep = false;
  let raf = 0;
  let prev = performance.now();
  const resize = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.iResolution, canvas.width, canvas.height);
    asleep = false;
  };
  resize();

  const mouse = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5, active: 0, target: 0 };
  const onMove = e => {
    const r = container.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) / r.width;
    mouse.y = 1 - (e.clientY - r.top) / r.height;
    mouse.target = 1;
    asleep = false;
  };
  const onLeave = () => { mouse.target = 0; asleep = false; };
  container.addEventListener('pointermove', onMove, { passive: true });
  container.addEventListener('pointerenter', onMove, { passive: true });
  container.addEventListener('pointerleave', onLeave, { passive: true });

  const ro = new ResizeObserver(() => { resize(); });
  ro.observe(container);
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) asleep = false; });
  io.observe(container);

  const frame = now => {
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
    prev = now;

    const a = 1 - Math.exp(-dt / Math.max(0.001, o.follow));
    mouse.sx += (mouse.x - mouse.sx) * a;
    mouse.sy += (mouse.y - mouse.sy) * a;
    const ba = 1 - Math.exp(-dt / 0.18);
    mouse.active += (mouse.target - mouse.active) * ba;

    const settled = Math.abs(mouse.x - mouse.sx) < 0.0004 && Math.abs(mouse.y - mouse.sy) < 0.0004 &&
      Math.abs(mouse.target - mouse.active) < 0.004;
    const idle = o.trigger !== 'always' && o.idleReveal === 0;
    if (asleep && settled && idle) return;
    if (settled && idle) asleep = true;

    gl.uniform2f(U.uMouse, mouse.sx, mouse.sy);
    gl.uniform1f(U.uActivity, mouse.active);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  raf = requestAnimationFrame(frame);

  container.appendChild(canvas);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    container.removeEventListener('pointermove', onMove);
    container.removeEventListener('pointerenter', onMove);
    container.removeEventListener('pointerleave', onLeave);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    canvas.remove();
  };
}
