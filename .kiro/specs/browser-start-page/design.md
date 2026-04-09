# Design Document

## Overview

A single-page browser start/new-tab dashboard built with plain HTML, CSS, and vanilla JavaScript. All logic runs client-side; there is no server, no build step, and no external dependencies. Four widgets are arranged in a responsive CSS Grid layout:

1. **Greeting Widget** — live clock, date, and time-based greeting
2. **Focus Timer** — 25-minute Pomodoro-style countdown
3. **To-Do List** — persistent task manager with add / edit / complete / delete
4. **Quick Links** — persistent shortcut buttons that open URLs in a new tab

Data is stored exclusively in `localStorage`. The entire app is delivered as three files: `index.html`, `css/style.css`, and `js/app.js`.

---

## Architecture

The app follows a simple **module-per-widget** pattern inside a single JS file. Each widget is an immediately-invoked object literal (or plain function group) that owns its DOM queries, event listeners, and storage I/O. A thin `Storage` utility wraps `localStorage` with safe JSON serialisation/deserialisation.

```
index.html
├── css/style.css          (all styles)
└── js/app.js              (all logic)
    ├── Storage             (localStorage wrapper)
    ├── GreetingWidget      (clock + date + greeting)
    ├── FocusTimer          (countdown logic + controls)
    ├── TodoList            (task CRUD + persistence)
    └── QuickLinks          (link CRUD + persistence)
```

Initialisation flow:

```mermaid
sequenceDiagram
    participant Browser
    participant app.js
    Browser->>app.js: DOMContentLoaded
    app.js->>GreetingWidget: init() — start 1-second interval
    app.js->>FocusTimer: init() — render 25:00, bind controls
    app.js->>TodoList: init() — load from localStorage, render
    app.js->>QuickLinks: init() — load from localStorage, render
```

---

## Components and Interfaces

### Storage

```js
Storage.get(key)          // → parsed value | null (never throws)
Storage.set(key, value)   // → void (serialises to JSON)
```

Wraps every call in try/catch so a corrupt or unavailable `localStorage` degrades gracefully.

---

### GreetingWidget

Owns: `#greeting`, `#clock`, `#date-display`

| Method | Description |
|---|---|
| `init()` | Renders immediately, then calls `setInterval(tick, 1000)` |
| `tick()` | Reads `new Date()`, updates clock, date, and greeting text |

Greeting mapping (local hour):

| Range | Message |
|---|---|
| 05–11 | Good morning |
| 12–17 | Good afternoon |
| 18–21 | Good evening |
| 22–04 | Good night |

---

### FocusTimer

Owns: `#timer-display`, `#btn-start`, `#btn-stop`, `#btn-reset`

State: `{ remaining: 1500, intervalId: null }`

| Method | Description |
|---|---|
| `init()` | Renders 25:00, binds button events |
| `start()` | Sets interval, disables Start, enables Stop |
| `stop()` | Clears interval, enables Start, disables Stop |
| `reset()` | Calls `stop()`, resets remaining to 1500, re-renders |
| `tick()` | Decrements remaining; if 0 calls `onComplete()` |
| `onComplete()` | Calls `stop()`, adds `.timer-done` class for visual cue |
| `render()` | Formats `MM:SS` and writes to `#timer-display` |

Button state rules:

| State | Start | Stop |
|---|---|---|
| Idle | enabled | disabled |
| Running | disabled | enabled |
| Done | enabled | disabled |

---

### TodoList

Owns: `#todo-input`, `#todo-add-btn`, `#todo-list`

Storage key: `"todos"`

Task shape: `{ id: string, text: string, done: boolean }`

| Method | Description |
|---|---|
| `init()` | Loads tasks from Storage, renders list |
| `addTask(text)` | Validates non-empty, creates task, saves, renders |
| `deleteTask(id)` | Removes task by id, saves, renders |
| `toggleTask(id)` | Flips `done`, saves, renders |
| `startEdit(id)` | Replaces task text with inline `<input>` |
| `confirmEdit(id, value)` | Validates non-empty; updates or restores, saves, renders |
| `save()` | Calls `Storage.set("todos", tasks)` |
| `render()` | Rebuilds `#todo-list` innerHTML from tasks array |

---

### QuickLinks

Owns: `#link-label-input`, `#link-url-input`, `#link-add-btn`, `#links-container`, `#link-validation-msg`

Storage key: `"links"`

Link shape: `{ id: string, label: string, url: string }`

| Method | Description |
|---|---|
| `init()` | Loads links from Storage, renders |
| `addLink(label, url)` | Validates both fields non-empty; adds, saves, renders; else shows validation message |
| `deleteLink(id)` | Removes link by id, saves, renders |
| `save()` | Calls `Storage.set("links", links)` |
| `render()` | Rebuilds `#links-container` with `<a target="_blank">` buttons |

