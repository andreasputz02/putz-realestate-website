import { FLOORS, PLANS, UNITS, unitById, fmtEur, fmtM2, fmtNum, fmtInt } from './data.js';
import { doorsFor, windowsFor } from './plan-logic.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const body = document.body;
const fmtN = fmtNum;
const roomsTxt = (u) => `${u.rooms} Zi`;

let scene = null;
let introDone = false;
let cinema = false;
let currentView = { name: 'hero' };
let currentFloor = -1;
let filter = 'all', sortKey = 'top', sortAsc = true;

/* ------------------------------------------------------------------ */
/* Statische Inhalte                                                   */
/* ------------------------------------------------------------------ */
(function fillStatics() {
  const areas = UNITS.map((u) => u.area);
  $('#m-size').textContent = `${Math.round(Math.min(...areas))} – ${Math.round(Math.max(...areas))} m²`;
  const free = UNITS.filter((u) => u.status === 'frei');
  $('#m-from').textContent = 'ab ' + fmtEur(Math.min(...free.map((u) => u.price)));
  const total = Math.round(UNITS.reduce((s, u) => s + u.area, 0));
  $('#f-area').dataset.count = total;

  // Buchstaben teilen
  $$('.split').forEach((el, j) => {
    const txt = el.textContent;
    el.textContent = '';
    [...txt].forEach((c, i) => {
      const s = document.createElement('span');
      s.className = 'ch'; s.textContent = c;
      s.style.transitionDelay = `${(j * 0.18 + i * 0.045).toFixed(3)}s`;
      el.appendChild(s);
    });
  });

  // Etagen-Leiste
  const rail = $('#fl-rail');
  [...FLOORS].reverse().forEach((F) => {
    const li = document.createElement('li');
    li.innerHTML = `<button data-f="${F.i}"><span>${F.short}</span><i></i></button>`;
    rail.appendChild(li);
  });
  rail.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    scrollToFloor(+b.dataset.f);
  });

  renderAvail();
  renderTable();
  $('#map').innerHTML = mapSVG();
})();

function scrollToFloor(fi) {
  const el = $('#etagen');
  const top = el.offsetTop + ((fi + 0.5) / FLOORS.length) * (el.offsetHeight - innerHeight);
  scrollTo({ top, behavior: 'smooth' });
}

/* ---------- Etagen-Panel ---------- */
function setFloor(fi) {
  if (fi === currentFloor) return;
  currentFloor = fi;
  const F = FLOORS[fi];
  const num = $('#fl-num');
  num.textContent = F.num;
  num.classList.remove('flip'); void num.offsetWidth; num.classList.add('flip');
  $('#fl-sub').textContent = fi === 0 ? 'Erdgeschoss' : fi === 5 ? 'Dachgeschoss' : 'Obergeschoss';
  $('#fl-name').textContent = F.name;
  $('#fl-text').textContent = F.text;
  const list = $('#fl-list');
  list.innerHTML = '';
  UNITS.filter((u) => u.floor === fi).forEach((u) => {
    const li = document.createElement('li');
    const sold = u.status === 'verkauft';
    li.innerHTML = `<button data-id="${u.id}">
      <span class="t">Top <em>${u.top}</em></span>
      <span class="d">${roomsTxt(u)} · ${fmtM2(u.area)}<br><span class="st ${u.status}">${u.status} · ${u.side}</span></span>
      <span class="p ${sold ? 'sold' : ''}">${fmtEur(u.price)}</span>
      <span class="ar">→</span></button>`;
    list.appendChild(li);
  });
  $$('#fl-rail button').forEach((b) => b.classList.toggle('on', +b.dataset.f === fi));
}
$('#fl-list').addEventListener('click', (e) => { const b = e.target.closest('button[data-id]'); if (b) openUnit(b.dataset.id); });
$('#fl-list').addEventListener('pointerover', (e) => { const b = e.target.closest('button[data-id]'); if (b && scene) scene.setHover(b.dataset.id); });
$('#fl-list').addEventListener('pointerleave', () => scene && !cinema && scene.setHover(null));

/* ---------- Verfügbarkeit ---------- */
function renderAvail() {
  const c = { verkauft: 0, reserviert: 0, frei: 0 };
  UNITS.forEach((u) => c[u.status]++);
  const n = UNITS.length;
  $('#avail').innerHTML = `
    <div class="avail-big">${c.verkauft + c.reserviert}<small>von ${n} platziert · vor Baubeginn</small></div>
    <div class="avail-bar">
      <i style="flex:${c.verkauft};background:var(--sold)"></i>
      <i style="flex:${c.reserviert};background:var(--res)"></i>
      <i style="flex:${c.frei};background:var(--free)"></i>
    </div>
    <div class="avail-legend">
      <span class="st verkauft">${c.verkauft} verkauft</span>
      <span class="st reserviert">${c.reserviert} reserviert</span>
      <span class="st frei">${c.frei} frei</span>
    </div>`;
}

