# Implementation Plan: Browser Start Page

## Overview

Build a single-page browser dashboard as three files (`index.html`, `css/style.css`, `js/app.js`) using plain HTML, CSS, and vanilla JavaScript. Widgets are implemented incrementally, each wired into the page before moving to the next.

## Tasks

- [x] 1. Scaffold project structure and HTML skeleton
  - Create `index.html` with semantic sections for all four widgets: `#greeting`, `#focus-timer`, `#todo`, `#quick-links`
  - Create `css/style.css` (empty placeholder) and `js/app.js` (empty placeholder) referenced from `index.html`
  - Add all required element IDs: `#greeting`, `#clock`, `#date-display`, `#timer-display`, `#btn-start`, `#btn-stop`, `#btn-reset`, `#todo-input`, `#todo-add-btn`, `#todo-list`, `#link-label-input`, `#link-url-input`, `#link-add-btn`, `#links-container`, `#link-validation-msg`
  - _Requirements: 6.5_

- [ ] 2. Implement the Storage utility
  - [x] 2.1 Write the `Storage` module in `js/app.js`
    - Implement `Storage.get(key)` — wraps `localStorage.getItem` + `JSON.parse` in try/catch, returns `null` on any error
    - Implement `Storage.set(key, value)` — wraps `JSON.stringify` + `localStorage.setItem` in try/catch, swallows errors silently
    - _Requirements: 5.1, 5.2, 5.3_

- [ ] 3. Implement the Greeting Widget
  - [x] 3.1 Write the `GreetingWidget` module in `js/app.js`
    - Implement `tick()` — reads `new Date()`, formats time as `HH:MM` (zero-padded), formats date as full weekday + month + day + year, derives greeting from local hour, writes to `#clock`, `#date-display`, `#greeting`
    - Implement `init()` — calls `tick()` immediately, then `setInterval(tick, 1000)`
    - Greeting hour ranges: 5–11 → "Good morning", 12–17 → "Good afternoon", 18–21 → "Good evening", 22–23 and 0–4 → "Good night"
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

  - [ ]* 3.2 Write property test for time formatting (Property 1)
    - **Property 1: Time format is always HH:MM**
    - **Validates: Requirements 1.1**
    - Use `fc.date()` — assert result matches `/^\d{2}:\d{2}$/`

  - [ ]* 3.3 Write property test for date formatting (Property 2)
    - **Property 2: Date format contains all required components**
    - **Validates: Requirements 1.2**
    - Use `fc.date()` — assert result contains weekday name, month name, numeric day, and 4-digit year

  - [ ]* 3.4 Write property test for greeting mapping (Property 3)
    - **Property 3: Greeting is correct for every hour of the day**
    - **Validates: Requirements 1.3, 1.4, 1.5, 1.6**
    - Use `fc.integer({ min: 0, max: 23 })` — assert exact greeting string for each hour range

