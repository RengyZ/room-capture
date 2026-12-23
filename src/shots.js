// The example room (metres) and where each example photo is taken. x = right, y = up, z = towards the door wall.
// Used by the renderer and by the app's little map, so the picture and the map can never disagree.
export const ROOM = { w: 5.2, h: 2.6, d: 4.2 };
export const VIEWS = {
  door: { at: [1.05, 1.5, 4.0], to: [2.9, 0.95, 0.6] },
  c1: { at: [0.32, 1.5, 3.88], to: [4.6, 0.85, 0.5] },
  c2: { at: [0.32, 1.5, 0.32], to: [4.6, 0.85, 3.7] },
  c3: { at: [4.88, 1.5, 0.32], to: [0.6, 0.85, 3.7] },
  c4: { at: [4.88, 1.5, 3.88], to: [0.6, 0.85, 0.5] },
  wa: { at: [2.6, 1.35, 4.05], to: [2.6, 1.25, 0] },
  wb: { at: [0.5, 1.35, 2.1], to: [5.2, 1.25, 2.1] },
  wc: { at: [2.6, 1.35, 0.95], to: [2.6, 1.2, 4.2] },
  wd: { at: [4.95, 1.35, 2.1], to: [0, 1.25, 2.1] },
  floor: { at: [1.0, 1.6, 3.7], to: [2.35, 0, 2.3] },
  ceiling: { at: [0.7, 1.4, 3.6], to: [2.7, 2.6, 1.9] },
  window: { at: [3.35, 1.5, 2.2], to: [5.2, 1.45, 2.1] },
  doors: { at: [1.3, 1.4, 1.25], to: [1.05, 1.1, 4.2] },
  furniture: { at: [1.0, 1.35, 2.35], to: [2.55, 0.4, 0.55] },
  close: { at: [1.75, 0.75, 3.35], to: [1.8, 0, 3.15] },
};