/* ---------- Tabelle ---------- */
function renderTable() {
  let rows = UNITS.slice();
  if (filter === 'free') rows = rows.filter((u) => u.status === 'frei');
  else if (filter !== 'all') rows = rows.filter((u) => u.rooms === +filter);
  rows.sort((a, b) => (a[sortKey] - b[sortKey]) * (sortAsc ? 1 : -1));
  const tb = $('#tbody');
  tb.innerHTML = rows.map((u, i) => `
    <tr data-id="${u.id}" class="enter ${u.status === 'verkauft' ? 'is-sold' : ''}" style="animation-delay:${i * 0.03}s">
      <td class="top">${u.top}</td>
      <td>${FLOORS[u.floor].short} <span style="color:var(--mute)">· ${u.side}</span></td>
      <td>${u.rooms}</td>
      <td class="num">${fmtM2(u.area)}</td>
      <td class="num hide-s">${u.out ? `${fmtM2(u.out.area)} <span style="color:var(--mute)">${u.out.name}</span>` : '—'}</td>
      <td class="num price">${fmtEur(u.price)}</td>
      <td><span class="st ${u.status}">${u.status}</span></td>
      <td class="go">→</td>
    </tr>`).join('') || `<tr><td colspan="8" style="color:var(--mute)">Keine Wohnung passt zu diesem Filter.</td></tr>`;
  $$('.tops th[data-sort]').forEach((th) => {
    th.classList.toggle('sorted', th.dataset.sort === sortKey);
    th.classList.toggle('asc', th.dataset.sort === sortKey && sortAsc);
  });
}
$('#filters').addEventListener('click', (e) => {
  const b = e.target.closest('.chip'); if (!b) return;
  filter = b.dataset.f;
  $$('#filters .chip').forEach((c) => c.classList.toggle('on', c === b));
  renderTable();
});
$('.tops thead').addEventListener('click', (e) => {
  const th = e.target.closest('th[data-sort]'); if (!th) return;
  if (sortKey === th.dataset.sort) sortAsc = !sortAsc; else { sortKey = th.dataset.sort; sortAsc = true; }
  renderTable();
});
$('#tbody').addEventListener('click', (e) => { const tr = e.target.closest('tr[data-id]'); if (tr) openUnit(tr.dataset.id); });

