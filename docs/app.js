import {config as c} from './config.js';
import {mountFeatures} from './features.js';

const profiles = {
 nesto: ['Money workspace','Cash flow','Plan a salary allocation and track where your money goes.'],
 shadow: ['Resilience lab','Experiment health','Model a fault, inspect recovery, and export the synthetic run.'],
 deep: ['Image review desk','Review queue','Inspect local image edges and record a manual review.'],
 build: ['Product studio','Idea pipeline','Move ideas from discovery through prototype readiness.'],
 recircle: ['Recycling station','Material log','Calculate EcoPoints and record materials collected.'],
 rare: ['Research workspace','Milestone tracker','Track research and navigation milestones by review stage.'],
 teach: ['Learning workspace','Skill inventory','Compare skill evidence and search the local curriculum library.'],
 attend: ['Session register','Attendance overview','Mark attendance, check duplicates, and export the register.']
};
const [label, title, intro] = profiles[c.id];
document.title = c.name + ' | Interactive demo';
document.documentElement.dataset.project = c.id;
const app = document.querySelector('#app');
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const key = 'portfolio-demo-' + c.id;
const useServer = location.pathname.startsWith('/lab/');
let rows, writable = true;
try {
 const data = useServer ? await fetch('/api/workspace').then(r => {if (!r.ok) throw Error(); return r.json()}) : null;
 rows = (useServer ? data.records : JSON.parse(localStorage.getItem(key))) || structuredClone(c.seed);
} catch {
 rows = structuredClone(c.seed);
 if (useServer) writable = false;
}
if (!Array.isArray(rows)) rows = structuredClone(c.seed);

const mark = {nesto:'N',shadow:'S',deep:'D',build:'B',recircle:'R',rare:'R',teach:'T',attend:'A'}[c.id];
app.innerHTML = `
 <header class="topbar"><div class="topbar-inner">
  <a class="identity" href="./" aria-label="${esc(c.name)} home"><span class="mark" aria-hidden="true">${mark}</span><span>${esc(c.name)}<small>${esc(label)}</small></span></a>
  <a class="back" href="https://charansaisanjeevbasu-lgtm.github.io/#projects">← Portfolio</a>
 </div></header>
 <main class="shell">
  <div class="intro"><div class="eyebrow"><span class="live-dot"></span> Interactive demo</div><h1>${esc(title)}</h1><p>${esc(intro)}</p></div>
  <div class="focus" id="focus"><span id="metrics" hidden></span><aside class="snapshot"><div class="section-label">At a glance</div><div id="summary"></div></aside></div>
  <section class="records" aria-labelledby="records-title">
   <div class="records-head"><div><div class="section-label">Workspace records</div><h2 id="records-title">${esc(c.listTitle)}</h2></div><button id="add">+ ${esc(c.action)}</button></div>
   <div class="toolbar"><label class="search-label" for="search">Search</label><input id="search" type="search" placeholder="Search records"><button class="secondary" id="reset">Reset sample data</button></div>
   <div id="list"></div><p id="notice" class="notice" role="status"></p>
  </section>
  <footer><span>${esc(c.disclaimer || 'Sample workspace · Changes are saved in this browser.')}</span><span>Portfolio demo</span></footer>
 </main>
 <dialog id="editor"><form id="form"><div class="dialog-head"><h2 id="edit-title"></h2><button type="button" class="secondary" id="close">Close</button></div><div id="fields"></div><p role="alert" id="form-error"></p><button type="submit" id="submit">Save record</button></form></dialog>`;

