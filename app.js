/* ========================================
   TaskFlow — Smart Task Manager
   JavaScript Application Logic
   ======================================== */

// ============ State ============
let tasks = JSON.parse(localStorage.getItem('taskflow-tasks')) || [];
let currentFilter = 'all';
let currentSort = 'date';
let searchQuery = '';
let editingTaskId = null;

// ============ Initialize ============
document.addEventListener('DOMContentLoaded', () => {
    setGreeting();
    setDate();
    renderTasks();
    updateStats();

    // Close sort dropdown on outside click
    document.addEventListener('click', (e) => {
        const sortMenu = document.getElementById('sort-menu');
        if (!e.target.closest('.sort-dropdown')) {
            sortMenu.classList.remove('show');
        }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            document.getElementById('search-input').focus();
        }
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            openModal();
        }
    });
});

// ============ Greeting & Date ============
function setGreeting() {
    const hour = new Date().getHours();
    let greeting = 'Good Evening! 🌙';
    if (hour >= 5 && hour < 12) greeting = 'Good Morning! ☀️';
    else if (hour >= 12 && hour < 17) greeting = 'Good Afternoon! 🌤️';
    else if (hour >= 17 && hour < 21) greeting = 'Good Evening! ✨';
    document.getElementById('greeting-text').textContent = greeting;
}

function setDate() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('date-text').textContent = now.toLocaleDateString('en-US', options);
}

// ============ Task CRUD ============
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function addTask(taskData) {
    const task = {
        id: generateId(),
        title: taskData.title,
        description: taskData.description,
        category: taskData.category,
        priority: taskData.priority,
        dueDate: taskData.dueDate,
        completed: false,
        createdAt: new Date().toISOString()
    };
    tasks.unshift(task);
    saveTasks();
    renderTasks();
    updateStats();
    showToast('Task added successfully!', 'success');
}

function updateTask(id, taskData) {
    const index = tasks.findIndex(t => t.id === id);
    if (index !== -1) {
        tasks[index] = { ...tasks[index], ...taskData };
        saveTasks();
        renderTasks();
        updateStats();
        showToast('Task updated!', 'info');
    }
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateStats();
        if (task.completed) {
            showToast('Well done! Task completed! 🎉', 'success');
            launchConfetti();
        }
    }
}

function deleteTask(id) {
    const card = document.querySelector(`[data-task-id="${id}"]`);
    if (card) {
        card.classList.add('task-removing');
        setTimeout(() => {
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
            renderTasks();
            updateStats();
            showToast('Task deleted', 'error');
        }, 400);
    }
}

function clearCompleted() {
    const completedCount = tasks.filter(t => t.completed).length;
    if (completedCount === 0) {
        showToast('No completed tasks to clear', 'info');
        return;
    }
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    renderTasks();
    updateStats();
    showToast(`Cleared ${completedCount} completed task${completedCount > 1 ? 's' : ''}`, 'info');
}

function saveTasks() {
    localStorage.setItem('taskflow-tasks', JSON.stringify(tasks));
}

// ============ Filtering & Sorting ============
function getFilteredTasks() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    let filtered = [...tasks];

    // Apply category/status filter
    switch (currentFilter) {
        case 'today':
            filtered = filtered.filter(t => {
                if (!t.dueDate) return false;
                const d = new Date(t.dueDate);
                d.setHours(0, 0, 0, 0);
                return d.getTime() === today.getTime();
            });
            break;
        case 'upcoming':
            filtered = filtered.filter(t => {
                if (!t.dueDate) return false;
                const d = new Date(t.dueDate);
                d.setHours(0, 0, 0, 0);
                return d.getTime() > today.getTime() && !t.completed;
            });
            break;
        case 'completed':
            filtered = filtered.filter(t => t.completed);
            break;
        case 'cat-personal':
            filtered = filtered.filter(t => t.category === 'personal');
            break;
        case 'cat-work':
            filtered = filtered.filter(t => t.category === 'work');
            break;
        case 'cat-health':
            filtered = filtered.filter(t => t.category === 'health');
            break;
        case 'cat-study':
            filtered = filtered.filter(t => t.category === 'study');
            break;
        case 'cat-finance':
            filtered = filtered.filter(t => t.category === 'finance');
            break;
    }

    // Apply search
    if (searchQuery) {
        const q = searchQuery.toLowerCase();
        filtered = filtered.filter(t =>
            t.title.toLowerCase().includes(q) ||
            (t.description && t.description.toLowerCase().includes(q))
        );
    }

    // Apply sort
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    switch (currentSort) {
        case 'priority':
            filtered.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
            break;
        case 'dueDate':
            filtered.sort((a, b) => {
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return new Date(a.dueDate) - new Date(b.dueDate);
            });
            break;
        case 'name':
            filtered.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'date':
        default:
            filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            break;
    }

    return filtered;
}