/* ------------------------------------------------------------------ */
/* Grundriss                                                           */
/* ------------------------------------------------------------------ */
function drawPlan(u) {
  const svg = $('#plan');
  const P = PLANS[u.planKey];
  const { W, D } = P;
  const out = P.out;
  const H = out ? Math.max(D, out[2] + out[4]) : D;
  const pad = 1.4;
  svg.setAttribute('viewBox', `${-pad} ${-pad} ${W + pad * 2} ${H + pad * 2 + 0.6}`);
  let k = 0;
  const dl = () => `style="--d:${Math.min(1.1, (k++) * 0.035).toFixed(3)}s"`;
  const L = [];
  L.push(`<defs><pattern id="hatch" width=".32" height=".32" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width=".32" height=".32" fill="#ece3cf"/><line x1="0" y1="0" x2="0" y2=".32" stroke="#c7b58f" stroke-width=".05"/></pattern></defs>`);

  if (out) {
    const [n, ox, oy, ow, oh] = out;
    L.push(`<rect class="out-fill" x="${ox}" y="${oy}" width="${ow}" height="${oh}"/>`);
    L.push(`<rect class="ln" pathLength="1" ${dl()} x="${ox}" y="${oy}" width="${ow}" height="${oh}" stroke-width=".05"/>`);
  }
  for (const r of P.rooms) L.push(`<rect class="room-fill" x="${r[1]}" y="${r[2]}" width="${r[3]}" height="${r[4]}"/>`);
  for (const r of P.rooms) L.push(`<rect class="ln" pathLength="1" ${dl()} x="${r[1]}" y="${r[2]}" width="${r[3]}" height="${r[4]}" stroke-width=".11"/>`);
  L.push(`<rect class="ln" pathLength="1" ${dl()} x="0" y="0" width="${W}" height="${D}" stroke-width=".3"/>`);

  // Türen
  const doors = doorsFor(P);
  for (const d of doors) {
    const w = d.w;
    if (d.o === 'h') {
      L.push(`<line class="gap" x1="${d.a}" y1="${d.at}" x2="${d.a + w}" y2="${d.at}" stroke-width="${d.entry ? 0.34 : 0.15}"/>`);
      if (!d.open) {
        const y2 = d.at + d.dir * w;
        L.push(`<path class="ln furn" pathLength="1" ${dl()} stroke-width=".035" d="M${d.a} ${d.at} L${d.a} ${y2} A${w} ${w} 0 0 ${d.dir > 0 ? 0 : 1} ${d.a + w} ${d.at}"/>`);
      }
    } else {
      L.push(`<line class="gap" x1="${d.at}" y1="${d.a}" x2="${d.at}" y2="${d.a + w}" stroke-width="${d.entry ? 0.34 : 0.15}"/>`);
      if (!d.open) {
        const x2 = d.at + d.dir * w;
        L.push(`<path class="ln furn" pathLength="1" ${dl()} stroke-width=".035" d="M${d.at} ${d.a} L${x2} ${d.a} A${w} ${w} 0 0 ${d.dir > 0 ? 1 : 0} ${d.at} ${d.a + w}"/>`);
      }
    }
  }
  // Eingangspfeil
  const entry = doors.find((d) => d.entry);
  if (entry) {
    const ex = entry.o === 'h' ? entry.a + 0.5 : -0.75, ey = entry.o === 'h' ? -0.75 : entry.a + 0.5;
    L.push(`<circle class="acc" cx="${ex}" cy="${ey}" r=".22"/>`);
  }

  // Fenster
  for (const { o, at, c, wl } of windowsFor(P)) {
    if (o === 'h') {
      L.push(`<rect class="win" x="${c - wl / 2}" y="${at - 0.15}" width="${wl}" height=".3" stroke-width=".03"/><line x1="${c - wl / 2}" y1="${at}" x2="${c + wl / 2}" y2="${at}" stroke="#0b0c10" stroke-width=".03"/>`);
    } else {
      L.push(`<rect class="win" x="${at - 0.15}" y="${c - wl / 2}" width=".3" height="${wl}" stroke-width=".03"/><line x1="${at}" y1="${c - wl / 2}" x2="${at}" y2="${c + wl / 2}" stroke="#0b0c10" stroke-width=".03"/>`);
    }
  }

  // Möbel
  const F = (s) => L.push(s.replace(/<(rect|circle|ellipse|line|path)/g, `<$1 class="ln furn" pathLength="1" ${dl()} stroke-width=".035"`));
  for (const r of P.rooms) {
    const [, x, y, w, h, kind] = r;
    if (kind === 'living') {
      const kw = Math.min(3.4, w - 0.8);
      F(`<rect x="${x + 0.15}" y="${y + 0.15}" width="${kw}" height=".62"/>`);
      F(`<circle cx="${x + 0.15 + kw * 0.7}" cy="${y + 0.46}" r=".18"/>`);
      const tx = x + w * 0.28, ty = y + h * 0.45;
      F(`<rect x="${tx - 0.8}" y="${ty - 0.45}" width="1.6" height=".9" rx=".08"/>`);
      for (const dx of [-0.45, 0.45]) { F(`<circle cx="${tx + dx}" cy="${ty - 0.7}" r=".2"/>`); F(`<circle cx="${tx + dx}" cy="${ty + 0.7}" r=".2"/>`); }
      const sx = x + w - 2.6, sy = y + h - 1.25;
      F(`<rect x="${sx}" y="${sy}" width="2.3" height=".9" rx=".12"/>`);
      F(`<line x1="${sx}" y1="${sy + 0.68}" x2="${sx + 2.3}" y2="${sy + 0.68}"/>`);
      F(`<rect x="${sx + 0.65}" y="${sy - 0.85}" width="1" height=".55" rx=".06"/>`);
    } else if (kind === 'bed2' && h > 2.4) {
      const bx = x + w / 2 - 0.8, by = y + 0.18;
      F(`<rect x="${bx}" y="${by}" width="1.6" height="2" rx=".05"/>`);
      F(`<rect x="${bx + 0.12}" y="${by + 0.12}" width=".6" height=".34" rx=".08"/>`);
      F(`<rect x="${bx + 0.88}" y="${by + 0.12}" width=".6" height=".34" rx=".08"/>`);
      F(`<line x1="${bx}" y1="${by + 0.7}" x2="${bx + 1.6}" y2="${by + 0.7}"/>`);
    } else if (kind === 'bed1' && h > 2.4) {
      F(`<rect x="${x + 0.15}" y="${y + 0.18}" width=".95" height="2" rx=".05"/>`);
      F(`<rect x="${x + 0.27}" y="${y + 0.3}" width=".7" height=".32" rx=".08"/>`);
      if (w > 2.6) F(`<rect x="${x + w - 1.4}" y="${y + h - 0.78}" width="1.2" height=".6"/>`);
    } else if (kind === 'bath') {
      F(`<rect x="${x + 0.12}" y="${y + 0.12}" width=".78" height="${Math.min(1.7, h - 0.3)}" rx=".2"/>`);
      F(`<circle cx="${x + w - 0.45}" cy="${y + 0.42}" r=".22"/>`);
    } else if (kind === 'wc') {
      F(`<ellipse cx="${x + w / 2}" cy="${y + 0.45}" rx=".2" ry=".28"/>`);
    } else if (kind === 'store') {
      F(`<line x1="${x + 0.1}" y1="${y + 0.5}" x2="${x + w - 0.1}" y2="${y + 0.5}"/>`);
    } else if (kind === 'hall' && w > 1.8 && h > 1.8) {
      F(`<rect x="${x + 0.12}" y="${y + 0.5}" width=".6" height="${Math.min(1.6, h - 0.7)}"/>`);
    }
  }

  // Beschriftung
  for (const r of P.rooms) {
    const [n, x, y, w, h] = r;
    let fs = w < 2 || h < 1.8 ? 0.22 : 0.32;
    let name = n;
    const fits = (t, f) => t.length * f * 0.58 < w - 0.25;
    if (!fits(name, fs)) name = n.replace('Abstellraum', 'Abstell.').replace('Schrankraum', 'Schrank').replace('Wohnen / Essen / Kochen', 'Wohnen / Essen');
    while (!fits(name, fs) && fs > 0.18) fs -= 0.02;
    const kind = r[5];
    let cx = x + w / 2, cy = y + h / 2;
    if (kind === 'living') { cx = x + w * 0.3; cy = y + h * 0.72; }
    else if (kind === 'bath') { cx = x + 0.9 + (w - 0.9) / 2; cy = y + h * 0.62; }
    else if (kind === 'hall' || kind === 'wc' || kind === 'store') cy = y + h * 0.64;
    else if (kind.startsWith('bed')) cy = y + Math.min(h - 0.6, 2.75);
    if (kind === 'bed1' && w > 2.2) cx = x + 1.1 + (w - 1.1) / 2;
    L.push(`<text class="lbl" x="${cx}" y="${cy}" text-anchor="middle" font-size="${fs}">${name}</text>`);
    L.push(`<text class="lbl-a" x="${cx}" y="${cy + fs * 1.15}" text-anchor="middle" font-size="${fs * 0.8}">${fmtN(w * h, 2)} m²</text>`);
  }
  if (out) {
    const [n, ox, oy, ow, oh] = out;
    L.push(`<text class="lbl" x="${ox + ow / 2}" y="${oy + oh / 2}" text-anchor="middle" font-size=".32">${n}</text>`);
    L.push(`<text class="lbl-a" x="${ox + ow / 2}" y="${oy + oh / 2 + 0.37}" text-anchor="middle" font-size=".26">${fmtN(ow * oh, 2)} m²</text>`);
  }
  // Maßstab + Nordpfeil
  const sy = H + 0.95;
  L.push(`<g class="lbl-a"><line x1="0" y1="${sy}" x2="2" y2="${sy}" stroke="#0b0c10" stroke-width=".05"/>
    <rect x="0" y="${sy - 0.06}" width="1" height=".12" fill="#0b0c10"/>
    <rect x="1" y="${sy - 0.06}" width="1" height=".12" fill="none" stroke="#0b0c10" stroke-width=".03"/>
    <text x="0" y="${sy + 0.42}" font-size=".24">0</text><text x="1" y="${sy + 0.42}" font-size=".24" text-anchor="middle">1</text><text x="2" y="${sy + 0.42}" font-size=".24" text-anchor="middle">2 m</text></g>`);
  L.push(`<g class="lbl-a" transform="translate(${W + 0.6} ${-0.6})"><circle r=".42" fill="none" stroke="#0b0c10" stroke-width=".03"/><path d="M0 -.32 L.14 .18 L0 .08 L-.14 .18Z" fill="#0b0c10"/><text y="-.55" font-size=".22" text-anchor="middle">N</text></g>`);

  svg.innerHTML = L.join('');
  svg.classList.remove('draw');
  void svg.getBoundingClientRect();
  requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.add('draw')));
  $('#u-scale').textContent = `${fmtN(u.area)} m² Wohnfläche`;
}

