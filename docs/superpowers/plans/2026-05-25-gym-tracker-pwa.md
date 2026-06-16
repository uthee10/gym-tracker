# Gym Tracker PWA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single-file PWA (`gym.html`) that tracks weightlifting progress across 4 editable workout days, installable on iPhone 15 Pro Max via Safari "Add to Home Screen".

**Architecture:** All HTML, CSS, and JS live in one `gym.html` file. Four screens (home, day, exercise, edit) are always in the DOM and shown/hidden via CSS class. A thin data layer reads/writes a single `localStorage` key (`gymTrackerData`). No external dependencies — works fully offline.

**Tech Stack:** Vanilla HTML/CSS/JS, localStorage, Canvas API (for chart), Web Share API / `<a download>` (for export), FileReader API (for import).

---

## File Map

| File | Responsibility |
|---|---|
| `gym.html` | Everything — PWA shell, 4 screens, CSS design system, all JS |

All tasks modify `gym.html`. Tasks build it incrementally — each task's code is additive (shown in full for that task's section).

---

### Task 1: HTML Shell + PWA Meta + CSS Design System

**Files:**
- Create: `gym.html`

- [ ] **Step 1: Create `gym.html` with full PWA shell**

Create `c:\Users\Uthmaan\Documents\CLAUDE LEARNING\gym.html` with this exact content:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="Gym" />
  <meta name="theme-color" content="#0F0F0F" />
  <title>Gym Tracker</title>

  <!-- Apple Touch Icon (inline canvas — generated on load) -->
  <link id="apple-touch-icon" rel="apple-touch-icon" />

  <style>
    /* ── DESIGN TOKENS ─────────────────────────────────── */
    :root {
      --bg:        #0F0F0F;
      --surface:   #1A1A1A;
      --elevated:  #242424;
      --border:    #2A2A2A;
      --accent:    #C8FF00;
      --accent-dim:#8FB300;
      --text:      #FFFFFF;
      --muted:     #888888;
      --danger:    #FF4444;
      --radius-lg: 16px;
      --radius-md: 12px;
      --radius-sm: 8px;
      --safe-top:    env(safe-area-inset-top,    0px);
      --safe-bottom: env(safe-area-inset-bottom, 0px);
    }

    /* ── RESET ─────────────────────────────────────────── */
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      height: 100%;
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif;
      -webkit-font-smoothing: antialiased;
      overflow: hidden;
    }

    /* ── SCREEN SYSTEM ─────────────────────────────────── */
    .screen {
      display: none;
      flex-direction: column;
      height: 100dvh;
      overflow: hidden;
    }
    .screen.active { display: flex; }

    /* ── SCROLLABLE CONTENT AREA ───────────────────────── */
    .scroll-area {
      flex: 1;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      padding: 16px;
      padding-bottom: calc(16px + var(--safe-bottom));
    }
    .scroll-area::-webkit-scrollbar { display: none; }

    /* ── TOP BAR ───────────────────────────────────────── */
    .top-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      padding-top: calc(12px + var(--safe-top));
      background: var(--bg);
      border-bottom: 1px solid var(--border);
      min-height: 56px;
      flex-shrink: 0;
    }
    .top-bar h1 {
      font-size: 18px;
      font-weight: 700;
      letter-spacing: -0.03em;
    }
    .back-btn {
      display: flex;
      align-items: center;
      gap: 4px;
      background: none;
      border: none;
      color: var(--accent);
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      padding: 8px 0;
      min-width: 48px;
      min-height: 48px;
    }
    .back-btn svg { width: 20px; height: 20px; }
    .icon-btn {
      background: none;
      border: none;
      color: var(--muted);
      cursor: pointer;
      padding: 8px;
      min-width: 48px;
      min-height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: var(--radius-sm);
      transition: background 0.15s, color 0.15s;
    }
    .icon-btn:active { background: var(--elevated); color: var(--text); }
    .icon-btn svg { width: 20px; height: 20px; }

    /* ── CARDS ─────────────────────────────────────────── */
    .card {
      background: var(--surface);
      border-radius: var(--radius-lg);
      border: 1px solid var(--border);
      overflow: hidden;
    }

    /* ── BUTTONS ───────────────────────────────────────── */
    .btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      border: none;
      border-radius: var(--radius-md);
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      padding: 14px 20px;
      min-height: 52px;
      transition: opacity 0.15s, transform 0.1s;
      width: 100%;
    }
    .btn:active { opacity: 0.8; transform: scale(0.98); }
    .btn-primary { background: var(--accent); color: #000; }
    .btn-secondary { background: var(--elevated); color: var(--text); }
    .btn-danger { background: transparent; color: var(--danger); border: 1px solid var(--danger); }
    .btn-ghost { background: transparent; color: var(--accent); }

    /* ── INPUTS ────────────────────────────────────────── */
    input[type="text"],
    input[type="number"],
    textarea {
      background: var(--elevated);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      color: var(--text);
      font-family: inherit;
      font-size: 16px;
      padding: 12px 14px;
      width: 100%;
      outline: none;
      transition: border-color 0.2s;
    }
    input[type="text"]:focus,
    input[type="number"]:focus,
    textarea:focus { border-color: var(--accent); }
    textarea { resize: none; line-height: 1.5; }

    /* ── SECTION HEADERS ───────────────────────────────── */
    .section-label {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--muted);
      margin: 24px 0 10px;
    }
    .section-label:first-child { margin-top: 0; }

    /* ── MODAL OVERLAY ─────────────────────────────────── */
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.7);
      display: flex;
      align-items: flex-end;
      z-index: 100;
    }
    .modal-overlay.hidden { display: none; }
    .modal-sheet {
      background: var(--surface);
      border-radius: var(--radius-lg) var(--radius-lg) 0 0;
      padding: 24px 20px;
      padding-bottom: calc(24px + var(--safe-bottom));
      width: 100%;
      border-top: 1px solid var(--border);
    }
    .modal-sheet h2 {
      font-size: 17px;
      font-weight: 700;
      margin-bottom: 16px;
    }
    .modal-actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 16px;
    }

    /* ── HOME SCREEN STYLES ────────────────────────────── */
    #screen-home .scroll-area { padding-top: 20px; }
    .day-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 20px;
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      transition: border-color 0.2s, background 0.2s;
      min-height: 80px;
    }
    .day-card:active { background: var(--elevated); border-color: var(--accent); }
    .day-card-info h2 {
      font-size: 18px;
      font-weight: 700;
      letter-spacing: -0.02em;
    }
    .day-card-info p {
      font-size: 13px;
      color: var(--muted);
      margin-top: 4px;
    }
    .day-card-arrow {
      color: var(--accent);
      flex-shrink: 0;
    }
    .home-actions {
      display: flex;
      gap: 10px;
      margin-top: 8px;
    }
    .home-actions .btn { font-size: 14px; min-height: 46px; }

    /* ── DAY VIEW STYLES ───────────────────────────────── */
    .group-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin: 24px 0 8px;
    }
    .group-header:first-child { margin-top: 0; }
    .group-label {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--muted);
    }
    .exercise-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 14px 16px;
      margin-bottom: 8px;
      cursor: pointer;
      transition: border-color 0.2s;
    }
    .exercise-row:active { border-color: var(--accent); }
    .exercise-row-name {
      font-size: 16px;
      font-weight: 600;
    }
    .exercise-row-weight {
      font-size: 18px;
      font-weight: 700;
      color: var(--accent);
      font-variant-numeric: tabular-nums;
    }
    .exercise-row-weight span {
      font-size: 13px;
      font-weight: 500;
      color: var(--muted);
    }
    .day-edit-btn {
      font-size: 14px;
      color: var(--accent);
    }

    /* ── EXERCISE DETAIL STYLES ────────────────────────── */
    .weight-display {
      text-align: center;
      padding: 32px 0 24px;
    }
    .weight-display .kg-value {
      font-size: 72px;
      font-weight: 800;
      letter-spacing: -0.04em;
      color: var(--accent);
      line-height: 1;
      font-variant-numeric: tabular-nums;
    }
    .weight-display .kg-unit {
      font-size: 22px;
      font-weight: 600;
      color: var(--muted);
      margin-left: 4px;
    }
    .weight-display .last-logged {
      font-size: 13px;
      color: var(--muted);
      margin-top: 6px;
    }
    .note-field {
      margin: 4px 0 16px;
    }
    .note-field label {
      display: block;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--muted);
      margin-bottom: 8px;
    }
    .note-field textarea {
      min-height: 72px;
    }
    .chart-container {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 16px;
      margin: 16px 0;
    }
    .chart-container h3 {
      font-size: 13px;
      font-weight: 700;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 12px;
    }
    #chart-canvas {
      width: 100%;
      height: 140px;
      display: block;
    }
    .chart-empty {
      text-align: center;
      color: var(--muted);
      font-size: 13px;
      padding: 20px 0;
    }
    .history-section h3 {
      font-size: 13px;
      font-weight: 700;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 10px;
    }
    .history-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 14px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      margin-bottom: 8px;
      cursor: pointer;
      transition: border-color 0.2s;
    }
    .history-row:active { border-color: var(--accent); }
    .history-row.is-current { border-color: var(--accent); }
    .history-row.is-current .history-weight { color: var(--accent); }
    .history-weight {
      font-size: 18px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }
    .history-meta {
      text-align: right;
    }
    .history-date {
      font-size: 13px;
      color: var(--muted);
    }
    .history-badge {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--accent);
      margin-top: 2px;
    }

    /* ── EDIT SCREEN STYLES ────────────────────────────── */
    .edit-group-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      margin-bottom: 16px;
      overflow: hidden;
    }
    .edit-group-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 16px;
      border-bottom: 1px solid var(--border);
      background: var(--elevated);
    }
    .edit-group-header span {
      font-size: 13px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--muted);
    }
    .edit-group-actions { display: flex; gap: 4px; }
    .edit-exercise-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      border-bottom: 1px solid var(--border);
    }
    .edit-exercise-row:last-child { border-bottom: none; }
    .edit-exercise-name {
      font-size: 15px;
      font-weight: 500;
    }
    .edit-exercise-actions { display: flex; gap: 4px; }
    .add-exercise-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 16px;
      color: var(--accent);
      font-size: 14px;
      font-weight: 600;
      background: none;
      border: none;
      cursor: pointer;
      width: 100%;
    }
    .add-group-btn {
      margin-top: 8px;
    }

    /* ── EMPTY STATE ───────────────────────────────────── */
    .empty-state {
      text-align: center;
      padding: 48px 24px;
      color: var(--muted);
    }
    .empty-state p { font-size: 15px; line-height: 1.6; }
  </style>
