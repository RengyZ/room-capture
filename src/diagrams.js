// All drawings. Positions, view angles and distances are calculated from geometry.js, not placed by eye.
// Green = camera and walking route. Ochre = measurements. Red = don't.
import { LENS, LOOPS, WALK, MIDDLE, loopCameras, lensFor, insetFor, viewWidth, overlapAt } from './geometry.js';

const RAD = Math.PI / 180;
const n1 = v => Math.round(v * 10) / 10;
const W = 360;

const svg = (h, body, label) =>
  `<svg class="dg" viewBox="0 0 ${W} ${n1(h)}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const text = (x, y, s, cls = '', anchor = 'middle') =>
  `<text x="${n1(x)}" y="${n1(y)}" class="${cls}" text-anchor="${anchor}">${s}</text>`;
const poly = (pts, cls) => `<polygon points="${pts.map(p => `${n1(p[0])},${n1(p[1])}`).join(' ')}" class="${cls}"/>`;
const line = (a, b, cls) => `<line x1="${n1(a[0])}" y1="${n1(a[1])}" x2="${n1(b[0])}" y2="${n1(b[1])}" class="${cls}"/>`;
const rect = (x, y, w, h, cls, r = 0) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" class="${cls}"/>`;
const dot = (x, y, r, cls) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" class="${cls}"/>`;
const path = (d, cls) => `<path d="${d}" class="${cls}"/>`;
const badge = (x, y, s, cls = 'bdg') => dot(x, y, 10, cls) + text(x, y + 4.2, s, 'bdg-t');

// Arrow head at b, pointing from a to b.
const head = (a, b, cls, s = 7) => {
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const p = k => [b[0] - s * Math.cos(t + k), b[1] - s * Math.sin(t + k)];
  return poly([b, p(0.45), p(-0.45)], cls);
};
// Dimension line with end ticks and a label on a plain background.
const dim = (a, b, s, off = 0) => {
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(t) * 4, ny = Math.cos(t) * 4;
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + off], w = s.length * 6.6 + 8;
  return line(a, b, 'dim') + line([a[0] - nx, a[1] - ny], [a[0] + nx, a[1] + ny], 'dim') + line([b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny], 'dim')
    + rect(m[0] - w / 2, m[1] - 8, w, 16, 'paper', 4) + text(m[0], m[1] + 4.2, s, 'dim-t');
};

// Distance from (x,y) along angle deg until the box [0,w] x [0,h] ends.
const cast = (x, y, deg, w, h) => {
  const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD);
  const tx = c > 1e-9 ? (w - x) / c : c < -1e-9 ? -x / c : Infinity;
  const ty = s > 1e-9 ? (h - y) / s : s < -1e-9 ? -y / s : Infinity;
  return Math.min(tx, ty);
};
// The real field of view, cut off where it hits the walls.
const viewPolygon = (x, y, dir, angle, w, h) => {
  const pts = [[x, y]];
  for (let k = 0; k <= 40; k++) {
    const a = dir - angle / 2 + (angle * k) / 40, t = cast(x, y, a, w, h);
    pts.push([x + t * Math.cos(a * RAD), y + t * Math.sin(a * RAD)]);
  }
  return pts;
};
const phone = (x, y, deg, L = 13) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(deg)})"><rect x="-2.5" y="${-L / 2}" width="5" height="${L}" rx="1.8" class="cam"/><circle cx="3.6" cy="${-L / 2 + 3.4}" r="1.7" class="cam"/></g>`;