/* ------------------------------------------------------------------ */
/* Wohnungs-Overlay                                                    */
/* ------------------------------------------------------------------ */
const unitEl = $('#unit');
let openId = null, busy = false;

function fillUnit(u) {
  openId = u.id;
  const F = FLOORS[u.floor];
  $('#u-crumb').textContent = `Stadlauer Hof · ${F.short} · ${u.side}`;
  $('#u-title').innerHTML = `Top <em>${u.top}</em>`;
  $('#u-status').innerHTML = `<span class="st ${u.status}">${u.status}</span>`;
  const pe = $('#u-price');
  pe.textContent = fmtEur(u.price);
  pe.classList.toggle('sold', u.status === 'verkauft');
  $('#u-per').textContent = `${fmtEur(u.perM2)} / m² Wohnfläche`;
  const data = [
    ['Wohnfläche', fmtM2(u.area)],
    ['Zimmer', u.rooms],
    [u.out ? u.out.name : 'Freifläche', u.out ? fmtM2(u.out.area) : '—'],
    ['Geschoss', F.name],
    ['Ausrichtung', u.orient],
    ['Betriebskosten', `ca. ${fmtEur(u.bk)} / Monat`],
    ['Raumhöhe', u.floor === 1 ? '3,10 m' : u.floor === 5 ? 'bis 3,40 m' : '2,85 m'],
    ['Energie', 'HWB 24 · Klasse A'],
  ];
  $('#u-data').innerHTML = data.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  const P = PLANS[u.planKey];
  $('#u-rooms').innerHTML = P.rooms.map((r) => `<tr><td>${r[0]}</td><td>${fmtN(r[3] * r[4], 2)} m²</td></tr>`).join('')
    + (u.out ? `<tr><td>${u.out.name}</td><td>${fmtN(u.out.area, 2)} m²</td></tr>` : '')
    + `<tr class="sum"><td>Wohnfläche gesamt</td><td>${fmtN(u.area, 2)} m²</td></tr>`;
  $('#u-req span').textContent = u.status === 'verkauft' ? 'Ähnliche Wohnung anfragen' : 'Exposé anfordern';
  drawPlan(u);
  unitEl.classList.remove('shown'); void unitEl.offsetWidth; unitEl.classList.add('shown');
}

