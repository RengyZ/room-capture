import { DIAGRAMS, DIAGRAM_CSS } from './diagrams.js';
import { LENS, LOOPS, roomPlan, expectedDiagonal } from './geometry.js';
import { SETTINGS, PHOTO_RULES, GUIDE, STEPS, STAIRS_STEP, STAIR_ORDER, ROOM_TYPES, EXTRA_BY_TYPE, HOUSE_NUMBERS, HOUSE_CHECKS } from './content.js';
import { icon } from './icons.js';
import * as store from './store.js';

const $ = s => document.querySelector(s);
const view = $('#view'), dock = $('#dock');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const D = () => store.data;
const LET = 'ABCDEFGHIJKLMNO', DIA = 'PQRSTUVWXYZ';

/* ---------- numbers: typed in cm, kept in mm ---------- */
const toMm = s => { const v = parseFloat(String(s).replace(',', '.')); return Number.isFinite(v) && v > 0 ? Math.round(v * 10) : null; };
const cm = mm => (mm == null ? '' : String(mm / 10).replace('.', ','));
const clock = iso => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
const ago = iso => { const m = Math.round((Date.now() - new Date(iso)) / 60e3); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };

/* ---------- what a room needs ---------- */
const roomOf = id => D().rooms.find(r => r.id === id);
const stepsOf = r => (r.type === 'Stairs' ? STAIR_ORDER.map(id => (id === 'stairs' ? STAIRS_STEP : STEPS.find(s => s.id === id))) : STEPS);
const st = (r, id) => (r.steps[id] ||= { done: false, passes: [], items: {} });
const live = (r, id) => { const p = r.steps[id]?.passes?.at(-1); return p && !p.end ? p : null; };
const planOf = r => roomPlan(r.w, r.d);
const lensName = r => LENS[planOf(r).lens].name;
const photos = (r, id) => { const p = planOf(r); return { eye: p.perLoop, high: p.perLoop, low: p.perLoop, middle: p.ceiling + p.floor, doorway: 30, stairs: 60 }[id]; };
const total = r => (r.type === 'Stairs' ? 60 : Math.ceil((planOf(r).total + 40) / 10) * 10);
const walls = r => r.walls || 4, dias = r => r.dias || 2;

// Four walls and two diagonals must fit together. Returns null until all six are filled in.
function roomCheck(r) {
  const m = r.measure;
  if (walls(r) !== 4 || !['A', 'B', 'C', 'D', 'P', 'Q'].every(k => m[k])) return null;
  const q = expectedDiagonal(m.A, m.B, m.C, m.D, m.P);
  if (Number.isNaN(q)) return { cls: 'bad', text: 'These cannot form a room. One number is wrong.' };
  const off = Math.round(Math.abs(q - m.Q));
  return off <= 10 ? { cls: 'ok', text: `Fits, ${off} mm difference` } : { cls: off > 20 ? 'bad' : '', text: `${off} mm off. Measure P and Q again.` };
}
function openingCheck(r, o) {
  const w = r.measure[o.wall]; if (!w || !o.left || !o.width || !o.right) return null;
  const off = Math.abs(o.left + o.width + o.right - w);
  return off <= 10 ? { cls: 'ok', text: `Fits wall ${o.wall}, ${off} mm difference` } : { cls: off > 20 ? 'bad' : '', text: `1 + 2 + 3 is ${off} mm off from wall ${o.wall}` };
}
// What is still open in one step, in plain words. Empty = finished.
function open(r, s) {
  const x = r.steps[s.id];
  if (s.kind === 'objects') return r.objects.length ? r.objects.flatMap(o => [!o.photos && `${o.name}: photos`, !(o.w && o.d && o.h) && `${o.name}: size`].filter(Boolean)) : x?.done ? [] : ['Nothing added'];
  if (s.kind !== 'measure') return x?.done ? [] : ['Not done'];
  const m = r.measure, out = [], miss = l => l.filter(k => !m[k]);
  if (r.type === 'Stairs') return EXTRA_BY_TYPE.Stairs.filter(l => !r.extra[l]);
  const w = miss([...LET.slice(0, walls(r))]), d = miss([...DIA.slice(0, dias(r))]), c = roomCheck(r);
  if (w.length) out.push(`Wall ${w.join(', ')}`); if (d.length) out.push(`Diagonal ${d.join(', ')}`);
  if (c && c.cls !== 'ok') out.push('Walls and diagonals do not fit');
  if (!['H1', 'H2', 'H3', 'H4', 'H5'].some(k => m[k])) out.push('Ceiling height');
  if (!m.X12 && !m.X34) out.push('Cross to cross');
  if (!r.openings.length) out.push('Doors and windows');
  for (const o of r.openings) { const need = ['left', 'width', 'right', 'height', o.kind === 'Window' ? 'sill' : 'depth'].filter(k => !o[k]).length, q = openingCheck(r, o); if (need) out.push(`${o.kind} ${o.id}: ${need} number${need > 1 ? 's' : ''}`); else if (q && q.cls !== 'ok') out.push(`${o.kind} ${o.id} does not fit`); }
  return out;
}
const musts = r => stepsOf(r).filter(s => s.must && open(r, s).length);
const nextStep = r => stepsOf(r).find(s => live(r, s.id)) || stepsOf(r).find(s => open(r, s).length);