function setFilter(filter, el) {
    currentFilter = filter;
    // Update active nav
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    if (el) el.classList.add('active');

    // Update title
    const titles = {
        'all': 'All Tasks', 'today': "Today's Tasks", 'upcoming': 'Upcoming Tasks',
        'completed': 'Completed Tasks', 'cat-personal': 'Personal', 'cat-work': 'Work',
        'cat-health': 'Health', 'cat-study': 'Study', 'cat-finance': 'Finance'
    };
    document.getElementById('tasks-title').textContent = titles[filter] || 'All Tasks';
    renderTasks();

    // Close sidebar on mobile
    if (window.innerWidth <= 768) {
        document.getElementById('sidebar').classList.remove('open');
    }
}

function setSortBy(sort) {
    currentSort = sort;
    const labels = { date: 'Date Added', priority: 'Priority', dueDate: 'Due Date', name: 'Name (A-Z)' };
    document.getElementById('sort-label').textContent = labels[sort];
    document.getElementById('sort-menu').classList.remove('show');
    renderTasks();
}

function toggleSortDropdown() {
    document.getElementById('sort-menu').classList.toggle('show');
}

function handleSearch() {
    searchQuery = document.getElementById('search-input').value;
    renderTasks();
}

// ============ Rendering ============
function renderTasks() {
    const tasksList = document.getElementById('tasks-list');
    const emptyState = document.getElementById('empty-state');
    const filtered = getFilteredTasks();

    // Clear previous cards (keep empty state element)
    Array.from(tasksList.children).forEach(child => {
        if (child.id !== 'empty-state') child.remove();
    });

    if (filtered.length === 0) {
        emptyState.style.display = 'flex';
        // Update empty state message
        if (searchQuery) {
            emptyState.querySelector('h3').textContent = 'No results found';
            emptyState.querySelector('p').textContent = `No tasks matching "${searchQuery}"`;
        } else if (currentFilter === 'completed') {
            emptyState.querySelector('h3').textContent = 'No completed tasks';
            emptyState.querySelector('p').textContent = 'Complete some tasks to see them here!';
        } else if (currentFilter === 'today') {
            emptyState.querySelector('h3').textContent = 'Nothing due today';
            emptyState.querySelector('p').textContent = 'Enjoy your free time! 🎉';
        } else {
            emptyState.querySelector('h3').textContent = 'No tasks yet';
            emptyState.querySelector('p').textContent = 'Create your first task to get started!';
        }
        return;
    }

    emptyState.style.display = 'none';

    filtered.forEach((task, index) => {
        const card = createTaskCard(task);
        card.style.animationDelay = `${index * 0.05}s`;
        tasksList.appendChild(card);
    });
}

function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = `task-card ${task.completed ? 'completed' : ''}`;
    card.dataset.taskId = task.id;

    const isOverdue = task.dueDate && !task.completed && new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));

    card.innerHTML = `
        <div class="task-priority-indicator ${task.priority}"></div>
        <label class="task-checkbox">
            <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask('${task.id}')">
            <span class="checkmark">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20,6 9,17 4,12"/>
                </svg>
            </span>
        </label>
        <div class="task-body">
            <p class="task-title">${escapeHtml(task.title)}</p>
            ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ''}
            <div class="task-meta">
                <span class="task-tag tag-${task.category}">${capitalize(task.category)}</span>
                <span class="priority-badge priority-${task.priority}">${task.priority}</span>
                ${task.dueDate ? `
                    <span class="task-due ${isOverdue ? 'overdue' : ''}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                        ${formatDate(task.dueDate)}${isOverdue ? ' (Overdue)' : ''}
                    </span>
                ` : ''}
            </div>
        </div>
        <div class="task-actions">
            <button class="task-action-btn" onclick="editTask('${task.id}')" title="Edit">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="task-action-btn delete" onclick="deleteTask('${task.id}')" title="Delete">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3,6 5,6 21,6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
            </button>
        </div>
    `;

    return card;
}

// ============ Stats ============
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const overdue = tasks.filter(t => t.dueDate && !t.completed && new Date(t.dueDate) < today).length;

    // Animate stat numbers
    animateNumber('stat-total', total);
    animateNumber('stat-pending', pending);
    animateNumber('stat-done', completed);
    animateNumber('stat-overdue', overdue);

    // Update badges
    document.getElementById('badge-all').textContent = total;
    const todayCount = tasks.filter(t => {
        if (!t.dueDate) return false;
        const d = new Date(t.dueDate);
        d.setHours(0, 0, 0, 0);
        return d.getTime() === today.getTime();
    }).length;
    document.getElementById('badge-today').textContent = todayCount;
    const upcomingCount = tasks.filter(t => {
        if (!t.dueDate || t.completed) return false;
        const d = new Date(t.dueDate);
        d.setHours(0, 0, 0, 0);
        return d.getTime() > today.getTime();
    }).length;
    document.getElementById('badge-upcoming').textContent = upcomingCount;
    document.getElementById('badge-completed').textContent = completed;

    // Progress
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    document.getElementById('progress-percent').textContent = `${percent}%`;
    document.getElementById('progress-fill').style.width = `${percent}%`;
    document.getElementById('progress-subtitle').textContent = `${completed} of ${total} tasks done`;
}