---

## Data Models

### Task

```json
{
  "id": "1720000000000",
  "text": "Write design doc",
  "done": false
}
```

- `id`: `Date.now().toString()` — unique enough for client-side use
- `text`: non-empty string (whitespace-trimmed before storage)
- `done`: boolean

Stored as a JSON array under `localStorage["todos"]`.

### Link

```json
{
  "id": "1720000000001",
  "label": "GitHub",
  "url": "https://github.com"
}
```

- `id`: `Date.now().toString()`
- `label`: non-empty string
- `url`: non-empty string (user-supplied; no forced protocol normalisation)

Stored as a JSON array under `localStorage["links"]`.

### Storage Keys

| Key | Type | Owner |
|---|---|---|
| `"todos"` | `Task[]` | TodoList |
| `"links"` | `Link[]` | QuickLinks |

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

---

### Property 1: Time format is always HH:MM

*For any* `Date` object, the time-formatting function SHALL return a string matching the pattern `^\d{2}:\d{2}$`, with hours and minutes zero-padded to two digits.

**Validates: Requirements 1.1**

---

### Property 2: Date format contains all required components

*For any* `Date` object, the date-formatting function SHALL return a string that contains a full weekday name, a full month name, a numeric day, and a four-digit year.

**Validates: Requirements 1.2**

---

### Property 3: Greeting is correct for every hour of the day

*For any* integer hour in [0, 23], the greeting function SHALL return exactly `"Good morning"` for hours 5–11, `"Good afternoon"` for hours 12–17, `"Good evening"` for hours 18–21, and `"Good night"` for hours 22–23 and 0–4.

**Validates: Requirements 1.3, 1.4, 1.5, 1.6**

---

### Property 4: Timer tick decrements remaining by exactly one

*For any* timer state where `remaining > 0`, calling `tick()` SHALL decrease `remaining` by exactly 1.

**Validates: Requirements 2.2**

---

### Property 5: Timer render produces correct MM:SS string

*For any* integer `remaining` in [0, 1500], calling `render()` SHALL produce a string of the form `MM:SS` where the total seconds equals `remaining` and both fields are zero-padded to two digits.

**Validates: Requirements 2.3**

---

### Property 6: Reset always returns timer to initial state

*For any* timer state (any `remaining` value, running or stopped), calling `reset()` SHALL set `remaining` to 1500 and display `"25:00"`.

**Validates: Requirements 2.5**

---

### Property 7: Button disabled states are consistent with timer state

*For any* timer state, if the timer is running then the Start button SHALL be disabled and the Stop button SHALL be enabled; if the timer is not running then the Stop button SHALL be disabled and the Start button SHALL be enabled.

**Validates: Requirements 2.7, 2.8**

---

### Property 8: Adding a valid task grows the list by one

*For any* task list and any non-empty (non-whitespace-only) string, calling `addTask(text)` SHALL increase the task list length by exactly 1 and the new task's text SHALL equal the trimmed input.

**Validates: Requirements 3.2**

---

### Property 9: Whitespace-only input is rejected

*For any* string composed entirely of whitespace characters, calling `addTask(text)` SHALL leave the task list unchanged.

**Validates: Requirements 3.3**

---

### Property 10: Editing a task with valid text updates it

*For any* task and any non-empty (non-whitespace-only) replacement string, calling `confirmEdit(id, value)` SHALL update the task's text to the trimmed value.

**Validates: Requirements 3.5**

---

### Property 11: Editing a task with whitespace-only text restores original

*For any* task with original text `T` and any whitespace-only string, calling `confirmEdit(id, value)` SHALL leave the task's text equal to `T`.

**Validates: Requirements 3.6**

---

### Property 12: Toggle completion is an involution

*For any* task with completion state `done`, calling `toggleTask(id)` twice SHALL return `done` to its original value.

**Validates: Requirements 3.7**

---

### Property 13: Deleting a task removes it from the list

*For any* task list containing a task with id `X`, calling `deleteTask(X)` SHALL result in no task with id `X` remaining in the list.

**Validates: Requirements 3.8**

---

### Property 14: Task list storage round-trip

*For any* sequence of task mutations (add, edit, toggle, delete), after each mutation `Storage.get("todos")` SHALL return an array equal to the current in-memory task list, and calling `init()` on a fresh instance with that stored data SHALL render exactly those tasks.

**Validates: Requirements 3.9, 3.10, 5.1**

---

### Property 15: Adding a valid link grows the list by one

*For any* link list and any pair of non-empty strings (label, url), calling `addLink(label, url)` SHALL increase the link list length by exactly 1 and the new link SHALL have the supplied label and url.

**Validates: Requirements 4.2**

---

### Property 16: Empty label or URL is rejected

*For any* combination where label is empty/whitespace OR url is empty/whitespace, calling `addLink(label, url)` SHALL leave the link list unchanged and SHALL make a validation message visible.

