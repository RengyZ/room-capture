// Everything stays on this phone. Two places (localStorage and IndexedDB) plus automatic older copies.
const KEY = 'room.capture', DB = 'room-capture';
const blank = () => ({ schema: 'room.capture/1', id: rnd(), createdAt: now(), updatedAt: now(), settings: {}, floors: [{ id: 'F1', name: 'Ground floor' }], rooms: [], house: { checks: {}, numbers: {} }, backup: { at: null, changes: 0 } });
export const now = () => new Date().toISOString();
const rnd = () => Math.random().toString(36).slice(2, 10);

const idb = () => new Promise((ok, no) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => { r.result.createObjectStore('state'); r.result.createObjectStore('older'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (store, mode, fn) => { const db = await idb(); return new Promise((ok, no) => { const t = db.transaction(store, mode), q = fn(t.objectStore(store)); t.oncomplete = () => { ok(q && q.result); db.close(); }; t.onerror = t.onabort = () => { no(t.error); db.close(); }; }); };

export let data = blank();
export let problem = '';
export const valid = d => !!d && d.schema === 'room.capture/1' && Array.isArray(d.rooms) && Array.isArray(d.floors) && !!d.house;

export async function load() {
  let a = null, b = null;
  try { a = JSON.parse(localStorage.getItem(KEY)); } catch {}
  try { b = await tx('state', 'readonly', s => s.get('now')); } catch {}
  const list = [a, b].filter(valid).sort((x, y) => (x.updatedAt < y.updatedAt ? 1 : -1));
  if (list[0]) data = list[0];
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch {}
  return data;
}
let last = 0;
export function save(count = true) {
  data.updatedAt = now(); if (count) data.backup.changes++;
  let ok = false; problem = '';
  try { localStorage.setItem(KEY, JSON.stringify(data)); ok = true; } catch {}
  const copy = JSON.parse(JSON.stringify(data));
  const done = tx('state', 'readwrite', s => s.put(copy, 'now')).then(() => true, () => { if (!ok) problem = 'This browser is not saving. Copy your data now.'; return ok; });
  if (Date.now() - last > 20 * 60e3) { last = Date.now(); keepOlder(copy); }
  return done;
}
// Up to 20 older copies, at most one every 20 minutes.
export async function keepOlder(copy) {
  if (!copy.rooms.length) return;
  try { await tx('older', 'readwrite', s => s.put(copy, copy.updatedAt)); const keys = await tx('older', 'readonly', s => s.getAllKeys()); for (const k of keys.slice(0, -20)) await tx('older', 'readwrite', s => s.delete(k)); } catch {}
}
export const older = async () => { try { return (await tx('older', 'readonly', s => s.getAll())).filter(valid).reverse(); } catch { return []; } };
export async function replace(d) { await keepOlder(JSON.parse(JSON.stringify(data))); data = d; return save(false); }