function animateNumber(elementId, target) {
    const el = document.getElementById(elementId);
    const current = parseInt(el.textContent) || 0;
    if (current === target) return;

    const duration = 500;
    const steps = 20;
    const stepValue = (target - current) / steps;
    let step = 0;

    const interval = setInterval(() => {
        step++;
        if (step >= steps) {
            el.textContent = target;
            clearInterval(interval);
        } else {
            el.textContent = Math.round(current + stepValue * step);
        }
    }, duration / steps);
}

// ============ Modal ============
function openModal(taskId = null) {
    const overlay = document.getElementById('modal-overlay');
    const title = document.getElementById('modal-title');
    const submitBtn = document.getElementById('btn-submit');
    const form = document.getElementById('task-form');

    form.reset();
    editingTaskId = taskId;

    if (taskId) {
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;
        title.textContent = 'Edit Task';
        submitBtn.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20,6 9,17 4,12"/></svg>
            Update Task
        `;
        document.getElementById('task-title').value = task.title;
        document.getElementById('task-desc').value = task.description || '';
        document.getElementById('task-category').value = task.category;
        document.getElementById('task-priority').value = task.priority;
        document.getElementById('task-due').value = task.dueDate || '';
    } else {
        title.textContent = 'Add New Task';
        submitBtn.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add Task
        `;
    }

    overlay.classList.add('show');
    setTimeout(() => document.getElementById('task-title').focus(), 300);
}

function closeModal(event) {
    if (event && event.target !== event.currentTarget) return;
    document.getElementById('modal-overlay').classList.remove('show');
    editingTaskId = null;
}

function editTask(id) {
    openModal(id);
}

function handleTaskSubmit(event) {
    event.preventDefault();

    const taskData = {
        title: document.getElementById('task-title').value.trim(),
        description: document.getElementById('task-desc').value.trim(),
        category: document.getElementById('task-category').value,
        priority: document.getElementById('task-priority').value,
        dueDate: document.getElementById('task-due').value
    };

    if (!taskData.title) {
        showToast('Please enter a task title', 'error');
        return;
    }

    if (editingTaskId) {
        updateTask(editingTaskId, taskData);
    } else {
        addTask(taskData);
    }

    closeModal();
}

// ============ Sidebar Toggle ============
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}

// ============ Toast Notifications ============
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22,4 12,14.01 9,11.01"/></svg>`,
        error: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="#f87171" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
        info: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="#818cf8" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`
    };

    toast.innerHTML = `${icons[type]}<span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ============ Confetti ============
function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const colors = ['#818cf8', '#f472b6', '#34d399', '#fbbf24', '#fb923c', '#60a5fa', '#f87171'];

    for (let i = 0; i < 80; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: -20,
            vx: (Math.random() - 0.5) * 8,
            vy: Math.random() * 4 + 2,
            color: colors[Math.floor(Math.random() * colors.length)],
            size: Math.random() * 8 + 3,
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 10,
            opacity: 1,
            shape: Math.random() > 0.5 ? 'rect' : 'circle'
        });
    }

    let frame = 0;
    const maxFrames = 120;

    function animate() {
        frame++;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach(p => {
            p.x += p.vx;
            p.vy += 0.15;
            p.y += p.vy;
            p.rotation += p.rotationSpeed;
            p.opacity = Math.max(0, 1 - (frame / maxFrames));

            ctx.save();
            ctx.globalAlpha = p.opacity;
            ctx.translate(p.x, p.y);
            ctx.rotate((p.rotation * Math.PI) / 180);
            ctx.fillStyle = p.color;

            if (p.shape === 'rect') {
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
            } else {
                ctx.beginPath();
                ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
        });

        if (frame < maxFrames) {
            requestAnimationFrame(animate);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    animate();
}

// ============ Utilities ============
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatDate(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const d = new Date(dateStr + 'T00:00:00');
    d.setHours(0, 0, 0, 0);

    if (d.getTime() === today.getTime()) return 'Today';
    if (d.getTime() === tomorrow.getTime()) return 'Tomorrow';
    if (d.getTime() === yesterday.getTime()) return 'Yesterday';

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