/* ---------- 3D-Rundgang ---------- */
const tourEl = $('#tour');
let tour = null, tourOpen = false, detailsOpen = false;
async function getTour() {
  if (tour) return tour;
  const { createTour } = await import('./tour.js');
  tour = createTour($('#tour-gl'), {
    onRoom: (name, i) => {
      $('#t-room').textContent = name;
      document.querySelectorAll('#t-map .rm').forEach((el) => el.classList.toggle('on', +el.dataset.i === i));
    },
    onCamera: (x, z, yaw) => {
      const m = document.getElementById('t-me');
      if (m) m.setAttribute('transform', `translate(${x.toFixed(2)} ${z.toFixed(2)}) rotate(${(-yaw * 180 / Math.PI).toFixed(1)})`);
    },
    onInteract: () => $('#t-hint').classList.add('gone'),
  });
  return tour;
}
function fillTour(u) {
  openId = u.id;
  const F = FLOORS[u.floor];
  $('#t-crumb').textContent = `Stadlauer Hof · Top ${u.top} · ${F.short} · ${u.side}`;
  $('#t-top').textContent = u.top;
  $('#t-status').innerHTML = `<span class="st ${u.status}">${u.status}</span>`;
  $('#t-data').textContent = `${u.rooms} Zimmer · ${fmtM2(u.area)}${u.out ? ' · ' + u.out.name + ' ' + fmtM2(u.out.area) : ''}`;
  const pe = $('#t-price'); pe.textContent = fmtEur(u.price); pe.classList.toggle('sold', u.status === 'verkauft');
  const P = PLANS[u.planKey];
  const H = P.out ? Math.max(P.D, P.out[2] + P.out[4]) : P.D;
  const rooms = P.rooms.map((r, i) => `<g class="rm" data-i="${i}"><rect x="${r[1]}" y="${r[2]}" width="${r[3]}" height="${r[4]}"/><text x="${r[1] + r[3] / 2}" y="${r[2] + r[4] / 2 + 0.12}">${r[3] < 2 ? '' : r[0].split(' ')[0]}</text></g>`).join('');
  const out = P.out ? `<g class="rm out" data-i="-1"><rect x="${P.out[1]}" y="${P.out[2]}" width="${P.out[3]}" height="${P.out[4]}"/><text x="${P.out[1] + P.out[3] / 2}" y="${P.out[2] + P.out[4] / 2 + 0.12}">${P.out[0]}</text></g>` : '';
  $('#t-map').innerHTML = `<svg viewBox="-0.4 -0.4 ${P.W + 0.8} ${H + 0.8}">${out}${rooms}<rect class="outline" x="0" y="0" width="${P.W}" height="${P.D}"/><g id="t-me"><path d="M0 0 L-1.1 -2.2 A2.4 2.4 0 0 1 1.1 -2.2Z" class="cone"/><circle r=".32" class="dot"/></g></svg>`;
}
$('#t-map').addEventListener('click', (e) => { const g = e.target.closest('.rm'); if (g && tour) tour.goRoom(+g.dataset.i); });

function showTour(u) {
  fillTour(u);
  $('#t-hint').classList.remove('gone');
  tourEl.classList.add('open', 'loading');
  tourEl.setAttribute('aria-hidden', 'false');
  tourOpen = true;
  getTour().then((T) => { T.open(u); requestAnimationFrame(() => tourEl.classList.remove('loading')); })
    .catch((err) => { console.error('Rundgang nicht verfügbar', err); tourEl.classList.remove('open', 'loading'); tourOpen = false; showDetails(u); });
}