</head>
<body>

  <!-- ── SCREEN: HOME ──────────────────────────────────── -->
  <div id="screen-home" class="screen active">
    <div class="top-bar">
      <h1>🏋️ Gym Tracker</h1>
      <button class="icon-btn" id="home-edit-btn" title="Edit days">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
        </svg>
      </button>
    </div>
    <div class="scroll-area">
      <div id="home-days-list"></div>
      <div class="home-actions">
        <button class="btn btn-secondary" id="export-btn">⬆ Export Backup</button>
        <button class="btn btn-secondary" id="import-btn">⬇ Import Backup</button>
      </div>
      <input type="file" id="import-file-input" accept=".json" style="display:none" />
    </div>
  </div>

  <!-- ── SCREEN: DAY VIEW ──────────────────────────────── -->
  <div id="screen-day" class="screen">
    <div class="top-bar">
      <button class="back-btn" id="day-back-btn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
        Home
      </button>
      <h1 id="day-title">Day</h1>
      <button class="icon-btn" id="day-edit-btn" title="Edit exercises">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
        </svg>
      </button>
    </div>
    <div class="scroll-area" id="day-content"></div>
  </div>

  <!-- ── SCREEN: EXERCISE DETAIL ───────────────────────── -->
  <div id="screen-exercise" class="screen">
    <div class="top-bar">
      <button class="back-btn" id="ex-back-btn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
        Back
      </button>
      <h1 id="ex-title">Exercise</h1>
      <button class="icon-btn" id="ex-rename-btn" title="Rename">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
        </svg>
      </button>
    </div>
    <div class="scroll-area" id="ex-content"></div>
  </div>

  <!-- ── SCREEN: EDIT DAY ──────────────────────────────── -->
  <div id="screen-edit" class="screen">
    <div class="top-bar">
      <button class="back-btn" id="edit-back-btn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
        Back
      </button>
      <h1 id="edit-title">Edit</h1>
      <div style="width:48px"></div>
    </div>
    <div class="scroll-area" id="edit-content"></div>
  </div>

  <!-- ── MODAL (shared) ────────────────────────────────── -->
  <div class="modal-overlay hidden" id="modal-overlay">
    <div class="modal-sheet">
      <h2 id="modal-title">Title</h2>
      <div id="modal-body"></div>
      <div class="modal-actions" id="modal-actions"></div>
    </div>
  </div>

  <script>
    // ── PLACEHOLDER: JS will be added in subsequent tasks ──
    console.log('Gym Tracker shell loaded');
  </script>
