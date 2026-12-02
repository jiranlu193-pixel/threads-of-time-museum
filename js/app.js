// ============================================================
// Application — hash router · views · velvet curtain transition
// ============================================================

import { MUSEUM, PERIODS, findPeriod, findItem, itemNo } from './data.js';
import { LETTERS } from './letters.js';
import { createShowcase } from './three-engine.js';
import { attachGlowCursor } from './glow-cursor.js';
import { attachHalftone } from './halftone-reveal.js';
import { viewChronicle, mountChronicle } from './chronicle.js';
import { viewUniverse, mountUniverse } from './universe.js';
import { mountCover } from './cover.js';

const app = document.getElementById('app');
const curtain = document.getElementById('curtain');

let showcase = null;
let glow = null;
let disposers = [];

function disposeShowcase() {
  if (showcase) { showcase.dispose(); showcase = null; }
}

function disposeGlow() {
  if (glow) { glow(); glow = null; }
}

function runDisposers() {
  disposers.forEach(fn => { try { fn(); } catch (e) { /* noop */ } });
  disposers = [];
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ---------- Shared ornaments ----------
const orna = `<svg class="orna" viewBox="0 0 240 24" aria-hidden="true"><path d="M4 12 Q 30 2 56 12 T 108 12 T 160 12 T 212 12" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="120" cy="12" r="3.2" fill="currentColor"/><path d="M104 12 l6 -5 l0 5 Z M136 12 l-6 -5 l0 5 Z" fill="currentColor"/></svg>`;

function periodCard(p, i) {
  const hero = p.items[i % p.items.length];
  return `<a class="card period-card reveal" href="#/period/${p.id}" style="--d:${i * 70}ms" aria-label="${esc(p.name)} Gallery">
    <div class="card-art"><img src="${hero.img}" alt="${esc(hero.name)}" loading="lazy"></div>
    <div class="card-body">
      <span class="period-num">${p.num}</span>
      <h3 class="period-name">${esc(p.name)}</h3>
      <span class="period-en">${esc(p.en)}</span>
      <span class="period-years">${p.years}</span>
      <span class="period-tag">${esc(p.tag)}</span>
    </div>
  </a>`;
}

function itemCard(item, period, i) {
  return `<a class="card item-card reveal" href="#/item/${item.id}" style="--d:${i * 90}ms" aria-label="${esc(item.name)}">
    <div class="card-art"><img src="${item.img}" alt="${esc(item.name)}" loading="lazy"></div>
    <div class="card-body">
      <span class="item-no">${itemNo(period, period.items.indexOf(item))}</span>
      <h3 class="item-name">${esc(item.name)}</h3>
      <span class="item-line">${esc(item.oneLine)}</span>
      <span class="item-meta">${esc(item.date)} · ${esc(item.materials.join(', '))}</span>
      <span class="cta">View Exhibit <span class="cta-arrow">&#8594;</span></span>
    </div>
  </a>`;
}

// ---------- View: Home ----------
function viewHome() {
  const cards = PERIODS.map((p, i) => periodCard(p, i)).join('');
  return `
  <section class="hero glow-zone" id="hero">
    <div class="hero-copy">
      <p class="hero-mono">${MUSEUM.mono} · EST. MMXXVI</p>
      <h1 class="hero-title">Museum of Historic<br>European Jewellery</h1>
      ${orna}
      <p class="hero-tagline">${MUSEUM.tagline}</p>
      <p class="hero-sub">${MUSEUM.sub}</p>
      <p class="hero-cta-row">
        <a class="btn-gold" href="#periods">Enter the Galleries</a>
        <a class="btn-ghost" href="#/chronicle">Chart the Centuries</a>
        <a class="btn-ghost" href="#/period/medieval">Begin at Gallery I</a>
      </p>
    </div>
    <div class="hero-stage">
      <div class="vitrine hero-vitrine" data-3d data-model="hero" data-palette='{"metal":"#e6b84f","gem":"#d1224a","gem2":"#2b58d8"}' aria-label="Coronation crown, interactive 3D display">
        <span class="vitrine-note">THE CORONATION CROWN · DIGITAL RESTORATION</span>
      </div>
      <p class="stage-hint">Drag to rotate · Scroll to zoom · Right-drag to pan — the centrepiece awaits your hand.</p>
    </div>
  </section>
  <div class="scroll-cue" aria-hidden="true"><span></span></div>
  <section class="gallery" id="periods">
    <header class="section-head">
      <p class="section-mono">THE GALLERIES</p>
      <h2 class="section-title">Eight Rooms of Light</h2>
      ${orna}
      <p class="section-note">Eight eras · Twenty-four masterworks · Every piece may be turned by hand</p>
    </header>
    <div class="cards-grid">${cards}</div>
  </section>`;
}

// ---------- View: Period ----------
function viewPeriod(p) {
  const timeline = PERIODS.map(x =>
    `<a class="tl-node${x.id === p.id ? ' active' : ''}" href="#/period/${x.id}">
      <span class="tl-num">${x.num}</span><span class="tl-name">${esc(x.name)}</span>
    </a>`).join('<span class="tl-line"></span>');
  const cards = p.items.map((it, i) => itemCard(it, p, i)).join('');
  return `
  <section class="period-hero">
    <p class="crumbs"><a href="#/">Grand Hall</a><span>/</span><a href="#/period/${p.id}">${esc(p.name)}</a></p>
    <p class="period-mono-big">GALLERY ${p.num}</p>
    <h1 class="period-big">${esc(p.name)}</h1>
    <p class="period-en-big">${esc(p.en)} · ${p.years} · ${esc(p.tag)}</p>
    ${orna}
    <p class="period-desc">${esc(p.desc)}</p>
    <p class="period-essay">${esc(p.essay)}</p>
  </section>
  <nav class="timeline" aria-label="Timeline of eras">${timeline}</nav>
  <section class="items">
    <div class="cards-grid items-grid">${cards}</div>
  </section>
  <nav class="period-nav">
    ${prevNextPeriod(p)}
  </nav>`;
}

function prevNextPeriod(p) {
  const i = PERIODS.indexOf(p);
  const prev = PERIODS[i - 1], next = PERIODS[i + 1];
  return `
    ${prev ? `<a class="pn-link" href="#/period/${prev.id}"><span class="pn-dir">Previous Gallery</span><span class="pn-name">${prev.num} · ${esc(prev.name)}</span></a>` : '<span></span>'}
    <a class="pn-link pn-center" href="#/"><span class="pn-dir">Return to</span><span class="pn-name">The Grand Hall</span></a>
    ${next ? `<a class="pn-link pn-right" href="#/period/${next.id}"><span class="pn-dir">Next Gallery</span><span class="pn-name">${next.num} · ${esc(next.name)}</span></a>` : '<span></span>'}`;
}

// ---------- View: Item ----------
function viewItem(res) {
  const { period, item, index } = res;
  const prev = period.items[index - 1];
  const next = period.items[index + 1];
  const s = item.story;
  return `
  <article class="item-page">
    <header class="item-head">
      <p class="crumbs"><a href="#/">Grand Hall</a><span>/</span><a href="#/period/${period.id}">${esc(period.name)}</a><span>/</span><span>${esc(item.name)}</span></p>
      <p class="item-no-big">${itemNo(period, index)}</p>
      <h1 class="item-title">${esc(item.name)}</h1>
      <p class="item-en-big">${esc(item.date)} · ${esc(item.origin)}</p>
      ${orna}
    </header>

    <section class="item-stage">
      <figure class="stage-left">
        <div class="vitrine art-vitrine">
          <img class="plain-photo" src="${item.img}" alt="${esc(item.name)} — museum photograph">
        </div>
        <figcaption class="stage-cap">Museum photograph, reproduced at full resolution under raking-neutral light</figcaption>
        <a class="letter-cta" href="#/letter/${item.id}" aria-label="Read the letter enclosed with ${esc(item.name)}">
          <span class="lc-seal" aria-hidden="true">&#10042;</span>
          <span class="lc-text">
            <span class="lc-mono">FROM THE ARCHIVE</span>
            <span class="lc-main">Read the Enclosed Letter</span>
            <span class="lc-sub">A word of love, sent with the jewel</span>
          </span>
          <span class="lc-arrow" aria-hidden="true">&#8594;</span>
        </a>
      </figure>
      <div class="stage-right">
        <div class="vitrine stage3d" data-3d data-model="${item.model}" data-palette='${JSON.stringify(item.palette)}' data-glb="models/${item.id}.glb" aria-label="${esc(item.name)} interactive 3D digital replica">
          <span class="vitrine-note">DIGITAL REPLICA · TURN FREELY IN THE ROUND</span>
        </div>
        <p class="stage-hint">Drag to rotate the replica a full circle · Scroll / pinch to zoom · Right-drag / two-finger to pan</p>
      </div>
    </section>

    <section class="item-info">
      <dl class="specs">
        <div><dt>Date</dt><dd>${esc(item.date)}</dd></div>
        <div><dt>Origin</dt><dd>${esc(item.origin)}</dd></div>
        <div><dt>Materials</dt><dd>${esc(item.materials.join(', '))}</dd></div>
        <div><dt>Accession No.</dt><dd>${itemNo(period, index)}</dd></div>
      </dl>
      <div class="story">
        <section class="story-block reveal">
          <h3><span>I</span>Historical Context</h3>
          <p>${esc(s.bg)}</p>
        </section>
        <section class="story-block reveal" style="--d:90ms">
          <h3><span>II</span>Craftsmanship</h3>
          <p>${esc(s.craft)}</p>
        </section>
        <section class="story-block reveal" style="--d:180ms">
          <h3><span>III</span>Legacy &amp; Provenance</h3>
          <p>${esc(s.legacy)}</p>
        </section>
      </div>
    </section>

    <nav class="period-nav item-nav">
      ${prev ? `<a class="pn-link" href="#/item/${prev.id}"><span class="pn-dir">Previous Piece</span><span class="pn-name">${esc(prev.name)}</span></a>` : '<span></span>'}
      <a class="pn-link pn-center" href="#/period/${period.id}"><span class="pn-dir">Return to</span><span class="pn-name">Gallery ${period.num} · ${esc(period.name)}</span></a>
      ${next ? `<a class="pn-link pn-right" href="#/item/${next.id}"><span class="pn-dir">Next Piece</span><span class="pn-name">${esc(next.name)}</span></a>` : (() => {
        const np = PERIODS[PERIODS.indexOf(period) + 1];
        return `<a class="pn-link pn-right" href="#/period/${np ? np.id : period.id}"><span class="pn-dir">Continue the Tour</span><span class="pn-name">${np ? 'Gallery ' + np.num + ' · ' + esc(np.name) : 'The Grand Hall'}</span></a>`;
      })()}
    </nav>
  </article>`;
}

// ---------- View: Letter (fourth level) ----------
function viewLetter(res) {
  const { period, item, index } = res;
  const L = LETTERS[item.id];
  if (!L) return viewItem(res);
  const fold = L.body.map((p, i) =>
    `<p class="lt-para reveal" style="--d:${120 + i * 110}ms"${i === 0 ? ' data-dropcap="1"' : ''}>${esc(p)}</p>`
  ).join('');
  return `
  <article class="letter-page">
    <header class="letter-head">
      <p class="crumbs">
        <a href="#/">Grand Hall</a><span>/</span>
        <a href="#/period/${period.id}">${esc(period.name)}</a><span>/</span>
        <a href="#/item/${item.id}">${esc(item.name)}</a><span>/</span>
        <span>The Letter</span>
      </p>
      <p class="lt-mono">FROM THE ARCHIVE · ${itemNo(period, index)}</p>
      <h1 class="lt-title">${esc(L.theme)}</h1>
      ${orna}
      <p class="lt-meta">${esc(L.place)} · ${esc(L.date)} · sent with the <a href="#/item/${item.id}" class="lt-jewel-link">${esc(item.name)}</a></p>
    </header>

    <section class="letter-scene">
      <div class="letter-sheet" id="letter-sheet" tabindex="0" role="document" aria-label="A letter — swipe left or right to return to the exhibit">
        <span class="lt-fold-h" aria-hidden="true"></span>
        <span class="lt-fold-v" aria-hidden="true"></span>
        <p class="lt-to reveal">${esc(L.to)}</p>
        <p class="lt-salut reveal" style="--d:60ms">${esc(L.salutation)}</p>
        ${fold}
        <p class="lt-signoff reveal" style="--d:${120 + L.body.length * 110}ms">${esc(L.signoff)}</p>
        <p class="lt-sender reveal" style="--d:${170 + L.body.length * 110}ms">${esc(L.sender)}</p>
        <span class="lt-wax" aria-hidden="true">${esc(L.seal)}</span>
        <span class="lt-postscript" aria-hidden="true"></span>
      </div>
      <p class="stage-hint lt-hint">Swipe the letter left or right to return to the exhibit · or use the seal below</p>
      <a class="btn-ghost lt-return" href="#/item/${item.id}"><span aria-hidden="true">&#8592;</span> Return to ${esc(item.name)}</a>
    </section>

    <nav class="period-nav letter-nav">
      <a class="pn-link" href="#/item/${item.id}"><span class="pn-dir">Enclosure</span><span class="pn-name">${esc(item.name)}</span></a>
      <a class="pn-link pn-center" href="#/period/${period.id}"><span class="pn-dir">Return to</span><span class="pn-name">Gallery ${period.num} · ${esc(period.name)}</span></a>
      <span></span>
    </nav>
  </article>`;
}

// ---------- Render ----------
function currentRoute() {
  const h = location.hash.replace(/^#/, '');
  if (h === '/chronicle') return { view: 'chronicle' };
  if (h === '/universe') return { view: 'universe' };
  const m = h.match(/^\/period\/([\w-]+)$/);
  if (m) return { view: 'period', id: m[1] };
  const m2 = h.match(/^\/item\/([\w-]+)$/);
  if (m2) return { view: 'item', id: m2[1] };
  const m3 = h.match(/^\/letter\/([\w-]+)$/);
  if (m3) return { view: 'letter', id: m3[1] };
  return { view: 'home' };
}

function render() {
  disposeShowcase();
  disposeGlow();
  runDisposers();
  const route = currentRoute();
  let html, navId = '';
  if (route.view === 'period') {
    const p = findPeriod(route.id);
    if (!p) { location.hash = '#/'; return; }
    html = viewPeriod(p);
    navId = p.id;
  } else if (route.view === 'item') {
    const res = findItem(route.id);
    if (!res) { location.hash = '#/'; return; }
    html = viewItem(res);
    navId = res.period.id;
  } else if (route.view === 'letter') {
    const res = findItem(route.id);
    if (!res || !LETTERS[route.id]) { location.hash = '#/'; return; }
    html = viewLetter(res);
    navId = res.period.id;
  } else if (route.view === 'chronicle') {
    html = viewChronicle();
    navId = 'chronicle';
  } else if (route.view === 'universe') {
    html = viewUniverse();
    navId = 'chronicle';
  } else {
    html = viewHome();
  }
  app.innerHTML = html;
  window.scrollTo(0, 0);
  updateNav(navId);
  // Mount 3D showcase
  requestAnimationFrame(() => {
    const el = document.querySelector('[data-3d]');
    if (el) {
      try {
        showcase = createShowcase(el, el.dataset.model, JSON.parse(el.dataset.palette), {
          glb: el.dataset.glb || null,
          autoRotate: !el.dataset.glb
        });
      } catch (err) {
        el.innerHTML = '<p class="webgl-fallback">3D display is unavailable on this device — please enjoy the photographs.</p>';
        console.warn('3D init failed:', err);
      }
    }
    // Mount GlowCursor on the home hero
    if (route.view === 'home') {
      const zone = document.getElementById('hero');
      if (zone) {
        try {
          glow = attachGlowCursor(zone, {
            color: '#f6e27a',
            secondaryColor: '#b8352c',
            trailLength: 44,
            trailWidth: 6,
            trailTaper: 0.82,
            followSpeed: 0.15,
            glowIntensity: 1.75,
            glowSpread: 1.25,
            hotspot: 0.62,
            brightness: 1.2,
            pulseSpeed: 1.1,
            noiseStrength: 0.035
          });
        } catch (err) { console.warn('GlowCursor failed:', err); }
      }
      // Halftone prints over every gallery card photograph
      document.querySelectorAll('#periods .card-art').forEach(art => {
        const img = art.querySelector('img');
        if (!img) return;
        try {
          disposers.push(attachHalftone(art, img.getAttribute('src'), {
            inkColor: '#e8c975',
            paperColor: '#170404',
            dotDensity: 100,
            angle: 28,
            contrast: 1.14,
            invert: true,
            revealRadius: 0.34,
            edge: 0.82,
            follow: 0.28
          }));
        } catch (err) { console.warn('Halftone failed:', err); }
      });
    }
    // Letter page — swipe left/right returns to the exhibit
    if (route.view === 'letter') {
      const sheet = document.getElementById('letter-sheet');
      if (sheet) {
        try {
          disposers.push(attachLetterSwipe(sheet, route.id));
        } catch (err) { console.warn('LetterSwipe failed:', err); }
      }
    }
    // Chronicle room
    if (route.view === 'chronicle') {
      try {
        disposers.push(mountChronicle());
      } catch (err) { console.warn('Chronicle failed:', err); }
    }
    // Jewelry Universe — immersive 3D hall
    if (route.view === 'universe') {
      try {
        disposers.push(mountUniverse());
      } catch (err) { console.warn('Universe failed:', err); }
    }
  });
}

function updateNav(activeId) {
  document.querySelectorAll('#nav-periods a').forEach(a => {
    a.classList.toggle('active', a.dataset.pid === activeId);
  });
  const chron = document.getElementById('nav-chronicle');
  if (chron) chron.classList.toggle('active', activeId === 'chronicle');
}

// ---------- Letter swipe: horizontal swipe returns to the exhibit ----------
function attachLetterSwipe(sheet, itemId) {
  let x0 = null, y0 = null, t0 = 0;
  const THRESH = 64, MAXY = 60, MINT = 480;
  const start = e => {
    const t = e.changedTouches ? e.changedTouches[0] : e;
    x0 = t.clientX; y0 = t.clientY; t0 = performance.now();
  };
  const end = e => {
    if (x0 === null) return;
    const t = e.changedTouches ? e.changedTouches[0] : e;
    const dx = t.clientX - x0, dy = t.clientY - y0, dt = performance.now() - t0;
    x0 = null;
    if (Math.abs(dx) >= THRESH && Math.abs(dy) <= MAXY && dt <= 2500) {
      sheet.classList.add(dx > 0 ? 'swipe-right' : 'swipe-left');
      setTimeout(() => { location.hash = '#/item/' + itemId; }, 260);
    }
  };
  sheet.addEventListener('touchstart', start, { passive: true });
  sheet.addEventListener('touchend', end, { passive: true });
  sheet.addEventListener('pointerdown', start);
  sheet.addEventListener('pointerup', end);
  const key = e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Escape') {
      sheet.classList.add(e.key === 'ArrowRight' ? 'swipe-right' : 'swipe-left');
      setTimeout(() => { location.hash = '#/item/' + itemId; }, 260);
    }
  };
  sheet.addEventListener('keydown', key);
  return () => {
    sheet.removeEventListener('touchstart', start);
    sheet.removeEventListener('touchend', end);
    sheet.removeEventListener('pointerdown', start);
    sheet.removeEventListener('pointerup', end);
    sheet.removeEventListener('keydown', key);
  };
}

