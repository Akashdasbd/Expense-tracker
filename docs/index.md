# Documentation

Feature guides for Penny, a personal expense tracker that runs entirely in the browser.
Each page describes what a shipped feature does and how to use it.

| Feature | Page |
|---|---|
| Category management | [category-management.md](./category-management.md) |
| Expense filtering | [expense-filtering.md](./expense-filtering.md) |
| Expense records | [expense-records.md](./expense-records.md) |
| Keyboard shortcuts | [keyboard-shortcuts.md](./keyboard-shortcuts.md) |
| Summary and charts | [summary-and-charts.md](./summary-and-charts.md) |

## New here

Penny keeps everything on your own device. Expenses and categories are saved in the
browser's local storage; nothing is sent anywhere. The app is a single page, `index.html`,
and works with a network connection because its styling and charts load from CDNs.

To write or update a guide, use the `jack` agent. It reads the implementation first and
keeps each page in this folder accurate.