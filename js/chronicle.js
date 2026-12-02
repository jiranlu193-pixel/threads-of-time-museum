// ============================================================
// The Chronicle — an interactive timeline & map room.
// A portolan-style chart of the places of making, a band of
// centuries, and a spiral gallery that turns through the
// whole collection.
// ============================================================

import { PERIODS } from './data.js';
import { attachSpiral } from './infinite-spiral.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ---- Places of making ----
const CITIES = [
  { id: 'constantinople', name: 'Constantinople', lon: 28.98, lat: 41.01, modern: 'Byzantium, the golden horn' },
  { id: 'rhineland', name: 'The Rhineland', lon: 7.0, lat: 50.9, modern: 'Imperial workshops of the West' },
  { id: 'london', name: 'London', lon: -0.12, lat: 51.5, modern: 'England' },
  { id: 'antwerp', name: 'Antwerp', lon: 4.4, lat: 51.22, modern: 'Flanders' },
  { id: 'paris', name: 'Paris', lon: 2.35, lat: 48.85, modern: 'France' },
  { id: 'rome', name: 'Rome', lon: 12.5, lat: 41.9, modern: 'The Papal States' },
  { id: 'toledo', name: 'Toledo', lon: -4.03, lat: 39.86, modern: 'Castile' },
  { id: 'lisbon', name: 'Lisbon', lon: -9.14, lat: 38.72, modern: 'Portugal' },
  { id: 'seville', name: 'Seville', lon: -5.98, lat: 37.39, modern: 'Andalusia' },
  { id: 'newworld', name: 'The New World', lon: -9.6, lat: 45.4, modern: 'Across the Atlantic' }
];

const ITEM_CITY = {
  m1: 'constantinople', m2: 'rhineland', m3: 'london',
  r1: 'antwerp', r2: 'paris', r3: 'toledo',
  b1: 'lisbon', b2: 'seville', b3: 'paris',
  g1: 'london', g2: 'london', g3: 'london',
  v1: 'london', v2: 'london', v3: 'rome',
  e1: 'paris', e2: 'paris', e3: 'london',
  a1: 'paris', a2: 'paris', a3: 'paris',
  d1: 'paris', d2: 'newworld', d3: 'paris'
};

// ---- Chronological order of the galleries ----
const CHRONO = [
  { id: 'medieval', t: 476 },
  { id: 'renaissance', t: 1400 },
  { id: 'baroque', t: 1600 },
  { id: 'georgian', t: 1714 },
  { id: 'victorian', t: 1837 },
  { id: 'artnouveau', t: 1890 },
  { id: 'edwardian', t: 1901 },
  { id: 'artdeco', t: 1920 }
];

// ---- Projection: lon -12..32 → x, lat 58..34 → y ----
const W = 920, H = 560;
const px = lon => 40 + ((lon + 12) / 44) * 840;
const py = lat => 30 + ((58 - lat) / 24) * 500;