/* ---------- pieces ---------- */
const bar = (back, right = '') => `<div class="top">${back ? `<button class="pill round" data-go="${back}" aria-label="Back">${icon('back')}</button>` : '<span class="name">Capture</span>'}${right}</div>`;
const head = (t, p) => `<header class="head"><h1>${esc(t)}</h1>${p ? `<p>${esc(p)}</p>` : ''}</header>`;
const go = (label, attr, ic = 'arrow') => `<button class="go" ${attr}>${esc(label)}${icon(ic)}</button>`;
const step = (cls, ic, title, sub, attr, end) => `<button class="${cls}" ${attr}><span class="c">${icon(ic)}</span><span class="w"><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>${end ?? `<span class="ch">${icon('next')}</span>`}</button>`;
const tick = (on, t, act, sub) => `<button class="${on ? 'done' : ''}" data-act="${act}" aria-pressed="${!!on}"><span class="c">${icon('check')}</span><span class="w"><b>${esc(t)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>`;
const num = (label, path, val) => `<label class="f"><span>${esc(label)}</span><input inputmode="decimal" enterkeyhint="done" autocomplete="off" data-mm="${esc(path)}" value="${cm(val)}" placeholder="–"></label>`;
const say = c => (c ? `<div class="say ${c.cls}"><i></i>${esc(c.text)}</div>` : '');
const list = l => `<ul class="do">${l.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`;
const pic = (k, o) => DIAGRAMS[k](o);
const toast = s => { const t = $('#toast'); t.textContent = s; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2400); };
// The room's own shape, drawn small.
const plan = r => { const s = Math.min(58 / r.w, 38 / r.d), w = r.w * s, d = r.d * s, x = (64 - w) / 2, y = (42 - d) / 2, g = Math.min(9, w * 0.3); return `<span class="plan"><svg viewBox="0 0 64 42" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M${x + g + 4} ${y + d}H${x + w}V${y}H${x}V${y + d}H${x + 4}"/></svg></span>`; };

