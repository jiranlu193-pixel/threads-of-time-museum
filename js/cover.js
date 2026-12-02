// ============================================================
// Entrance Cover — a dark antechamber lit by the visitor's hand
// Move the pointer: a torch of warm light reveals the collection.
// Click (without dragging) to part the dark and enter the museum.
// ============================================================

const TILE_IDS = ['m2', 'r2', 'b1', 'g1', 'e2', 'd2'];

export function mountCover() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

  const cover = document.createElement('div');
  cover.id = 'cover';
  cover.setAttribute('role', 'dialog');
  cover.setAttribute('aria-label', 'Museum entrance — click anywhere to enter');

  const corner = (cls, rot) => `
    <svg class="cover-corner ${cls}" viewBox="0 0 72 72" aria-hidden="true" style="transform: rotate(${rot}deg)">
      <path d="M4 68 L4 22 Q4 4 22 4 L68 4" fill="none" stroke="currentColor" stroke-width="1.6"/>
      <path d="M12 68 L12 28 Q12 12 28 12 L68 12" fill="none" stroke="currentColor" stroke-width="0.8" opacity="0.7"/>
      <path d="M18 18 q6 -8 14 -6 q-2 8 -10 8 q4 -6 -4 -2 Z" fill="currentColor" opacity="0.85"/>
      <circle cx="26" cy="26" r="1.6" fill="currentColor"/>
    </svg>`;

  cover.innerHTML = `
    <div class="cover-collage" aria-hidden="true">
      ${TILE_IDS.map(t => `<img src="images/jpg/${t}.jpg" alt="" draggable="false">`).join('')}
    </div>
    <div class="cover-glow" aria-hidden="true"></div>
    <div class="cover-veil" aria-hidden="true"></div>
    <div class="cover-frame" aria-hidden="true">
      ${corner('tl', 0)}
      ${corner('tr', 90)}
      ${corner('br', 180)}
      ${corner('bl', 270)}
      <span class="cover-frame-rule top"></span>
      <span class="cover-frame-rule bottom"></span>
    </div>
    <div class="cover-content">
      <p class="cover-mono">MVJE &middot; EST. MMXXVI</p>
      <h1 class="cover-title">Museum of<br>Historic European Jewellery</h1>
      <svg class="cover-orna" viewBox="0 0 240 24" aria-hidden="true">
        <path d="M4 12 Q 30 2 56 12 T 108 12 T 160 12 T 212 12" fill="none" stroke="currentColor" stroke-width="1.4"/>
        <circle cx="120" cy="12" r="3.2" fill="currentColor"/>
        <path d="M104 12 l6 -5 l0 5 Z M136 12 l-6 -5 l0 5 Z" fill="currentColor"/>
      </svg>
      <p class="cover-sub">Eight Centuries &middot; Twenty-Four Masterworks</p>
    </div>
    <p class="cover-hint" aria-hidden="true">
      <span>${coarse ? 'TOUCH THE DARK' : 'MOVE THE LIGHT'}</span>
      <i></i>
      <span>${coarse ? 'TAP TO ENTER' : 'CLICK TO ENTER'}</span>
    </p>`;
  document.body.appendChild(cover);
  document.body.classList.add('cover-open');

  // ---- torch state ----
  let w = innerWidth, h = innerHeight;
  let tx = w * 0.5, ty = h * 0.44;          // smoothed torch position
  let gx = tx, gy = ty;                     // goal position
  let baseR = Math.max(190, Math.min(w, h) * 0.26);
  let shownR = baseR;
  let lastInput = -1e9;
  let downX = 0, downY = 0, moved = false, entering = false, raf = 0;

  const setVars = () => {
    cover.style.setProperty('--tx', tx.toFixed(1) + 'px');
    cover.style.setProperty('--ty', ty.toFixed(1) + 'px');
    cover.style.setProperty('--tr', shownR.toFixed(1) + 'px');
  };

  const onMove = e => {
    if (entering) return;
    gx = e.clientX; gy = e.clientY;
    lastInput = performance.now();
    if (downX || downY) {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 12) moved = true;
    }
  };
  const onDown = e => {
    if (entering) return;
    downX = e.clientX; downY = e.clientY; moved = false;
    gx = e.clientX; gy = e.clientY; lastInput = performance.now();
  };
  const onUp = () => { downX = 0; downY = 0; };

  const onKey = e => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); enter(); }
  };

  const enter = () => {
    if (entering) return;
    entering = true;
    cover.classList.add('entering');
    // expand the light until the dark is gone
    const r0 = shownR, r1 = Math.hypot(w, h) * 1.15, t0 = performance.now(), DUR = reduced ? 0 : 1050;
    const step = now => {
      const t = Math.min(1, (now - t0) / DUR);
      const e2 = 1 - Math.pow(1 - t, 3);
      shownR = r0 + (r1 - r0) * e2;
      setVars();
      if (t < 1) raf = requestAnimationFrame(step);
      else {
        cover.classList.add('gone');
        setTimeout(() => {
          cancelAnimationFrame(raf);
          cover.remove();
          document.body.classList.remove('cover-open');
        }, 700);
      }
    };
    raf = requestAnimationFrame(step);
  };

  cover.addEventListener('pointermove', onMove);
  cover.addEventListener('pointerdown', onDown);
  cover.addEventListener('pointerup', onUp);
  cover.addEventListener('click', () => { if (!moved) enter(); });
  cover.addEventListener('keydown', onKey);
  cover.tabIndex = 0;

  const onResize = () => {
    w = innerWidth; h = innerHeight;
    baseR = Math.max(190, Math.min(w, h) * 0.26);
  };
  window.addEventListener('resize', onResize);

  // ---- animation loop: follow, idle wander, candle flicker ----
  const loop = now => {
    if (entering) { raf = requestAnimationFrame(loop); return; }
    // idle wander — the lamplighter drifts through the dark
    if (!reduced && now - lastInput > 3200) {
      const t = now / 1000;
      gx = w * 0.5 + Math.sin(t * 0.31) * w * 0.27;
      gy = h * 0.46 + Math.cos(t * 0.23) * h * 0.20;
    }
    tx += (gx - tx) * 0.14;
    ty += (gy - ty) * 0.14;
    // candle flicker + slow breathing
    let target = baseR;
    if (!reduced) {
      target += Math.sin(now / 780) * 9
              + Math.sin(now / 97) * 4.5
              + Math.sin(now / 41) * 2.5;
    }
    shownR += (target - shownR) * 0.22;
    setVars();
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  setVars();
}
