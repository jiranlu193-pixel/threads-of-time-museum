// ============================================================
// GlowCursor — vanilla WebGL port of the React Bits component
// A luminous candlelight trail that follows the pointer.
// Zero dependencies: raw WebGL1 + the original fragment shader.
// ============================================================

const MAX_POINTS = 64;

const VERT = `
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;

#define MAX_POINTS 64

uniform vec2 uResolution;
uniform vec2 uPoints[MAX_POINTS];
uniform float uPointCount;
uniform vec3 uColor;
uniform vec3 uSecondaryColor;
uniform float uTrailWidth;
uniform float uTaper;
uniform float uGlowIntensity;
uniform float uGlowSpread;
uniform float uHotspot;
uniform float uBrightness;
uniform float uOpacity;
uniform float uPulseSpeed;
uniform float uNoiseStrength;
uniform float uTime;
uniform float uFade;

varying vec2 vUv;

float sRGB(float x) {
  if (x <= 0.00031308) return 12.92 * x;
  return 1.055 * pow(x, 1.0 / 2.4) - 0.055;
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float filmGrain(vec2 p, float time) {
  float frame = time * 18.0;
  float frameIndex = mod(floor(frame), 256.0);
  float nextFrameIndex = mod(frameIndex + 1.0, 256.0);
  float blend = fract(frame);
  blend = blend * blend * (3.0 - 2.0 * blend);
  vec2 pixel = floor(p);
  float current = hash(pixel + vec2(frameIndex * 17.0, frameIndex * 31.0));
  float next = hash(pixel + vec2(nextFrameIndex * 17.0, nextFrameIndex * 31.0));
  return mix(current, next, blend) * 2.0 - 1.0;
}

void main() {
  vec2 pixel = vUv * uResolution;
  float denominator = max(uPointCount - 1.0, 1.0);
  float strongest = 0.0;
  float strongestCore = 0.0;
  float colorWeight = 0.0;
  vec3 colorSum = vec3(0.0);

  for (int i = 0; i < MAX_POINTS - 1; i++) {
    float index = float(i);
    float active = 1.0 - step(uPointCount - 1.0, index);
    vec2 start = uPoints[i];
    vec2 end = uPoints[i + 1];
    vec2 toPixel = pixel - start;
    vec2 segment = end - start;
    float along = clamp(dot(toPixel, segment) / max(dot(segment, segment), 0.0001), 0.0, 1.0);
    float progress = clamp((index + along) / denominator, 0.0, 1.0);
    float life = pow(max(1.0 - progress, 0.0), mix(0.55, 1.25, uTaper));
    float width = uTrailWidth * mix(1.0, 0.25, pow(progress, mix(0.55, 1.6, uTaper)));
    float distanceToTrail = length(toPixel - segment * along);
    float falloff = max(width * (0.8 + uGlowSpread * 1.4), 0.5);
    float beam = min(1.0, (falloff * falloff) / (distanceToTrail * distanceToTrail + falloff * falloff));
    float core = exp(-pow(distanceToTrail / max(width, 0.5), 2.0) * 2.5);
    float pulseAmount = min(abs(uPulseSpeed), 1.0);
    float pulse = 1.0 + sin(uTime * uPulseSpeed * 3.0 - progress * 11.0) * 0.16 * pulseAmount;
    float intensity = (core + beam * uGlowIntensity * 0.55) * life * pulse * active;
    vec3 segmentColor = mix(uColor, uSecondaryColor, progress);

    strongest = max(strongest, intensity);
    strongestCore = max(strongestCore, core * life * active);
    colorSum += segmentColor * intensity;
    colorWeight += intensity;
  }

  float grain = filmGrain(pixel, uTime);
  float noiseAmount = (1.0 - exp(-uNoiseStrength * 2.2)) * 0.4;
  float alpha = clamp(strongest * uOpacity * uFade, 0.0, 1.0);
  if (alpha < 0.0005) discard;

  vec3 color = colorSum / max(colorWeight, 0.0001);
  color = mix(color, vec3(1.0), smoothstep(0.25, 0.95, strongestCore) * uHotspot);
  float luminance = sRGB(clamp(strongest * uBrightness, 0.0, 1.0));
  luminance *= 1.0 + grain * noiseAmount;
  vec3 additiveColor = color * luminance;
  gl_FragColor = vec4(additiveColor, alpha);
}
`;

function hexToRgb(hex) {
  let v = (hex || '').replace('#', '').trim();
  if (v.length === 3) v = v.split('').map(c => c + c).join('');
  const n = parseInt(v || '000000', 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error('GlowCursor shader: ' + gl.getShaderInfoLog(s));
  }
  return s;
}

/**
 * Attach a glow-cursor trail to a container element.
 * Returns a dispose() function.
 */