function openUnit(id) {
  if (busy || !introDone) return;
  const u = unitById(id);
  if (!u) return;
  busy = true; cinema = true;
  setCursor(false);
  body.classList.add('cinema', 'is-locked');
  getTour().catch(() => {});
  if (!scene) { showTour(u); busy = false; return; }
  scene.setPaused(false);
  scene.setHover(id);
  let shown = false;
  scene.flyToUnit(u, (p) => {
    if (p > 0.72 && !shown) {
      shown = true;
      const fl = $('#flash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go');
      setTimeout(() => showTour(u), 160);
    }
  }, () => {
    setTimeout(() => { scene.setPaused(true); busy = false; }, 1100);
  });
}

function showDetails(u) {
  fillUnit(u);
  detailsOpen = true;
  unitEl.classList.toggle('from-tour', tourOpen);
  $('#u-close span').textContent = tourOpen ? 'Zurück zum Rundgang' : 'Zurück zum Haus';
  unitEl.classList.add('open'); unitEl.setAttribute('aria-hidden', 'false');
  body.classList.add('on-paper');
}
function hideDetails() {
  detailsOpen = false;
  body.classList.remove('on-paper');
  unitEl.classList.remove('open', 'shown'); unitEl.setAttribute('aria-hidden', 'true');
}

function closeUnit() {
  if (busy || !openId) return;
  if (detailsOpen && tourOpen) { hideDetails(); return; }
  busy = true;
  const u = unitById(openId);
  if (detailsOpen) hideDetails();
  if (scene) { scene.setPaused(false); scene.jumpToUnit(u); }
  tourEl.classList.remove('open'); tourEl.setAttribute('aria-hidden', 'true');
  setTimeout(() => { if (tour) tour.stop(); }, 900);
  tourOpen = false;
  setTimeout(() => {
    body.classList.remove('cinema', 'is-locked');
    cinema = false;
    if (!scene) { busy = false; openId = null; return; }
    scene.setHover(null);
    scene.setView(currentView);
    scene.release(() => { busy = false; openId = null; updateScroll(); });
  }, 700);
}

function stepUnit(dir) {
  if (!openId || busy) return;
  const i = UNITS.findIndex((u) => u.id === openId);
  const n = UNITS[(i + dir + UNITS.length) % UNITS.length];
  if (tourOpen) {
    tourEl.classList.add('switching');
    setTimeout(() => {
      fillTour(n); if (tour) tour.open(n); if (detailsOpen) fillUnit(n);
      setTimeout(() => tourEl.classList.remove('switching'), 120);
    }, 350);
  } else fillUnit(n);
  unitEl.scrollTo({ top: 0, behavior: 'smooth' });
}
$('#u-close').addEventListener('click', closeUnit);
$('#u-prev').addEventListener('click', () => stepUnit(-1));
$('#u-next').addEventListener('click', () => stepUnit(1));
$('#t-close').addEventListener('click', () => { if (detailsOpen) hideDetails(); closeUnit(); });
$('#t-prev').addEventListener('click', () => stepUnit(-1));
$('#t-next').addEventListener('click', () => stepUnit(1));
$('#t-details').addEventListener('click', () => showDetails(unitById(openId)));
$('#t-req').addEventListener('click', () => toast(`Demo: Die Anfrage zu Top ${unitById(openId).top} ginge jetzt direkt an PUTZ Real Estate.`));
$('#u-req').addEventListener('click', () => toast(`Demo: Die Anfrage zu Top ${unitById(openId).top} ginge jetzt direkt an PUTZ Real Estate.`));
$('#u-view').addEventListener('click', () => toast('Demo: Hier wählt der Interessent einen Besichtigungstermin.'));
addEventListener('keydown', (e) => {
  if (!openId) return;
  if (e.key === 'Escape') closeUnit();
  if (!tourOpen && e.key === 'ArrowRight') stepUnit(1);
  if (!tourOpen && e.key === 'ArrowLeft') stepUnit(-1);
});

let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3400);
}

/* ------------------------------------------------------------------ */
/* Scroll → Kamera                                                     */
/* ------------------------------------------------------------------ */
const floorsEl = $('#etagen'), solidEl = $('.solid');
let ticking = false;
function updateScroll() {
  ticking = false;
  const vh = innerHeight, r = floorsEl.getBoundingClientRect();
  let v;
  if (r.top > vh * 0.45) { v = { name: 'hero' }; setFloor(0); }
  else if (r.bottom > vh * 0.6) {
    const p = clamp(-r.top / (r.height - vh), 0, 0.9999);
    const fi = Math.floor(p * FLOORS.length);
    setFloor(fi);
    v = { name: 'floors', floor: fi };
  } else v = { name: 'wide' };
  currentView = v;
  if (!scene || cinema) return;
  scene.setView(v);
  const covered = solidEl.getBoundingClientRect().top < -40;
  scene.setPaused(covered && !scene.isBusy());
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(updateScroll); } }, { passive: true });