</body>
</html>
```

- [ ] **Step 2: Verify shell loads correctly**

Open `gym.html` directly in Chrome (file:/// is fine for this verification step only). Check:
- Dark background renders
- "🏋️ Gym Tracker" heading is visible
- No console errors (except "shell loaded")
- Screen fills full viewport

- [ ] **Step 3: Commit**

```bash
cd "c:/Users/Uthmaan/Documents/CLAUDE LEARNING"
git init
git add gym.html
git commit -m "feat: gym tracker PWA shell — HTML structure + CSS design system"
```

---

### Task 2: Data Layer + Default Data

**Files:**
- Modify: `gym.html` — replace the `<script>` placeholder with full data layer

- [ ] **Step 1: Replace the script placeholder with the data layer**

In `gym.html`, replace:
```html
  <script>
    // ── PLACEHOLDER: JS will be added in subsequent tasks ──
    console.log('Gym Tracker shell loaded');
  </script>
```

With:
```html
  <script>
    // ════════════════════════════════════════════════════════
    // DATA LAYER
    // ════════════════════════════════════════════════════════

    const STORAGE_KEY = 'gymTrackerData';

    function uid() {
      return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    }

    function todayISO() {
      return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    }

    function formatDate(iso) {
      const [y, m, d] = iso.split('-');
      const months = ['Jan','Feb','Mar','Apr','May','Jun',
                      'Jul','Aug','Sep','Oct','Nov','Dec'];
      return `${parseInt(d)} ${months[parseInt(m) - 1]} ${y}`;
    }

    function loadData() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return null;
    }

    function saveData(data) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    function initDefaultData() {
      const data = {
        days: [
          {
            id: uid(), name: 'Back, Bi & Abs',
            groups: [
              { id: uid(), name: 'Back', exercises: [
                { id: uid(), name: 'Exercise 1', note: '', history: [] },
                { id: uid(), name: 'Exercise 2', note: '', history: [] },
                { id: uid(), name: 'Exercise 3', note: '', history: [] },
                { id: uid(), name: 'Exercise 4', note: '', history: [] },
              ]},
              { id: uid(), name: 'Biceps', exercises: [
                { id: uid(), name: 'Exercise 1', note: '', history: [] },
                { id: uid(), name: 'Exercise 2', note: '', history: [] },
                { id: uid(), name: 'Exercise 3', note: '', history: [] },
              ]},
              { id: uid(), name: 'Abs', exercises: [
                { id: uid(), name: 'Exercise 1', note: '', history: [] },
                { id: uid(), name: 'Exercise 2', note: '', history: [] },
                { id: uid(), name: 'Exercise 3', note: '', history: [] },
              ]},
            ]
          },
          {
            id: uid(), name: 'Chest, Tri & Shoulders',
            groups: [
              { id: uid(), name: 'Chest', exercises: [
                { id: uid(), name: 'Exercise 1', note: '', history: [] },
                { id: uid(), name: 'Exercise 2', note: '', history: [] },
                { id: uid(), name: 'Exercise 3', note: '', history: [] },
                { id: uid(), name: 'Exercise 4', note: '', history: [] },
              ]},
              { id: uid(), name: 'Triceps', exercises: [
                { id: uid(), name: 'Exercise 1', note: '', history: [] },
                { id: uid(), name: 'Exercise 2', note: '', history: [] },
                { id: uid(), name: 'Exercise 3', note: '', history: [] },
              ]},
              { id: uid(), name: 'Shoulders', exercises: [
                { id: uid(), name: 'Exercise 1', note: '', history: [] },
                { id: uid(), name: 'Exercise 2', note: '', history: [] },
                { id: uid(), name: 'Exercise 3', note: '', history: [] },
              ]},
            ]
          },
          {
            id: uid(), name: 'Bi, Tri & Abs',
            groups: [
              { id: uid(), name: 'Biceps', exercises: [
                { id: uid(), name: 'Exercise 1', note: '', history: [] },
                { id: uid(), name: 'Exercise 2', note: '', history: [] },
                { id: uid(), name: 'Exercise 3', note: '', history: [] },
              ]},
              { id: uid(), name: 'Triceps', exercises: [
                { id: uid(), name: 'Exercise 1', note: '', history: [] },
                { id: uid(), name: 'Exercise 2', note: '', history: [] },
                { id: uid(), name: 'Exercise 3', note: '', history: [] },
              ]},
              { id: uid(), name: 'Abs', exercises: [
                { id: uid(), name: 'Exercise 1', note: '', history: [] },
                { id: uid(), name: 'Exercise 2', note: '', history: [] },
                { id: uid(), name: 'Exercise 3', note: '', history: [] },
              ]},
            ]
          },
          {
            id: uid(), name: 'Chest & Back',
            groups: [
              { id: uid(), name: 'Chest', exercises: [
                { id: uid(), name: 'Exercise 1', note: '', history: [] },
                { id: uid(), name: 'Exercise 2', note: '', history: [] },
                { id: uid(), name: 'Exercise 3', note: '', history: [] },
                { id: uid(), name: 'Exercise 4', note: '', history: [] },
              ]},
              { id: uid(), name: 'Back', exercises: [
                { id: uid(), name: 'Exercise 1', note: '', history: [] },
                { id: uid(), name: 'Exercise 2', note: '', history: [] },
                { id: uid(), name: 'Exercise 3', note: '', history: [] },
                { id: uid(), name: 'Exercise 4', note: '', history: [] },
              ]},
            ]
          },
        ]
      };
      saveData(data);
      return data;
    }

    // Helper lookups
    function findDay(data, dayId) {
      return data.days.find(d => d.id === dayId);
    }
    function findGroup(day, groupId) {
      return day.groups.find(g => g.id === groupId);
    }
    function findExercise(group, exId) {
      return group.exercises.find(e => e.id === exId);
    }
    function findExerciseAnywhere(data, exId) {
      for (const day of data.days) {
        for (const group of day.groups) {
          const ex = group.exercises.find(e => e.id === exId);
          if (ex) return { day, group, ex };
        }
      }
      return null;
    }
    function currentWeight(ex) {
      if (!ex.history.length) return null;
      return ex.history[ex.history.length - 1].weight;
    }

    // ── INITIALISE ──────────────────────────────────────
    let appData = loadData() || initDefaultData();

    console.log('Data layer ready. Days:', appData.days.map(d => d.name));
  </script>