export function attachGlowCursor(container, opts = {}) {
  const config = Object.assign({
    color: '#f6e27a',          // candle gold
    secondaryColor: '#c0392b', // ember crimson
    trailLength: 40,
    trailWidth: 6,
    trailTaper: 0.8,
    followSpeed: 0.16,
    glowIntensity: 1.7,
    glowSpread: 1.2,
    hotspot: 0.6,
    brightness: 1.2,
    opacity: 1,
    pulseSpeed: 1.1,
    noiseStrength: 0.035,
    idleFade: true,
    idleTimeout: 700,
    fadeDuration: 900,
    maxDevicePixelRatio: 1.5
  }, opts);

  const canvas = document.createElement('canvas');
  canvas.className = 'glow-cursor-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, premultipliedAlpha: false });
  if (!gl) { canvas.remove(); return () => {}; }

  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('GlowCursor link failed:', gl.getProgramInfoLog(prog));
    canvas.remove();
    return () => {};
  }
  gl.useProgram(prog);

  // fullscreen triangle
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'position');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = {};
  ['uResolution', 'uPoints', 'uPointCount', 'uColor', 'uSecondaryColor', 'uTrailWidth',
   'uTaper', 'uGlowIntensity', 'uGlowSpread', 'uHotspot', 'uBrightness', 'uOpacity',
   'uPulseSpeed', 'uNoiseStrength', 'uTime', 'uFade'].forEach(n => {
    U[n] = gl.getUniformLocation(prog, n === 'uPoints' ? 'uPoints[0]' : n);
  });

  const pointData = new Float32Array(MAX_POINTS * 2);
  const points = Array.from({ length: MAX_POINTS }, () => ({ x: 0, y: 0 }));
  const target = { x: 0, y: 0 };
  const head = { x: 0, y: 0 };

  let width = 1, height = 1;
  let initialized = false;
  let pointerInside = false;
  let fade = 0;
  let lastInputTime = performance.now();
  let lastFrameTime = performance.now();
  let raf = 0;
  let destroyed = false;

  const dpr = Math.min(window.devicePixelRatio || 1, config.maxDevicePixelRatio);

  function resize() {
    width = Math.max(container.clientWidth, 1);
    height = Math.max(container.clientHeight, 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.uResolution, width, height);
  }

  function initTrail(x, y) {
    target.x = x; target.y = y;
    head.x = x; head.y = y;
    for (const p of points) { p.x = x; p.y = y; }
    initialized = true;
    fade = 1;
  }

  function updatePointer(e) {
    const rect = container.getBoundingClientRect();
    const x = clamp(e.clientX - rect.left, 0, rect.width);
    const y = clamp(rect.height - (e.clientY - rect.top), 0, rect.height);
    if (!initialized) initTrail(x, y);
    target.x = x; target.y = y;
    pointerInside = true;
    lastInputTime = performance.now();
  }

  function onLeave() {
    pointerInside = false;
    lastInputTime = performance.now();
  }

  function render(now) {
    if (destroyed) return;
    const delta = Math.min((now - lastFrameTime) / 16.667, 3);
    lastFrameTime = now;

    if (initialized) {
      const headEase = 1 - Math.pow(1 - clamp(config.followSpeed, 0.01, 0.99), delta);
      const chainBase = clamp(0.28 + config.followSpeed * 0.35, 0.08, 0.92);
      const chainEase = 1 - Math.pow(1 - chainBase, delta);
      head.x += (target.x - head.x) * headEase;
      head.y += (target.y - head.y) * headEase;
      points[0].x = head.x;
      points[0].y = head.y;
      for (let i = 1; i < MAX_POINTS; i++) {
        points[i].x += (points[i - 1].x - points[i].x) * chainEase;
        points[i].y += (points[i - 1].y - points[i].y) * chainEase;
      }
      for (let i = 0; i < MAX_POINTS; i++) {
        pointData[i * 2] = points[i].x;
        pointData[i * 2 + 1] = points[i].y;
      }
    }

    const idleFor = now - lastInputTime;
    const shouldFade = config.idleFade && (!pointerInside || idleFor > config.idleTimeout);
    const fadeStep = (16.667 * delta) / Math.max(config.fadeDuration, 16);
    const fadeTarget = initialized && !shouldFade ? 1 : 0;
    fade += (fadeTarget - fade) * Math.min(1, fadeStep * 7);

    gl.uniform2fv(U.uPoints, pointData);
    gl.uniform1f(U.uPointCount, clamp(Math.round(config.trailLength), 2, MAX_POINTS));
    gl.uniform3fv(U.uColor, hexToRgb(config.color));
    gl.uniform3fv(U.uSecondaryColor, hexToRgb(config.secondaryColor));
    gl.uniform1f(U.uTrailWidth, Math.max(config.trailWidth, 0.1));
    gl.uniform1f(U.uTaper, clamp(config.trailTaper, 0, 1));
    gl.uniform1f(U.uGlowIntensity, Math.max(config.glowIntensity, 0));
    gl.uniform1f(U.uGlowSpread, Math.max(config.glowSpread, 0));
    gl.uniform1f(U.uHotspot, clamp(config.hotspot, 0, 1));
    gl.uniform1f(U.uBrightness, Math.max(config.brightness, 0));
    gl.uniform1f(U.uOpacity, clamp(config.opacity, 0, 1));
    gl.uniform1f(U.uPulseSpeed, config.pulseSpeed);
    gl.uniform1f(U.uNoiseStrength, clamp(config.noiseStrength, 0, 1));
    gl.uniform1f(U.uTime, now * 0.001);
    gl.uniform1f(U.uFade, fade);
    container.__glowState = { fade, initialized, pointerInside, dpr };

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE); // additive/screen-like compositing
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (!destroyed) raf = requestAnimationFrame(render);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  container.addEventListener('pointermove', updatePointer);
  container.addEventListener('pointerenter', updatePointer);
  container.addEventListener('pointerleave', onLeave);
  resize();
  raf = requestAnimationFrame(render);

  return function dispose() {
    destroyed = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
    container.removeEventListener('pointermove', updatePointer);
    container.removeEventListener('pointerenter', updatePointer);
    container.removeEventListener('pointerleave', onLeave);
    try { gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch (e) { /* noop */ }
    canvas.remove();
  };
}
