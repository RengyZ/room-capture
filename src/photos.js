// The photos taken in the app. They stay in this phone's own storage until they are saved to Files or Photos.
const open = () => new Promise((ok, no) => { const r = indexedDB.open('room-capture-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (mode, fn) => { const db = await open(); return new Promise((ok, no) => { const t = db.transaction('p', mode), q = fn(t.objectStore('p')); t.oncomplete = () => { ok(q?.result); db.close(); }; t.onerror = t.onabort = () => { no(t.error); db.close(); }; }); };
const range = room => IDBKeyRange.bound(`${room}/`, `${room}/\uffff`);
export const put = (key, v) => tx('readwrite', s => s.put(v, key));
export const get = key => tx('readonly', s => s.get(key));
export const drop = key => tx('readwrite', s => s.delete(key));
export const dropRoom = room => tx('readwrite', s => s.delete(range(room)));
export const ofRoom = async room => { const [k, v] = await Promise.all([tx('readonly', s => s.getAllKeys(range(room))), tx('readonly', s => s.getAll(range(room)))]); return k.map((key, i) => ({ key, ...v[i] })); };

// Looks at a photo: sideways, bright enough, sharp enough. Also makes the small picture for the overview.
export async function check(file) {
  const url = URL.createObjectURL(file), img = new Image(); img.src = url; await img.decode();
  const W = img.naturalWidth, H = img.naturalHeight, w = 640, h = Math.round((640 * H) / W), c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h); const p = g.getImageData(0, 0, w, h).data, y = new Float32Array(w * h); let sum = 0;
  for (let i = 0; i < y.length; i++) sum += y[i] = 0.299 * p[i * 4] + 0.587 * p[i * 4 + 1] + 0.114 * p[i * 4 + 2];
  const S = 40, edge = []; // the sharpest tenth of the picture counts, because white walls have nothing to be sharp about
  for (let by = 1; by + S < h; by += S) for (let bx = 1; bx + S < w; bx += S) { let a = 0, b = 0; for (let j = by; j < by + S; j++) for (let i = bx; i < bx + S; i++) { const k = j * w + i, l = 4 * y[k] - y[k - 1] - y[k + 1] - y[k - w] - y[k + w]; a += l; b += l * l; } const n = S * S; edge.push(b / n - (a / n) ** 2); }
  edge.sort((a, b) => b - a); const top = edge.slice(0, Math.max(1, Math.ceil(edge.length / 10))), sharp = top.reduce((a, b) => a + b, 0) / top.length, light = sum / y.length;
  const t = document.createElement('canvas'); t.width = 320; t.height = Math.round((320 * H) / W); t.getContext('2d').drawImage(img, 0, 0, t.width, t.height); const small = await new Promise(r => t.toBlob(r, 'image/jpeg', 0.8)); URL.revokeObjectURL(url);
  return { W, H, small, sharp, light, warn: H > W ? 'Turn the phone sideways.' : light < 45 ? 'Too dark. Turn on every lamp.' : sharp < 60 ? 'Looks blurry. Stand still for a second.' : '' };
}