/* ---------- 1. The loop, seen from above. Works for any room size. ---------- */
export function loopPlan({ w = 5, d = 4, furniture = true, caption = true } = {}) {
  const pad = 26, s = Math.min((W - 2 * pad) / w, 330 / d);
  const ox = (W - w * s) / 2, oy = 22, X = v => ox + v * s, Y = v => oy + v * s, P = p => [X(p[0]), Y(p[1])];
  const lens = LENS[lensFor(w, d)];
  const cams = loopCameras(w, d, { ...WALK, inset: insetFor(w, d) });
  let b = rect(X(0) - 5, Y(0) - 5, w * s + 10, d * s + 10, 'wall') + rect(X(0), Y(0), w * s, d * s, 'floor');
  const table = () => {
    if (!furniture || Math.min(w, d) < 2.8) return;
    const fw = w * 0.34, fd = d * 0.2;
    b += rect(X(w / 2 - fw / 2), Y(d / 2 - fd / 2), fw * s, fd * s, 'furn', 5) + text(X(w / 2), Y(d / 2) + 4, 'table', 'mut');
  };
  const straight = cams.map((c, i) => [c, i]).filter(([c]) => !c.corner);
  const long = straight.filter(([c]) => c.yaw === 90), side = straight.filter(([c]) => c.yaw === 180);
  const pick = [long[Math.floor(long.length * 0.25)], side[Math.floor(side.length / 2)]].filter(Boolean);
  for (const [c] of pick) b += poly(viewPolygon(c.x, c.y, c.yaw, lens.h, w, d).map(P), 'fov');
  table();
  b += path('M' + cams.map(c => `${n1(X(c.x))} ${n1(Y(c.y))}`).join('L') + 'Z', 'route');
  cams.forEach(c => { b += dot(X(c.x), Y(c.y), 3.1, 'cam'); });
  for (const [c] of pick) b += phone(X(c.x), Y(c.y), c.yaw) + line([X(c.x), Y(c.y)], [X(c.x) + 26 * Math.cos(c.yaw * RAD), Y(c.y) + 26 * Math.sin(c.yaw * RAD)], 'look')
    + head([X(c.x), Y(c.y)], [X(c.x) + 31 * Math.cos(c.yaw * RAD), Y(c.y) + 31 * Math.sin(c.yaw * RAD)], 'cam');
  const c0 = cams[0], c1 = cams[3] || cams[1];
  b += badge(X(c0.x), Y(c0.y), '1');
  if (c1) b += head([X(c1.x) - 8, Y(c1.y)], [X(c1.x) + 7, Y(c1.y)], 'cam', 10);
  // The door sits on the bottom wall.
  b += rect(X(w * 0.12), Y(d) - 1, Math.min(0.85, w * 0.4) * s, 7, 'gap') + text(X(w * 0.12) + (Math.min(0.85, w * 0.4) * s) / 2, Y(d) + 19, 'door', 'mut');
  const narrow = w * s < 270, capY = Y(d) + (narrow && caption ? 38 : 19);
  if (caption) b += text(narrow ? W / 2 : X(w), capY, `${w} × ${d} m · ${cams.length} photos per loop · ${lens.name}`, 'cap', narrow ? 'middle' : 'end');
  return svg(capY + 9, b, `Room from above, ${cams.length} camera positions around the walls, each looking across the room`);
}

/* ---------- 2. The three heights, seen from the side ---------- */
export function heights({ span = 4, room = 2.6, only } = {}) {
  const list = only ? LOOPS.filter(l => l.id === only) : LOOPS;
  const s = (W - 80) / span, gap = 34; let y = 24, b = '';
  const pose = { eye: 'At your eyes, phone straight', high: 'Arms up, phone tilted down', low: 'At your hip, phone tilted up' };
  for (const l of list) {
    const X = v => 62 + v * s, Y = z => y + (room - z) * s, x = WALK.inset;
    b += text(57, y - 9, only ? pose[l.id] : `${l.name}: ${pose[l.id]}`, 'h', 'start');
    b += rect(X(0) - 5, y - 4, span * s + 10, room * s + 8, 'wall') + rect(X(0), y, span * s, room * s, 'floor');
    b += poly(viewPolygon(x, l.height, l.tilt, LENS.main.v, span, room).map(p => [X(p[0]), Y(p[1])]), 'fov');
    b += line([X(x), Y(l.height)], [X(x) + 46 * Math.cos(l.tilt * RAD), Y(l.height) - 46 * Math.sin(l.tilt * RAD)], 'look')
      + head([X(x), Y(l.height)], [X(x) + 52 * Math.cos(l.tilt * RAD), Y(l.height) - 52 * Math.sin(l.tilt * RAD)], 'cam');
    if (l.tilt) {
      const r = 38, ex = X(x) + r * Math.cos(l.tilt * RAD), ey = Y(l.height) - r * Math.sin(l.tilt * RAD);
      b += line([X(x), Y(l.height)], [X(x) + 62, Y(l.height)], 'thin') + path(`M${n1(X(x) + r)} ${n1(Y(l.height))}A${r} ${r} 0 0 ${l.tilt < 0 ? 1 : 0} ${n1(ex)} ${n1(ey)}`, 'thin');
      b += text(X(x) + 72, Y(l.height) + (l.tilt < 0 ? 19 : -11), `${Math.abs(l.tilt)}°`, 'h', 'start');
    }
    b += phone(X(x), Y(l.height), -l.tilt, 15);
    b += dim([28, Y(0)], [28, Y(l.height)], `${Math.round(l.height * 100)} cm`);
    b += text(X(span) - 6, Y(0) - 7, `view ${Math.round(LENS.main.v)}° tall`, 'mut', 'end');
    y += room * s + gap;
  }
  return svg(y - gap + 10, b, 'Side view of the room with camera height, tilt and field of view');
}

