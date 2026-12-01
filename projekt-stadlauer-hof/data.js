// Stadlauer Hof — fiktives Beispielprojekt. Alle Werte erfunden.

export const FLOORS = [
  { i: 0, short: 'EG', num: 'EG', name: 'Erdgeschoss', y0: 0, h: 4.0,
    text: 'Gartenwohnungen zum ruhigen Hof, ein Atelier zur Straße. Man betritt das Haus durch das Rundbogenportal.' },
  { i: 1, short: '1. OG', num: '1', name: 'Erstes Obergeschoss', y0: 4.0, h: 3.2,
    text: 'Die Beletage. 3,10 m Raumhöhe, Fenster mit Dreiecksgiebeln und der Balkon über dem Portal.' },
  { i: 2, short: '2. OG', num: '2', name: 'Zweites Obergeschoss', y0: 7.2, h: 3.2,
    text: 'Vier Wohnungen, Balkone zum Hof. Zur Straße gerade Verdachungen über jedem Fenster.' },
  { i: 3, short: '3. OG', num: '3', name: 'Drittes Obergeschoss', y0: 10.4, h: 3.2,
    text: 'Über den Kronen der Straßenbäume. Ab hier sieht man an klaren Tagen den Bisamberg.' },
  { i: 4, short: '4. OG', num: '4', name: 'Viertes Obergeschoss', y0: 13.6, h: 3.2,
    text: 'Das letzte Geschoss unter dem Hauptgesims. Viel Licht, wenig Nachbarn.' },
  { i: 5, short: 'DG', num: 'DG', name: 'Dachgeschoss', y0: 17.8, h: 3.2,
    text: 'Zwei Penthäuser aus Glas und Stahl, zurückgesetzt hinter der Attika. Terrassen auf beiden Seiten.' },
];

// Grundriss-Vorlagen in Metern. y = 0 ist die Gangseite, y = D die Fassade.
// Räume: [Name, x, y, b, t, Art]
export const PLANS = {
  T2: {
    W: 9, D: 6.4, ext: { bottom: true },
    rooms: [
      ['Vorraum', 0, 0, 2.6, 2.2, 'hall'],
      ['Bad', 2.6, 0, 2.8, 2.2, 'bath'],
      ['WC', 5.4, 0, 1.6, 2.2, 'wc'],
      ['Abstellraum', 7.0, 0, 2.0, 2.2, 'store'],
      ['Wohnen / Kochen', 0, 2.2, 5.4, 4.2, 'living'],
      ['Schlafen', 5.4, 2.2, 3.6, 4.2, 'bed2'],
    ],
    out: ['Balkon', 0.6, 6.4, 4.2, 1.6],
  },
  T3: {
    W: 11, D: 7, ext: { bottom: true },
    rooms: [
      ['Vorraum', 0, 0, 3.0, 2.6, 'hall'],
      ['Bad', 3.0, 0, 2.6, 2.6, 'bath'],
      ['WC', 5.6, 0, 1.5, 2.6, 'wc'],
      ['Abstellraum', 7.1, 0, 1.5, 2.6, 'store'],
      ['Schrankraum', 8.6, 0, 2.4, 2.6, 'store'],
      ['Wohnen / Kochen', 0, 2.6, 5.2, 4.4, 'living'],
      ['Zimmer', 5.2, 2.6, 3.0, 4.4, 'bed1'],
      ['Schlafen', 8.2, 2.6, 2.8, 4.4, 'bed2'],
    ],
    out: ['Balkon', 0.8, 7, 5, 1.6],
  },
  T4: {
    W: 12.5, D: 7.5, ext: { bottom: true, right: true },
    rooms: [
      ['Vorraum', 0, 0, 3.0, 2.8, 'hall'],
      ['Bad', 3.0, 0, 2.8, 2.8, 'bath'],
      ['WC', 5.8, 0, 1.4, 2.8, 'wc'],
      ['Abstellraum', 7.2, 0, 1.8, 2.8, 'store'],
      ['Zimmer', 9.0, 0, 3.5, 2.8, 'bed1'],
      ['Wohnen / Kochen', 0, 2.8, 5.6, 4.7, 'living'],
      ['Schlafen', 5.6, 2.8, 3.4, 4.7, 'bed2'],
      ['Zimmer', 9.0, 2.8, 3.5, 4.7, 'bed1'],
    ],
    out: ['Loggia', 0.8, 7.5, 6, 1.8],
  },
  PH: {
    W: 12, D: 10, ext: { bottom: true, top: true, left: true, right: true },
    rooms: [
      ['Zimmer', 0, 0, 3.8, 3.6, 'bed1'],
      ['Zimmer', 3.8, 0, 3.4, 3.6, 'bed1'],
      ['Bad', 7.2, 0, 2.8, 3.6, 'bath'],
      ['Schrankraum', 10.0, 0, 2.0, 3.6, 'store'],
      ['Vorraum', 0, 3.6, 7.2, 1.6, 'hall'],
      ['WC', 7.2, 3.6, 1.6, 1.6, 'wc'],
      ['Abstellraum', 8.8, 3.6, 3.2, 1.6, 'store'],
      ['Wohnen / Essen / Kochen', 0, 5.2, 7.6, 4.8, 'living'],
      ['Schlafen', 7.6, 5.2, 4.4, 4.8, 'bed2'],
    ],
    out: ['Terrasse', 0, 10, 12, 3.2],
  },
};
PLANS.T3G = { ...PLANS.T3, out: ['Eigengarten', 0, 7, 11, 4.5] };
PLANS.T2G = { ...PLANS.T2, out: ['Eigengarten', 0, 6.4, 9, 4.2] };
PLANS.T2S = { ...PLANS.T2, out: null };