**Validates: Requirements 4.3**

---

### Property 17: Rendered link buttons have correct target and href

*For any* link list, after calling `render()`, every rendered anchor element SHALL have `target="_blank"` and an `href` attribute equal to the corresponding link's `url`.

**Validates: Requirements 4.4**

---

### Property 18: Deleting a link removes it from the list

*For any* link list containing a link with id `X`, calling `deleteLink(X)` SHALL result in no link with id `X` remaining in the list.

**Validates: Requirements 4.5**

---

### Property 19: Link list storage round-trip

*For any* sequence of link mutations (add, delete), after each mutation `Storage.get("links")` SHALL return an array equal to the current in-memory link list, and calling `init()` on a fresh instance with that stored data SHALL render exactly those links.

**Validates: Requirements 4.6, 4.7, 5.2**

---

## Error Handling

| Scenario | Handling |
|---|---|
| `localStorage` unavailable (e.g., private browsing quota exceeded) | `Storage.get` returns `null`; widgets initialise with empty arrays. `Storage.set` silently swallows the error. |
| Corrupt JSON in `localStorage` | `JSON.parse` throws inside `Storage.get`; caught, returns `null`; widgets initialise with empty arrays. |
| Timer reaches 00:00 | `tick()` detects `remaining === 0`, calls `stop()`, adds `.timer-done` CSS class for visual feedback. |
| Edit confirmed with empty/whitespace value | `confirmEdit` restores original text; no storage write occurs. |
| Link submitted with empty label or URL | `addLink` aborts, shows `#link-validation-msg`; no storage write occurs. |
| Task submitted with empty/whitespace description | `addTask` aborts, retains focus on `#todo-input`; no storage write occurs. |

---

## Testing Strategy

### Approach

This feature is pure client-side logic with no external dependencies, making it well-suited for property-based testing of the core functions. The testing strategy uses two complementary layers:

- **Unit / example tests** — verify specific initial states, UI structure, and edge cases
- **Property-based tests** — verify universal invariants across randomly generated inputs

### Property-Based Testing Library

Use **[fast-check](https://github.com/dubzzz/fast-check)** (JavaScript). Each property test runs a minimum of **100 iterations**.

Tag format for each test:
```
// Feature: browser-start-page, Property N: <property text>
```

### Test File Structure

```
tests/
├── greeting.test.js     (Properties 1, 2, 3)
├── timer.test.js        (Properties 4, 5, 6, 7 + examples for 2.1, 2.4, 2.6)
├── todo.test.js         (Properties 8–14 + examples for 3.1, 3.4)
├── links.test.js        (Properties 15–19 + examples for 4.1)
└── storage.test.js      (edge cases for 5.3)
```

### Unit Test Focus Areas

- Initial render state (timer shows "25:00", empty lists on fresh load)
- DOM structure after `init()` (required inputs and buttons present)
- Timer completion edge case (remaining goes 1 → 0, `.timer-done` applied)
- `Storage.get` with invalid JSON returns `null` without throwing
- `Storage.get` when `localStorage` is unavailable returns `null` without throwing

### Property Test Coverage

| Property | Arbitraries |
|---|---|
| 1 | `fc.date()` |
| 2 | `fc.date()` |
| 3 | `fc.integer({ min: 0, max: 23 })` |
| 4 | `fc.integer({ min: 1, max: 1500 })` |
| 5 | `fc.integer({ min: 0, max: 1500 })` |
| 6 | `fc.integer({ min: 0, max: 1500 })`, `fc.boolean()` (running state) |
| 7 | `fc.boolean()` (running state) |
| 8 | `fc.array(taskArb)`, `fc.string().filter(s => s.trim().length > 0)` |
| 9 | `fc.string().filter(s => s.trim().length === 0)` |
| 10 | `taskArb`, `fc.string().filter(s => s.trim().length > 0)` |
| 11 | `taskArb`, `fc.string().filter(s => s.trim().length === 0)` |
| 12 | `taskArb` |
| 13 | `fc.array(taskArb, { minLength: 1 })` |
| 14 | `fc.array(taskArb)` |
| 15 | `fc.array(linkArb)`, `fc.string().filter(s => s.trim().length > 0)` (×2) |
| 16 | `fc.oneof(emptyStringArb, fc.string())` combinations |
| 17 | `fc.array(linkArb)` |
| 18 | `fc.array(linkArb, { minLength: 1 })` |
| 19 | `fc.array(linkArb)` |

### What Is Not Property-Tested

- CSS layout and responsive grid (Requirement 6.1–6.4): verified by visual inspection and Lighthouse audit
- Color contrast (Requirement 6.3): verified by accessibility audit tool (e.g., axe)
- File structure (Requirement 6.5): verified by inspection of the repository