/* ---------- pages: each returns [page, button at the bottom] ---------- */
const S = {};
S.rooms = () => {
  const d = D(), set = SETTINGS.filter(s => d.settings[s.id]).length, fin = d.rooms.filter(r => !musts(r).length).length;
  const b = d.backup, touch = navigator.standalone === false && matchMedia('(pointer:coarse)').matches;
  let h = bar('', `<button class="pill" data-go="#/guide">Guide</button>`) + head('Rooms', d.rooms.length ? `${fin} of ${d.rooms.length} finished` : 'Start with one test room.');
  if (touch) h += `<section class="ticket"><div class="steps"><div class="st now"><span class="c">${icon('phone')}</span><span class="w"><b>First: add this to your Home Screen</b><small>Share, then Add to Home Screen. Open it from there from now on.</small></span></div></div></section>`;
  if (set < SETTINGS.length) h += `<section class="ticket"><div class="steps">${step('now', 'phone', 'Set up the iPhone', `${set} of ${SETTINGS.length} done`, 'data-go="#/settings"')}</div></section>`;
  for (const f of d.floors) {
    const rs = d.rooms.filter(r => r.floor === f.id); if (!rs.length) continue;
    h += `${d.floors.length > 1 ? `<h2 class="over">${esc(f.name)}</h2>` : ''}<section class="ticket"><div class="steps line">` + rs.map(r => { const all = stepsOf(r), n = all.filter(s => !open(r, s).length).length, nx = nextStep(r); return step(!musts(r).length ? 'done' : n ? 'now' : '', !musts(r).length ? 'check' : r.type.replace(' ', ''), r.name, !musts(r).length ? 'Finished' : n ? `Next: ${nx.title}` : 'Not started', `data-go="#/room/${r.id}"`, `<span class="n">${n}/${all.length}</span>`); }).join('') + '</div></section>';
  }
  if (d.rooms.length) h += `<div class="boxes"><button data-go="#/leave">${icon('leave')}<span><b>Before you leave</b><small>What is still missing</small></span></button><button data-go="#/copy">${icon('save')}<span><b>Save a copy</b><small>${b.at ? `Last one ${ago(b.at)}` : 'Not saved yet'}</small></span></button></div>`;
  return [h, go('Add a room', 'data-go="#/new"', 'plus')];
};
S.new = () => [`${bar('#/')}${head('New room', 'A rough size is enough.')}<form class="ticket" data-form="room" id="nr"><div class="stack">
  <label class="f"><span>Kind</span><select name="type">${ROOM_TYPES.map(t => `<option>${t}</option>`).join('')}</select></label>
  <label class="f"><span>Name</span><input name="name" autocomplete="off" placeholder="Same as the kind"></label>
  <label class="f"><span>Floor</span><select name="floor">${D().floors.map(f => `<option value="${f.id}">${esc(f.name)}</option>`).join('')}<option value="+">Another floor…</option></select></label>
  <div class="nums two"><label class="f"><span>Length, metres</span><input name="w" inputmode="decimal" autocomplete="off" placeholder="5"></label><label class="f"><span>Width, metres</span><input name="d" inputmode="decimal" autocomplete="off" placeholder="4"></label></div></div></form>`,
  go('Add', 'form="nr"', 'plus')];