/* ---------- 3. Overlap between two neighbouring photos ---------- */
export function overlap() {
  const dist = 3, s = 62, vw = viewWidth(dist, LENS.main.h), cx = W / 2, yw = 34, yc = yw + dist * s, st = WALK.step * s;
  const cone = (x, cls) => poly([[x, yc], [x - (vw / 2) * s, yw], [x + (vw / 2) * s, yw]], cls);
  const a = cx - st / 2, c = cx + st / 2, sh = (vw / 2) * s;
  let b = rect(10, yw - 12, W - 20, 12, 'wallf') + cone(a, 'fov') + cone(c, 'fov');
  b += rect(c - sh, yw + 3, a + sh - (c - sh), 7, 'shared', 3) + text(cx, yw + 27, `${Math.round(overlapAt(dist, WALK.step, LENS.main) * 100)}% is in both photos`, 'h');
  b += phone(a, yc, -90) + phone(c, yc, -90) + dim([a, yc + 24], [c, yc + 24], '40 cm', 20);
  b += text(cx, yw - 17, 'the wall across the room, 3 m away', 'mut') + text(a - 14, yc + 4, 'photo 1', 'mut', 'end') + text(c + 14, yc + 4, 'photo 2', 'mut', 'start');
  return svg(yc + 58, b, 'Two photos taken 40 centimetres apart share most of the wall');
}

/* ---------- 4. Corners: walk a curve, don't spin ---------- */
export function corner() {
  const one = (ox, good) => {
    const s = 62, w = 2.4, Y0 = 34; let b = path(`M${ox} ${Y0}H${ox + w * s}V${Y0 + w * s}`, 'wallline');
    const r = WALK.cornerRadius, cx = w - WALK.inset - r, cy = WALK.inset + r, pts = [];
    for (let k = 0; k < 5; k++) { const a = -90 + (90 * (k + 0.5)) / 5; pts.push(good ? [cx + r * Math.cos(a * RAD), cy + r * Math.sin(a * RAD), a + 180] : [w - 0.7, 0.7, a + 180]); }
    const L = 1.05;
    for (const [x, y, a] of pts) b += line([ox + x * s, Y0 + y * s], [ox + (x + L * Math.cos(a * RAD)) * s, Y0 + (y + L * Math.sin(a * RAD)) * s], good ? 'look' : 'badline') + head([ox + x * s, Y0 + y * s], [ox + (x + L * Math.cos(a * RAD)) * s, Y0 + (y + L * Math.sin(a * RAD)) * s], good ? 'cam' : 'bad');
    if (good) b += path('M' + pts.map(p => `${n1(ox + p[0] * s)} ${n1(Y0 + p[1] * s)}`).join('L'), 'route');
    for (const [x, y] of pts) b += dot(ox + x * s, Y0 + y * s, 4, good ? 'cam' : 'bad');
    return b + text(ox + 72, Y0 + w * s + 14, good ? 'Yes: 5 small steps' : 'No: turning on one spot', good ? 'h' : 'h red') + text(ox + 72, Y0 + w * s + 31, good ? 'on a curve' : 'gives no depth', 'mut');
  };
  return svg(220, one(14, true) + one(196, false), 'In a corner walk a small curve and take five photos, do not spin on one spot');
}

/* ---------- 5. Middle line: ceiling and floor ---------- */
export function middle() {
  const span = 4, room = 2.6, s = (W - 80) / span, X = v => 62 + v * s; let y = 26, b = '';
  const row = (title, z, tilt, xs) => {
    const Y = v => y + (room - v) * s;
    b += text(57, y - 9, title, 'h', 'start') + rect(X(0) - 5, y - 4, span * s + 10, room * s + 8, 'wall') + rect(X(0), y, span * s, room * s, 'floor');
    xs.forEach((x, i) => { if (i % 3 === 1) b += poly(viewPolygon(x, z, tilt, LENS.main.v, span, room).map(p => [X(p[0]), Y(p[1])]), 'fov'); });
    b += line([X(xs[0]), Y(z)], [X(xs[xs.length - 1]), Y(z)], 'route') + xs.map(x => phone(X(x), Y(z), -tilt)).join('');
    b += dim([28, Y(0)], [28, Y(z)], `${Math.round(z * 100)} cm`); y += room * s + 36;
  };
  const xs = Array.from({ length: 9 }, (_, k) => 0.35 + k * 0.4125);
  row('Ceiling: phone flat, camera up', MIDDLE.ceiling.height, 90, xs);
  row('Floor: arms up, steeply down, there and back', MIDDLE.floor.height, -60, xs);
  return svg(y - 26, b, 'Walk the middle of the room once looking at the ceiling, and there and back looking at the floor');
}

