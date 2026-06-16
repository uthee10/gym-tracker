# Gym Tracker PWA — Design Spec
**Date:** 2026-05-25  
**Status:** Awaiting user approval

---

## Overview

A personal gym weight-tracking Progressive Web App (PWA) built as a single `gym.html` file. Installable on iPhone 15 Pro Max via Safari → "Add to Home Screen". Fully offline, no server, no login. Data stored in `localStorage` with Export/Import backup via the device Files app.

---

## Screens

### 1. Home Screen
- Displays 4 large day cards, one per workout type
- Each card shows the day name and the muscle groups for that day
- Tap a day card → navigates to that day's exercise list
- Pencil icon on each card → rename the day
- Bottom of screen: Export and Import buttons for data backup

### 2. Day View
- Shows exercises grouped by muscle group (e.g. BACK, BICEPS, ABS)
- Each group has a header with an "Add Exercise" button underneath it
- Each exercise row shows: exercise name + current weight (kg)
- Tap any exercise row → opens Exercise Detail screen
- Edit mode (via Edit button): rename/delete exercises, reorder within groups, add/remove muscle groups for that day

### 3. Exercise Detail Screen
- Header: exercise name (tappable to rename)
- **Current weight** displayed large and bold (most recent entry)
- **"Log New Weight" button** — tapping opens a number input, user types new weight in kg, confirms → saves with today's date, becomes new current weight
- **Note field** — editable text area beneath the current weight (e.g. "keep elbows tucked", "use EZ bar"). Visible at all times, not hidden behind a button
- **Progress chart** — line graph of all entries; X-axis = date, Y-axis = weight (kg); dots for each entry connected by a line; shows full story including drops after breaks
- **Full history list** — all entries ever recorded, newest at top; each row shows: weight (kg) + date
  - Tap any history row → confirm prompt → that weight is added as a new entry with today's date (revert to past weight); becomes the new current weight
  - No entries are ever deleted

### 4. Edit Day Screen
- Rename the day title
- Rename individual muscle group headers
- Add new muscle group to the day
- Remove a muscle group (and its exercises) — with confirmation
- Within each group: add exercise (custom name), rename exercise, delete exercise, reorder exercises

### 5. Settings / Backup
- Accessible from Home screen
- **Export:** Tapping saves a `gymtracker-backup.json` file to the device (Downloads / iCloud Drive via iOS share sheet)
- **Import:** Tapping opens file picker → select a `.json` backup → restores all data, replacing current data (with confirmation warning)

---

## Data Model

All data stored in `localStorage` under a single key: `gymTrackerData`.

```json
{
  "days": [
    {
      "id": "day1",
      "name": "Back, Bi & Abs",
      "groups": [
        {
          "id": "group1",
          "name": "Back",
          "exercises": [
            {
              "id": "ex1",
              "name": "Deadlift",
              "note": "Keep back straight",
              "history": [
                { "weight": 100, "date": "2026-01-10" },
                { "weight": 110, "date": "2026-02-01" },
                { "weight": 120, "date": "2026-03-15" }
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

- `weight` is always in kg (no unit toggle)
- `date` is ISO 8601 format (`YYYY-MM-DD`)
- History is append-only — no entries are ever deleted
- Reverting to a past weight adds a new history entry with that weight and today's date

---

## Default Data (Pre-populated on first launch)

### Day 1 — Back, Bi & Abs
- **Back** — 4 placeholder exercises (user renames)
- **Biceps** — 3 placeholder exercises
- **Abs** — 3 placeholder exercises

### Day 2 — Chest, Tri & Shoulders
- **Chest** — 4 placeholder exercises
- **Triceps** — 3 placeholder exercises
- **Shoulders** — 3 placeholder exercises

### Day 3 — Bi, Tri & Abs
- **Biceps** — 3 placeholder exercises
- **Triceps** — 3 placeholder exercises
- **Abs** — 3 placeholder exercises

### Day 4 — Chest & Back
- **Chest** — 4 placeholder exercises
- **Back** — 4 placeholder exercises

All exercise names are fully editable. No preset exercise names are locked in.

---

## Visual Design

| Property | Value |
|---|---|
| Theme | Dark |
| Background | `#0F0F0F` |
| Card surface | `#1A1A1A` |
| Elevated surface | `#242424` |
| Accent / active | `#C8FF00` (electric green) |
| Text primary | `#FFFFFF` |
| Text secondary | `#888888` |
| Border / divider | `#2A2A2A` |
| Font | System font stack (San Francisco on iOS) |
| Weight display | Bold, large (48px+) |
| Tap targets | Minimum 48×48px — thumb-friendly |
| Border radius | 16px on cards, 12px on inputs |
| Chart | Custom canvas-drawn line chart, accent coloured dots and line |

---

## PWA Configuration

- `<meta name="viewport">` set for iPhone 15 Pro Max (430px wide)
- `<meta name="apple-mobile-web-app-capable" content="yes">` — hides Safari UI when installed
- `<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">`
- App icon via `<link rel="apple-touch-icon">` — generated inline as a canvas-drawn icon
- No service worker required (localStorage works offline natively)
- Safe area insets respected for iPhone notch / Dynamic Island

---

## Key Interactions

| Action | How |
|---|---|
| Open a day | Tap day card on Home |
| Log new weight | Exercise Detail → "Log New Weight" → type kg → confirm |
| Edit a note | Exercise Detail → tap note field → type |
| Revert to old weight | Exercise Detail → History → tap entry → confirm |
| Rename exercise | Exercise Detail → tap name / Edit mode |
| Add exercise | Day View → Edit → Add Exercise (type custom name) |
| Rename day | Home → pencil icon on day card |
| Export backup | Home → Export → share sheet → save to Files |
| Import backup | Home → Import → file picker → confirm restore |

---

## Out of Scope

- User accounts / authentication
- Cloud sync / server backend
- Set and rep tracking
- Multiple users
- Unit toggle (kg only)
- Notifications or reminders
- Exercise library / preset names