const RATE = [6490, 6690, 6890, 7090, 7390, 8790];
const OUT_FACTOR = { Balkon: 0.3, Loggia: 0.35, Terrasse: 0.3, Eigengarten: 0.12 };
const SOLD = new Set([3, 5, 6, 9, 12, 14, 20]);
const RESERVED = new Set([7, 16, 18]);

const SLOT_INFO = {
  FL: { side: 'Straßenseite', orient: 'Südwest · West' },
  FR: { side: 'Straßenseite', orient: 'Südwest · Ost' },
  BL: { side: 'Hofseite', orient: 'Nordost' },
  BR: { side: 'Hofseite', orient: 'Nordost' },
  DGW: { side: 'Dach West', orient: 'Rundum, Schwerpunkt West' },
  DGE: { side: 'Dach Ost', orient: 'Rundum, Schwerpunkt Ost' },
};

const LAYOUT = [
  [['BL', 'T3G'], ['BR', 'T2G'], ['FR', 'T2S']],
  [['FL', 'T4'], ['FR', 'T2'], ['BL', 'T3'], ['BR', 'T2']],
  [['FL', 'T4'], ['FR', 'T2'], ['BL', 'T3'], ['BR', 'T2']],
  [['FL', 'T4'], ['FR', 'T2'], ['BL', 'T3'], ['BR', 'T2']],
  [['FL', 'T4'], ['FR', 'T2'], ['BL', 'T3'], ['BR', 'T2']],
  [['DGW', 'PH'], ['DGE', 'PH']],
];

const r1 = (n) => Math.round(n * 10) / 10;

export const UNITS = [];
let top = 1;
LAYOUT.forEach((list, f) => {
  list.forEach(([slot, planKey]) => {
    const plan = PLANS[planKey];
    const area = r1(plan.rooms.reduce((s, r) => s + r[3] * r[4], 0));
    const out = plan.out ? { name: plan.out[0], area: r1(plan.out[3] * plan.out[4]) } : null;
    const rooms = plan.rooms.filter((r) => r[5] === 'living' || r[5].startsWith('bed')).length;
    const raw = area * RATE[f] + (out ? out.area * RATE[f] * OUT_FACTOR[out.name] : 0);
    const price = Math.round(raw / 5000) * 5000 - 1000;
    const status = SOLD.has(top) ? 'verkauft' : RESERVED.has(top) ? 'reserviert' : 'frei';
    UNITS.push({
      id: 'T' + top, top, floor: f, slot, planKey, area, out, rooms, price,
      perM2: Math.round(price / area), status,
      side: SLOT_INFO[slot].side, orient: SLOT_INFO[slot].orient,
      bk: Math.round(area * 3.1),
    });
    top++;
  });
});

export const unitById = (id) => UNITS.find((u) => u.id === id);
export const unitAt = (floor, slot) => UNITS.find((u) => u.floor === floor && u.slot === slot);

export const fmtInt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const fmtEur = (n) => '€ ' + fmtInt(n);
export const fmtNum = (n, d = 1) => {
  const [a, b] = Math.abs(n).toFixed(d).split('.');
  return (n < 0 ? '-' : '') + fmtInt(+a) + (d ? ',' + b : '');
};
export const fmtM2 = (n) => fmtNum(n, 1) + ' m²';