/* ---------- 6. Through a doorway ---------- */
export function doorway() {
  const s = 66, cx = W / 2, t = 0.14, dw = 0.85, yw = 160, top = 18, bot = 312, L = 14, R = W - 14; let b = '';
  b += rect(L, top, R - L, yw - (t * s) / 2 - top, 'floor') + rect(L, yw + (t * s) / 2, R - L, bot - yw - (t * s) / 2, 'floor2');
  b += rect(L, yw - (t * s) / 2, cx - (dw * s) / 2 - L, t * s, 'wallf') + rect(cx + (dw * s) / 2, yw - (t * s) / 2, R - cx - (dw * s) / 2, t * s, 'wallf');
  b += rect(cx - (dw * s) / 2, yw - (t * s) / 2, dw * s, t * s, 'floor');
  const from = 1.8, n = 13;
  const ys = Array.from({ length: n }, (_, k) => yw + (from - (2 * from * k) / (n - 1)) * s);
  b += line([cx, ys[0]], [cx, ys[n - 1]], 'route'); ys.forEach(y => { b += dot(cx, y, 3.6, 'cam'); });
  const view = y => { const a = LENS.main.h / 2, r = 62; return poly([[cx, y], [cx - r * Math.sin(a * RAD), y - r * Math.cos(a * RAD)], [cx, y - r], [cx + r * Math.sin(a * RAD), y - r * Math.cos(a * RAD)]], 'fov'); };
  b += view(ys[1]) + view(ys[7]) + phone(cx, ys[1], -90) + phone(cx, ys[7], -90);
  // both frame sides, from both rooms
  for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const px = cx + sx * 1.0 * s, py = yw + sy * 0.95 * s, tx = cx - sx * (dw / 2) * s, ty = yw, a = Math.atan2(ty - py, tx - px) / RAD;
    b += line([px, py], [px + 44 * Math.cos(a * RAD), py + 44 * Math.sin(a * RAD)], 'look') + head([px, py], [px + 50 * Math.cos(a * RAD), py + 50 * Math.sin(a * RAD)], 'cam') + phone(px, py, a);
  }
  b += text(26, 38, 'Room 2', 'h', 'start') + text(26, bot - 14, 'Room 1', 'h', 'start');
  b += dim([R - 24, yw], [R - 24, ys[0]], '180 cm') + dim([R - 24, yw], [R - 24, ys[n - 1]], '180 cm');
  b += head([cx, 60], [cx, ys[n - 1] - 12], 'cam', 9) + text(cx - 12, bot - 14, 'start', 'mut', 'end');
  return svg(bot + 6, b, 'Walk straight through the doorway with a photo every 30 centimetres, then both sides of the door frame');
}

/* ---------- 7. Stairs, side view ---------- */
export function stairs() {
  const rise = 0.18, go = 0.26, n = 9, s = 78, x0 = 92, eye = 1.5, y0 = 20 + (n * rise + eye) * s + 6; let b = '';
  let d = `M16 ${n1(y0)}H${x0}`; for (let k = 0; k < n; k++) d += `V${n1(y0 - (k + 1) * rise * s)}H${n1(x0 + (k + 1) * go * s)}`;
  d += `H${W - 12}V${n1(y0)}Z`; b += path(d, 'soft');
  // Eyes 150 cm above the middle of every step.
  const eyes = Array.from({ length: n + 1 }, (_, k) => [x0 + (k - 0.5) * go * s, y0 - (k * rise + eye) * s]);
  b += path('M' + eyes.map(p => p.map(n1).join(' ')).join('L'), 'route') + eyes.map(p => dot(p[0], p[1], 3.6, 'cam')).join('');
  const ray = (p, a, l = 40) => line(p, [p[0] + l * Math.cos(a * RAD), p[1] - l * Math.sin(a * RAD)], 'look') + head(p, [p[0] + (l + 6) * Math.cos(a * RAD), p[1] - (l + 6) * Math.sin(a * RAD)], 'cam') + phone(p[0], p[1], -a);
  const slope = Math.atan(rise / go) / RAD;
  b += ray(eyes[1], 5) + ray(eyes[4], 5) + ray(eyes[8], 180 + slope + 10) + ray(eyes[5], 180 + slope + 10);
  b += dim([eyes[1][0], y0 - rise * s], eyes[1], '150 cm');
  const p = [x0 + 6 * go * s, y0 - 6 * rise * s];
  b += dim([p[0] - go * s, p[1] + 13], [p[0], p[1] + 13], 'depth', 15) + dim([W - 30, y0], [W - 30, y0 - n * rise * s], 'height');
  b += text(16, y0 + 24, 'Up: one photo on every step, looking up the stairs.', 'h', 'start') + text(16, y0 + 42, 'Down: one on every step, looking down at them.', 'h', 'start');
  return svg(y0 + 52, b, 'Staircase from the side with a camera position 150 centimetres above every step');
}

