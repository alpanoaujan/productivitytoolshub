/* ==========================================
   PRODUCTIVITY TOOLS HUB — APP ENGINE
   Full SPA: Auth + Routing + State + API
========================================== */

const API = "/api";

// ===== STATE =====
const state = {
  user: null,
  token: null,
  page: 'dashboard',
  notes: [],
  tasks: [],
  stats: { notes: 0, totalTasks: 0, doneTasks: 0 },
  activeNote: null,
  noteAutoSaveTimer: null,
  pomodoroInterval: null,
  pomodoroSeconds: 25 * 60,
  pomodoroRunning: false,
  pomodoroMode: 'work', // work | break
  cmdItems: [],
  cmdActiveIdx: 0,
};

// ===== API HELPER =====
async function api(method, path, body) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (state.token) opts.headers['Authorization'] = `Bearer ${state.token}`;
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${API}${path}`, opts);
  const data = await res.json();
  if (!res.ok) throw data;
  return data;
}

// ===== TOAST =====
function toast(msg, type = 'info', duration = 3000) {
  const icons = {
    success: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`,
    error:   `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
    info:    `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span class="toast-icon">${icons[type]}</span><span>${msg}</span>`;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 200);
  }, duration);
}

// ===== LOADING =====
function updateLoading(pct, text) {
  const bar = document.getElementById('loading-bar');
  const txt = document.getElementById('loading-text');
  if (bar) bar.style.width = pct + '%';
  if (txt) txt.textContent = text;
}

function hideLoading() {
  const screen = document.getElementById('loading-screen');
  if (screen) {
    screen.classList.add('fade-out');
    setTimeout(() => screen.remove(), 400);
  }
}

// ===== AUTH =====
function switchTab(tab) {
  document.getElementById('tab-login').classList.toggle('active', tab === 'login');
  document.getElementById('tab-register').classList.toggle('active', tab === 'register');
  document.getElementById('form-login').classList.toggle('hidden', tab !== 'login');
  document.getElementById('form-register').classList.toggle('hidden', tab !== 'register');
  clearAuthError();
}

function togglePass(inputId, btn) {
  const input = document.getElementById(inputId);
  const isPass = input.type === 'password';
  input.type = isPass ? 'text' : 'password';
  btn.innerHTML = isPass
    ? `<svg class="eye-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`
    : `<svg class="eye-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
}

function clearAuthError() {
  document.getElementById('auth-error').classList.add('hidden');
  document.getElementById('auth-error-reg').classList.add('hidden');
}

function showAuthError(id, msg) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.classList.remove('hidden');
}

function checkPasswordStrength(val) {
  const bars = [1, 2, 3, 4].map(i => document.getElementById(`sb${i}`));
  const label = document.getElementById('strength-label');
  bars.forEach(b => b.className = 'strength-bar');

  let score = 0;
  if (val.length >= 8)  score++;
  if (val.length >= 12) score++;
  if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
  if (/[0-9]/.test(val)) score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;

  const levels = [
    { bars: 1, cls: 'active-weak',   lbl: 'Weak',   color: '#dc2626' },
    { bars: 2, cls: 'active-fair',   lbl: 'Fair',   color: '#d97706' },
    { bars: 3, cls: 'active-good',   lbl: 'Good',   color: '#2563eb' },
    { bars: 4, cls: 'active-strong', lbl: 'Strong', color: '#16a34a' },
  ];

  const lvl = val.length < 4 ? null : levels[Math.min(Math.floor(score * 0.9), 3)];
  if (lvl) {
    bars.slice(0, lvl.bars).forEach(b => b.classList.add(lvl.cls));
    label.textContent = lvl.lbl;
    label.style.color = lvl.color;
  } else {
    label.textContent = 'Too short';
    label.style.color = '';
  }
}

function setBtnLoading(id, loading) {
  const btn = document.getElementById(id);
  const txt = btn.querySelector('.btn-text');
  const spin = btn.querySelector('.btn-spinner');
  btn.disabled = loading;
  txt.style.opacity = loading ? '0' : '1';
  spin.classList.toggle('hidden', !loading);
}

function showSavePasswordPrompt() {
  document.getElementById('save-password-prompt').classList.remove('hidden');
}

function dismissSavePass() {
  document.getElementById('save-password-prompt').classList.add('hidden');
}

async function doLogin() {
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-pass').value;

  if (!email || !password) return showAuthError('auth-error', 'Please fill in all fields');

  setBtnLoading('login-btn', true);
  try {
    const data = await api('POST', '/login', { email, password });
    state.user  = data.user;
    state.token = data.token;
    localStorage.setItem('pth_token', data.token);
    localStorage.setItem('pth_user', JSON.stringify(data.user));
    showSavePasswordPrompt();
    setTimeout(enterApp, 800);
  } catch (err) {
    setBtnLoading('login-btn', false);
    showAuthError('auth-error', err.error || 'Login failed. Check your credentials.');
  }
}

async function doRegister() {
  const name     = document.getElementById('reg-name').value.trim();
  const email    = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-pass').value;

  if (!email || !password) return showAuthError('auth-error-reg', 'Email and password required');
  if (password.length < 8)  return showAuthError('auth-error-reg', 'Password must be at least 8 characters');

  setBtnLoading('register-btn', true);
  try {
    const data = await api('POST', '/register', { name, email, password });
    state.user  = data.user;
    state.token = data.token;
    localStorage.setItem('pth_token', data.token);
    localStorage.setItem('pth_user', JSON.stringify(data.user));
    showSavePasswordPrompt();
    setTimeout(enterApp, 800);
  } catch (err) {
    setBtnLoading('register-btn', false);
    showAuthError('auth-error-reg', err.error || 'Registration failed. Try a different email.');
  }
}

function doLogout() {
  state.user  = null;
  state.token = null;
  localStorage.removeItem('pth_token');
  localStorage.removeItem('pth_user');
  if (state.pomodoroInterval) clearInterval(state.pomodoroInterval);
  document.getElementById('app').style.display = 'none';
  document.getElementById('auth-modal').classList.remove('hidden');
  switchTab('login');
  toast('Signed out successfully', 'info');
}

function enterApp() {
  document.getElementById('auth-modal').classList.add('hidden');
  document.getElementById('app').style.display = 'flex';
  updateUserUI();
  loadData().then(() => nav('dashboard'));
  toast(`Welcome back, ${state.user.name}.`, 'success');
}

function updateUserUI() {
  const u = state.user;
  if (!u) return;
  const initials = u.name ? u.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : u.email[0].toUpperCase();
  document.getElementById('user-avatar').textContent      = initials;
  document.getElementById('topbar-avatar').textContent    = initials;
  document.getElementById('user-name-display').textContent  = u.name || u.email.split('@')[0];
  document.getElementById('user-email-display').textContent = u.email;
}

// ===== DATA LOADING =====
async function loadData() {
  try {
    const [notes, tasks, stats] = await Promise.all([
      api('GET', '/notes'),
      api('GET', '/tasks'),
      api('GET', '/stats'),
    ]);
    state.notes = notes;
    state.tasks = tasks;
    state.stats = stats;
    updateBadges();
  } catch {}
}

function updateBadges() {
  const notesBadge = document.getElementById('notes-badge');
  const tasksBadge = document.getElementById('tasks-badge');
  if (notesBadge) notesBadge.textContent = state.notes.length || '';
  if (tasksBadge) {
    const remaining = state.tasks.filter(t => !t.done).length;
    tasksBadge.textContent = remaining || '';
  }
}

// ===== ROUTING =====
function nav(page) {
  state.page = page;
  window.location.hash = page;

  // Update nav items
  ['dashboard', 'notes', 'tasks', 'tools'].forEach(p => {
    const el = document.getElementById(`nav-${p}`);
    if (el) el.classList.toggle('active', p === page);
  });

  // Close sidebar on mobile
  if (window.innerWidth <= 768) {
    document.getElementById('sidebar').classList.remove('open');
  }

  render();
}

function render() {
  const content = document.getElementById('content');
  content.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'page-enter';

  switch (state.page) {
    case 'dashboard': renderDashboard(wrap); break;
    case 'notes':     renderNotes(wrap); break;
    case 'tasks':     renderTasks(wrap); break;
    case 'tools':     renderTools(wrap); break;
  }

  content.appendChild(wrap);
}

// ===== DASHBOARD =====
function renderDashboard(el) {
  const completionPct = state.stats.totalTasks > 0
    ? Math.round((state.stats.doneTasks / state.stats.totalTasks) * 100) : 0;

  const recentNotes = state.notes.slice(0, 3);
  const pendingTasks = state.tasks.filter(t => !t.done).slice(0, 5);

  el.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Good ${getGreeting()}, ${state.user?.name || 'there'}</h1>
        <p class="page-subtitle">${formatDate(new Date())} · Here's what's happening</p>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-card accent-green">
        <div class="stat-icon green">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        </div>
        <div class="stat-number">${state.stats.notes}</div>
        <div class="stat-label">Total Notes</div>
      </div>
      <div class="stat-card accent-blue">
        <div class="stat-icon blue">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
        </div>
        <div class="stat-number">${state.stats.doneTasks}</div>
        <div class="stat-label">Tasks Done</div>
      </div>
      <div class="stat-card accent-amber">
        <div class="stat-icon amber">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        </div>
        <div class="stat-number">${completionPct}%</div>
        <div class="stat-label">Completion Rate</div>
      </div>
    </div>

    <div class="dashboard-grid">
      <div class="section-card">
        <div class="section-head">
          <span class="section-title">Recent Notes</span>
          <button class="btn-ghost" onclick="nav('notes')" style="font-size:12px">View all</button>
        </div>
        <div class="section-body">
          ${recentNotes.length ? recentNotes.map(n => `
            <div style="padding:10px 0; border-bottom:1px solid var(--border); cursor:pointer;" onclick="openNoteEditor('${n.id}')" onmouseover="this.style.opacity=0.7" onmouseout="this.style.opacity=1">
              <div style="font-size:13px;font-weight:600;color:var(--text);margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(n.title)}</div>
              <div style="font-size:12px;color:var(--text-3);">${timeAgo(n.updatedAt)}</div>
            </div>
          `).join('') : `
            <div class="empty-state">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/></svg>
              <p>No notes yet.<br><button class="btn-ghost" onclick="openNewNote()" style="margin-top:6px;font-size:12px">Create your first note →</button></p>
            </div>
          `}
        </div>
      </div>

      <div class="section-card">
        <div class="section-head">
          <span class="section-title">Pending Tasks</span>
          <button class="btn-ghost" onclick="nav('tasks')" style="font-size:12px">View all</button>
        </div>
        <div class="section-body">
          ${pendingTasks.length ? pendingTasks.map(t => `
            <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border);">
              <div class="task-check ${t.done ? 'checked' : ''}" onclick="toggleTask('${t.id}')">
                <svg class="task-check-icon" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <span style="flex:1;font-size:13px;color:var(--text);">${escHtml(t.title)}</span>
              <span class="task-priority ${t.priority}">${t.priority}</span>
            </div>
          `).join('') : `
            <div class="empty-state">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
              <p>All clear! No pending tasks.<br><button class="btn-ghost" onclick="nav('tasks')" style="margin-top:6px;font-size:12px">Add a task →</button></p>
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

