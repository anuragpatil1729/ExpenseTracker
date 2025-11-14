# Expense Tracker (Vanilla JS)

A small single-page expense tracker that stores data locally in the browser (localStorage).

Files:

- `index.html` — app UI (open in browser)
- `css/styles.css` — simple styling
- `js/storage.js` — localStorage wrapper (add/update/delete)
- `js/ui.js` — DOM rendering and events
- `js/app.js` — initialization

How to run:

1. Open `index.html` in a browser (double-click or use a simple static server).

Notes:

- Data is stored in your browser only (no server).
- Works offline in the browser.

New features added:
New features added:

- CSV Export / Import (backup and restore) via the toolbar buttons. You can export the filtered view or all records.
- Chart: category breakdown using Chart.js (loaded from CDN).
- Search box and sorting by Date/Amount.
- Clear All button to remove all expenses (with confirmation modal).
- Improved form validation (inline errors) and toast notifications for actions.

UI & polish updates:

- Dark mode with persistent theme toggle.
- Quick-add preset buttons for common expenses (Coffee, Groceries, Transport, Lunch).
- Colorful category legend (chips) and improved table hover/zebra styling.
- Small animations and transitions for smoother feel.

Next improvements (optional):

- Export/Import CSV
- Charts for category breakdown
- Unit tests for storage functions

Enjoy!