/* ---------- 8. Windows and mirrors ---------- */
export function mirror() {
  const y = 44, cx = W / 2, s = 74, half = 0.45; let b = rect(12, y - 10, W - 24, 10, 'wallf') + rect(cx - half * s, y - 7, half * 2 * s, 7, 'glass') + text(cx, y - 17, 'mirror, window or shiny cupboard', 'mut');
  const good = [-55, -40, 40, 55], bad = [0];
  const at = (a, r) => [cx + r * Math.sin(a * RAD), y + r * Math.cos(a * RAD)];
  for (const a of good) { const p = at(a, 2.05 * s), dir = Math.atan2(y - p[1], cx - p[0]) / RAD; b += line(p, [p[0] + 0.8 * (cx - p[0]), p[1] + 0.8 * (y - p[1])], 'look') + phone(p[0], p[1], dir) + text(p[0], p[1] + 22, `${Math.abs(a)}°`, 'h'); }
  for (const a of bad) { const p = at(a, 1.8 * s); b += line([p[0], p[1] - 8], [cx, y + 4], 'badline') + dot(p[0], p[1], 5, 'bad') + text(cx, p[1] + 21, 'you are in', 'h red') + text(cx, p[1] + 36, 'the picture', 'h red'); }
  b += line([cx, y], [cx, y + 34], 'thin');
  return svg(232, b, 'Photograph mirrors and windows from 40 to 55 degrees to the side, never straight on');
}

/* ---------- 9. Around a piece of furniture ---------- */
export function orbit() {
  const cx = 112, cy = 128, s = 58, r = 1.5, n = 24; let b = rect(cx - 0.45 * s, cy - 0.35 * s, 0.9 * s, 0.7 * s, 'furn', 5) + text(cx, cy + 4, 'chair', 'mut');
  const cams = Array.from({ length: n }, (_, k) => (360 / n) * k - 90);
  const p = a => [cx + r * s * Math.cos(a * RAD), cy + r * s * Math.sin(a * RAD)];
  const c = p(180), half = LENS.main.h / 2, far = 1.95 * s;
  b += poly([c, [c[0] + far, c[1] - far * Math.tan(half * RAD) * 0.62], [c[0] + far, c[1] + far * Math.tan(half * RAD) * 0.62]].map((q, i) => i ? [c[0] + 1.35 * s * Math.cos(half * RAD), c[1] + (i === 1 ? -1 : 1) * 1.35 * s * Math.sin(half * RAD)] : q), 'fov');
  b += `<circle cx="${cx}" cy="${cy}" r="${r * s}" class="route"/>` + cams.map(a => dot(...p(a), 3.4, 'cam')).join('') + phone(...c, 0);
  b += badge(...p(-90), '1') + dim([cx, cy + 0.42 * s], [cx, cy + r * s - 5], '1–1.5 m') + text(cx, 238, '24 photos around it', 'h');
  // side view: two rings
  const gx = 292, gy = 212, u = 62; b += line([226, gy], [W - 6, gy], 'wallline') + rect(gx - 4, gy - 0.9 * u, 40, 0.9 * u, 'furn', 5);
  for (const [z, label] of [[1.6, 'high'], [0.7, 'low']]) { const q = [238, gy - z * u], t = [gx + 14, gy - 0.45 * u], a = Math.atan2(t[1] - q[1], t[0] - q[0]); b += line(q, [q[0] + 40 * Math.cos(a), q[1] + 40 * Math.sin(a)], 'look') + head(q, [q[0] + 46 * Math.cos(a), q[1] + 46 * Math.sin(a)], 'cam') + phone(...q, a / RAD) + text(q[0] - 10, q[1] - 13, `${label} ${Math.round(z * 100)} cm`, 'mut', 'start'); }
  b += text(290, 238, 'two rings: 48 photos', 'h');
  return svg(250, b, 'Walk a circle around the furniture with 24 photos, once high and once low');
}

