// Türen und Fenster aus einer Grundriss-Vorlage ableiten.
// Wird vom 2D-Plan und vom 3D-Rundgang gemeinsam benutzt.
const EPS = 1e-6;
export const eq = (a, b) => Math.abs(a - b) < EPS;
export const HABITABLE = (kind) => kind === 'living' || kind.startsWith('bed');

function doorFor(r, hall, living) {
  const [, x, y, w, h] = r;
  for (const t of [hall, living]) {
    if (!t || t === r) continue;
    const [, tx, ty, tw, th] = t;
    const ox1 = Math.max(x, tx), ox2 = Math.min(x + w, tx + tw);
    const oy1 = Math.max(y, ty), oy2 = Math.min(y + h, ty + th);
    if (ox2 - ox1 > 0.9) {
      if (eq(y + h, ty)) return { o: 'h', at: y + h, a: ox1 + 0.15, dir: -1 };
      if (eq(y, ty + th)) return { o: 'h', at: y, a: ox1 + 0.15, dir: 1 };
    }
    if (oy2 - oy1 > 0.9) {
      if (eq(x + w, tx)) return { o: 'v', at: x + w, a: oy1 + 0.15, dir: -1 };
      if (eq(x, tx + tw)) return { o: 'v', at: x, a: oy1 + 0.15, dir: 1 };
    }
  }
  return null;
}

// { o: 'h'|'v', at, a, w, dir, entry?, open?, room }
export function doorsFor(P) {
  const hall = P.rooms.find((r) => r[5] === 'hall');
  const living = P.rooms.find((r) => r[5] === 'living');
  const doors = [];
  P.rooms.forEach((r, i) => {
    if (r[5] === 'living') return;
    if (r === hall) {
      if (!P.ext.top) doors.push({ o: 'h', at: 0, a: r[1] + 0.5, dir: 1, entry: true, w: 1.0, room: i });
      else doors.push({ o: 'v', at: 0, a: r[2] + 0.35, dir: 1, entry: true, w: 1.0, room: i });
      if (living) { const d = doorFor(r, living, null); if (d) doors.push({ ...d, open: true, w: 1.0, room: i }); }
      return;
    }
    const d = doorFor(r, hall, living);
    if (d) doors.push({ ...d, w: 0.85, room: i });
  });
  return doors;
}

// { o, at, c, wl, room, door? } — door = Fenstertür auf Balkon/Terrasse/Garten
export function windowsFor(P) {
  const { W, D } = P;
  const out = [];
  P.rooms.forEach((r, i) => {
    if (!(HABITABLE(r[5]) || (P.ext.top && r[5] === 'bath'))) return;
    const [, x, y, w, h] = r;
    const edges = [];
    if (P.ext.bottom && eq(y + h, D)) edges.push(['h', D, x, w]);
    if (P.ext.top && eq(y, 0)) edges.push(['h', 0, x, w]);
    if (P.ext.left && eq(x, 0)) edges.push(['v', 0, y, h]);
    if (P.ext.right && eq(x + w, W)) edges.push(['v', W, y, h]);
    for (const [o, at, s, len] of edges) {
      const n = len > 4.5 ? 2 : 1;
      for (let k = 0; k < n; k++) {
        out.push({ o, at, c: s + (len / (n + 1)) * (k + 1), wl: Math.min(1.4, len * 0.42), room: i });
      }
    }
  });
  // eine Fenstertür je Wohnung hinaus ins Freie
  if (P.out) {
    const [, ox, oy, ow] = P.out;
    const cand = out.filter((w) => w.o === 'h' && eq(w.at, oy) && w.c > ox + 0.4 && w.c < ox + ow - 0.4)
      .sort((a, b) => (P.rooms[a.room][5] === 'living' ? -1 : 1) - (P.rooms[b.room][5] === 'living' ? -1 : 1));
    if (cand[0]) cand[0].door = true;
  }
  return out;
}