S.room = id => {
  const r = roomOf(id); if (!r) return S.rooms();
  const nx = nextStep(r);
  const rows = stepsOf(r).map(s => { const o = open(r, s), p = r.steps[s.id]?.passes.at(-1), on = !o.length; const sub = live(r, s.id) ? 'Running' : on && p?.end ? `${clock(p.start)}–${clock(p.end)}` : s.kind === 'measure' && Object.keys(r.measure).length && !on ? `${o.length} thing${o.length > 1 ? 's' : ''} missing` : s.sub || (s.must ? '' : 'If you want to move it later'); return step(on ? 'done' : s === nx ? 'now' : '', s.id, s.title, sub, `data-go="#/room/${r.id}/${s.id}"`); }).join('');
  return [`${bar('#/')}<section class="ticket" style="margin-top:22px"><div class="id">${plan(r)}<div><h2>${esc(r.name)}</h2><span class="code">${r.id}</span><small>about ${total(r)} photos</small></div></div><hr><div class="steps line">${rows}</div></section>
  <section class="ticket"><label class="f"><span>Good to know</span><textarea data-text="notes" placeholder="What is behind this wall, what was changed and when">${esc(r.notes)}</textarea></label></section>
  <button class="quiet" data-act="delroom:${r.id}">Delete room</button>`, nx ? go(live(r, nx.id) ? `Back to ${nx.title}` : nx.title, `data-go="#/room/${r.id}/${nx.id}"`) : go('Room finished', 'data-go="#/"', 'check')];
};
S.step = (id, sid) => {
  const r = roomOf(id), all = r && stepsOf(r), s = all?.find(x => x.id === sid); if (!s) return S.rooms();
  const x = st(r, sid), g = GUIDE.find(q => q.id === s.guide), after = all.slice(all.indexOf(s) + 1).find(q => open(r, q).length), key = `${r.id}:${sid}`;
  const onward = after ? go(after.title, `data-go="#/room/${r.id}/${after.id}"`) : go('Back to the room', `data-go="#/room/${r.id}"`, 'check');
  const top = bar(`#/room/${r.id}`, x.done && s.kind === 'photo' && !live(r, sid) ? `<button class="pill" data-act="start:${key}">Do it again</button>` : '');

  if (s.kind === 'check') return [`${top}${head(s.title, sid === 'ready' ? `Write ${r.id} on a paper and photograph it first.` : r.name)}<section class="ticket"><div class="steps tick">${s.items.map(([k, t]) => tick(x.items[k], t, `item:${key}:${k}`)).join('')}</div></section>${sid === 'ready' ? `<section class="ticket">${pic('crosses')}</section>` : ''}`, onward];

  if (s.kind === 'photo') {
    const l = LOOPS.find(q => q.id === s.loop), n = photos(r, sid), run = live(r, sid);
    let h = top + head(s.title + (s.sub ? `: ${s.sub.toLowerCase()}` : ''), l ? '' : g.lead);
    if (l) h += `<section class="ticket">${pic('loopPlan', { w: r.w, d: r.d, caption: false })}<hr><div class="facts"><div><b>${l.height * 100} cm</b><span>height</span></div><div><b>${l.tilt ? Math.abs(l.tilt) + '°' : '0°'}</b><span>${l.tilt ? (l.tilt < 0 ? 'tilted down' : 'tilted up') : 'straight'}</span></div><div><b>${n}</b><span>photos, ${lensName(r)}</span></div></div></section><section class="ticket">${pic('heights', { only: s.loop })}</section><section class="ticket">${list(PHOTO_RULES)}</section><section class="ticket">${pic('corner')}</section>`;
    else { h += (g.dg || []).map(k => `<section class="ticket">${pic(k, k === 'lidar' ? { w: Math.max(3.4, r.w), d: Math.max(3.4, r.d) } : undefined)}</section>`).join('') + `<section class="ticket">${list(g.steps)}</section>`;
      if (sid === 'doorway') { const m = GUIDE.find(q => q.id === 'mirror'); h += `<h2 class="over">${m.title}</h2><section class="ticket">${pic('mirror')}</section><section class="ticket">${list(m.steps)}</section>`; } }
    if (x.passes.some(p => p.end)) h += `<section class="ticket">${x.passes.map((p, i) => (p.end ? `<div class="between" style="min-height:40px"><b style="font-weight:600">${clock(p.start)}–${clock(p.end)}</b><button class="x" data-act="delpass:${key}:${i}">Delete</button></div>` : '')).join('')}</section>`;
    return [h, run ? `<button class="go live" data-act="stop:${key}"><span class="pulse"></span>Done <time data-since="${run.start}"></time></button>` : x.done ? onward : go('Start', `data-act="start:${key}"`)];
  }
  if (s.kind === 'measure') {
    const m = r.measure, ex = EXTRA_BY_TYPE[r.type] || [];
    let h = `${top}${head('Measure', 'In centimetres. Half a centimetre is 0,5.')}`;
    if (r.type !== 'Stairs') h += `<section class="ticket">${pic('measureRoom', { w: r.w, d: r.d })}<hr>
      <div class="between"><h2>Walls</h2><span>${walls(r) > 4 ? `<button class="x" data-act="wall:${r.id}:-2">Fewer corners</button>` : ''}<button class="x" data-act="wall:${r.id}:2">More corners</button></span></div><div class="nums">${[...LET.slice(0, walls(r)), ...(walls(r) > 4 ? '' : DIA.slice(0, 2))].map(k => num(k, `measure.${k}`, m[k])).join('')}</div>${walls(r) > 4 ? `<hr><h2>Corner to corner</h2><p class="note">Number the corners clockwise. Start each line from the corner that sticks into the room.</p><div class="nums two">${[...DIA.slice(0, dias(r))].map(k => num(k, `measure.${k}`, m[k]) + `<label class="f"><span>${k} is between</span><input inputmode="numeric" autocomplete="off" data-text="lines.${k}" value="${esc(r.lines?.[k])}" placeholder="1 and 3"></label>`).join('')}</div>` : ''}<div id="chk">${say(roomCheck(r))}</div><hr>
      <h2>Floor to ceiling</h2><div class="nums">${['H1', 'H2', 'H3', 'H4', 'H5'].map((k, i) => num(i < 4 ? `Corner ${i + 1}` : 'Middle', `measure.${k}`, m[k])).join('')}</div><hr>
      <h2>Cross to cross</h2><div class="nums two">${num('1–2', 'measure.X12', m.X12)}${num('3–4', 'measure.X34', m.X34)}</div></section>
      <h2 class="over">Doors and windows</h2><section class="ticket">${pic('measureWall')}</section>` + r.openings.map((o, i) => `<section class="ticket"><div class="between"><h2>${o.kind} ${o.id.slice(1)}</h2><button class="x" data-act="delopen:${r.id}:${i}">Delete</button></div><div class="nums two"><label class="f"><span>In wall</span><select data-text="openings.${i}.wall">${[...LET.slice(0, walls(r))].map(w => `<option ${o.wall === w ? 'selected' : ''}>${w}</option>`).join('')}</select></label>${o.kind === 'Door' ? `<label class="f"><span>Leads to</span><select data-text="openings.${i}.to"><option value="">–</option>${D().rooms.filter(q => q !== r).map(q => `<option value="${q.id}" ${o.to === q.id ? 'selected' : ''}>${esc(q.name)}</option>`).join('')}<option value="out" ${o.to === 'out' ? 'selected' : ''}>Outside</option></select></label>` : num('Wall thickness', `openings.${i}.depth`, o.depth)}</div>
      <div class="nums">${num('1 left', `openings.${i}.left`, o.left)}${num('2 width', `openings.${i}.width`, o.width)}${num('3 right', `openings.${i}.right`, o.right)}${num('4 height', `openings.${i}.height`, o.height)}${o.kind === 'Window' ? num('5 from floor', `openings.${i}.sill`, o.sill) : num('Thickness', `openings.${i}.depth`, o.depth)}</div><div id="op${i}">${say(openingCheck(r, o))}</div></section>`).join('') + `<div class="pills"><button class="pill" data-act="addopen:${r.id}:Door">${icon('plus')}Door</button><button class="pill" data-act="addopen:${r.id}:Window">${icon('plus')}Window</button></div>`;
    else h += `<section class="ticket">${pic('stairs')}</section>`;
    if (ex.length) h += `${r.type === 'Stairs' ? '' : `<h2 class="over">${esc(r.type)}</h2>`}<section class="ticket"><div class="stack">${ex.map(l => (l.startsWith('Number') ? `<label class="f"><span>${l}</span><input inputmode="numeric" data-count="${l}" value="${r.extra[l] ?? ''}" placeholder="–"></label>` : num(l, `extra.${l}`, r.extra[l]))).join('')}</div></section>`;
    return [h + `<section class="ticket"><label class="f"><span>Anything else you measured</span><textarea data-text="measureNotes" placeholder="Niche in wall B: 34 cm deep">${esc(r.measureNotes)}</textarea></label></section>`, onward];
  }
  const b = GUIDE.find(q => q.id === 'behind');
  return [`${top}${head('Furniture', 'Only what you want to move around later.')}` + r.objects.map((o, i) => `<section class="ticket"><div class="between"><h2>${esc(o.name)}</h2><button class="x" data-act="delobj:${r.id}:${i}">Delete</button></div><div class="nums">${num('Width', `objects.${i}.w`, o.w)}${num('Depth', `objects.${i}.d`, o.d)}${num('Height', `objects.${i}.h`, o.h)}</div><div class="steps tick" style="margin-top:10px">${tick(o.photos, 'Photographed all the way round', `obj:${r.id}:${i}:photos`)}${tick(o.behind, 'Wall and floor behind it', `obj:${r.id}:${i}:behind`)}</div></section>`).join('') + `<form class="ticket rise add" data-form="object"><label class="f"><span>Add furniture</span><input name="name" placeholder="Sofa" autocomplete="off" required></label><button class="go">Add</button></form>
    ${r.objects.length ? '' : `<button class="quiet" data-act="nofurn:${r.id}">${x.done ? 'There is furniture after all' : 'Nothing to move here'}</button>`}<section class="ticket">${pic('orbit')}<hr>${list(g.steps)}</section><section class="ticket">${pic('behind')}<hr>${list(b.steps)}</section>`, onward];
};
S.settings = () => [`${bar('#/')}${head('Set up the iPhone', 'Once. Tap each line when it is done.')}<section class="ticket"><div class="steps tick">${SETTINGS.map(s => tick(D().settings[s.id], s.set, `set:${s.id}`, s.path)).join('')}</div></section>`, go('Done', 'data-go="#/"', 'check')];
S.guide = id => {
  const G = GUIDE.filter(g => !g.settings), g = G.find(x => x.id === id);
  if (!g) return [`${bar('#/')}${head('Guide')}<section class="ticket"><div class="steps">${G.map((q, i) => `<button data-go="#/guide/${q.id}"><span class="c">${i + 1}</span><span class="w"><b>${esc(q.title)}</b></span><span class="ch">${icon('next')}</span></button>`).join('')}</div></section>`, ''];
  const nx = G[G.indexOf(g) + 1];
  return [`${bar('#/guide')}${head(g.title, g.lead)}${(g.dg || []).map(k => `<section class="ticket">${pic(k)}</section>`).join('')}${g.steps ? `<section class="ticket">${list(g.steps)}</section>` : ''}`, nx ? go(nx.title, `data-go="#/guide/${nx.id}"`) : ''];
};
S.leave = () => {
  const h = D().house, rs = D().rooms.map(r => [r, musts(r)]).filter(([, m]) => m.length), n = rs.length + HOUSE_NUMBERS.slice(0, 4).filter(k => !h.numbers[k]).length + HOUSE_CHECKS.filter(c => !h.checks[c[0]]).length;
  return [`${bar('#/')}${head('Before you leave', n ? `${n} thing${n > 1 ? 's' : ''} still open` : 'Everything is done. You can go.')}${rs.length ? `<section class="ticket"><div class="steps">${rs.map(([r, m]) => step('now', r.type.replace(' ', ''), r.name, `${m.length} step${m.length > 1 ? 's' : ''} open`, `data-go="#/room/${r.id}"`)).join('')}</div></section>` : ''}
  <section class="ticket"><div class="steps tick">${HOUSE_CHECKS.map(([k, t]) => tick(h.checks[k], t, `hc:${k}`)).join('')}</div></section>
  <section class="ticket">${pic('joinRooms')}<hr><div class="nums two">${HOUSE_NUMBERS.map(k => num(k, `house.numbers.${k}`, h.numbers[k])).join('')}</div></section>`, ''];
};
S.copy = () => { const b = D().backup; return [`${bar('#/')}${head('Save a copy', b.at ? `Last one ${ago(b.at)}, ${b.changes} change${b.changes === 1 ? '' : 's'} since.` : 'Everything is only on this iPhone. Save a copy every evening.')}<section class="ticket">${list(['Tap Save, then Save to Files.', 'Your photos are not in it. They stay in the Photos app.'])}</section><div class="pills"><label class="pill">Open a copy<input type="file" id="imp" accept=".json,.txt,application/json,text/plain" hidden></label></div><div id="older"></div>`, go('Save', 'data-act="export"', 'save')]; };
async function showOlder() {
  const l = (await store.older()).slice(0, 6), el = $('#older'); if (!el || !l.length) return;
  el.innerHTML = `<h2 class="over">Earlier versions</h2><section class="ticket"><div class="steps">${l.map((d, i) => `<button data-act="older:${i}"><span class="w"><b>${new Date(d.updatedAt).toLocaleString([], { weekday: 'long', hour: '2-digit', minute: '2-digit', hour12: false })}</b></span><span class="n">${d.rooms.length} room${d.rooms.length === 1 ? '' : 's'}</span></button>`).join('')}</div></section>`;
}