/* ---------- 10. Behind furniture ---------- */
export function behind() {
  const w = 104, h = 92, y = 34; let b = '';
  const box = (i, title, l1, l2, inner) => { const x = 12 + i * 116; b += rect(x, y, w, h, 'floor') + path(`M${x} ${y}H${x + w}`, 'wallline') + inner(x) + badge(x + 12, 16, String(i + 1)) + text(x + 28, 20, title, 'h', 'start') + text(x, y + h + 17, l1, 'mut', 'start') + text(x, y + h + 32, l2, 'mut', 'start'); };
  box(0, 'As it is', 'all loops,', 'nothing moved', x => rect(x + 22, y + 5, 60, 26, 'furn', 4) + text(x + 52, y + 22, 'sofa', 'mut'));
  box(1, 'Moved', '10–20 photos of', 'wall and floor', x => rect(x + 22, y + 3, 60, 28, 'found', 3) + rect(x + 22, y + 58, 60, 26, 'furn', 4) + text(x + 52, y + 75, 'sofa', 'mut') + [0, 1, 2].map(k => phone(x + 32 + k * 20, y + 48, -90, 10)).join(''));
  box(2, 'Alone', 'two rings around', 'the sofa', x => rect(x + 22, y + 33, 60, 26, 'furn', 4) + text(x + 52, y + 50, 'sofa', 'mut') + `<ellipse cx="${x + 52}" cy="${y + 46}" rx="44" ry="36" class="route"/>` + [0, 60, 120, 180, 240, 300].map(a => dot(x + 52 + 44 * Math.cos(a * RAD), y + 46 + 36 * Math.sin(a * RAD), 3.2, 'cam')).join(''));
  return svg(y + h + 40, b, 'Photograph the room as it is, then the wall behind the moved sofa, then the sofa by itself');
}

/* ---------- 11. Measuring a room ---------- */
export function measureRoom({ w = 4.6, d = 3.6 } = {}) {
  const pad = 46, s = Math.min((W - 2 * pad) / w, 260 / d), ox = (W - w * s) / 2, oy = 40, X = v => ox + v * s, Y = v => oy + v * s;
  let b = rect(X(0) - 5, Y(0) - 5, w * s + 10, d * s + 10, 'wall') + rect(X(0), Y(0), w * s, d * s, 'floor');
  const e = 8;
  b += line([X(0) + e, Y(0) + e], [X(w) - e, Y(d) - e], 'diag') + line([X(w) - e, Y(0) + e], [X(0) + e, Y(d) - e], 'diag');
  const tag = (x, y, t) => rect(x - 12, y - 10, 24, 20, 'tag', 6) + text(x, y + 4.5, t, 'tag-t');
  b += tag(X(w * 0.27), Y(d * 0.27), 'P') + tag(X(w * 0.73), Y(d * 0.27), 'Q');
  b += line([X(0) + 4, Y(0) + 12], [X(w) - 4, Y(0) + 12], 'dim') + line([X(0) + 4, Y(d) - 12], [X(w) - 4, Y(d) - 12], 'dim') + line([X(0) + 12, Y(0) + 4], [X(0) + 12, Y(d) - 4], 'dim') + line([X(w) - 12, Y(0) + 4], [X(w) - 12, Y(d) - 4], 'dim');
  b += tag(X(w / 2), Y(0) + 12, 'A') + tag(X(w) - 12, Y(d / 2), 'B') + tag(X(w / 2), Y(d) - 12, 'C') + tag(X(0) + 12, Y(d / 2), 'D');
  [[0, 0, 1, -15, -12], [w, 0, 2, 15, -12], [w, d, 3, 15, 16], [0, d, 4, -15, 16]].forEach(([x, y, n, dx, dy]) => { b += badge(X(x) + dx, Y(y) + dy, n, 'bdg am'); });
  const H = [[0.12, 0.13], [0.88, 0.13], [0.88, 0.87], [0.12, 0.87], [0.5, 0.5]];
  H.forEach(([a, c]) => { b += dot(X(w * a), Y(d * c), 5, 'hgt'); });
  b += dot(78, Y(d) + 38, 5, 'hgt') + text(90, Y(d) + 42, 'floor to ceiling, 5 spots', 'mut', 'start');
  return svg(Y(d) + 52, b, 'Room plan with walls A to D, diagonals P and Q, and five ceiling height points');
}