```

- [ ] **Step 2: Verify data layer**

Reload `gym.html` in browser. Open DevTools console. Run:
```js
JSON.parse(localStorage.getItem('gymTrackerData')).days.map(d => d.name)
```
Expected output: `["Back, Bi & Abs", "Chest, Tri & Shoulders", "Bi, Tri & Abs", "Chest & Back"]`

Also verify the console shows: `Data layer ready. Days: [...]`

- [ ] **Step 3: Commit**

```bash
git add gym.html
git commit -m "feat: data layer — localStorage read/write + default 4-day structure"
```

---

### Task 3: Navigation Router + Home Screen

**Files:**
- Modify: `gym.html` — add router + home screen renderer after the data layer

- [ ] **Step 1: Add router and home screen to the script (inside `<script>`, after the data layer)**

After `let appData = loadData() || initDefaultData();`, add:

```js
    // ════════════════════════════════════════════════════════
    // ROUTER
    // ════════════════════════════════════════════════════════

    // State: which day / exercise is currently open
    let currentDayId = null;
    let currentExId  = null;

    function showScreen(id) {
      document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
      document.getElementById(id).classList.add('active');
      // Scroll content areas to top
      const area = document.querySelector(`#${id} .scroll-area`);
      if (area) area.scrollTop = 0;
    }

    // ════════════════════════════════════════════════════════
    // MODAL
    // ════════════════════════════════════════════════════════

    function showModal({ title, body, actions }) {
      document.getElementById('modal-title').textContent = title;
      document.getElementById('modal-body').innerHTML = body || '';
      const actionsEl = document.getElementById('modal-actions');
      actionsEl.innerHTML = '';
      (actions || []).forEach(({ label, cls, onClick }) => {
        const btn = document.createElement('button');
        btn.className = `btn ${cls || 'btn-secondary'}`;
        btn.textContent = label;
        btn.addEventListener('click', () => { hideModal(); onClick(); });
        actionsEl.appendChild(btn);
      });
      document.getElementById('modal-overlay').classList.remove('hidden');
    }

    function hideModal() {
      document.getElementById('modal-overlay').classList.add('hidden');
    }

    document.getElementById('modal-overlay').addEventListener('click', (e) => {
      if (e.target === document.getElementById('modal-overlay')) hideModal();
    });

    // ════════════════════════════════════════════════════════
    // HOME SCREEN
    // ════════════════════════════════════════════════════════

    function renderHome() {
      const list = document.getElementById('home-days-list');
      list.innerHTML = '';
      appData.days.forEach(day => {
        const groupNames = day.groups.map(g => g.name).join(', ');
        const card = document.createElement('div');
        card.className = 'day-card';
        card.innerHTML = `
          <div class="day-card-info">
            <h2>${escHtml(day.name)}</h2>
            <p>${escHtml(groupNames)}</p>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <button class="icon-btn rename-day-btn" data-id="${day.id}" title="Rename day" style="color:var(--muted)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
            <div class="day-card-arrow">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </div>
          </div>
        `;
        // Tap card body → open day (not if rename btn tapped)
        card.addEventListener('click', (e) => {
          if (e.target.closest('.rename-day-btn')) return;
          openDay(day.id);
        });
        // Rename btn
        card.querySelector('.rename-day-btn').addEventListener('click', (e) => {
          e.stopPropagation();
          promptRenameDay(day.id);
        });
        list.appendChild(card);
      });
    }

    function promptRenameDay(dayId) {
      const day = findDay(appData, dayId);
      showModal({
        title: 'Rename Day',
        body: `<input type="text" id="modal-input" value="${escHtml(day.name)}" placeholder="Day name" />`,
        actions: [
          { label: 'Save', cls: 'btn-primary', onClick: () => {
            const val = document.getElementById('modal-input').value.trim();
            if (!val) return;
            day.name = val;
            saveData(appData);
            renderHome();
          }},
          { label: 'Cancel', cls: 'btn-secondary', onClick: () => {} },
        ]
      });
      setTimeout(() => document.getElementById('modal-input')?.focus(), 100);
    }

    function openDay(dayId) {
      currentDayId = dayId;
      renderDay();
      showScreen('screen-day');
    }

    // ── HOME EDIT BTN (redirects to edit first day — not used, kept for future) ──
    // Export / Import wired in Task 9

    // ── ESCAPE HELPER ───────────────────────────────────
    function escHtml(str) {
      return String(str)
        .replace(/&/g,'&amp;').replace(/</g,'&lt;')
        .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    // ── BOOT ────────────────────────────────────────────
    renderHome();
    showScreen('screen-home');
```

- [ ] **Step 2: Verify home screen renders**

Reload in browser:
- 4 day cards visible with correct names ("Back, Bi & Abs" etc.)
- Each card shows group names below (e.g. "Back, Biceps, Abs")
- Pencil icon visible on each card
- Clicking pencil → modal appears with text input pre-filled with day name
- Typing a new name + Save → card updates immediately
- Cancel → modal closes, name unchanged

- [ ] **Step 3: Commit**

```bash
git add gym.html
git commit -m "feat: home screen — 4 day cards, rename day modal, router"
```

---

### Task 4: Day View Screen

**Files:**
- Modify: `gym.html` — add `renderDay()` + day back/edit wiring

- [ ] **Step 1: Add day view renderer after the home screen section**

After `renderHome(); showScreen('screen-home');`, add:

```js
    // ════════════════════════════════════════════════════════
    // DAY VIEW
    // ════════════════════════════════════════════════════════

    function renderDay() {
      const day = findDay(appData, currentDayId);
      if (!day) return;
      document.getElementById('day-title').textContent = day.name;
      const content = document.getElementById('day-content');
      content.innerHTML = '';

      if (!day.groups.length) {
        content.innerHTML = '<div class="empty-state"><p>No muscle groups yet.<br>Tap ✏️ to add one.</p></div>';
        return;
      }

      day.groups.forEach(group => {
        // Group header
        const headerEl = document.createElement('div');
        headerEl.className = 'group-header';
        headerEl.innerHTML = `<span class="group-label">${escHtml(group.name)}</span>`;
        content.appendChild(headerEl);

        // Exercises in group
        if (!group.exercises.length) {
          const empty = document.createElement('p');
          empty.style.cssText = 'color:var(--muted);font-size:13px;padding:8px 0 16px;';
          empty.textContent = 'No exercises yet — tap ✏️ to add.';
          content.appendChild(empty);
        }

        group.exercises.forEach(ex => {
          const row = document.createElement('div');
          row.className = 'exercise-row';
          const weight = currentWeight(ex);
          const weightStr = weight !== null ? `${weight}<span>kg</span>` : `<span style="color:var(--muted);font-size:14px">No data</span>`;
          row.innerHTML = `
            <span class="exercise-row-name">${escHtml(ex.name)}</span>
            <span class="exercise-row-weight">${weightStr}</span>
          `;
          row.addEventListener('click', () => openExercise(ex.id));
          content.appendChild(row);
        });
      });
    }

    // Navigation
    document.getElementById('day-back-btn').addEventListener('click', () => {
      renderHome();
      showScreen('screen-home');
    });

    document.getElementById('day-edit-btn').addEventListener('click', () => {
      renderEdit();
      showScreen('screen-edit');
    });

    function openExercise(exId) {
      currentExId = exId;
      renderExercise();
      showScreen('screen-exercise');
    }
```

- [ ] **Step 2: Verify day view**

Reload. Click "Back, Bi & Abs" day card:
- Navigates to day view screen
- Title shows "Back, Bi & Abs"
- Three sections: BACK, BICEPS, ABS
- Each section has exercises listed (named "Exercise 1" etc.)
- Weight shows "No data" for all (empty history)
- Back button → returns to home
- Edit button → screen-edit (will render blank for now — fine)

- [ ] **Step 3: Commit**

```bash
git add gym.html
git commit -m "feat: day view — grouped exercises with current weight display"
```

---

### Task 5: Exercise Detail Screen — Weight + Notes

**Files:**
- Modify: `gym.html` — add `renderExercise()` + log weight + save note

- [ ] **Step 1: Add exercise detail renderer**

After `function openExercise(exId) { ... }`, add:

```js
    // ════════════════════════════════════════════════════════
    // EXERCISE DETAIL
    // ════════════════════════════════════════════════════════

    function renderExercise() {
      const found = findExerciseAnywhere(appData, currentExId);
      if (!found) return;
      const { ex } = found;

      document.getElementById('ex-title').textContent = ex.name;
      const content = document.getElementById('ex-content');
      content.innerHTML = '';

      // ── Current weight display ─────────────────────────
      const latest = ex.history.length ? ex.history[ex.history.length - 1] : null;
      const weightDiv = document.createElement('div');
      weightDiv.className = 'weight-display';
      if (latest) {
        weightDiv.innerHTML = `
          <div><span class="kg-value">${latest.weight}</span><span class="kg-unit">kg</span></div>
          <div class="last-logged">Last logged ${formatDate(latest.date)}</div>
        `;
      } else {
        weightDiv.innerHTML = `
          <div style="font-size:32px;color:var(--muted);font-weight:700;padding:20px 0">No weight logged yet</div>
        `;
      }
      content.appendChild(weightDiv);

      // ── Log new weight button ──────────────────────────
      const logBtn = document.createElement('button');
      logBtn.className = 'btn btn-primary';
      logBtn.textContent = latest ? 'Log New Weight' : '+ Log First Weight';
      logBtn.style.marginBottom = '20px';
      logBtn.addEventListener('click', () => promptLogWeight(ex.id));
      content.appendChild(logBtn);

      // ── Note field ────────────────────────────────────
      const noteDiv = document.createElement('div');
      noteDiv.className = 'note-field';
      noteDiv.innerHTML = `
        <label>Notes</label>
        <textarea id="ex-note" rows="3" placeholder="e.g. keep elbows tucked, use EZ bar…">${escHtml(ex.note || '')}</textarea>
      `;
      content.appendChild(noteDiv);

      // Auto-save note on blur
      noteDiv.querySelector('#ex-note').addEventListener('blur', () => {
        const val = document.getElementById('ex-note').value;
        ex.note = val;
        saveData(appData);
      });

      // ── Chart placeholder (filled in Task 6) ──────────
      const chartDiv = document.createElement('div');
      chartDiv.className = 'chart-container';
      chartDiv.id = 'chart-section';
      if (ex.history.length >= 2) {
        chartDiv.innerHTML = `<h3>Progress</h3><canvas id="chart-canvas"></canvas>`;
        content.appendChild(chartDiv);
        // drawChart defined in Task 6 — guard prevents ReferenceError during Task 5
        requestAnimationFrame(() => typeof drawChart === 'function' && drawChart(ex.history));
      } else if (ex.history.length === 1) {
        chartDiv.innerHTML = `<h3>Progress</h3><p class="chart-empty">Log at least 2 entries to see your chart.</p>`;
        content.appendChild(chartDiv);
      }

      // ── History list (filled in Task 7) ───────────────
      if (ex.history.length) {
        const histDiv = document.createElement('div');
        histDiv.className = 'history-section';
        histDiv.innerHTML = `<h3>Full History</h3>`;
        const reversed = [...ex.history].reverse();
        reversed.forEach((entry, i) => {
          const isCurrent = i === 0;
          const row = document.createElement('div');
          row.className = `history-row${isCurrent ? ' is-current' : ''}`;
          row.innerHTML = `
            <span class="history-weight">${entry.weight}kg</span>
            <div class="history-meta">
              <div class="history-date">${formatDate(entry.date)}</div>
              ${isCurrent ? '<div class="history-badge">Current</div>' : ''}
            </div>
          `;
          if (!isCurrent) {
            row.addEventListener('click', () => promptRevert(ex.id, entry));
          }
          histDiv.appendChild(row);
        });
        content.appendChild(histDiv);
      }
    }

    // ── Log new weight ────────────────────────────────────
    function promptLogWeight(exId) {
      showModal({
        title: 'Log New Weight',
        body: `
          <p style="color:var(--muted);font-size:14px;margin-bottom:12px">Enter weight in kg</p>
          <input type="number" id="modal-weight-input" placeholder="e.g. 100" min="0" step="0.5"
            style="font-size:24px;font-weight:700;text-align:center;color:var(--accent);" />
        `,
        actions: [
          { label: 'Save', cls: 'btn-primary', onClick: () => {
            const val = parseFloat(document.getElementById('modal-weight-input').value);
            if (isNaN(val) || val <= 0) return;
            const found = findExerciseAnywhere(appData, exId);
            if (!found) return;
            found.ex.history.push({ weight: val, date: todayISO() });
            saveData(appData);
            // Refresh day view weights in background
            renderExercise();
          }},
          { label: 'Cancel', cls: 'btn-secondary', onClick: () => {} },
        ]
      });
      setTimeout(() => document.getElementById('modal-weight-input')?.focus(), 100);
    }

    // ── Revert to old weight ──────────────────────────────
    function promptRevert(exId, entry) {
      showModal({
        title: 'Revert Weight?',
        body: `<p style="color:var(--muted);font-size:15px;line-height:1.6">Set current weight to <strong style="color:var(--text)">${entry.weight}kg</strong> (from ${formatDate(entry.date)})?<br><br>This adds a new entry today — your full history is preserved.</p>`,
        actions: [
          { label: `Use ${entry.weight}kg`, cls: 'btn-primary', onClick: () => {
            const found = findExerciseAnywhere(appData, exId);
            if (!found) return;
            found.ex.history.push({ weight: entry.weight, date: todayISO() });
            saveData(appData);
            renderExercise();
          }},
          { label: 'Cancel', cls: 'btn-secondary', onClick: () => {} },
        ]
      });
    }

    // Exercise rename
    document.getElementById('ex-rename-btn').addEventListener('click', () => {
      const found = findExerciseAnywhere(appData, currentExId);
      if (!found) return;
      showModal({
        title: 'Rename Exercise',
        body: `<input type="text" id="modal-input" value="${escHtml(found.ex.name)}" placeholder="Exercise name" />`,
        actions: [
          { label: 'Save', cls: 'btn-primary', onClick: () => {
            const val = document.getElementById('modal-input').value.trim();
            if (!val) return;
            found.ex.name = val;
            saveData(appData);
            renderExercise();
          }},
          { label: 'Cancel', cls: 'btn-secondary', onClick: () => {} },
        ]
      });
      setTimeout(() => document.getElementById('modal-input')?.focus(), 100);
    });

    document.getElementById('ex-back-btn').addEventListener('click', () => {
      renderDay();
      showScreen('screen-day');
    });
```

- [ ] **Step 2: Verify exercise detail**

Reload. Click any day → click any exercise:
- Shows "No weight logged yet" (empty history)
- "+ Log First Weight" button visible
- Notes textarea visible, editable
- Tap Log button → modal opens with number input
- Enter 80 → Save → current weight shows "80kg", button changes to "Log New Weight"
- "Last logged [today's date]" appears
- History section appears with "80kg · [date] · Current"
- Log another weight (e.g. 85) → history shows both, newest first, "85kg" is current
- Tap "80kg" history row → revert modal → confirm → "80kg" becomes current (new entry added)

- [ ] **Step 3: Commit**

```bash
git add gym.html
git commit -m "feat: exercise detail — log weight, notes, history, revert"
```

---

### Task 6: Progress Chart

**Files:**
- Modify: `gym.html` — add `drawChart()` function

- [ ] **Step 1: Add chart drawing function after `promptRevert()`**

After the `promptRevert` function, add:

```js
    // ════════════════════════════════════════════════════════
    // PROGRESS CHART
    // ════════════════════════════════════════════════════════

    function drawChart(history) {
      const canvas = document.getElementById('chart-canvas');
      if (!canvas || history.length < 2) return;

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const W = rect.width  || canvas.offsetParent?.clientWidth || 300;
      const H = 140;

      canvas.width  = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width  = W + 'px';
      canvas.style.height = H + 'px';

      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);

      const PAD = { top: 12, right: 16, bottom: 32, left: 40 };
      const plotW = W - PAD.left - PAD.right;
      const plotH = H - PAD.top  - PAD.bottom;

      const weights = history.map(e => e.weight);
      const minW = Math.min(...weights);
      const maxW = Math.max(...weights);
      const range = maxW - minW || 1;

      const dates = history.map(e => new Date(e.date).getTime());
      const minD = Math.min(...dates);
      const maxD = Math.max(...dates);
      const dateRange = maxD - minD || 1;

      function xOf(d) { return PAD.left + ((new Date(d).getTime() - minD) / dateRange) * plotW; }
      function yOf(w) { return PAD.top  + (1 - (w - minW) / range) * plotH; }

      // ── Grid lines ───────────────────────────────────
      ctx.strokeStyle = '#2A2A2A';
      ctx.lineWidth = 1;
      const steps = 4;
      for (let i = 0; i <= steps; i++) {
        const y = PAD.top + (i / steps) * plotH;
        ctx.beginPath();
        ctx.moveTo(PAD.left, y);
        ctx.lineTo(W - PAD.right, y);
        ctx.stroke();
        // Y label
        const wLabel = (maxW - (i / steps) * range).toFixed(1).replace('.0', '');
        ctx.fillStyle = '#666';
        ctx.font = `${10 * dpr / dpr}px -apple-system`;
        ctx.textAlign = 'right';
        ctx.fillText(wLabel, PAD.left - 6, y + 4);
      }

      // ── Line ─────────────────────────────────────────
      ctx.beginPath();
      ctx.strokeStyle = '#C8FF00';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      history.forEach((entry, i) => {
        const x = xOf(entry.date);
        const y = yOf(entry.weight);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // ── Dots ─────────────────────────────────────────
      history.forEach((entry, i) => {
        const x = xOf(entry.date);
        const y = yOf(entry.weight);
        const isCurrent = i === history.length - 1;
        ctx.beginPath();
        ctx.arc(x, y, isCurrent ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = isCurrent ? '#C8FF00' : '#8FB300';
        ctx.fill();
        if (isCurrent) {
          ctx.strokeStyle = '#000';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      });

      // ── Date labels (first + last) ────────────────────
      ctx.fillStyle = '#666';
      ctx.font = `10px -apple-system`;
      ctx.textAlign = 'left';
      const firstDate = formatDate(history[0].date).replace(/\d{4}/, '').trim();
      const lastDate  = formatDate(history[history.length - 1].date).replace(/\d{4}/, '').trim();
      ctx.fillText(firstDate, PAD.left, H - 8);
      ctx.textAlign = 'right';
      ctx.fillText(lastDate, W - PAD.right, H - 8);
    }
```

- [ ] **Step 2: Verify chart renders**

Reload. Open an exercise, log at least 2 weights (e.g. 80 then 85). Verify:
- Chart container appears with "PROGRESS" header
- Line graph renders with dots
- Y-axis shows weight values on the left
- Dates show at bottom left and bottom right
- Most recent dot is slightly larger
- With only 1 entry: shows "Log at least 2 entries to see your chart" message
- With 0 entries: chart section not shown

- [ ] **Step 3: Commit**

```bash
git add gym.html
git commit -m "feat: progress chart — canvas line graph with date axis"
```

---

### Task 7: Edit Mode — Exercises + Groups

**Files:**
- Modify: `gym.html` — add `renderEdit()` + all CRUD operations

- [ ] **Step 1: Add edit screen renderer after the chart section**

After `drawChart()`, add:

```js
    // ════════════════════════════════════════════════════════
    // EDIT SCREEN
    // ════════════════════════════════════════════════════════

    function renderEdit() {
      const day = findDay(appData, currentDayId);
      if (!day) return;
      document.getElementById('edit-title').textContent = day.name;
      const content = document.getElementById('edit-content');
      content.innerHTML = '';

      // Rename day section
      const renameDayDiv = document.createElement('div');
      renameDayDiv.style.marginBottom = '24px';
      renameDayDiv.innerHTML = `
        <p class="section-label">Day Name</p>
        <div style="display:flex;gap:10px;align-items:center">
          <input type="text" id="edit-day-name" value="${escHtml(day.name)}" placeholder="Day name" style="flex:1" />
          <button class="btn btn-secondary" id="edit-day-name-save" style="width:auto;padding:12px 16px">Save</button>
        </div>
      `;
      content.appendChild(renameDayDiv);

      document.getElementById('edit-day-name-save').addEventListener('click', () => {
        const val = document.getElementById('edit-day-name').value.trim();
        if (!val) return;
        day.name = val;
        saveData(appData);
        document.getElementById('edit-title').textContent = val;
        document.getElementById('day-title').textContent = val;
        renderHome();
      });

      // Groups + exercises
      const groupsLabel = document.createElement('p');
      groupsLabel.className = 'section-label';
      groupsLabel.textContent = 'Muscle Groups & Exercises';
      content.appendChild(groupsLabel);

      day.groups.forEach(group => {
        const groupCard = document.createElement('div');
        groupCard.className = 'edit-group-card';

        const groupHeader = document.createElement('div');
        groupHeader.className = 'edit-group-header';
        groupHeader.innerHTML = `
          <span>${escHtml(group.name)}</span>
          <div class="edit-group-actions">
            <button class="icon-btn rename-group-btn" data-gid="${group.id}" title="Rename group">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
            <button class="icon-btn delete-group-btn" data-gid="${group.id}" title="Delete group" style="color:var(--danger)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
                <path d="M10 11v6"/><path d="M14 11v6"/>
                <path d="M9 6V4h6v2"/>
              </svg>
            </button>
          </div>
        `;
        groupCard.appendChild(groupHeader);

        // Rename group
        groupHeader.querySelector('.rename-group-btn').addEventListener('click', () => {
          showModal({
            title: 'Rename Muscle Group',
            body: `<input type="text" id="modal-input" value="${escHtml(group.name)}" placeholder="Group name" />`,
            actions: [
              { label: 'Save', cls: 'btn-primary', onClick: () => {
                const val = document.getElementById('modal-input').value.trim();
                if (!val) return;
                group.name = val;
                saveData(appData);
                renderEdit();
              }},
              { label: 'Cancel', cls: 'btn-secondary', onClick: () => {} },
            ]
          });
          setTimeout(() => document.getElementById('modal-input')?.focus(), 100);
        });

        // Delete group
        groupHeader.querySelector('.delete-group-btn').addEventListener('click', () => {
          showModal({
            title: `Delete "${group.name}"?`,
            body: `<p style="color:var(--muted);font-size:15px;line-height:1.6">This will delete the group and all ${group.exercises.length} exercise(s) inside it. Their weight history will be lost.</p>`,
            actions: [
              { label: 'Delete', cls: 'btn-danger', onClick: () => {
                day.groups = day.groups.filter(g => g.id !== group.id);
                saveData(appData);
                renderEdit();
                renderDay();
              }},
              { label: 'Cancel', cls: 'btn-secondary', onClick: () => {} },
            ]
          });
        });

        // Exercises
        group.exercises.forEach(ex => {
          const exRow = document.createElement('div');
          exRow.className = 'edit-exercise-row';
          exRow.innerHTML = `
            <span class="edit-exercise-name">${escHtml(ex.name)}</span>
            <div class="edit-exercise-actions">
              <button class="icon-btn rename-ex-btn" data-eid="${ex.id}" title="Rename">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
              </button>
              <button class="icon-btn delete-ex-btn" data-eid="${ex.id}" title="Delete" style="color:var(--danger)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
                  <path d="M10 11v6"/><path d="M14 11v6"/>
                  <path d="M9 6V4h6v2"/>
                </svg>
              </button>
            </div>
          `;
          // Rename exercise
          exRow.querySelector('.rename-ex-btn').addEventListener('click', () => {
            showModal({
              title: 'Rename Exercise',
              body: `<input type="text" id="modal-input" value="${escHtml(ex.name)}" placeholder="Exercise name" />`,
              actions: [
                { label: 'Save', cls: 'btn-primary', onClick: () => {
                  const val = document.getElementById('modal-input').value.trim();
                  if (!val) return;
                  ex.name = val;
                  saveData(appData);
                  renderEdit();
                  renderDay();
                }},
                { label: 'Cancel', cls: 'btn-secondary', onClick: () => {} },
              ]
            });
            setTimeout(() => document.getElementById('modal-input')?.focus(), 100);
          });
          // Delete exercise
          exRow.querySelector('.delete-ex-btn').addEventListener('click', () => {
            showModal({
              title: `Delete "${ex.name}"?`,
              body: `<p style="color:var(--muted);font-size:15px;line-height:1.6">All weight history for this exercise will be permanently lost.</p>`,
              actions: [
                { label: 'Delete', cls: 'btn-danger', onClick: () => {
                  group.exercises = group.exercises.filter(e => e.id !== ex.id);
                  saveData(appData);
                  renderEdit();
                  renderDay();
                }},
                { label: 'Cancel', cls: 'btn-secondary', onClick: () => {} },
              ]
            });
          });
          groupCard.appendChild(exRow);
        });

        // Add exercise button
        const addExBtn = document.createElement('button');
        addExBtn.className = 'add-exercise-btn';
        addExBtn.innerHTML = `
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add Exercise
        `;
        addExBtn.addEventListener('click', () => {
          showModal({
            title: `Add Exercise to ${group.name}`,
            body: `<input type="text" id="modal-input" placeholder="Exercise name (e.g. Deadlift)" />`,
            actions: [
              { label: 'Add', cls: 'btn-primary', onClick: () => {
                const val = document.getElementById('modal-input').value.trim();
                if (!val) return;
                group.exercises.push({ id: uid(), name: val, note: '', history: [] });
                saveData(appData);
                renderEdit();
                renderDay();
              }},
              { label: 'Cancel', cls: 'btn-secondary', onClick: () => {} },
            ]
          });
          setTimeout(() => document.getElementById('modal-input')?.focus(), 100);
        });
        groupCard.appendChild(addExBtn);
        content.appendChild(groupCard);
      });

      // Add new group button
      const addGroupBtn = document.createElement('button');
      addGroupBtn.className = 'btn btn-secondary add-group-btn';
      addGroupBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="18" height="18">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Add Muscle Group
      `;
      addGroupBtn.addEventListener('click', () => {
        showModal({
          title: 'Add Muscle Group',
          body: `<input type="text" id="modal-input" placeholder="Group name (e.g. Forearms)" />`,
          actions: [
            { label: 'Add', cls: 'btn-primary', onClick: () => {
              const val = document.getElementById('modal-input').value.trim();
              if (!val) return;
              day.groups.push({ id: uid(), name: val, exercises: [] });
              saveData(appData);
              renderEdit();
              renderDay();
            }},
            { label: 'Cancel', cls: 'btn-secondary', onClick: () => {} },
          ]
        });
        setTimeout(() => document.getElementById('modal-input')?.focus(), 100);
      });
      content.appendChild(addGroupBtn);
    }

    // Edit back navigation
    document.getElementById('edit-back-btn').addEventListener('click', () => {
      renderDay();
      showScreen('screen-day');
    });
```

- [ ] **Step 2: Verify edit screen**

Reload. Open any day → tap ✏️ edit button:
- Day name input pre-filled; change it → Save → title and home card both update
- All muscle groups shown with rename + delete icons
- All exercises shown with rename + delete icons
- Delete an exercise → confirm modal → exercise removed from day view
- Rename an exercise → save → updates in edit list and day view
- "Add Exercise" → modal → type name → added to list
- "Add Muscle Group" → modal → type name → new group card appears
- Delete a group → confirm modal mentions exercise count → group removed

- [ ] **Step 3: Commit**

```bash
git add gym.html
git commit -m "feat: edit screen — add/rename/delete exercises and muscle groups"
```

---

### Task 8: Export + Import Backup

**Files:**
- Modify: `gym.html` — wire Export and Import buttons

- [ ] **Step 1: Add export/import after the edit screen section**

After `document.getElementById('edit-back-btn').addEventListener('click', ...)`, add:

```js
    // ════════════════════════════════════════════════════════
    // EXPORT / IMPORT
    // ════════════════════════════════════════════════════════

    document.getElementById('export-btn').addEventListener('click', () => {
      const json = JSON.stringify(appData, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `gymtracker-backup-${todayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });

    document.getElementById('import-btn').addEventListener('click', () => {
      document.getElementById('import-file-input').click();
    });

    document.getElementById('import-file-input').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          if (!parsed.days || !Array.isArray(parsed.days)) throw new Error('Invalid format');
          showModal({
            title: 'Restore Backup?',
            body: `<p style="color:var(--muted);font-size:15px;line-height:1.6">This will replace ALL current data with the backup file.<br><br>This cannot be undone.</p>`,
            actions: [
              { label: 'Restore', cls: 'btn-primary', onClick: () => {
                appData = parsed;
                saveData(appData);
                renderHome();
                showScreen('screen-home');
              }},
              { label: 'Cancel', cls: 'btn-secondary', onClick: () => {} },
            ]
          });
        } catch (err) {
          showModal({
            title: 'Invalid File',
            body: `<p style="color:var(--muted);font-size:15px">This file doesn't look like a Gym Tracker backup. Please choose a valid .json file.</p>`,
            actions: [{ label: 'OK', cls: 'btn-secondary', onClick: () => {} }]
          });
        }
        // Reset input so same file can be re-selected
        e.target.value = '';
      };
      reader.readAsText(file);
    });