/* ---------- moving around ---------- */
const parts = () => location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
const room = () => { const p = parts(); return p[0] === 'room' ? roomOf(p[1]) : null; };
const build = () => { const [a = 'rooms', b, c] = parts(); return a === 'room' ? (c ? S.step(b, c) : S.room(b)) : ['new', 'settings', 'guide', 'leave', 'copy'].includes(a) ? S[a](b) : S.rooms(); };
// After a tick only that line, the subtitle and the button change, so the tick can fade in.
function soft() {
  const [page, cta] = build(), t = document.createElement('template'); t.innerHTML = page; dock.innerHTML = cta;
  t.content.querySelectorAll('[aria-pressed]').forEach(n => { const o = view.querySelector(`[data-act="${n.dataset.act}"]`); if (o) { o.className = n.className; o.setAttribute('aria-pressed', n.getAttribute('aria-pressed')); } });
  const p = view.querySelector('.head p'), q = t.content.querySelector('.head p'); if (p && q) p.textContent = q.textContent;
}
function render(arrive) {
  const a = parts()[0], y = scrollY, [page, cta] = build();
  view.className = (cta ? 'cta ' : '') + (arrive ? 'in' : ''); view.innerHTML = page; dock.innerHTML = cta; dock.hidden = !cta;
  scrollTo(0, arrive ? 0 : y); if (a === 'copy') showOlder(); ticktock();
}
function ticktock() { const t = $('time[data-since]'); if (t) { const s = Math.max(0, Math.floor((Date.now() - new Date(t.dataset.since)) / 1000)); t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; } }
setInterval(ticktock, 1000);
const to = h => { if (location.hash === h) render(true); else location.hash = h; };
const commit = (again = true) => { store.save().then(ok => { if (!ok) toast(store.problem); }); if (again) render(); };
const ticked = () => { commit(false); soft(); };
const setPath = (o, path, v) => { const [a, ...rest] = path.split('.'); if (!rest.length) { o[a] = v; return; } setPath((o[a] ??= {}), rest.join('.'), v); };