let pending = Promise.resolve(), editing = -1, undo = null;
const notify = t => {$('#notice').textContent = t};
function save() {
 if (!writable) {notify('Server data could not be loaded. Reload before saving.'); return}
 if (useServer) {
  const body = JSON.stringify({records:rows});
  pending = pending.then(() => fetch('/api/workspace',{method:'PUT',headers:{'Content-Type':'application/json'},body})
   .then(r => {if (!r.ok) throw Error()}).catch(() => notify('Could not save to the server. Please retry.')));
 } else {
  try {localStorage.setItem(key, JSON.stringify(rows))} catch {notify('Browser storage is unavailable.')}
 }
}
function metric(m) {
 let v = m.field ? rows.reduce((a,r) => a + (Number(r[m.field]) || 0), 0) : rows.length;
 if (c.id === 'teach' && m.field === 'score') return (rows.length ? v / rows.length : 0).toLocaleString('en-IN',{maximumFractionDigits:1}) + ' / 100';
 if (m.match) v = rows.filter(r => r[m.match[0]] === m.match[1]).length;
 if (m.sumMatch) {const [f,k,x] = m.sumMatch; v = rows.filter(r => r[k] === x).reduce((a,r) => a + (Number(r[f]) || 0), 0)}
 return (m.prefix || '') + v.toLocaleString('en-IN',{maximumFractionDigits:2});
}
function summary() {
 const group = {nesto:'type',shadow:'status',deep:'status',build:'stage',recircle:'material',rare:'status',teach:'role',attend:'status'}[c.id];
 const counts = new Map();
 rows.forEach(r => {const k = String(r[group] || 'Other'); counts.set(k,(counts.get(k) || 0) + 1)});
 const segments = [...counts].map(([k,n],i) => `<span style="flex:${n};opacity:${Math.max(.35,1-i*.16)}" title="${esc(k)}: ${n}"></span>`).join('');
 $('#summary').innerHTML = c.metrics.map(m => `<div class="stat"><span>${esc(m.label)}</span><strong>${esc(metric(m))}</strong></div>`).join('') +
  (counts.size ? `<div class="distribution" aria-hidden="true">${segments}</div><div class="legend">${[...counts].map(([k,n]) => `<span>${esc(k)} · ${n}</span>`).join('')}</div>` : '<p class="muted">No records yet.</p>');
}
function list() {
 const q = $('#search').value.trim().toLowerCase();
 const matches = rows.map((r,i) => ({r,i})).filter(({r}) => Object.values(r).join(' ').toLowerCase().includes(q));
 if (!matches.length) {$('#list').innerHTML = '<div class="empty">No matching records. Clear the search or add a record.</div>'; return}
 if (c.id === 'build' || c.id === 'rare') {
  const [field,stages] = c.advance;
  $('#list').innerHTML = `<div class="board">${stages.map((stage,n) => {
   const cards = matches.filter(({r}) => r[field] === stage);
   return `<section class="board-column"><h3><span>${esc(stage)}</span><small>${cards.length}</small></h3>
    ${cards.map(({r,i}) => `<article class="board-card"><strong>${esc(r[c.titleField])}</strong><p>${esc(r.owner || r.area || '')}</p>
     <div><button class="text-btn" data-edit="${i}">Edit</button>${n < stages.length-1 ? `<button class="text-btn" data-next="${i}">Move forward</button>` : ''}<button class="text-btn danger" data-remove="${i}">Remove</button></div></article>`).join('') || '<p class="column-empty">No records</p>'}</section>`;
  }).join('')}</div>`;
  return;
 }
 const fields = c.fields.filter(f => f.key !== c.titleField);
 $('#list').innerHTML = `<div class="table-wrap"><table><thead><tr><th scope="col">${esc(c.fields.find(f => f.key === c.titleField)?.label || 'Record')}</th>${fields.map(f => `<th scope="col">${esc(f.label)}</th>`).join('')}<th scope="col">Actions</th></tr></thead><tbody>${matches.map(({r,i}) =>
  `<tr><th scope="row">${esc(r[c.titleField])}</th>${fields.map(f => `<td>${f.options ? `<span class="pill">${esc(r[f.key])}</span>` : esc(r[f.key])}</td>`).join('')}
  <td class="actions"><button class="text-btn" data-edit="${i}">Edit</button>${c.advance ? `<button class="text-btn" data-next="${i}">Advance</button>` : ''}<button class="text-btn danger" data-remove="${i}">Remove</button></td></tr>`
 ).join('')}</tbody></table></div>`;
}
function render() {summary(); list(); document.dispatchEvent(new Event('demo:updated'))}
function openEditor(i = -1) {
 editing = i;
 const r = rows[i] || {};
 $('#edit-title').textContent = i < 0 ? c.action : 'Edit record';
 $('#fields').innerHTML = c.fields.map(f => `<label>${esc(f.label)}${f.options ?
  `<select name="${esc(f.key)}">${f.options.map(o => `<option ${String(r[f.key]) === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>` :
  `<input name="${esc(f.key)}" type="${esc(f.type || 'text')}" required maxlength="80" value="${esc(r[f.key])}" ${f.type === 'number' ? 'min="0" step="any"' : ''}>`}</label>`).join('');
 $('#form-error').textContent = '';
 $('#editor').showModal();
}
$('#add').onclick = () => openEditor();
$('#close').onclick = () => $('#editor').close();
$('#form').onsubmit = e => {
 e.preventDefault();
 const r = Object.fromEntries(new FormData(e.target));
 if (c.unique && rows.some((old,i) => i !== editing && c.unique.every(k => String(old[k]).trim().toLowerCase() === String(r[k]).trim().toLowerCase()))) {
  $('#form-error').textContent = 'This entry already exists for this session.'; return;
 }
 if (editing < 0) rows.unshift(r); else rows[editing] = r;
 save(); render(); $('#editor').close(); notify('Record saved.');
};
$('#search').oninput = list;
$('#list').onclick = e => {
 const b = e.target.closest('button'); if (!b) return;
 if (b.dataset.edit !== undefined) return openEditor(Number(b.dataset.edit));
 if (b.dataset.next !== undefined && c.advance) {
  const [f,steps] = c.advance, r = rows[Number(b.dataset.next)];
  r[f] = steps[Math.min(steps.length - 1, steps.indexOf(r[f]) + 1)]; save(); render(); notify('Stage updated.'); return;
 }
 if (b.dataset.remove !== undefined) {
  const i = Number(b.dataset.remove); undo = {rows:structuredClone(rows)};
  rows.splice(i,1); save(); render(); notify('Record removed. ');
  const u = document.createElement('button'); u.className = 'text-btn'; u.textContent = 'Undo';
  u.onclick = () => {if (!undo) return; rows = undo.rows; undo = null; save(); render(); notify('Removal undone.')};
  $('#notice').append(u);
 }
};
$('#reset').onclick = () => {
 if (!confirm('Replace your records with the sample data?')) return;
 rows = structuredClone(c.seed); save(); render(); notify('Sample data restored.');
};
render();
mountFeatures(c,{
 rows:() => rows,
 add:r => {rows.unshift(r); save(); render(); notify('Record saved.')},
 upsert:(r,keys) => {
  const i = rows.findIndex(old => keys.every(k => String(old[k]).trim().toLowerCase() === String(r[k]).trim().toLowerCase()));
  if (i < 0) rows.unshift(r); else rows[i] = {...rows[i],...r};
  save(); render(); notify(i < 0 ? 'Record saved.' : 'Record updated.'); return i >= 0;
 }
});
$('#focus').querySelector('.panel')?.classList.add('feature');
if (!writable) notify('Server data could not be loaded. Reload before saving.');