/* ---------- Reveal + Zähler ---------- */
const io = new IntersectionObserver((ents) => {
  ents.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    e.target.querySelectorAll('[data-count]').forEach(countUp);
    if (e.target.matches('[data-count]')) countUp(e.target);
    io.unobserve(e.target);
  });
}, { threshold: 0.15 });
$$('.rv').forEach((el) => io.observe(el));
const lightIO = new IntersectionObserver((ents) => ents.forEach((e) => body.classList.toggle('on-light', e.isIntersecting)), { rootMargin: '0px 0px -92% 0px' });
lightIO.observe($('#bautraeger'));
function countUp(el) {
  if (el.dataset.done) return; el.dataset.done = 1;
  const to = +el.dataset.count, t0 = performance.now(), dur = 1400;
  const step = (now) => {
    const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
    el.textContent = fmtInt(to * e);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- Cursor + 3D-Hover ---------- */
const cur = $('#cursor'), curLbl = $('#cursor-label');
let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
function setCursor(on, label = '') {
  cur.classList.toggle('big', on);
  if (label) curLbl.textContent = label;
}
(function curLoop() {
  cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
  cur.style.transform = `translate(${cx}px, ${cy}px)`;
  requestAnimationFrame(curLoop);
})();
const canvas = $('#gl');
let hover3d = null;
addEventListener('pointermove', (e) => {
  tx = e.clientX; ty = e.clientY;
  if (!scene) return;
  scene.setMouse((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  if (cinema || !introDone) return;
  const over = e.target === canvas && currentView.name !== 'wide';
  const id = over ? scene.pick(e.clientX, e.clientY) : null;
  if (id !== hover3d) {
    hover3d = id;
    if (!e.target.closest('#fl-list')) scene.setHover(id);
    if (id) {
      const u = unitById(id);
      setCursor(true, `Top ${u.top} · ${u.rooms} Zi · ${fmtM2(u.area)}${u.status !== 'frei' ? ' · ' + u.status : ''}`);
    } else setCursor(false);
  }
  if (!id) {
    const row = e.target.closest('#tbody tr[data-id], #fl-list button');
    if (row) setCursor(true, 'Ansehen'); else if (!hover3d) setCursor(false);
  }
  canvas.style.cursor = id ? 'pointer' : '';
}, { passive: true });
canvas.addEventListener('click', (e) => {
  if (!scene || cinema) return;
  const id = scene.pick(e.clientX, e.clientY);
  if (id && currentView.name !== 'wide') openUnit(id);
});

/* ------------------------------------------------------------------ */
/* Start                                                               */
/* ------------------------------------------------------------------ */
const ldNum = $('#ld-num'), ldBar = $('#ld-bar');
let ldP = 0, ldTarget = 30;
const ldTick = setInterval(() => {
  ldP += (ldTarget - ldP) * 0.12 + 0.3;
  ldP = Math.min(ldP, ldTarget);
  ldNum.textContent = String(Math.floor(ldP)).padStart(2, '0');
  ldBar.style.transform = `scaleX(${ldP / 100})`;
}, 30);

function finishIntro() {
  if (introDone) return;
  introDone = true;
  setTimeout(() => import('./tour.js').catch(() => {}), 1500);
  body.classList.add('ready');
  body.classList.remove('is-loading');
  updateScroll();
}

async function boot() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  setFloor(0);
  try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]); } catch (_) {}
  ldTarget = 70;
  await new Promise((r) => setTimeout(r, 350));
  try {
    const { createScene } = await import('./scene.js');
    scene = createScene(canvas);
  } catch (err) {
    console.error('3D nicht verfügbar', err);
    scene = null;
  }
  ldTarget = 100;
  await new Promise((r) => setTimeout(r, 650));
  clearInterval(ldTick);
  ldNum.textContent = '100'; ldBar.style.transform = 'scaleX(1)';
  $('#loader').classList.add('out');
  if (!scene) { finishIntro(); return; }
  scene.setView({ name: 'hero' });
  scene.startIntro(finishIntro);
  setTimeout(() => body.classList.add('ready'), 4300);
  const skip = () => { if (!introDone) { scene.skipIntro(); } };
  addEventListener('wheel', skip, { once: true, passive: true });
  addEventListener('touchstart', skip, { once: true, passive: true });
  addEventListener('keydown', skip, { once: true });
}
boot();

