# To-Do List Application

A lightweight browser-based to-do list built with vanilla HTML, CSS, and JavaScript. Tasks are stored locally in `localStorage`.

## Features

- Create, edit, complete, and delete tasks
- Organize tasks by category (`Personal`, `Work`, `Health`, `Study`, `Finance`) and priority (`Low`, `Medium`, `High`)
- Filter by view (`All`, `Today`, `Upcoming`, `Completed`) or category
- Search tasks by title or notes
- Sort by date added, priority, due date, or title
- Summary counts for total, pending, completed, and overdue tasks

## Shortcuts

- `Ctrl+K` / `Cmd+K` — focus search
- `N` — open new task dialog (when not typing in a field)
- `Esc` — close open dialogs or menus

## Project Structure

```
.
├── index.html
├── styles.css
├── app.js
├── LICENSE
└── README.md
```

## Running Locally

Open `index.html` directly in a browser, or serve the folder with any static file server:

```bash
npx serve .
```

## License

MIT. See [LICENSE](LICENSE).