// ===== NOTES =====
const NOTE_COLORS = ['#ffffff', '#fef9c3', '#dcfce7', '#dbeafe', '#fce7f3', '#ede9fe', '#ffedd5'];

function renderNotes(el) {
  el.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Notes</h1>
        <p class="page-subtitle">${state.notes.length} note${state.notes.length !== 1 ? 's' : ''}</p>
      </div>
      <div class="page-actions">
        <button class="btn-primary" onclick="openNewNote()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Note
        </button>
      </div>
    </div>

    <div id="notes-editor-area"></div>

    <div class="notes-grid" id="notes-grid">
      ${renderNoteCards(state.notes)}
    </div>
  `;
}

function renderNoteCards(notes) {
  if (!notes.length) return `
    <div class="empty-state" style="grid-column:1/-1;padding:48px 0">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
      <p style="font-size:15px;font-weight:500;margin-top:8px;">No notes yet</p>
      <p style="color:var(--text-3)">Click "New Note" to capture your first thought</p>
    </div>
  `;

  return notes.map(n => {
    const bgColor = n.color && n.color !== '#ffffff' ? n.color : '';
    const bg = bgColor ? `background:${bgColor}20;border-color:${bgColor}60;` : '';
    return `
      <div class="note-card" onclick="openNoteEditor('${n.id}')" style="${bg}">
        <div class="note-card-top">
          <div class="note-card-title">${escHtml(n.title)}</div>
          <div class="note-card-actions">
            <button class="btn-ghost" style="padding:4px;" onclick="event.stopPropagation();deleteNote('${n.id}')" title="Delete">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
            </button>
          </div>
        </div>
        ${n.content ? `<div class="note-card-content">${escHtml(n.content)}</div>` : `<div class="note-card-content" style="color:var(--text-3);font-style:italic;">Empty note</div>`}
        <div class="note-card-footer">
          <span class="note-date">${timeAgo(n.updatedAt)}</span>
          ${n.color && n.color !== '#ffffff' ? `<div class="note-color-dot" style="background:${n.color}"></div>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function openNewNote() {
  state.activeNote = null;
  showNoteEditor({ id: null, title: '', content: '', color: '#ffffff' });
}

function openNoteEditor(id) {
  const note = state.notes.find(n => n.id === id);
  if (!note) return;
  state.activeNote = id;
  showNoteEditor(note);
}

function showNoteEditor(note) {
  // Scroll to top
  document.getElementById('content').scrollTop = 0;

  const editorArea = document.getElementById('notes-editor-area');
  if (!editorArea) return;

  const colorBtns = NOTE_COLORS.map(c => `
    <button class="color-dot-btn ${note.color === c ? 'selected' : ''}"
      style="background:${c === '#ffffff' ? 'var(--surface-2)' : c};"
      onclick="changeNoteColor('${c}')"
      title="${c}">
    </button>
  `).join('');

  editorArea.innerHTML = `
    <div class="note-editor" id="active-note-editor" style="margin-bottom:24px;${note.color && note.color !== '#ffffff' ? `background:${note.color}18;border-color:${note.color}50;` : ''}">
      <div class="editor-toolbar">
        <div class="editor-toolbar-left">
          <div class="color-picker">${colorBtns}</div>
        </div>
        <button class="btn-ghost" onclick="closeEditor()" style="font-size:12px;gap:4px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          Close
        </button>
      </div>
      <input class="note-title-input" id="editor-title" placeholder="Untitled note" value="${escAttr(note.title)}" oninput="scheduleNoteSave()">
      <textarea class="note-content-input" id="editor-content" placeholder="Start writing..." oninput="scheduleNoteSave()">${escHtml(note.content)}</textarea>
      <div class="editor-footer">
        <div class="editor-save-status">
          <div class="save-dot" id="save-dot"></div>
          <span id="save-status-text">All changes saved</span>
        </div>
        <div style="display:flex;gap:8px;">
          ${note.id ? `<button class="btn-danger" onclick="deleteNote('${note.id}')">Delete</button>` : ''}
          <button class="btn-primary" onclick="saveNoteNow()" style="padding:7px 14px;font-size:13px;">Save</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('editor-content').focus();
}

let noteSaveTimeout = null;

function scheduleNoteSave() {
  const dot  = document.getElementById('save-dot');
  const text = document.getElementById('save-status-text');
  if (dot)  dot.className = 'save-dot saving';
  if (text) text.textContent = 'Saving...';

  clearTimeout(noteSaveTimeout);
  noteSaveTimeout = setTimeout(saveNoteNow, 1200);
}

async function saveNoteNow() {
  const titleEl   = document.getElementById('editor-title');
  const contentEl = document.getElementById('editor-content');
  if (!titleEl || !contentEl) return;

  const title   = titleEl.value.trim() || 'Untitled';
  const content = contentEl.value;
  const color   = state.currentNoteColor || '#ffffff';

  try {
    if (state.activeNote) {
      // Update existing
      const updated = await api('PUT', `/notes/${state.activeNote}`, { title, content, color });
      const idx = state.notes.findIndex(n => n.id === state.activeNote);
      if (idx !== -1) state.notes[idx] = updated;
    } else {
      // Create new
      const created = await api('POST', '/notes', { title, content, color });
      state.notes.unshift(created);
      state.activeNote = created.id;
      state.stats.notes++;
    }

    const dot  = document.getElementById('save-dot');
    const text = document.getElementById('save-status-text');
    if (dot)  { dot.className = 'save-dot saved'; setTimeout(() => { if(dot) dot.className = 'save-dot'; }, 2000); }
    if (text) text.textContent = 'Saved · ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Refresh grid
    const grid = document.getElementById('notes-grid');
    if (grid) grid.innerHTML = renderNoteCards(state.notes);
    updateBadges();

  } catch {
    toast('Failed to save note', 'error');
  }
}

function changeNoteColor(color) {
  state.currentNoteColor = color;
  // Update selected dot
  document.querySelectorAll('.color-dot-btn').forEach(btn => {
    btn.classList.toggle('selected', btn.getAttribute('onclick').includes(color));
  });
  // Update editor border
  const editor = document.getElementById('active-note-editor');
  if (editor) {
    editor.style.background = color !== '#ffffff' ? `${color}18` : '';
    editor.style.borderColor = color !== '#ffffff' ? `${color}50` : '';
  }
  scheduleNoteSave();
}

function closeEditor() {
  const editorArea = document.getElementById('notes-editor-area');
  if (editorArea) editorArea.innerHTML = '';
  state.activeNote = null;
}

async function deleteNote(id) {
  if (!confirm('Delete this note?')) return;
  try {
    await api('DELETE', `/notes/${id}`);
    state.notes = state.notes.filter(n => n.id !== id);
    state.stats.notes = Math.max(0, state.stats.notes - 1);
    if (state.activeNote === id) closeEditor();
    const grid = document.getElementById('notes-grid');
    if (grid) grid.innerHTML = renderNoteCards(state.notes);
    updateBadges();
    toast('Note deleted', 'info');
  } catch {
    toast('Failed to delete note', 'error');
  }
}

// ===== TASKS =====
function renderTasks(el) {
  const pending = state.tasks.filter(t => !t.done);
  const done    = state.tasks.filter(t => t.done);

  el.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Tasks</h1>
        <p class="page-subtitle">${pending.length} pending · ${done.length} completed</p>
      </div>
    </div>

    <div class="tasks-header">
      <div class="task-input-wrap">
        <input class="task-input" id="task-input" placeholder="Add a new task..." onkeydown="if(event.key==='Enter')addTask()">
        <select class="task-priority-select" id="task-priority">
          <option value="high">High</option>
          <option value="medium" selected>Medium</option>
          <option value="low">Low</option>
        </select>
        <button class="btn-primary" onclick="addTask()" style="padding:10px 16px;">Add</button>
      </div>
    </div>

    <div class="tasks-list" id="tasks-list">
      ${renderTaskItems(state.tasks)}
    </div>
  `;
}

function renderTaskItems(tasks) {
  if (!tasks.length) return `
    <div class="empty-state" style="padding:48px 0">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
      <p style="font-size:15px;font-weight:500;margin-top:8px;">No tasks yet</p>
      <p style="color:var(--text-3)">Add your first task above</p>
    </div>
  `;

  const pending = tasks.filter(t => !t.done);
  const done    = tasks.filter(t => t.done);

  const renderItem = t => `
    <div class="task-item ${t.done ? 'done' : ''}" id="task-${t.id}">
      <div class="task-check ${t.done ? 'checked' : ''}" onclick="toggleTask('${t.id}')">
        <svg class="task-check-icon" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3.5"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
      <span class="task-text">${escHtml(t.title)}</span>
      <div class="task-meta">
        <span class="task-priority ${t.priority}">${t.priority}</span>
        <div class="task-actions">
          <button class="btn-ghost" style="padding:4px;" onclick="deleteTask('${t.id}')" title="Delete">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
          </button>
        </div>
      </div>
    </div>
  `;

  let html = pending.map(renderItem).join('');
  if (done.length) {
    html += `<div class="nav-section-label" style="margin-top:16px;">Completed (${done.length})</div>`;
    html += done.map(renderItem).join('');
  }
  return html;
}

async function addTask() {
  const input    = document.getElementById('task-input');
  const priority = document.getElementById('task-priority');
  const title    = input?.value.trim();
  if (!title) return;

  try {
    const task = await api('POST', '/tasks', { title, priority: priority.value });
    state.tasks.unshift(task);
    input.value = '';
    const list = document.getElementById('tasks-list');
    if (list) list.innerHTML = renderTaskItems(state.tasks);
    updateBadges();
    toast('Task added', 'success');
  } catch {
    toast('Failed to add task', 'error');
  }
}

async function toggleTask(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;
  try {
    const updated = await api('PUT', `/tasks/${id}`, { done: !task.done });
    const idx = state.tasks.findIndex(t => t.id === id);
    state.tasks[idx] = updated;
    state.stats.doneTasks += updated.done ? 1 : -1;

    // Re-render
    const list = document.getElementById('tasks-list');
    if (list) list.innerHTML = renderTaskItems(state.tasks);
    updateBadges();
  } catch {
    toast('Failed to update task', 'error');
  }
}

async function deleteTask(id) {
  try {
    await api('DELETE', `/tasks/${id}`);
    const task = state.tasks.find(t => t.id === id);
    if (task?.done) state.stats.doneTasks = Math.max(0, state.stats.doneTasks - 1);
    state.tasks = state.tasks.filter(t => t.id !== id);
    const list = document.getElementById('tasks-list');
    if (list) list.innerHTML = renderTaskItems(state.tasks);
    updateBadges();
    toast('Task removed', 'info');
  } catch {
    toast('Failed to delete task', 'error');
  }
}

// ===== TOOLS =====
function renderTools(el) {
  el.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Tools</h1>
        <p class="page-subtitle">Productivity utilities at your fingertips</p>
      </div>
    </div>
    <div class="tools-grid">
      ${renderPassGen()}
      ${renderPomodoro()}
      ${renderWordCounter()}
      ${renderBase64()}
    </div>
  `;

  initPomodoro();
}

function renderPassGen() {
  return `
    <div class="tool-card">
      <div class="tool-card-header">
        <div class="tool-icon purple">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
        </div>
        <div>
          <div class="tool-title">Password Generator</div>
        </div>
      </div>
      <p class="tool-desc">Generate cryptographically secure passwords with custom options.</p>

      <div class="pass-output">
        <span class="pass-value" id="pass-output">Click generate →</span>
        <button class="pass-copy-btn" onclick="copyPass()" id="copy-btn" title="Copy">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
        </button>
      </div>

      <div class="pass-strength-bar" id="pass-strength-bar"></div>

      <div class="pass-options">
        <div class="pass-slider-wrap">
          <span style="font-size:12px;color:var(--text-2);min-width:52px;">Length</span>
          <input type="range" class="pass-slider" id="pass-length" min="8" max="64" value="16" oninput="updatePassLen(this.value)">
          <span class="pass-len-label" id="pass-len-display">16</span>
        </div>
        <div class="pass-checkboxes">
          <label class="pass-check-label"><input type="checkbox" id="pass-upper" checked> Uppercase</label>
          <label class="pass-check-label"><input type="checkbox" id="pass-lower" checked> Lowercase</label>
          <label class="pass-check-label"><input type="checkbox" id="pass-nums" checked> Numbers</label>
          <label class="pass-check-label"><input type="checkbox" id="pass-syms"> Symbols</label>
        </div>
      </div>

      <button class="btn-primary" style="width:100%;" onclick="generatePass()">Generate Password</button>
    </div>
  `;
}

function updatePassLen(val) {
  document.getElementById('pass-len-display').textContent = val;
}

function generatePass() {
  const len    = parseInt(document.getElementById('pass-length').value);
  const upper  = document.getElementById('pass-upper').checked;
  const lower  = document.getElementById('pass-lower').checked;
  const nums   = document.getElementById('pass-nums').checked;
  const syms   = document.getElementById('pass-syms').checked;

  let chars = '';
  if (upper) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (lower) chars += 'abcdefghijklmnopqrstuvwxyz';
  if (nums)  chars += '0123456789';
  if (syms)  chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';
  if (!chars) chars = 'abcdefghijklmnopqrstuvwxyz';

  const arr = new Uint8Array(len);
  crypto.getRandomValues(arr);
  const pass = Array.from(arr).map(b => chars[b % chars.length]).join('');

  document.getElementById('pass-output').textContent = pass;

  // Strength
  let score = 0;
  if (len >= 12) score++;
  if (len >= 20) score++;
  if (upper && lower) score++;
  if (nums) score++;
  if (syms) score++;

  const bar = document.getElementById('pass-strength-bar');
  bar.className = 'pass-strength-bar ' + ['weak','fair','good','strong'][Math.min(Math.floor(score / 1.4), 3)];
}

function copyPass() {
  const pass = document.getElementById('pass-output').textContent;
  if (pass === 'Click generate →') return;
  navigator.clipboard.writeText(pass).then(() => {
    toast('Password copied to clipboard!', 'success');
    const btn = document.getElementById('copy-btn');
    btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--green)" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
    setTimeout(() => {
      btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>`;
    }, 2000);
  });
}

function renderPomodoro() {
  return `
    <div class="tool-card">
      <div class="tool-card-header">
        <div class="tool-icon teal">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        </div>
        <div><div class="tool-title">Pomodoro Timer</div></div>
      </div>
      <p class="tool-desc">Stay focused with the proven Pomodoro technique.</p>
      <div class="pomodoro-display">
        <div class="pomo-time" id="pomo-time">25:00</div>
        <div class="pomo-label" id="pomo-label">WORK SESSION</div>
        <div class="pomo-controls">
          <button class="btn-secondary" onclick="pomodoroToggle()" id="pomo-btn">Start</button>
          <button class="btn-ghost" onclick="pomodoroReset()">Reset</button>
        </div>
        <div class="pomo-progress">
          <div class="pomo-bar" id="pomo-bar" style="width:100%"></div>
        </div>
      </div>
    </div>
  `;
}

function initPomodoro() {
  state.pomodoroSeconds = 25 * 60;
  state.pomodoroRunning = false;
  state.pomodoroMode = 'work';
  if (state.pomodoroInterval) clearInterval(state.pomodoroInterval);
}

function pomodoroToggle() {
  state.pomodoroRunning = !state.pomodoroRunning;
  const btn = document.getElementById('pomo-btn');
  if (btn) btn.textContent = state.pomodoroRunning ? 'Pause' : 'Resume';

  if (state.pomodoroRunning) {
    const totalSecs = state.pomodoroMode === 'work' ? 25 * 60 : 5 * 60;
    state.pomodoroInterval = setInterval(() => {
      state.pomodoroSeconds--;
      const timeEl = document.getElementById('pomo-time');
      const barEl  = document.getElementById('pomo-bar');
      if (!timeEl) { clearInterval(state.pomodoroInterval); return; }

      const m = Math.floor(state.pomodoroSeconds / 60);
      const s = state.pomodoroSeconds % 60;
      timeEl.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;

      const pct = (state.pomodoroSeconds / totalSecs) * 100;
      if (barEl) barEl.style.width = pct + '%';

      if (state.pomodoroSeconds <= 0) {
        clearInterval(state.pomodoroInterval);
        state.pomodoroRunning = false;
        if (state.pomodoroMode === 'work') {
          state.pomodoroMode = 'break';
          state.pomodoroSeconds = 5 * 60;
          const lbl = document.getElementById('pomo-label');
          if (lbl) lbl.textContent = 'BREAK TIME';
          toast('Work session complete. Take a break.', 'success', 5000);
        } else {
          state.pomodoroMode = 'work';
          state.pomodoroSeconds = 25 * 60;
          const lbl = document.getElementById('pomo-label');
          if (lbl) lbl.textContent = 'WORK SESSION';
          toast('Break over. Back to work.', 'info', 5000);
        }
        if (btn) btn.textContent = 'Start';
        if (barEl) barEl.style.width = '100%';
        const m2 = Math.floor(state.pomodoroSeconds / 60);
        if (timeEl) timeEl.textContent = `${String(m2).padStart(2,'0')}:00`;
      }
    }, 1000);
  } else {
    clearInterval(state.pomodoroInterval);
  }
}

function pomodoroReset() {
  clearInterval(state.pomodoroInterval);
  state.pomodoroRunning = false;
  state.pomodoroMode = 'work';
  state.pomodoroSeconds = 25 * 60;
  const timeEl = document.getElementById('pomo-time');
  const barEl  = document.getElementById('pomo-bar');
  const lbl    = document.getElementById('pomo-label');
  const btn    = document.getElementById('pomo-btn');
  if (timeEl) timeEl.textContent = '25:00';
  if (barEl)  barEl.style.width = '100%';
  if (lbl)    lbl.textContent = 'WORK SESSION';
  if (btn)    btn.textContent = 'Start';
}

function renderWordCounter() {
  return `
    <div class="tool-card">
      <div class="tool-card-header">
        <div class="tool-icon orange">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/></svg>
        </div>
        <div><div class="tool-title">Word Counter</div></div>
      </div>
      <p class="tool-desc">Count words, characters, and estimate reading time.</p>
      <textarea class="word-counter-area" id="word-area" placeholder="Paste or type your text here..." oninput="countWords()"></textarea>
      <div class="word-stats">
        <div class="word-stat"><div class="word-stat-num" id="wc-words">0</div><div class="word-stat-lbl">Words</div></div>
        <div class="word-stat"><div class="word-stat-num" id="wc-chars">0</div><div class="word-stat-lbl">Chars</div></div>
        <div class="word-stat"><div class="word-stat-num" id="wc-read">0m</div><div class="word-stat-lbl">Read time</div></div>
      </div>
    </div>
  `;
}

function countWords() {
  const text = document.getElementById('word-area')?.value || '';
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  const mins  = Math.ceil(words / 200);

  const w = document.getElementById('wc-words');
  const c = document.getElementById('wc-chars');
  const r = document.getElementById('wc-read');
  if (w) w.textContent = words;
  if (c) c.textContent = chars;
  if (r) r.textContent = mins + 'm';
}

function renderBase64() {
  return `
    <div class="tool-card">
      <div class="tool-card-header">
        <div class="tool-icon pink">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
        </div>
        <div><div class="tool-title">Base64 Encoder</div></div>
      </div>
      <p class="tool-desc">Encode and decode Base64 strings instantly.</p>
      <textarea class="base64-input" id="b64-input" placeholder="Enter text to encode/decode..."></textarea>
      <div class="base64-btns">
        <button class="btn-secondary" style="flex:1;" onclick="b64Encode()">Encode →</button>
        <button class="btn-secondary" style="flex:1;" onclick="b64Decode()">← Decode</button>
      </div>
      <textarea class="base64-input" id="b64-output" placeholder="Result appears here..." readonly></textarea>
    </div>
  `;
}

function b64Encode() {
  try {
    const val = document.getElementById('b64-input')?.value || '';
    document.getElementById('b64-output').value = btoa(unescape(encodeURIComponent(val)));
  } catch { toast('Encoding failed', 'error'); }
}

function b64Decode() {
  try {
    const val = document.getElementById('b64-input')?.value || '';
    document.getElementById('b64-output').value = decodeURIComponent(escape(atob(val)));
  } catch { toast('Invalid Base64 input', 'error'); }
}

// ===== COMMAND PALETTE =====
const CMD_ITEMS = [
  { label: 'Go to Dashboard', group: 'Navigate', icon: `<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>`, action: () => nav('dashboard'), shortcut: 'G D' },
  { label: 'Go to Notes',     group: 'Navigate', icon: `<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>`, action: () => nav('notes'), shortcut: 'G N' },
  { label: 'Go to Tasks',     group: 'Navigate', icon: `<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>`, action: () => nav('tasks'), shortcut: 'G T' },
  { label: 'Go to Tools',     group: 'Navigate', icon: `<path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/>`, action: () => nav('tools'), shortcut: 'G O' },
  { label: 'New Note',        group: 'Actions',  icon: `<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>`, action: () => { nav('notes'); setTimeout(openNewNote, 100); } },
  { label: 'Toggle Theme',    group: 'Actions',  icon: `<path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>`, action: toggleTheme },
  { label: 'Sign Out',        group: 'Account',  icon: `<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>`, action: doLogout },
];

function openCmdPalette() {
  document.getElementById('cmd-palette').classList.remove('hidden');
  document.getElementById('cmd-input').value = '';
  filterCmd('');
  setTimeout(() => document.getElementById('cmd-input').focus(), 50);
}

function closeCmdPalette(e) {
  if (e && e.target !== document.getElementById('cmd-palette')) return;
  document.getElementById('cmd-palette').classList.add('hidden');
}

function closeCmdPaletteForced() {
  document.getElementById('cmd-palette').classList.add('hidden');
}

function filterCmd(query) {
  const q = query.toLowerCase().trim();
  const filtered = q ? CMD_ITEMS.filter(i => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)) : CMD_ITEMS;

  state.cmdItems = filtered;
  state.cmdActiveIdx = 0;

  const list = document.getElementById('cmd-list');
  if (!list) return;

  if (!filtered.length) {
    list.innerHTML = `<div class="cmd-item" style="color:var(--text-3);justify-content:center;">No results found</div>`;
    return;
  }

  let html = '';
  let lastGroup = '';
  filtered.forEach((item, idx) => {
    if (item.group !== lastGroup) {
      html += `<div class="cmd-section-label">${item.group}</div>`;
      lastGroup = item.group;
    }
    html += `
      <div class="cmd-item ${idx === 0 ? 'active' : ''}" id="cmd-item-${idx}" onclick="execCmd(${idx})">
        <div class="cmd-item-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${item.icon}</svg>
        </div>
        <span class="cmd-item-label">${item.label}</span>
        ${item.shortcut ? `<span class="cmd-item-shortcut">${item.shortcut}</span>` : ''}
      </div>
    `;
  });

  list.innerHTML = html;
}

function handleCmdKey(e) {
  const items = state.cmdItems;
  if (!items.length) return;

  if (e.key === 'ArrowDown') {
    e.preventDefault();
    state.cmdActiveIdx = Math.min(state.cmdActiveIdx + 1, items.length - 1);
    updateCmdActive();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    state.cmdActiveIdx = Math.max(state.cmdActiveIdx - 1, 0);
    updateCmdActive();
  } else if (e.key === 'Enter') {
    execCmd(state.cmdActiveIdx);
  } else if (e.key === 'Escape') {
    closeCmdPaletteForced();
  }
}

function updateCmdActive() {
  document.querySelectorAll('.cmd-item').forEach((el, idx) => {
    el.classList.toggle('active', idx === state.cmdActiveIdx);
  });
}

function execCmd(idx) {
  const item = state.cmdItems[idx];
  if (!item) return;
  closeCmdPaletteForced();
  item.action();
}

// ===== SEARCH =====
function liveSearch(query) {
  if (!query.trim()) {
    if (state.page === 'notes') {
      const grid = document.getElementById('notes-grid');
      if (grid) grid.innerHTML = renderNoteCards(state.notes);
    }
    return;
  }

  const q = query.toLowerCase();

  if (state.page === 'notes') {
    const filtered = state.notes.filter(n =>
      n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
    );
    const grid = document.getElementById('notes-grid');
    if (grid) grid.innerHTML = renderNoteCards(filtered);
  }
}

// ===== THEME =====
function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('pth_theme', next);

  const isDark = next === 'dark';
  document.getElementById('theme-icon-moon').style.display = isDark ? 'none' : 'block';
  document.getElementById('theme-icon-sun').style.display  = isDark ? 'block' : 'none';
  document.getElementById('theme-label').textContent = isDark ? 'Light Mode' : 'Dark Mode';
}

function applyTheme() {
  const saved = localStorage.getItem('pth_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  const isDark = saved === 'dark';
  const moon = document.getElementById('theme-icon-moon');
  const sun  = document.getElementById('theme-icon-sun');
  const lbl  = document.getElementById('theme-label');
  if (moon) moon.style.display = isDark ? 'none' : 'block';
  if (sun)  sun.style.display  = isDark ? 'block' : 'none';
  if (lbl)  lbl.textContent    = isDark ? 'Light Mode' : 'Dark Mode';
}

// ===== SIDEBAR =====
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// ===== UTILITIES =====
function escHtml(str = '') {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function escAttr(str = '') {
  return str.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function formatDate(d) {
  return d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7)  return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    if (document.getElementById('auth-modal').classList.contains('hidden')) {
      openCmdPalette();
    }
  }
  if (e.key === 'Escape') {
    closeCmdPaletteForced();
    if (window.innerWidth <= 768) {
      document.getElementById('sidebar')?.classList.remove('open');
    }
  }
});

// Hash routing
window.addEventListener('hashchange', () => {
  const hash = window.location.hash.replace('#', '');
  if (['dashboard','notes','tasks','tools'].includes(hash) && state.user) {
    nav(hash);
  }
});

// ===== INIT =====
(async function init() {
  // Apply theme first
  applyTheme();

  // Loading sequence
  updateLoading(20, 'Loading workspace...');
  await new Promise(r => setTimeout(r, 300));

  updateLoading(50, 'Checking session...');
  await new Promise(r => setTimeout(r, 200));

  // Check saved session
  const savedToken = localStorage.getItem('pth_token');
  const savedUser  = localStorage.getItem('pth_user');

  if (savedToken && savedUser) {
    try {
      state.token = savedToken;
      state.user  = JSON.parse(savedUser);

      updateLoading(80, 'Restoring your data...');
      await loadData();

      updateLoading(100, 'Ready!');
      await new Promise(r => setTimeout(r, 200));
      hideLoading();

      document.getElementById('auth-modal').classList.add('hidden');
      document.getElementById('app').style.display = 'flex';
      updateUserUI();

      const hash = window.location.hash.replace('#', '');
      nav(['dashboard','notes','tasks','tools'].includes(hash) ? hash : 'dashboard');

    } catch {
      localStorage.removeItem('pth_token');
      localStorage.removeItem('pth_user');
      updateLoading(100, 'Ready');
      await new Promise(r => setTimeout(r, 200));
      hideLoading();
      document.getElementById('auth-modal').classList.remove('hidden');
    }
  } else {
    updateLoading(100, 'Ready');
    await new Promise(r => setTimeout(r, 250));
    hideLoading();
    document.getElementById('auth-modal').classList.remove('hidden');
  }
})();
