// ============================================================
// InfiniteSpiral — vanilla port of the React Bits component.
// A helix of gilt-framed cards rising through the room: it
// turns by itself, pauses under the hand, yields to dragging,
// and answers the page's scroll. Cards are links to exhibits.
// ============================================================

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const modulo = (v, d) => ((v % d) + d) % d;
const smoothstep = (min, max, v) => {
  const x = clamp((v - min) / (max - min || 1), 0, 1);
  return x * x * (3 - 2 * x);
};

export function attachSpiral(root, items, opts = {}) {
  const o = Object.assign({
    speed: 0.55,
    direction: 'up',
    animationMode: 'all',
    radius: 190,
    cardWidth: 110,
    cardHeight: 140,
    verticalSpacing: 52,
    perspective: 1000,
    cardsPerTurn: 7,
    rotation: 0,
    cardTilt: 0,
    centerScale: 1.18,
    edgeFade: 0.32,
    edgeBlur: 5,
    pauseOnHover: true,
    imageFit: 'cover'
  }, opts);

  const stage = document.createElement('div');
  stage.className = 'spiral-stage';
  stage.setAttribute('role', 'list');
  stage.setAttribute('aria-label', 'Spiral gallery of the collection');

  const cards = [];
  const dragEnabled = o.animationMode === 'drag' || o.animationMode === 'all';
  const scrollEnabled = o.animationMode === 'scroll' || o.animationMode === 'all';

  let dragMoved = false;

  items.forEach((item, index) => {
    const card = document.createElement('a');
    card.className = 'spiral-card';
    card.href = item.href || '#/';
    card.setAttribute('role', 'listitem');
    card.setAttribute('aria-label', item.label || item.alt || `Exhibit ${index + 1}`);
    card.title = item.label || item.alt || '';
    card.style.width = o.cardWidth + 'px';
    card.style.height = o.cardHeight + 'px';
    card.style.borderRadius = '10px';
    const img = document.createElement('img');
    img.src = item.src;
    img.alt = item.alt || '';
    img.loading = index < 6 ? 'eager' : 'lazy';
    img.draggable = false;
    img.style.objectFit = o.imageFit;
    card.appendChild(img);
    stage.appendChild(card);
    cards.push(card);
  });
  root.appendChild(stage);

  root.style.perspective = o.perspective + 'px';
  if (dragEnabled) {
    root.style.cursor = 'grab';
    root.style.touchAction = 'pan-x';
    root.style.userSelect = 'none';
  }

  const progress = { value: 0 };
  const target = { value: 0 };
  const autoSpeed = { value: 0 };
  const state = { hovered: false, visible: true, dragging: false, lastY: 0 };

  let frameId = 0;
  let previousTime = performance.now();
  let bounds = root.getBoundingClientRect();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const scrollSpeedMultiplier = Math.max(o.speed, 0) / 0.55;
  let lastScrollY = window.scrollY;

  const resizeObserver = new ResizeObserver(() => { bounds = root.getBoundingClientRect(); });
  resizeObserver.observe(root);
  const intersectionObserver = new IntersectionObserver(([entry]) => { state.visible = entry.isIntersecting; }, { threshold: 0.02 });
  intersectionObserver.observe(root);

  const handleScroll = () => {
    const next = window.scrollY;
    const delta = next - lastScrollY;
    lastScrollY = next;
    if (!scrollEnabled || !state.visible || delta === 0) return;
    target.value += clamp((delta * scrollSpeedMultiplier) / Math.max(o.verticalSpacing * 2, 1), -1.5, 1.5);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });

  const render = time => {
    const delta = Math.min((time - previousTime) / 1000, 0.05);
    previousTime = time;

    const autoEnabled = o.animationMode === 'auto' || o.animationMode === 'all';
    const motionPaused = state.dragging || (o.pauseOnHover && state.hovered);
    const dirMul = o.direction === 'down' ? -1 : 1;
    const desired = autoEnabled && state.visible && !reducedMotion.matches && !motionPaused
      ? o.speed * dirMul : 0;
    const blend = 1 - Math.exp(-delta * 7);
    autoSpeed.value += (desired - autoSpeed.value) * blend;
    target.value += autoSpeed.value * delta;

    const followBlend = 1 - Math.exp(-delta * (state.dragging ? 22 : 11));
    progress.value += (target.value - progress.value) * followBlend;

    const count = cards.length;
    if (!count) { frameId = requestAnimationFrame(render); return; }
    const half = count / 2;
    const width = Math.max(bounds.width, 1);
    const height = Math.max(bounds.height, 1);
    const fit = Math.min(1, width / (o.cardWidth * 2.8), height / (o.cardHeight * 2.35));
    const responsiveRadius = Math.min(o.radius, Math.max(72, width * 0.36)) * fit;
    const fadeStart = clamp(1 - o.edgeFade, 0, 0.98);
    const turnSize = Math.max(o.cardsPerTurn, 1);

    cards.forEach((card, index) => {
      let offset = index - progress.value;
      offset = modulo(offset + half, count) - half;

      const edge = Math.min(Math.abs(offset) / Math.max(half, 1), 1);
      const opacity = 1 - smoothstep(fadeStart, 1, edge);
      const focus = 1 - Math.min(Math.abs(offset) / Math.max(turnSize * 0.65, 1), 1);
      const scale = (1 + (o.centerScale - 1) * focus) * fit;
      const angle = offset * (360 / turnSize) + o.rotation;
      const rad = (angle * Math.PI) / 180;
      const x = Math.sin(rad) * responsiveRadius;
      const z = Math.cos(rad) * responsiveRadius;
      const depthScale = clamp(o.perspective / Math.max(o.perspective - z, 1), 0.72, 1.45);
      const visualScale = scale * depthScale;
      const depth = (z / Math.max(responsiveRadius, 1) + 1) / 2;
      const blur = o.edgeBlur * smoothstep(0.35, 1, edge);
      card.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${offset * o.verticalSpacing * fit}px, 0) rotateZ(${o.cardTilt}deg) scale(${visualScale})`;
      card.style.opacity = opacity.toFixed(3);
      card.style.filter = blur > 0.01 ? `blur(${blur.toFixed(2)}px)` : 'none';
      card.style.zIndex = String(Math.round(depth * 100000) + index);
      card.style.pointerEvents = opacity > 0.25 ? 'auto' : 'none';
    });

    frameId = requestAnimationFrame(render);
  };
  frameId = requestAnimationFrame(render);

  const stopDragging = event => {
    if (!state.dragging) return;
    state.dragging = false;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    event.currentTarget.style.cursor = dragEnabled ? 'grab' : 'default';
  };

  const onEnter = () => { state.hovered = true; };
  const onLeaveFn = () => { state.hovered = false; };
  const onDown = e => {
    if (!dragEnabled || e.button !== 0) return;
    state.dragging = true;
    dragMoved = false;
    state.lastY = e.clientY;
    target.value = progress.value;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    e.currentTarget.style.cursor = 'grabbing';
  };
  const onMove = e => {
    if (!state.dragging) return;
    const dy = e.clientY - state.lastY;
    state.lastY = e.clientY;
    if (Math.abs(dy) > 0.5) dragMoved = true;
    target.value -= dy / Math.max(o.verticalSpacing, 1);
  };
  const onClickCapture = e => {
    if (!dragMoved) return;
    e.preventDefault();
    e.stopPropagation();
    dragMoved = false;
  };

  root.addEventListener('mouseenter', onEnter);
  root.addEventListener('mouseleave', onLeaveFn);
  root.addEventListener('pointerdown', onDown);
  root.addEventListener('pointermove', onMove);
  root.addEventListener('pointerup', stopDragging);
  root.addEventListener('pointercancel', stopDragging);
  root.addEventListener('click', onClickCapture, true);

  return () => {
    cancelAnimationFrame(frameId);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    window.removeEventListener('scroll', handleScroll);
    root.removeEventListener('mouseenter', onEnter);
    root.removeEventListener('mouseleave', onLeaveFn);
    root.removeEventListener('pointerdown', onDown);
    root.removeEventListener('pointermove', onMove);
    root.removeEventListener('pointerup', stopDragging);
    root.removeEventListener('pointercancel', stopDragging);
    root.removeEventListener('click', onClickCapture, true);
    stage.remove();
  };
}
