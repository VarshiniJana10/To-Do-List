const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

const KEY = 'todo-list:v1';
const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) ?? []; } catch { return []; }
}
const save = (items) => localStorage.setItem(KEY, JSON.stringify(items));

let items = load();
let filter = 'all';

const listEl = $('#list');
const inputEl = $('#newTask');
const addBtn = $('#addBtn');
const clearDoneBtn = $('#clearDone');
const clearAllBtn = $('#clearAll');
const summaryEl = $('#summary');
const filterButtons = $$('.filters button');

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function addItem(text) {
    const t = text.trim();
    if (!t) return;
    items.push({ id: uid(), text: t, done: false });
    save(items); inputEl.value = ''; render();
}

function toggleItem(id) {
    items = items.map(it => it.id === id ? { ...it, done: !it.done } : it);
    save(items); render();
}

function removeItem(id) {
    items = items.filter(it => it.id !== id);
    save(items); render();
}

function clearDone() { items = items.filter(it => !it.done); save(items); render(); }
function clearAll() { items = []; save(items); render(); }

function setFilter(next) { filter = next; render(); }

function filteredItems() {
    if (filter === 'active') return items.filter(i => !i.done);
    if (filter === 'done') return items.filter(i => i.done);
    return items;
}

function render() {
    const subset = filteredItems();
    listEl.innerHTML = '';
    subset.forEach(it => listEl.appendChild(renderItem(it)));
    const total = items.length; const done = items.filter(i => i.done).length; const active = total - done;
    summaryEl.textContent = `${active} active • ${done} done • ${total} total`;
    filterButtons.forEach(btn => {
        const on = btn.dataset.filter === filter;
        btn.classList.toggle('active', on);
        btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
}

function renderItem(it) {
    const li = document.createElement('li');
    li.className = 'item' + (it.done ? ' done' : '');
    li.dataset.id = it.id;

    const check = document.createElement('input');
    check.type = 'checkbox'; check.className = 'check'; check.checked = it.done; check.ariaLabel = 'Mark complete';
    check.addEventListener('change', () => toggleItem(it.id));

    const label = document.createElement('div');
    label.className = 'label'; label.textContent = it.text; label.title = it.text;
    label.contentEditable = 'true';
    label.spellcheck = true;
    label.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); label.blur(); }
    });
    label.addEventListener('blur', () => {
        const txt = label.textContent.trim();
        items = items.map(x => x.id === it.id ? { ...x, text: txt || x.text } : x);
        save(items); render();
    });

    const del = document.createElement('button');
    del.className = 'remove'; del.textContent = 'Delete'; del.ariaLabel = 'Delete task';
    del.addEventListener('click', () => removeItem(it.id));

    li.append(check, label, del);
    return li;
}

addBtn.addEventListener('click', () => addItem(inputEl.value));
inputEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') addItem(inputEl.value); });
clearDoneBtn.addEventListener('click', clearDone);
clearAllBtn.addEventListener('click', clearAll);
filterButtons.forEach(btn => btn.addEventListener('click', () => setFilter(btn.dataset.filter)));
render();
