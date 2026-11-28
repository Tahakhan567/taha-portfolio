const $ = (id) => document.getElementById(id);
let tasks = [];
let filter = 'all';

try { tasks = JSON.parse(localStorage.getItem('tasks')) || []; } catch (e) { tasks = []; }
const save = () => { try { localStorage.setItem('tasks', JSON.stringify(tasks)); } catch (e) {} };
const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Themes ---------- */
function setTheme(name) {
  document.documentElement.dataset.theme = name;
  document.querySelectorAll('.swatch').forEach(s => s.classList.toggle('on', s.dataset.set === name));
  try { localStorage.setItem('theme', name); } catch (e) {}
}
document.querySelectorAll('.swatch').forEach(s => s.addEventListener('click', () => setTheme(s.dataset.set)));
const THEMES = ['candy','forest','neon','mono'];
let savedTheme = 'candy';
try { savedTheme = localStorage.getItem('theme') || 'candy'; } catch (e) {}
if (!THEMES.includes(savedTheme)) savedTheme = 'candy';
setTheme(savedTheme);

/* ---------- Rendering ---------- */
function updateStats() {
  const done = tasks.filter(t => t.done).length;
  const pct = tasks.length ? Math.round(done / tasks.length * 100) : 0;
  $('summary').textContent = `${done} of ${tasks.length} done`;
  $('percent').textContent = pct + '%';
  $('bar').style.width = pct + '%';
}

// mode: 'stagger' (rows slide in one by one), a task id (highlight new row), or 'none'
function render(mode = 'none') {
  const visible = tasks.filter(t => filter === 'all' || (filter === 'done' ? t.done : !t.done));
  const list = $('list');

  if (!visible.length) {
    const msg = tasks.length ? 'Nothing in this view.' : 'No tasks yet. Type one above and press Enter.';
    list.innerHTML = `<div class="empty"><i class="bi bi-check2-circle"></i><p class="mt-2 mb-0">${msg}</p></div>`;
  } else {
    list.innerHTML = visible.map((t, i) => {
      const cls = mode === 'stagger' ? 'enter' : (mode === t.id ? 'enter fresh' : '');
      return `
      <div class="task ${t.priority} ${t.done ? 'done' : ''} ${cls}" style="--i:${i}" data-id="${t.id}">
        <input class="form-check-input" type="checkbox" ${t.done ? 'checked' : ''} aria-label="Mark done">
        <span class="text" title="Double-click to edit">${escapeHtml(t.text)}</span>
        <button class="icon-btn edit" aria-label="Edit task"><i class="bi bi-pencil"></i></button>
        <button class="icon-btn del" aria-label="Delete task"><i class="bi bi-x-lg"></i></button>
      </div>`;
    }).join('');
  }
  updateStats();
}

// Play the exit animation on rows, then run a callback
function removeRows(rows, after) {
  if (!rows.length) { after(); return; }
  rows.forEach(r => r.classList.add('removing'));
  setTimeout(after, 340);
}

/* ---------- Actions ---------- */
function addTask() {
  const input = $('taskInput');
  const text = input.value.trim();
  if (!text) {
    input.classList.remove('shake'); void input.offsetWidth; input.classList.add('shake');
    input.focus(); return;
  }
  const t = { id: Date.now(), text, priority: $('priority').value, done: false };
  tasks.unshift(t);
  input.value = '';
  if (filter === 'done') { filter = 'all'; syncFilterButtons(); }
  save(); render(t.id);
}

function startEdit(row) {
  const task = tasks.find(t => t.id == row.dataset.id);
  const span = row.querySelector('.text');
  const input = document.createElement('input');
  input.className = 'form-control edit-input';
  input.value = task.text;
  span.replaceWith(input);
  input.focus();
  let closed = false;
  const finish = (commit) => {
    if (closed) return; closed = true;
    const v = input.value.trim();
    if (commit && v) task.text = v;
    save(); render();
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') finish(true);
    if (e.key === 'Escape') finish(false);
  });
  input.addEventListener('blur', () => finish(true));
}

function syncFilterButtons() {
  document.querySelectorAll('.filters .btn').forEach(b => b.classList.toggle('active', b.dataset.filter === filter));
}

/* ---------- Events ---------- */
$('addBtn').addEventListener('click', addTask);
$('taskInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') addTask(); });

$('list').addEventListener('click', (e) => {
  const row = e.target.closest('.task');
  if (!row) return;
  const id = row.dataset.id;

  if (e.target.closest('.del')) {
    removeRows([row], () => { tasks = tasks.filter(t => t.id != id); save(); render(); });
  } else if (e.target.closest('.edit')) {
    startEdit(row);
  } else if (e.target.matches('input[type=checkbox]')) {
    const t = tasks.find(t => t.id == id);
    t.done = e.target.checked;
    row.classList.toggle('done', t.done);          // animates in place (no re-render)
    save(); updateStats();
    if (filter !== 'all') removeRows([row], () => render());   // row leaves the filtered view
  }
});

$('list').addEventListener('dblclick', (e) => {
  const row = e.target.closest('.task');
  if (row && e.target.classList.contains('text')) startEdit(row);
});

document.querySelectorAll('.filters .btn').forEach(btn => {
  btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    syncFilterButtons();
    render('stagger');
  });
});

$('clearBtn').addEventListener('click', () => {
  const rows = [...document.querySelectorAll('.task.done')];
  tasks = tasks.filter(t => !t.done);
  save();
  removeRows(rows, () => render());
  if (!rows.length) updateStats();
});

$('today').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
render('stagger');