- [ ] 4. Implement the Focus Timer
  - [x] 4.1 Write the `FocusTimer` module in `js/app.js`
    - State: `{ remaining: 1500, intervalId: null }`
    - Implement `render()` — formats `remaining` as `MM:SS` (zero-padded), writes to `#timer-display`
    - Implement `tick()` — decrements `remaining` by 1; if `remaining === 0` calls `onComplete()`
    - Implement `start()` — sets interval calling `tick` every 1000ms, disables `#btn-start`, enables `#btn-stop`
    - Implement `stop()` — clears interval, enables `#btn-start`, disables `#btn-stop`
    - Implement `reset()` — calls `stop()`, sets `remaining = 1500`, calls `render()`
    - Implement `onComplete()` — calls `stop()`, adds `.timer-done` class to `#timer-display`
    - Implement `init()` — calls `render()`, binds click events on all three buttons; `#btn-stop` starts disabled
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8_

  - [ ]* 4.2 Write property test for timer tick (Property 4)
    - **Property 4: Timer tick decrements remaining by exactly one**
    - **Validates: Requirements 2.2**
    - Use `fc.integer({ min: 1, max: 1500 })` — assert `remaining` decreases by exactly 1

  - [ ]* 4.3 Write property test for timer render (Property 5)
    - **Property 5: Timer render produces correct MM:SS string**
    - **Validates: Requirements 2.3**
    - Use `fc.integer({ min: 0, max: 1500 })` — assert output matches `MM:SS` and total seconds equals input

  - [ ]* 4.4 Write property test for timer reset (Property 6)
    - **Property 6: Reset always returns timer to initial state**
    - **Validates: Requirements 2.5**
    - Use `fc.integer({ min: 0, max: 1500 })` + `fc.boolean()` (running state) — assert `remaining === 1500` and display is `"25:00"` after reset

  - [ ]* 4.5 Write property test for button disabled states (Property 7)
    - **Property 7: Button disabled states are consistent with timer state**
    - **Validates: Requirements 2.7, 2.8**
    - Use `fc.boolean()` (running state) — assert Start/Stop disabled attributes match running state

- [ ] 5. Checkpoint — Ensure greeting and timer work correctly
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Implement the To-Do List
  - [x] 6.1 Write the `TodoList` module in `js/app.js`
    - State: `tasks` array of `{ id, text, done }`; `id` = `Date.now().toString()`
    - Implement `save()` — calls `Storage.set("todos", tasks)`
    - Implement `render()` — rebuilds `#todo-list` innerHTML; each item has toggle, edit, and delete controls; completed tasks get a visual distinction class
    - Implement `addTask(text)` — trims input; if empty retains focus on `#todo-input` and returns; else pushes new task, calls `save()` + `render()`, clears input
    - Implement `deleteTask(id)` — filters out task by id, calls `save()` + `render()`
    - Implement `toggleTask(id)` — flips `done` on matching task, calls `save()` + `render()`
    - Implement `startEdit(id)` — replaces task text node with inline `<input>` pre-filled with current text
    - Implement `confirmEdit(id, value)` — trims value; if empty restores original text; else updates task text; calls `save()` + `render()`
    - Implement `init()` — loads tasks from `Storage.get("todos") ?? []`, calls `render()`, binds `#todo-add-btn` click and `#todo-input` Enter keypress to `addTask`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.10_

  - [ ]* 6.2 Write property test for addTask (Property 8)
    - **Property 8: Adding a valid task grows the list by one**
    - **Validates: Requirements 3.2**
    - Use `fc.array(taskArb)` + `fc.string().filter(s => s.trim().length > 0)`

  - [ ]* 6.3 Write property test for whitespace rejection (Property 9)
    - **Property 9: Whitespace-only input is rejected**
    - **Validates: Requirements 3.3**
    - Use `fc.string().filter(s => s.trim().length === 0)` — assert list length unchanged

  - [ ]* 6.4 Write property test for confirmEdit with valid text (Property 10)
    - **Property 10: Editing a task with valid text updates it**
    - **Validates: Requirements 3.5**
    - Use `taskArb` + `fc.string().filter(s => s.trim().length > 0)`

  - [ ]* 6.5 Write property test for confirmEdit with whitespace (Property 11)
    - **Property 11: Editing a task with whitespace-only text restores original**
    - **Validates: Requirements 3.6**
    - Use `taskArb` + `fc.string().filter(s => s.trim().length === 0)`

  - [ ]* 6.6 Write property test for toggleTask involution (Property 12)
    - **Property 12: Toggle completion is an involution**
    - **Validates: Requirements 3.7**
    - Use `taskArb` — assert double-toggle returns to original `done` value

  - [ ]* 6.7 Write property test for deleteTask (Property 13)
    - **Property 13: Deleting a task removes it from the list**
    - **Validates: Requirements 3.8**
    - Use `fc.array(taskArb, { minLength: 1 })` — assert no task with deleted id remains

  - [ ]* 6.8 Write property test for task storage round-trip (Property 14)
    - **Property 14: Task list storage round-trip**
    - **Validates: Requirements 3.9, 3.10, 5.1**
    - Use `fc.array(taskArb)` — assert `Storage.get("todos")` equals in-memory list after each mutation

