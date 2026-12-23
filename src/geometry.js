// The maths behind the photo walk. Every diagram and every number in the guide comes from here.
// Units: metres and degrees. Plan view: x to the right, y "into" the room, z up.

const RAD = Math.PI / 180;
// A 4:3 photo with a 43.27 mm (35 mm-equivalent) diagonal is 34.61 x 25.96 mm.
const EQ_W = 43.2666 * 0.8, EQ_H = 43.2666 * 0.6;
const fov = (size, f) => (2 * Math.atan(size / 2 / f)) / RAD;

export const LENS = {
  main: { name: '1x', eq: 24, h: fov(EQ_W, 24), v: fov(EQ_H, 24), px: 5712 },
  wide: { name: '0.5x', eq: 13, h: fov(EQ_W, 13), v: fov(EQ_H, 13), px: 8064 },
};

export const WALK = {
  inset: 0.5,        // camera to the wall behind you
  step: 0.4,         // straight parts
  cornerRadius: 0.6, // you walk a curve in corners, you never spin on the spot
  cornerShots: 5,    // photos on each corner curve
};

export const LOOPS = [
  { id: 'eye', name: 'Loop 1', height: 1.5, tilt: 0 },
  { id: 'high', name: 'Loop 2', height: 2.0, tilt: -25 },
  { id: 'low', name: 'Loop 3', height: 0.8, tilt: 20 },
];

// Camera positions for one loop in a w x d room (clockwise seen from above, y down in the drawing).
// Each camera looks away from the wall behind it, across the room.
export function loopCameras(w, d, walk = WALK) {
  const i = walk.inset;
  const r = Math.max(0, Math.min(walk.cornerRadius, (w - 2 * i) / 2, (d - 2 * i) / 2));
  const x0 = i, x1 = w - i, y0 = i, y1 = d - i;
  const out = [];
  const line = (ax, ay, bx, by, yaw) => {
    const len = Math.hypot(bx - ax, by - ay);
    if (len < 0.02) return;
    const n = Math.max(1, Math.round(len / walk.step));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      out.push({ x: ax + (bx - ax) * t, y: ay + (by - ay) * t, yaw });
    }
  };
  // The corner curve: the position turns around the centre, the view turns with it.
  const arc = (cx, cy, from) => {
    for (let k = 0; k < walk.cornerShots; k++) {
      const a = from + (90 * (k + 0.5)) / walk.cornerShots;
      out.push({ x: cx + r * Math.cos(a * RAD), y: cy + r * Math.sin(a * RAD), yaw: a + 180, corner: true });
    }
  };
  line(x0 + r, y0, x1 - r, y0, 90);   // back to the top wall, looking down the drawing
  arc(x1 - r, y0 + r, -90);
  line(x1, y0 + r, x1, y1 - r, 180);
  arc(x1 - r, y1 - r, 0);
  line(x1 - r, y1, x0 + r, y1, 270);
  arc(x0 + r, y1 - r, 90);
  line(x0, y1 - r, x0, y0 + r, 0);
  arc(x0 + r, y0 + r, 180);
  return out;
}

// Does a camera (plan position + height + yaw + tilt) see point p, with the photo held sideways?
export function sees(cam, p, lens, margin = 0) {
  const dx = p.x - cam.x, dy = p.y - cam.y, dz = p.z - cam.z;
  const cy = Math.cos(cam.yaw * RAD), sy = Math.sin(cam.yaw * RAD);
  const f0 = dx * cy + dy * sy, s = -dx * sy + dy * cy;
  const ct = Math.cos(cam.tilt * RAD), st = Math.sin(cam.tilt * RAD);
  const f = f0 * ct + dz * st, u = -f0 * st + dz * ct;
  if (f < 0.25) return false;
  return Math.abs(s / f) <= Math.tan((lens.h / 2 - margin) * RAD) && Math.abs(u / f) <= Math.tan((lens.v / 2 - margin) * RAD);
}

export const overlapAt = (dist, step, lens) => 1 - step / (2 * dist * Math.tan((lens.h / 2) * RAD));
export const viewWidth = (dist, deg) => 2 * dist * Math.tan((deg / 2) * RAD);
export const mmPerPixel = (dist, lens) => (viewWidth(dist, lens.h) * 1000) / lens.px;

// Small rooms use 0.5x, normal rooms use 1x.
export const lensFor = (w, d) => (Math.min(w, d) < 2.5 ? 'wide' : 'main');

// Four walls and both diagonals: does the tape agree with itself?
// Walls go round the room A-B-C-D; p = corner AB(start of A) to opposite, q = the other diagonal.
// Corners 1,2,3,4 with A=1-2, B=2-3, C=3-4, D=4-1, p=1-3, q=2-4. Returns q expected from the other five.
export function expectedDiagonal(A, B, C, D, p) {
  const ang = (a, b, c) => {
    const v = (a * a + b * b - c * c) / (2 * a * b);
    return v < -1 || v > 1 ? NaN : Math.acos(v);
  };
  const a1 = ang(A, p, B), a2 = ang(D, p, C);
  if (Number.isNaN(a1) || Number.isNaN(a2)) return NaN;
  const t = a1 + a2;
  return Math.sqrt(A * A + D * D - 2 * A * D * Math.cos(t));
}

// The middle line: walk down the middle of the room's long side, once looking at the ceiling, and there and back
// looking steeply down at the floor. Without it the middle of small rooms is never photographed.
export const MIDDLE = { ceiling: { height: 1.0, tilt: 90 }, floor: { height: 1.9, tilt: -60 }, step: 0.4 };
export function middleCameras(w, d) {
  const alongX = w >= d, L = Math.max(w, d), m = Math.min(w, d) / 2, out = [];
  const a = 0.35, n = Math.max(3, Math.round((L - 2 * a) / MIDDLE.step) + 1);
  for (let k = 0; k < n; k++) {
    const t = a + ((L - 2 * a) * k) / (n - 1);
    const p = alongX ? { x: t, y: m } : { x: m, y: t };
    out.push({ ...p, yaw: alongX ? 0 : 90, z: MIDDLE.ceiling.height, tilt: 90, kind: 'ceiling' });
    out.push({ ...p, yaw: alongX ? 0 : 90, z: MIDDLE.floor.height, tilt: -60, kind: 'floor' });
    out.push({ ...p, yaw: alongX ? 180 : 270, z: MIDDLE.floor.height, tilt: -60, kind: 'floor' });
  }
  return out;
}
export const insetFor = (w, d) => Math.min(WALK.inset, Math.min(w, d) / 2 - 0.25);
export function roomPlan(w, d) {
  const lens = lensFor(w, d);
  const loop = loopCameras(w, d, { ...WALK, inset: insetFor(w, d) });
  const mid = middleCameras(w, d);
  return { lens, loop, perLoop: loop.length, ceiling: mid.filter(c => c.kind === 'ceiling').length, floor: mid.filter(c => c.kind === 'floor').length, mid, total: loop.length * 3 + mid.length };
}