// ---------- Curtain transition ----------
let navLock = false;
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#/"], a[href="#"]');
  if (!a || navLock) return;
  const href = a.getAttribute('href');
  if (href.startsWith('#/') || href === '#') {
    e.preventDefault();
    if (href === '#periods') {
      document.getElementById('periods')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (href === location.hash || (href === '#/' && !location.hash)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    navLock = true;
    curtain.classList.add('on');
    setTimeout(() => {
      if (href === '#/' && !location.hash) render();
      else location.hash = href;
      setTimeout(() => {
        curtain.classList.remove('on');
        navLock = false;
      }, 140);
    }, 460);
  }
});

window.addEventListener('hashchange', render);

// ---------- Navigation bar ----------
const navWrap = document.getElementById('nav-periods');
navWrap.innerHTML = PERIODS.map(p =>
  `<a href="#/period/${p.id}" data-pid="${p.id}" title="${p.years}">${p.num} · ${esc(p.name)}</a>`
).join('');

// ---------- Boot ----------
// Fresh visits always open on the Grand Hall. A shared/bookmarked link that
// still ends in "#/universe" (or a browser restoring last session) should
// not drop the visitor straight into the 3D hall — the Universe is reached
// through the Chronicle portal. In-page navigation to #/universe is untouched.
if (location.hash === '#/universe') {
  history.replaceState(null, '', location.pathname + location.search + '#/');
}
render();
// Entrance cover — the antechamber; a torch of light follows the hand,
// and a click parts the dark to reveal the Grand Hall already hung behind it.
try {
  mountCover();
} catch (err) { console.warn('Cover failed:', err); }
const loader = document.getElementById('loader');
const hideLoader = () => setTimeout(() => {
  loader.classList.add('off');
  setTimeout(() => loader.remove(), 700);
}, 500);
if (document.readyState === 'complete') hideLoader();
else window.addEventListener('load', hideLoader);
