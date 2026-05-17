/* =================================================================
   Workspace: client-side mock auth + localStorage-backed notes
   ================================================================= */

const PASSCODE = 'FIN245';
const STORAGE_AUTH = 'aoa-auth';
const STORAGE_NOTES = 'aoa-notes';

function isAuthed() {
  return sessionStorage.getItem(STORAGE_AUTH) === '1';
}

function showWorkspace() {
  document.getElementById('authGate')?.setAttribute('hidden', '');
  document.getElementById('workspace')?.removeAttribute('hidden');
  renderNotes();
}

function showAuth() {
  document.getElementById('authGate')?.removeAttribute('hidden');
  document.getElementById('workspace')?.setAttribute('hidden', '');
}

function tryAuth(input) {
  const value = (input || '').trim().toUpperCase();
  if (value === PASSCODE) {
    sessionStorage.setItem(STORAGE_AUTH, '1');
    showWorkspace();
    return true;
  }
  return false;
}

function signOut() {
  sessionStorage.removeItem(STORAGE_AUTH);
  showAuth();
}

/* ── Notes (localStorage-backed) ─────────────────────────────────── */

function loadNotes() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_NOTES) || '[]');
  } catch (e) {
    return [];
  }
}

function saveNotes(notes) {
  localStorage.setItem(STORAGE_NOTES, JSON.stringify(notes));
}

const SEEDED_NOTES = [
  {
    id: 'seed-1',
    author: 'Lead Analyst',
    role: 'PM',
    color: 'a1',
    time: '2 hours ago',
    text: 'Pinned the panel construction commit. CoinGecko hit rate-limit twice this morning — switched to nightly batch ingestion, no impact on schedule.',
  },
  {
    id: 'seed-2',
    author: 'Quant Researcher',
    role: 'Stats',
    color: 'a2',
    time: 'Yesterday',
    text: 'Top-10 depeg table is finalized. USDC dominates positions 1, 3, 5 — DAI sympathy moves take 2 and 4. Plotted on log scale per § 4.2 of the proposal.',
  },
  {
    id: 'seed-3',
    author: 'Data Engineer',
    role: 'Pipeline',
    color: 'a3',
    time: '2 days ago',
    text: 'DefiLlama supply vs. CoinGecko mcap reconciled. Drift averaged 0.31% — within tolerance. Drop a comment if anyone wants the variance breakdown.',
  },
];

function renderNotes() {
  const wrap = document.getElementById('notesList');
  if (!wrap) return;
  const userNotes = loadNotes();
  const all = userNotes.concat(SEEDED_NOTES);
  wrap.replaceChildren();

  all.forEach((n) => {
    const note = document.createElement('div');
    note.className = 'note';
    note.dataset.id = n.id;

    const head = document.createElement('div');
    head.className = 'note-head';
    const left = document.createElement('span');
    left.textContent = (n.author || 'You') + ' · ' + (n.role || 'team');
    const right = document.createElement('span');
    right.textContent = n.time || 'just now';
    head.appendChild(left);
    head.appendChild(right);

    const body = document.createElement('div');
    body.textContent = n.text;

    note.appendChild(head);
    note.appendChild(body);
    wrap.appendChild(note);
  });
}

function addNote(text) {
  if (!text || !text.trim()) return;
  const notes = loadNotes();
  notes.unshift({
    id: 'u-' + Date.now(),
    author: 'You',
    role: 'team',
    color: 'a4',
    time: 'just now',
    text: text.trim(),
  });
  saveNotes(notes);
  renderNotes();
}

/* ── DOM bindings ───────────────────────────────────────────────── */

window.addEventListener('DOMContentLoaded', () => {
  if (isAuthed()) showWorkspace(); else showAuth();

  const form = document.getElementById('authForm');
  const input = document.getElementById('authInput');
  const errorEl = document.getElementById('authError');
  if (form && input) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ok = tryAuth(input.value);
      if (!ok) {
        errorEl.textContent = '✗ Incorrect passcode. Try ' + PASSCODE + ' for the demo.';
        input.classList.add('shake');
        setTimeout(() => input.classList.remove('shake'), 600);
      } else {
        errorEl.textContent = '';
      }
    });
  }

  document.getElementById('signOut')?.addEventListener('click', signOut);

  const noteForm = document.getElementById('noteForm');
  const noteInput = document.getElementById('noteInput');
  if (noteForm && noteInput) {
    noteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      addNote(noteInput.value);
      noteInput.value = '';
    });
  }
});