- [ ] 7. Implement Quick Links
  - [x] 7.1 Write the `QuickLinks` module in `js/app.js`
    - State: `links` array of `{ id, label, url }`; `id` = `Date.now().toString()`
    - Implement `save()` — calls `Storage.set("links", links)`
    - Implement `render()` — rebuilds `#links-container` with `<a target="_blank">` buttons; each has a delete control; hides `#link-validation-msg`
    - Implement `addLink(label, url)` — trims both; if either is empty shows `#link-validation-msg` and returns; else pushes new link, calls `save()` + `render()`
    - Implement `deleteLink(id)` — filters out link by id, calls `save()` + `render()`
    - Implement `init()` — loads links from `Storage.get("links") ?? []`, calls `render()`, binds `#link-add-btn` click to `addLink`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_

  - [ ]* 7.2 Write property test for addLink (Property 15)
    - **Property 15: Adding a valid link grows the list by one**
    - **Validates: Requirements 4.2**
    - Use `fc.array(linkArb)` + two `fc.string().filter(s => s.trim().length > 0)`

  - [ ]* 7.3 Write property test for empty label/URL rejection (Property 16)
    - **Property 16: Empty label or URL is rejected**
    - **Validates: Requirements 4.3**
    - Use combinations where label or url is empty/whitespace — assert list unchanged and validation message visible

  - [ ]* 7.4 Write property test for rendered link attributes (Property 17)
    - **Property 17: Rendered link buttons have correct target and href**
    - **Validates: Requirements 4.4**
    - Use `fc.array(linkArb)` — assert every anchor has `target="_blank"` and matching `href`

  - [ ]* 7.5 Write property test for deleteLink (Property 18)
    - **Property 18: Deleting a link removes it from the list**
    - **Validates: Requirements 4.5**
    - Use `fc.array(linkArb, { minLength: 1 })` — assert no link with deleted id remains

  - [ ]* 7.6 Write property test for link storage round-trip (Property 19)
    - **Property 19: Link list storage round-trip**
    - **Validates: Requirements 4.6, 4.7, 5.2**
    - Use `fc.array(linkArb)` — assert `Storage.get("links")` equals in-memory list after each mutation

- [ ] 8. Checkpoint — Ensure all widget logic is correct
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Apply CSS layout and visual design
  - [x] 9.1 Write all styles in `css/style.css`
    - Responsive CSS Grid layout for the four widgets, adapting from 320px to 2560px viewport width
    - Base font size ≥ 16px for body text; consistent typographic scale
    - Color scheme with ≥ 4.5:1 contrast ratio for normal text
    - Visual distinction styles for completed tasks (e.g., strikethrough + muted color)
    - `.timer-done` class style for visual session-end indication
    - Styles for `#link-validation-msg` (hidden by default, visible when shown)
    - _Requirements: 6.1, 6.2, 6.3, 6.6_

- [ ] 10. Wire all modules and finalize `js/app.js`
  - [ ] 10.1 Add `DOMContentLoaded` bootstrap in `js/app.js`
    - Call `Storage` (no init needed), `GreetingWidget.init()`, `FocusTimer.init()`, `TodoList.init()`, `QuickLinks.init()` in sequence
    - Verify no hanging event listeners or orphaned DOM references
    - _Requirements: 6.4, 6.5_

- [ ] 11. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Property tests use [fast-check](https://github.com/dubzzz/fast-check) with a minimum of 100 iterations each
- Each task references specific requirements for traceability
- No build step, no external CDN dependencies — the app must work by opening `index.html` directly in a browser