/* ------------------------------------------------------------------ */
/* Lageplan (schematisch)                                              */
/* ------------------------------------------------------------------ */
function mapSVG() {
  const st = (x, y, c) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#0f1016" stroke="${c}" stroke-width="2.5"/>`;
  const lbl = (x, y, t, a = 'start', c = '#8d8a82', s = 10) => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}" font-family="JetBrains Mono, monospace" font-size="${s}" letter-spacing="1.5">${t}</text>`;
  let grid = '';
  for (let i = 0; i <= 600; i += 40) grid += `<line x1="${i}" y1="0" x2="${i}" y2="480" stroke="#ffffff" stroke-opacity=".035"/>`;
  for (let i = 0; i <= 480; i += 40) grid += `<line x1="0" y1="${i}" x2="600" y2="${i}" stroke="#ffffff" stroke-opacity=".035"/>`;
  return `<svg viewBox="0 0 600 480" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schematischer Lageplan Stadlau">
  ${grid}
  <path d="M430,300 C470,330 520,350 560,400 C590,440 520,470 470,440 C420,410 400,350 430,300Z" fill="#1d2e21"/>
  <path d="M-20,152 C150,232 300,302 620,442" stroke="#24344d" stroke-width="34" fill="none"/>
  <path d="M-20,112 C150,192 300,262 620,402" stroke="#24344d" stroke-width="12" fill="none"/>
  <path d="M-20,130 C150,210 300,280 620,420" stroke="#1d2e21" stroke-width="10" fill="none" opacity=".8"/>
  <path d="M60,30 C120,50 140,104 190,116 C232,126 252,150 238,180" stroke="#24344d" stroke-width="13" fill="none" stroke-linecap="round"/>
  <g stroke="#ffffff" stroke-opacity=".08" stroke-width="2" fill="none">
    <path d="M200,10 L330,300 L360,470"/><path d="M0,250 L600,120"/><path d="M260,0 L600,260"/><path d="M380,0 L420,470"/>
  </g>
  <path d="M215,440 L330,300 L450,160 L520,60" stroke="#8d8a82" stroke-width="2" stroke-dasharray="2 6" fill="none"/>
  <path d="M30,330 L110,218 L140,184 L172,148 L215,95 L238,62 L262,22" stroke="#e3000f" stroke-width="5" fill="none" stroke-linejoin="round"/>
  ${st(110, 218, '#e3000f')}${st(140, 184, '#e3000f')}${st(172, 148, '#e3000f')}${st(215, 95, '#e3000f')}${st(238, 62, '#e3000f')}
  <path d="M150,430 L205,378 L258,334 L330,300 L400,280 L470,250 L540,214 L615,176" stroke="#a862a4" stroke-width="5" fill="none" stroke-linejoin="round"/>
  ${st(205, 378, '#a862a4')}${st(258, 334, '#a862a4')}${st(330, 300, '#a862a4')}${st(400, 280, '#a862a4')}${st(470, 250, '#a862a4')}${st(540, 214, '#a862a4')}
  <path class="route" d="M368,262 L352,284 L330,300" stroke="#f6dc7e" stroke-width="2.5" fill="none"/>
  <circle class="pulse" cx="368" cy="262" r="9" fill="#f6dc7e" opacity=".5"/>
  <circle cx="368" cy="262" r="8" fill="#f6dc7e" stroke="#0b0c10" stroke-width="3"/>
  <g transform="translate(382 226)"><rect width="128" height="30" rx="15" fill="#f6dc7e"/><text x="64" y="20" text-anchor="middle" font-family="Bodoni Moda, serif" font-style="italic" font-size="15" fill="#0b0c10">Stadlauer Hof</text></g>
  ${lbl(226, 100, 'KAGRAN')}${lbl(206, 112, 'DONAUZENTRUM', 'end', '#6b6860', 8)}
  ${lbl(318, 322, 'U2 STADLAU', 'end', '#d6c2d5')}
  ${lbl(84, 26, 'ALTE DONAU', 'start', '#6f86a8')}
  ${lbl(470, 386, 'LOBAU', 'middle', '#6f9a72')}
  ${lbl(548, 204, 'ASPERN', 'start')}
  ${lbl(410, 270, 'HARDEGGASSE', 'start', '#6b6860', 8)}
  <text x="150" y="250" fill="#6f86a8" font-family="JetBrains Mono, monospace" font-size="11" letter-spacing="6" transform="rotate(25 150 250)">DONAU</text>
  ${lbl(22, 466, '↙ CITY · 20 MIN', 'start', '#f6dc7e')}
  <g transform="translate(566 34)"><circle r="16" fill="none" stroke="#8d8a82"/><path d="M0 -11 L5 6 L0 2 L-5 6Z" fill="#f4f1ea"/></g>
  ${lbl(592, 466, 'SCHEMATISCH', 'end', '#4d4b46', 8)}
</svg>`;
}