```

- [ ] **Step 2: Verify export/import**

Reload. From Home screen:
- Tap "⬆ Export Backup" → browser downloads `gymtracker-backup-YYYY-MM-DD.json`
- Open the downloaded file — verify it contains correct JSON with days array
- Log a weight to an exercise
- Tap "⬇ Import Backup" → select an older backup file → confirm modal → data restores, home screen shows

- [ ] **Step 3: Commit**

```bash
git add gym.html
git commit -m "feat: export/import — JSON backup download and file restore"
```

---

### Task 9: PWA Polish — Apple Touch Icon + Install Instructions

**Files:**
- Modify: `gym.html` — generate apple touch icon + add install banner

- [ ] **Step 1: Add PWA icon generation and install hint**

Inside the `<script>`, before the `renderHome()` boot call, add:

```js
    // ════════════════════════════════════════════════════════
    // PWA — APPLE TOUCH ICON (generated via canvas)
    // ════════════════════════════════════════════════════════

    (function generateIcon() {
      const c = document.createElement('canvas');
      c.width = 180; c.height = 180;
      const ctx = c.getContext('2d');
      // Background
      ctx.fillStyle = '#0F0F0F';
      ctx.fillRect(0, 0, 180, 180);
      // Accent circle
      ctx.beginPath();
      ctx.arc(90, 90, 70, 0, Math.PI * 2);
      ctx.fillStyle = '#C8FF00';
      ctx.fill();
      // Dumbbell emoji via text
      ctx.font = '72px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🏋️', 90, 90);
      document.getElementById('apple-touch-icon').href = c.toDataURL('image/png');
    })();

    // ════════════════════════════════════════════════════════
    // PWA — INSTALL HINT BANNER (shown once)
    // ════════════════════════════════════════════════════════

    (function showInstallHint() {
      const isStandalone = window.navigator.standalone === true;
      const dismissed = localStorage.getItem('gymInstallDismissed');
      const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
      if (isStandalone || dismissed || !isIOS) return;

      const banner = document.createElement('div');
      banner.style.cssText = `
        position: fixed; bottom: 0; left: 0; right: 0;
        background: #1A1A1A; border-top: 1px solid #2A2A2A;
        padding: 16px 20px calc(16px + env(safe-area-inset-bottom));
        z-index: 200; display: flex; align-items: center; gap: 12px;
      `;
      banner.innerHTML = `
        <div style="flex:1">
          <p style="font-weight:700;font-size:14px;color:#fff">Add to Home Screen</p>
          <p style="font-size:12px;color:#888;margin-top:2px">Tap <strong style="color:#C8FF00">Share ↑</strong> then <strong style="color:#C8FF00">Add to Home Screen</strong></p>
        </div>
        <button id="install-dismiss" style="background:none;border:none;color:#888;font-size:22px;cursor:pointer;padding:8px;">✕</button>
      `;
      document.body.appendChild(banner);
      document.getElementById('install-dismiss').addEventListener('click', () => {
        localStorage.setItem('gymInstallDismissed', '1');
        banner.remove();
      });
    })();
