# 📋 TaskFlow — Smart Task Manager

A modern, responsive, browser-based task management application designed to help users organize, prioritize, track, and complete their daily tasks efficiently.

TaskFlow provides a clean dashboard with task statistics, categories, priorities, due dates, search, filtering, sorting, and progress tracking — all without requiring a backend or database.

---

## ✨ Features

### 📝 Task Management
- Add new tasks with:
  - Task title
  - Description
  - Category
  - Priority
  - Due date
- Edit existing tasks
- Mark tasks as completed
- Delete tasks
- Clear all completed tasks

### 🗂️ Task Categories

Tasks can be organized into:

- 🟣 Personal
- 🩷 Work
- 🟢 Health
- 🟡 Study
- 🟠 Finance

### 🚦 Priority Management

Each task can have one of three priority levels:

- 🟢 Low
- 🟡 Medium
- 🔴 High

Priority indicators are displayed directly on task cards.

### 🔎 Search

Search tasks instantly by their:

- Title
- Description

### 🔽 Filtering

Tasks can be filtered by:

- All Tasks
- Today's Tasks
- Upcoming Tasks
- Completed Tasks
- Personal
- Work
- Health
- Study
- Finance

### ↕️ Sorting

Tasks can be sorted by:

- Date Added
- Priority
- Due Date
- Name (A–Z)

### 📊 Dashboard Statistics

The dashboard displays:

- Total Tasks
- Pending Tasks
- Completed Tasks
- Overdue Tasks

It also includes a **Daily Progress** indicator showing the percentage of completed tasks.

### 💾 Local Data Storage

Task data is stored in the browser using **LocalStorage**, allowing tasks to remain available after refreshing or reopening the page on the same browser.

### 🎉 Interactive UI

The application includes:

- Animated statistics
- Toast notifications
- Task removal animations
- Completion confetti effect
- Animated background elements
- Glassmorphism-inspired interface
- Responsive sidebar
- Responsive task layout

### ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + K` / `Cmd + K` | Focus search |
| `Ctrl + N` / `Cmd + N` | Create a new task |
| `Esc` | Close the task modal |

---

## 🛠️ Technologies Used

- **HTML5** — Application structure
- **CSS3** — Styling, animations, responsive design and visual effects
- **JavaScript (ES6+)** — Application logic and task management
- **LocalStorage API** — Persistent browser-side task storage
- **Google Fonts** — Inter and JetBrains Mono

No frameworks, backend, or external database are required.

---

## 📁 Project Structure

```text
TaskFlow/
│
├── index.html      # Main application interface
├── styles.css      # Styling, responsive design and animations
├── app.js          # Task management and application logic
└── README.md       # Project documentation
```

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/taskflow.git
```

### 2. Navigate to the Project

```bash
cd taskflow
```

### 3. Run the Application

Since TaskFlow is a frontend-only application, no installation or build process is required.

Simply open:

```text
index.html
```

in your web browser.

### Recommended

For the best development experience, open the project using **Visual Studio Code** and run it with a local development server such as **Live Server**.

---

## 📖 How to Use

### Add a Task

1. Click **Add Task**.
2. Enter the task title.
3. Optionally add a description.
4. Select a category.
5. Select a priority.
6. Choose a due date.
7. Click **Add Task**.

### Edit a Task

Click the edit icon on an existing task and modify its information.

### Complete a Task

Click the checkbox beside a task. The task will be marked as completed and the dashboard statistics will update automatically.

Completing a task also triggers a visual confetti effect.

### Delete a Task

Click the delete icon on a task.

### Search Tasks

Use the search box at the top of the dashboard to search through task titles and descriptions.

### Filter Tasks

Use the sidebar to display tasks according to their status or category.

### Sort Tasks

Use the sorting menu to arrange tasks by date added, priority, due date, or name.

---

## 💡 How It Works

TaskFlow maintains the application's task state in JavaScript and synchronizes it with the browser's LocalStorage.

A task contains information such as:

```javascript
{
    id: "...",
    title: "...",
    description: "...",
    category: "...",
    priority: "...",
    dueDate: "...",
    completed: false,
    createdAt: "..."
}
```

Whenever a task is added, edited, completed, or deleted, the application updates the task list, saves the data to LocalStorage, re-renders the interface, and updates the dashboard statistics.

---

## 📱 Responsive Design

TaskFlow is designed to work across different screen sizes.

The interface adapts for:

- 💻 Desktop
- 💻 Laptop
- 📱 Tablet
- 📱 Mobile

On smaller screens, the sidebar becomes a collapsible navigation menu and the dashboard layout adjusts accordingly.

---

## 🎨 UI Design

TaskFlow uses a modern dark interface featuring:

- Glassmorphism-style cards
- Gradient accents
- Animated background elements
- Smooth transitions
- Rounded components
- Responsive layouts
- Interactive hover states
- Custom SVG icons

The CSS also defines responsive breakpoints for screens below `1024px`, `768px`, and `480px`.

---

## 🔐 Data & Privacy

TaskFlow does not require user accounts or a backend server.

Task information is stored locally in the browser through the `localStorage` API.

This means:

- No account is required.
- No server-side database is used.
- Data remains specific to the browser/device where it was created.
- Clearing browser storage can remove saved tasks.

---

## 🔮 Future Improvements

Potential improvements for future versions include:

- [ ] Dark/light theme toggle
- [ ] Task drag-and-drop
- [ ] Recurring tasks
- [ ] Task reminders and notifications
- [ ] User authentication
- [ ] Cloud synchronization
- [ ] Backend database integration
- [ ] Task analytics and charts
- [ ] Export/import tasks
- [ ] PWA support
- [ ] Multiple task boards

---

## 🤝 Contributing

Contributions are welcome.

To contribute:

```bash
# Fork the repository

# Clone your fork
git clone https://github.com/your-username/taskflow.git

# Create a new branch
git checkout -b feature/your-feature

# Make your changes

# Commit your changes
git commit -m "Add your feature"

# Push the branch
git push origin feature/your-feature
```

Then open a Pull Request.

---

## 📄 License

This project is available for educational and personal use.

If you plan to publish the project publicly, add an appropriate open-source license such as the MIT License.

---

## 👨‍💻 Author

**Sagnik Ghosh**

Built as a frontend web development project to practice HTML, CSS, JavaScript, DOM manipulation, browser storage, responsive design, and interactive UI development.

---

⭐ If you find this project useful, consider giving the repository a star!