const A = {
  start: (id, sid) => { const r = roomOf(id), t = store.now(); D().rooms.forEach(q => Object.values(q.steps).forEach(x => { const p = x.passes?.at(-1); if (p && !p.end) p.end = t; })); st(r, sid).passes.push({ start: t, end: null }); commit(); },
  stop: (id, sid) => { const x = st(roomOf(id), sid); x.passes.at(-1).end = store.now(); x.done = true; commit(); toast('Saved'); },
  item: (id, sid, k) => { const x = st(roomOf(id), sid); x.items[k] = !x.items[k]; x.done = STEPS.find(s => s.id === sid).items.every(i => x.items[i[0]]); ticked(); },
  set: k => { D().settings[k] = !D().settings[k]; ticked(); },
  hc: k => { D().house.checks[k] = !D().house.checks[k]; ticked(); },
  wall: (id, n) => { const r = roomOf(id); r.walls = Math.min(12, Math.max(4, walls(r) + +n)); r.dias = r.walls - 2; commit(); },
  delpass: (id, sid, i) => { if (!confirm('Delete this time?')) return; const x = st(roomOf(id), sid); x.passes.splice(+i, 1); x.done = x.passes.some(p => p.end); commit(); },
  delroom: id => { const r = roomOf(id); if (confirm(`Delete ${r.name} and its measurements?`)) store.keepOlder(JSON.parse(JSON.stringify(D()))).then(() => { D().rooms = D().rooms.filter(q => q !== r); store.save(); to('#/'); }); },
  addopen: (id, kind) => { const r = roomOf(id), n = 1 + Math.max(0, ...r.openings.filter(o => o.kind === kind).map(o => +o.id.slice(1))); r.openings.push({ id: kind[0] + n, kind, wall: 'A' }); commit(); },
  delopen: (id, i) => { if (confirm('Delete this one?')) { roomOf(id).openings.splice(+i, 1); commit(); } },
  obj: (id, i, k) => { const o = roomOf(id).objects[+i]; o[k] = !o[k]; ticked(); },
  delobj: (id, i) => { if (confirm('Delete this one?')) { roomOf(id).objects.splice(+i, 1); commit(); } },
  nofurn: id => { const x = st(roomOf(id), 'objects'); x.done = !x.done; commit(); },
  older: async i => { const d = (await store.older())[+i]; if (d && confirm('Go back to this version? The current one stays in this list.')) { await store.replace(d); to('#/'); } },
  export: async () => {
    const t = new Date(), z = n => String(n).padStart(2, '0'), name = `capture-${t.getFullYear()}-${z(t.getMonth() + 1)}-${z(t.getDate())}-${z(t.getHours())}${z(t.getMinutes())}`;
    const body = JSON.stringify({ ...D(), exportedAt: store.now() }, null, 1), ok = () => { D().backup = { at: store.now(), changes: 0 }; store.save(false); render(); toast('Copy saved'); };
    for (const [ext, type] of [['json', 'application/json'], ['txt', 'text/plain']]) {
      const f = new File([body], `${name}.${ext}`, { type }); if (!navigator.canShare?.({ files: [f] })) continue;
      try { await navigator.share({ files: [f] }); ok(); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'application/json' })); a.download = `${name}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30e3); ok();
  },
};
document.addEventListener('click', e => { const a = e.target.closest('[data-act]'), g = e.target.closest('[data-go]'); if (a) { const [k, ...v] = a.dataset.act.split(':'); A[k]?.(...v); } else if (g) to(g.dataset.go); });
// Saved on every keystroke. Only the check line is redrawn, so the keyboard stays open.
document.addEventListener('input', e => {
  const t = e.target, r = room(), d = t.dataset;
  if (d.mm) setPath(d.mm.startsWith('house.') ? D() : r, d.mm, toMm(t.value)); else if (d.count) r.extra[d.count] = parseInt(t.value, 10) || null; else if (d.text) setPath(r, d.text, t.value); else return;
  commit(false); if (!r) return;
  if ($('#chk')) $('#chk').innerHTML = say(roomCheck(r)); r.openings.forEach((o, i) => { const el = $(`#op${i}`); if (el) el.innerHTML = say(openingCheck(r, o)); });
});
document.addEventListener('change', async e => {
  if (e.target.id !== 'imp') return;
  try { const d = JSON.parse(await e.target.files[0].text()); if (!store.valid(d)) throw 0; if (confirm(`Open this copy with ${d.rooms.length} room${d.rooms.length === 1 ? '' : 's'}? It replaces what is here now.`)) { delete d.exportedAt; await store.replace(d); to('#/'); toast('Copy opened'); } } catch { toast('This is not a copy from this app'); }
  e.target.value = '';
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, v = Object.fromEntries(new FormData(f));
  if (f.dataset.form === 'object') { const l = room().objects; l.push({ id: 'O' + String(1 + Math.max(0, ...l.map(o => +o.id.slice(1)))).padStart(2, '0'), name: v.name.trim() }); commit(); return; }
  const size = (s, def) => { const n = parseFloat(String(s).replace(',', '.')); return n > 0 ? Math.min(30, Math.max(0.8, n)) : def; };
  let floor = v.floor; const d = D();
  if (floor === '+') { const name = prompt('Name of the floor', d.floors.length === 1 ? 'Upstairs' : ''); if (!name?.trim()) return; floor = 'F' + (1 + Math.max(...d.floors.map(x => +x.id.slice(1)))); d.floors.push({ id: floor, name: name.trim() }); }
  const n = 1 + Math.max(0, ...d.rooms.filter(q => q.floor === floor).map(q => +q.id.split('-R')[1])), id = `${floor}-R${String(n).padStart(2, '0')}`;
  d.rooms.push({ id, floor, name: v.name.trim() || v.type, type: v.type, w: size(v.w, 5), d: size(v.d, 4), walls: 4, dias: 2, steps: {}, measure: {}, extra: {}, openings: [], objects: [], notes: '', measureNotes: '' });
  commit(false); location.replace(`#/room/${id}`);
});
addEventListener('focusin', e => { if (e.target.matches('input:not([type=file]),textarea')) dock.style.display = 'none'; });
addEventListener('focusout', () => { dock.style.display = ''; });
addEventListener('hashchange', () => render(true));
document.addEventListener('visibilitychange', () => { if (!document.hidden) ticktock(); });

const css = document.createElement('style'); css.textContent = DIAGRAM_CSS; document.head.append(css);
store.load().then(() => render(true));
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