```

- [ ] **Step 2: Verify PWA polish**

**On desktop Chrome:** Reload — no install banner shown (not iOS). Check DevTools → Application → Manifest — meta tags visible.

**On iPhone (via local network or USB):**
- Open `http://[your-local-IP]:3000/gym.html` in Safari
- Install hint banner appears at bottom
- Tap ✕ → banner dismisses and doesn't reappear
- Tap Share → Add to Home Screen → app installs
- Open from home screen — no Safari UI, full screen, status bar black
- App works fully offline

- [ ] **Step 3: Final commit**

```bash
git add gym.html
git commit -m "feat: PWA polish — apple touch icon, install hint banner, safe area support"
```

---

## Verification Checklist

Before marking complete, verify end-to-end flow:

- [ ] Home: 4 day cards render, names are correct
- [ ] Home: pencil → rename day → saved and reflected everywhere
- [ ] Day: exercises grouped by muscle group with current weight shown
- [ ] Day: edit → add exercise → appears in day view
- [ ] Day: edit → rename exercise → updates
- [ ] Day: edit → delete exercise → removed
- [ ] Day: edit → add group → appears
- [ ] Day: edit → rename group → updates
- [ ] Day: edit → delete group → removed with confirmation
- [ ] Exercise: "No weight logged yet" for empty exercises
- [ ] Exercise: log first weight → appears large + dated
- [ ] Exercise: notes field always visible, saves on blur
- [ ] Exercise: log second weight → chart appears
- [ ] Exercise: full history shows newest-first
- [ ] Exercise: tap old weight → revert confirm → becomes current (new entry)
- [ ] Exercise: reload page → all data persists
- [ ] Export: downloads valid JSON
- [ ] Import: restores from JSON with confirmation
- [ ] iPhone: installs as PWA, full-screen, no Safari chrome