function chartSVG() {
  // graticule
  let grid = '';
  for (let lon = -10; lon <= 30; lon += 5)
    grid += `<line x1="${px(lon)}" y1="30" x2="${px(lon)}" y2="530"/>`;
  for (let lat = 35; lat <= 55; lat += 5)
    grid += `<line x1="40" y1="${py(lat)}" x2="880" y2="${py(lat)}"/>`;

  // rhumb lines from the compass heart
  const cx = px(9), cy = py(47);
  let rhumbs = '';
  for (let a = 0; a < 16; a++) {
    const rad = (a * Math.PI) / 8;
    const dx = Math.cos(rad), dy = Math.sin(rad);
    const tX = Math.min(2000, Math.max(-2000,
      dx > 0 ? (880 - cx) / dx : dx < 0 ? (40 - cx) / dx : 2000));
    const tY = Math.min(2000, Math.max(-2000,
      dy > 0 ? (530 - cy) / dy : dy < 0 ? (30 - cy) / dy : 2000));
    const t = Math.min(Math.abs(tX), Math.abs(tY));
    rhumbs += `<line x1="${cx}" y1="${cy}" x2="${cx + dx * t}" y2="${cy + dy * t}"/>`;
  }

  const cities = CITIES.map(c => {
    const x = px(c.lon), y = py(c.lat);
    const anchor = x > 780 ? 'end' : 'start';
    const dx = x > 780 ? -14 : 14;
    return `<g class="city-dot" data-city="${c.id}" tabindex="0" role="button" aria-label="${esc(c.name)}">
      <circle class="city-halo" cx="${x}" cy="${y}" r="13"/>
      <circle class="city-core" cx="${x}" cy="${y}" r="4.5"/>
      <text class="city-label" x="${x + dx}" y="${y + 4}" text-anchor="${anchor}">${esc(c.name.toUpperCase())}</text>
    </g>`;
  }).join('');

  return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" aria-label="Chart of the places of making">
    <defs>
      <clipPath id="chartclip"><rect x="40" y="30" width="840" height="500"/></clipPath>
    </defs>
    <rect x="14" y="10" width="892" height="540" class="chart-outer"/>
    <rect x="40" y="30" width="840" height="500" class="chart-inner"/>
    <g class="chart-grid" clip-path="url(#chartclip)">${grid}</g>
    <g class="chart-rhumbs" clip-path="url(#chartclip)">${rhumbs}</g>
    <g class="chart-rose" transform="translate(${cx},${cy})">
      <circle r="34" class="rose-ring"/>
      <circle r="3" class="rose-heart"/>
      ${[0, 45, 90, 135, 180, 225, 270, 315].map(a => {
        const rad = (a * Math.PI) / 180;
        const L = a % 90 === 0 ? 46 : 26;
        return `<line x1="0" y1="0" x2="${Math.cos(rad) * L}" y2="${Math.sin(rad) * L}" class="${a % 90 === 0 ? 'rose-major' : 'rose-minor'}"/>`;
      }).join('')}
      <path d="M0,-58 L7,-8 L0,0 L-7,-8 Z" class="rose-north"/>
      <text x="0" y="-66" class="rose-n" text-anchor="middle">N</text>
    </g>
    <g class="chart-sea">
      <text x="130" y="95" class="sea-label">OCEANUS ATLANTICUS</text>
      <text x="470" y="505" class="sea-label">MARE NOSTRUM</text>
      <text x="810" y="300" class="sea-label" text-anchor="end">PONTUS EUXINUS</text>
      <text x="700" y="70" class="sea-label">MARE BALTICUM</text>
    </g>
    <g class="chart-lands">
      <text x="268" y="128" class="land-label">BRITANNIA</text>
      <text x="160" y="88" class="land-label">HIBERNIA</text>
      <text x="310" y="205" class="land-label">GALLIA</text>
      <text x="188" y="345" class="land-label">HISPANIA</text>
      <text x="545" y="322" class="land-label">ITALIA</text>
      <text x="440" y="160" class="land-label">GERMANIA</text>
      <text x="660" y="225" class="land-label">PANNONIA</text>
      <text x="770" y="395" class="land-label">GRAECIA</text>
    </g>
    <g class="chart-newworld">
      <path d="M60,268 q10,-9 20,0 q10,9 20,0 M63,268 l17,-14 l17,14 M70,254 l14,-11 M73,257 l0,-9 M79,255 l0,-8" class="ship"/>
      <text x="88" y="288" class="sea-label">TERRA NOVA</text>
    </g>
    ${cities}
  </svg>`;
}

function timelineHTML() {
  const nodes = CHRONO.map((c, i) => {
    const p = PERIODS.find(x => x.id === c.id);
    const left = (6 + (i * 88) / 7).toFixed(2);
    return `<a class="chron-node" href="#/period/${p.id}" style="left:${left}%">
      <span class="chron-dot"></span>
      <span class="chron-num">${p.num}</span>
      <span class="chron-name">${esc(p.name)}</span>
      <span class="chron-years">${p.years}</span>
    </a>`;
  }).join('');
  return `<div class="chron-band"><div class="chron-inner"><div class="chron-axis"></div>${nodes}</div></div>`;
}

export function viewChronicle() {
  return `
  <section class="chron-hero">
    <p class="crumbs"><a href="#/">Grand Hall</a><span>/</span><span>The Chronicle</span></p>
    <p class="period-mono-big">THE CHRONICLE</p>
    <h1 class="period-big">A Cartography of Adornment</h1>
    <p class="period-en-big">TEN PLACES OF MAKING · EIGHT CENTURIES · TWENTY-FOUR WORKS</p>
    <p class="period-desc">Where did each jewel come from? This room charts the collection across the map of Europe —
    from the golden horn of Constantinople to the ateliers of Paris — and down the band of centuries.
    Choose a city upon the chart, a century upon the band, or let the spiral turn the whole collection before your eyes.</p>
  </section>

  <section class="chron-map-wrap">
    <header class="section-head">
      <p class="section-mono">THE CHART</p>
      <h2 class="section-title">Places of Making</h2>
      <p class="section-note">Click a gilded point to gather its jewels</p>
    </header>
    <div class="chron-map">
      <div class="chart-frame">${chartSVG()}
        <a class="universe-portal" href="#/universe" aria-label="Enter the Jewelry Universe — immersive 3D hall">
          <span class="up-ico" aria-hidden="true">&#10022;</span>
          <span class="up-text">
            <span class="up-mono">NEW WING · IMMERSIVE 3D</span>
            <strong>The Jewelry Universe</strong>
            <em>Walk the misted hall of light and meet ten masterworks in the round</em>
          </span>
          <span class="up-arrow" aria-hidden="true">&#8594;</span>
        </a>
      </div>
      <aside class="chron-panel" id="chron-panel">
        <p class="panel-title">THE COLLECTION</p>
        <p class="panel-body">Twenty-four masterworks issue from ten centres of making. Select a city upon the chart —
        or a century below — and its jewels will gather here.</p>
        <button class="panel-reset" id="chron-reset" hidden>View the whole collection</button>
      </aside>
    </div>
  </section>

  <section class="chron-time-wrap">
    <header class="section-head">
      <p class="section-mono">THE BAND OF CENTURIES</p>
      <h2 class="section-title">From Reliquary to Skyscraper</h2>
      <p class="section-note">The eight galleries in their true chronological order — select a century to enter its room</p>
    </header>
    ${timelineHTML()}
  </section>

  <section class="chron-spiral-wrap">
    <header class="section-head">
      <p class="section-mono">THE SPIRAL</p>
      <h2 class="section-title">The Turning Collection</h2>
      <p class="section-note">It turns of its own accord · pause it with your hand · drag to travel · click a frame to meet its jewel</p>
    </header>
    <div class="chron-spiral" id="chron-spiral" aria-label="Spiral gallery of the collection"></div>
  </section>`;
}

export function mountChronicle() {
  const spiralRoot = document.getElementById('chron-spiral');
  const panel = document.getElementById('chron-panel');
  const resetBtn = document.getElementById('chron-reset');
  if (!spiralRoot) return () => {};

  const allItems = [];
  for (const p of PERIODS)
    for (const it of p.items)
      allItems.push({ ...it, periodName: p.name, periodNum: p.num });

  const spiralItems = list => list.map(it => ({
    src: it.img, href: '#/item/' + it.id, label: it.name, alt: it.name
  }));

  const touch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  let disposeSpiral = attachSpiral(spiralRoot, spiralItems(allItems), {
    animationMode: touch ? 'scroll' : 'all',
    speed: 0.5,
    radius: 200,
    cardWidth: 116,
    cardHeight: 148,
    verticalSpacing: 50,
    cardsPerTurn: 7,
    centerScale: 1.22,
    edgeBlur: 5
  });

  const panelDefault = () => {
    panel.innerHTML = `
      <p class="panel-title">THE COLLECTION</p>
      <p class="panel-body">Twenty-four masterworks issue from ten centres of making. Select a city upon the chart —
      or a century below — and its jewels will gather here.</p>
      <button class="panel-reset" id="chron-reset" hidden>View the whole collection</button>`;
  };

  const selectCity = id => {
    const city = CITIES.find(c => c.id === id);
    const items = allItems.filter(it => ITEM_CITY[it.id] === id);
    document.querySelectorAll('.city-dot').forEach(g =>
      g.classList.toggle('active', g.dataset.city === id));
    panel.innerHTML = `
      <p class="panel-title">${esc(city.name.toUpperCase())}</p>
      <p class="panel-sub">${esc(city.modern)} · ${items.length} ${items.length === 1 ? 'work' : 'works'}</p>
      <div class="panel-list">
        ${items.map(it => `
          <a class="panel-item" href="#/item/${it.id}">
            <img src="${it.img}" alt="${esc(it.name)}" loading="lazy">
            <span class="pi-text">
              <strong>${esc(it.name)}</strong>
              <em>${esc(it.date)} · Gallery ${it.periodNum}</em>
            </span>
          </a>`).join('')}
      </div>
      <button class="panel-reset" id="chron-reset">View the whole collection</button>`;
    panel.querySelector('#chron-reset').addEventListener('click', () => {
      panelDefault();
      bindReset();
      document.querySelectorAll('.city-dot').forEach(g => g.classList.remove('active'));
      disposeSpiral();
      disposeSpiral = attachSpiral(spiralRoot, spiralItems(allItems), {
        animationMode: touch ? 'scroll' : 'all', speed: 0.5, radius: 200,
        cardWidth: 116, cardHeight: 148, verticalSpacing: 50, cardsPerTurn: 7,
        centerScale: 1.22, edgeBlur: 5
      });
    });
    disposeSpiral();
    disposeSpiral = attachSpiral(spiralRoot, spiralItems(items), {
      animationMode: touch ? 'scroll' : 'all', speed: 0.42, radius: 170,
      cardWidth: 116, cardHeight: 148, verticalSpacing: 46, cardsPerTurn: 6,
      centerScale: 1.22, edgeBlur: 5
    });
  };

  const bindReset = () => {
    const b = panel.querySelector('#chron-reset');
    if (b) b.addEventListener('click', () => {
      panelDefault();
      bindReset();
      document.querySelectorAll('.city-dot').forEach(g => g.classList.remove('active'));
      disposeSpiral();
      disposeSpiral = attachSpiral(spiralRoot, spiralItems(allItems), {
        animationMode: touch ? 'scroll' : 'all', speed: 0.5, radius: 200,
        cardWidth: 116, cardHeight: 148, verticalSpacing: 50, cardsPerTurn: 7,
        centerScale: 1.22, edgeBlur: 5
      });
    });
  };
  bindReset();

  const onCityActivate = e => {
    const g = e.target.closest('.city-dot');
    if (!g) return;
    selectCity(g.dataset.city);
  };
  document.querySelector('.chart-frame')?.addEventListener('click', onCityActivate);
  document.querySelector('.chart-frame')?.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const g = e.target.closest('.city-dot');
    if (g) { e.preventDefault(); selectCity(g.dataset.city); }
  });

  return () => {
    disposeSpiral();
    document.querySelector('.chart-frame')?.removeEventListener('click', onCityActivate);
  };
}
