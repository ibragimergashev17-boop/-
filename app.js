
const STORAGE_KEY = 'todo_notes';
const THEME_KEY   = 'todo_dark';

let notes  = [];
let filter = 'all';

const notesList    = document.getElementById('notesList');
const searchInput  = document.getElementById('searchInput');
const fabBtn       = document.getElementById('fabBtn');
const darkToggle   = document.getElementById('darkToggle');
const modalOverlay = document.getElementById('modalOverlay');
const modalClose   = document.getElementById('modalClose');
const cancelBtn    = document.getElementById('cancelBtn');
const applyBtn     = document.getElementById('applyBtn');
const noteInput    = document.getElementById('noteInput');
const filterBtns   = document.querySelectorAll('.filter-btn');

function saveNotes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function loadNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    notes = raw ? JSON.parse(raw) : [];
  } catch (e) {
    notes = [];
  }
}

function saveTheme(isDark) {
  localStorage.setItem(THEME_KEY, isDark ? '1' : '0');
}

function loadTheme() {
  return localStorage.getItem(THEME_KEY) === '1';
}

function formatDate(ts) {
  const d = new Date(ts);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
       + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

function getFiltered() {
  const q = searchInput.value.trim().toLowerCase();
  return notes.filter(n => {
    const matchFilter =
      filter === 'all'    ? true :
      filter === 'active' ? !n.done :
                             n.done;
    const matchSearch = !q || n.text.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });
}

function render() {
  const list = getFiltered();
  notesList.innerHTML = '';

  if (list.length === 0) {
    notesList.innerHTML = `
      <div class="empty-state">
        <div class="empty-illustration">🔍</div>
        <p>Empty...</p>
      </div>`;
    return;
  }

  list.forEach(note => {
    const card = document.createElement('div');
    card.className = 'note-card' + (note.done ? ' done' : '');
    card.dataset.id = note.id;

    card.innerHTML = `
      <div class="note-check ${note.done ? 'checked' : ''}" data-action="toggle"></div>
      <div class="note-body">
        <div class="note-text">${escapeHtml(note.text)}</div>
        <div class="note-date">${formatDate(note.createdAt)}</div>
      </div>
      <div class="note-actions">
        <button class="icon-btn delete" data-action="delete" title="Delete">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6M14 11v6"/>
            <path d="M9 6V4h6v2"/>
          </svg>
        </button>
      </div>`;

    notesList.appendChild(card);
  });
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function addNote(text) {
  const note = {
    id: Date.now().toString(),
    text: text.trim(),
    done: false,
    createdAt: Date.now()
  };
  notes.unshift(note);
  saveNotes();
  render();
}

function toggleNote(id) {
  const note = notes.find(n => n.id === id);
  if (note) {
    note.done = !note.done;
    saveNotes();
    render();
  }
}

function deleteNote(id) {
  notes = notes.filter(n => n.id !== id);
  saveNotes();
  render();
}

function openModal() {
  modalOverlay.classList.add('open');
  noteInput.value = '';
  setTimeout(() => noteInput.focus(), 100);
}

function closeModal() {
  modalOverlay.classList.remove('open');
}

function submitNote() {
  const text = noteInput.value.trim();
  if (!text) return;
  addNote(text);
  closeModal();
}

fabBtn.addEventListener('click', openModal);
modalClose.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);
applyBtn.addEventListener('click', submitNote);

noteInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') submitNote();
  if (e.key === 'Escape') closeModal();
});

modalOverlay.addEventListener('click', e => {
  if (e.target === modalOverlay) closeModal();
});


notesList.addEventListener('click', e => {
  const action = e.target.closest('[data-action]');
  if (!action) return;
  const card = action.closest('.note-card');
  if (!card) return;
  const id = card.dataset.id;
  if (action.dataset.action === 'toggle') toggleNote(id);
  if (action.dataset.action === 'delete') deleteNote(id);
});


filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filter = btn.dataset.filter;
    render();
  });
});

searchInput.addEventListener('input', render);


darkToggle.addEventListener('click', () => {
  const isDark = document.body.classList.toggle('dark');
  saveTheme(isDark);
});


loadNotes();
if (loadTheme()) document.body.classList.add('dark');
render();