/* ---------- 12. Measuring doors and windows on one wall ---------- */
export function measureWall() {
  const X = v => 26 + v * 74, y0 = 238, Y = z => y0 - z * 78, w = 4.2, h = 2.6; let b = rect(X(0), Y(h), w * 74, h * 78, 'floor') + path(`M${X(0)} ${Y(h)}V${y0}H${X(w)}V${Y(h)}Z`, 'wallline');
  b += rect(X(1.55), Y(2.1), 1.3 * 74, 1.25 * 78, 'glass2') + text(X(2.05), Y(1.72), 'window', 'mut');
  const tag = (x, y, t) => rect(x - 10, y - 10, 20, 20, 'tag', 6) + text(x, y + 4.4, t, 'tag-t');
  const m = (a, c, t) => line(a, c, 'dim') + head(c, a, 'amf', 6) + head(a, c, 'amf', 6) + tag((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, t);
  b += m([X(0) + 2, Y(1.15)], [X(1.55), Y(1.15)], '1') + m([X(1.55), Y(1.15)], [X(2.85), Y(1.15)], '2') + m([X(2.85), Y(1.15)], [X(w) - 2, Y(1.15)], '3');
  b += m([X(2.6), Y(0.85)], [X(2.6), Y(2.1)], '4') + m([X(1.85), y0 - 2], [X(1.85), Y(0.85)], '5');
  b += text(26, Y(h) - 10, 'Look at the wall. Left corner first.', 'mut', 'start') + text(26, y0 + 22, '1 + 2 + 3 must equal the whole wall', 'h', 'start') + text(26, y0 + 39, 'A door is the same, without 5.', 'mut', 'start');
  return svg(y0 + 48, b, 'One wall with a window and the five measurements: left corner to frame, width, frame to right corner, height, and floor to window');
}

/* ---------- 13. Joining rooms ---------- */
export function joinRooms() {
  const s = 40, x0 = 34, y0 = 48, t = 0.14, to = 0.3; let b = '';
  const w1 = 3.2, w2 = 3.6, d = 3.0, tw = (to * 2 + w1 + t + w2) * s;
  b += rect(x0, y0, tw, (d + 2 * to) * s, 'wallf') + rect(x0 + to * s, y0 + to * s, w1 * s, d * s, 'floor') + rect(x0 + (to + w1 + t) * s, y0 + to * s, w2 * s, d * s, 'floor2');
  const wx = x0 + (to + w1) * s, wy = y0 + (to + 1.0) * s; b += rect(wx - 1, wy, t * s + 2, 0.85 * s, 'floor');
  const my = y0 + (to + 2.4) * s;
  b += dim([x0 + to * s, my], [wx, my], 'room 1') + dim([wx + t * s, my], [wx + t * s + w2 * s, my], 'room 2');
  b += line([wx + (t * s) / 2, wy + 0.42 * s], [wx + (t * s) / 2 + 46, wy - 0.1 * s], 'dim') + rect(wx + 40, wy - 22, 92, 32, 'paper', 5) + text(wx + 46, wy - 8, 'wall thickness', 'dim-t', 'start') + text(wx + 46, wy + 6, 'in the doorway', 'dim-t', 'start') + dot(wx + (t * s) / 2, wy + 0.42 * s, 4, 'amf');
  b += dim([x0, y0 - 18], [x0 + tw, y0 - 18], 'whole house, outside');
  const yb = y0 + (d + 2 * to) * s + 24;
  b += text(x0, yb, 'outer wall + room 1 + inner wall + room 2 + outer wall', 'mut', 'start') + text(x0, yb + 17, 'must equal the outside length', 'h', 'start');
  return svg(yb + 26, b, 'Two rooms joined by the wall thickness measured in the doorway, checked against the outside length');
}

/* ---------- 14. LiDAR walk ---------- */
export function lidar({ w = 5, d = 4 } = {}) {
  const s = Math.min(300 / w, 250 / d), ox = (W - w * s) / 2, oy = 20, X = v => ox + v * s, Y = v => oy + v * s; let b = rect(X(0) - 5, Y(0) - 5, w * s + 10, d * s + 10, 'wall') + rect(X(0), Y(0), w * s, d * s, 'floor');
  b += rect(X(w / 2) - 0.7 * s, Y(d / 2) - 0.35 * s, 1.4 * s, 0.7 * s, 'furn', 5) + text(X(w / 2), Y(d / 2) + 4, 'table', 'mut');
  const i = 1.0, r = 0.5 * s, L = X(i), R = X(w - i), T = Y(i), B = Y(d - i);
  b += path(`M${n1((L + R) / 2)} ${n1(B)}H${n1(L + r)}A${r} ${r} 0 0 1 ${n1(L)} ${n1(B - r)}V${n1(T + r)}A${r} ${r} 0 0 1 ${n1(L + r)} ${n1(T)}H${n1(R - r)}A${r} ${r} 0 0 1 ${n1(R)} ${n1(T + r)}V${n1(B - r)}A${r} ${r} 0 0 1 ${n1(R - r)} ${n1(B)}Z`, 'route');
  const look = (x, y, a) => line([x, y], [x + 26 * Math.cos(a * RAD), y + 26 * Math.sin(a * RAD)], 'look') + head([x, y], [x + 32 * Math.cos(a * RAD), y + 32 * Math.sin(a * RAD)], 'cam') + phone(x, y, a);
  b += look(L, (T + B) / 2, 180) + look((L + R) / 2 - 40, T, -90) + look((L + R) / 2 + 50, T, -90) + look(R, (T + B) / 2, 0) + look(R - 44, B, 90) + look(L + 44, B, 90);
  b += badge((L + R) / 2, B, '1') + head([L + 1, (T + B) / 2 + 40], [L + 1, (T + B) / 2 + 26], 'cam', 10);
  b += text(X(0), Y(d) + 22, 'Slow walk, camera at the nearest wall, 1 m away.', 'mut', 'start') + text(X(0), Y(d) + 39, 'Finish exactly where you started.', 'h', 'start');
  return svg(Y(d) + 48, b, 'LiDAR walk: one slow loop looking at the nearest wall and back to the start point');
}

/* ---------- 15. Paper crosses ---------- */
export function crosses() {
  const X = v => 20 + v * 80, y0 = 226, Y = z => y0 - z * 74; let b = rect(X(0), Y(2.6), 4 * 80, 2.6 * 74, 'floor') + path(`M${X(0)} ${Y(2.6)}V${y0}H${X(4)}V${Y(2.6)}Z`, 'wallline');
  const mark = (x, z, n) => { const cx = X(x), cy = Y(z), q = 13; return rect(cx - q, cy - q, 2 * q, 2 * q, 'note', 2) + line([cx - 9, cy], [cx + 9, cy], 'ink') + line([cx, cy - 9], [cx, cy + 9], 'ink') + text(cx + 7, cy - 4, n, 'tiny'); };
  b += line([X(0.7), Y(1.75)], [X(3.3), Y(1.75)], 'dim') + mark(0.7, 1.75, 1) + mark(3.3, 1.75, 2) + mark(1.5, 0.75, 3) + mark(2.6, 1.05, 4);
  b += rect(X(2) - 62, Y(1.75) - 9, 124, 18, 'paper', 4) + text(X(2), Y(1.75) + 4.5, 'tape: cross to cross', 'dim-t');
  b += text(20, y0 + 20, 'Different heights, not in a row, on two walls', 'h', 'start');
  return svg(y0 + 30, b, 'Four numbered paper crosses on a wall, with the distance between two crosses measured by tape');
}

export const DIAGRAMS = { loopPlan, heights, overlap, corner, middle, doorway, stairs, mirror, orbit, behind, measureRoom, measureWall, joinRooms, lidar, crosses };

// The look of the drawings (used by the app and by the PDF).
export const DIAGRAM_CSS = `
.dg{display:block;width:100%;height:auto;font:500 12px/1 "DM Sans",-apple-system,"Segoe UI",sans-serif}
.dg text{fill:#101313}.dg .h{font-weight:700;font-size:13px}.dg .mut,.dg .cap{fill:#6b736e}.dg .red{fill:#d5372c}
.dg .wall,.dg .wallf{fill:#101313}.dg .soft{fill:#e6e8e4}.dg .wallline{fill:none;stroke:#101313;stroke-width:5;stroke-linejoin:round;stroke-linecap:round}
.dg .floor{fill:#fff}.dg .floor2{fill:#f4f5f2}.dg .gap{fill:#fff}.dg .gap2{fill:#eef0ec;stroke:#9aa19c;stroke-width:1.5}
.dg .glass{fill:#c9cfca}.dg .glass2{fill:#f1f3ef;stroke:#9aa19c;stroke-width:1.5}.dg .furn{fill:#eceee9;stroke:#cfd4ce;stroke-width:1.2}
.dg .found{fill:#d7ff3f;fill-opacity:.55;stroke:#101313;stroke-width:1.2;stroke-dasharray:4 3}
.dg .fov{fill:#d7ff3f;fill-opacity:.5;stroke:#a9cc1e;stroke-width:1}.dg .shared{fill:#101313}
.dg .cam{fill:#101313}.dg .route{fill:none;stroke:#101313;stroke-width:1.6;stroke-dasharray:1 4.5;stroke-linecap:round}
.dg .look{stroke:#101313;stroke-width:2;stroke-linecap:round}.dg .thin{fill:none;stroke:#9aa19c;stroke-width:1.2;stroke-dasharray:3 3}
.dg .bad{fill:#d5372c}.dg .badline{stroke:#d5372c;stroke-width:2;stroke-linecap:round}
.dg .dim{stroke:#101313;stroke-width:1.5}.dg .dim-t{font-weight:700}.dg .amf{fill:#101313}.dg .diag{stroke:#101313;stroke-width:1.5;stroke-dasharray:5 4}
.dg .hgt{fill:#d7ff3f;stroke:#101313;stroke-width:2}.dg .paper{fill:#fff}.dg .tag{fill:#101313}.dg .tag-t{fill:#fff;font-weight:700;font-size:12.5px}
.dg .bdg{fill:#d7ff3f;stroke:#101313;stroke-width:1.6}.dg .bdg-t{font-weight:800}
.dg .note{fill:#fff;stroke:#9aa19c;stroke-width:1.2}.dg .ink{stroke:#101313;stroke-width:2.4}.dg .tiny{font-size:8.5px;font-weight:700}
`;
