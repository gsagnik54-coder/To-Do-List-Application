'use strict';

(function () {
    const STORAGE_KEY = 'todo_tasks';
    const LEGACY_STORAGE_KEY = 'taskflow-tasks';

    const FILTER_TITLES = {
        all: 'All Tasks',
        today: 'Today',
        upcoming: 'Upcoming',
        completed: 'Completed',
        'cat-personal': 'Personal',
        'cat-work': 'Work',
        'cat-health': 'Health',
        'cat-study': 'Study',
        'cat-finance': 'Finance'
    };

    const SORT_LABELS = {
        date: 'Date Added',
        priority: 'Priority',
        dueDate: 'Due Date',
        name: 'Name (A-Z)'
    };

    const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

    const state = {
        tasks: loadTasks(),
        filter: 'all',
        sortBy: 'date',
        search: '',
        editingId: null
    };

    const dom = {
        sidebar: document.getElementById('sidebar'),
        sidebarBackdrop: document.getElementById('sidebar-backdrop'),
        sidebarNav: document.getElementById('sidebar-nav'),
        menuToggle: document.getElementById('menu-toggle'),
        greeting: document.getElementById('greeting-text'),
        dateText: document.getElementById('date-text'),
        searchInput: document.getElementById('search-input'),
        openModalBtn: document.getElementById('open-modal-btn'),
        tasksTitle: document.getElementById('tasks-title'),
        tasksList: document.getElementById('tasks-list'),
        emptyState: document.getElementById('empty-state'),
        emptyTitle: document.getElementById('empty-title'),
        emptySubtitle: document.getElementById('empty-subtitle'),
        sortControl: document.getElementById('sort-control'),
        sortToggle: document.getElementById('sort-toggle'),
        sortMenu: document.getElementById('sort-menu'),
        sortLabel: document.getElementById('sort-label'),
        clearCompletedBtn: document.getElementById('clear-completed-btn'),
        modalOverlay: document.getElementById('modal-overlay'),
        modalTitle: document.getElementById('modal-title'),
        closeModalBtn: document.getElementById('close-modal-btn'),
        cancelModalBtn: document.getElementById('cancel-modal-btn'),
        taskForm: document.getElementById('task-form'),
        taskTitle: document.getElementById('task-title'),
        taskDesc: document.getElementById('task-desc'),
        taskCategory: document.getElementById('task-category'),
        taskPriority: document.getElementById('task-priority'),
        taskDue: document.getElementById('task-due'),
        submitBtn: document.getElementById('btn-submit'),
        toastContainer: document.getElementById('toast-container'),
        statTotal: document.getElementById('stat-total'),
        statPending: document.getElementById('stat-pending'),
        statDone: document.getElementById('stat-done'),
        statOverdue: document.getElementById('stat-overdue'),
        badgeAll: document.getElementById('badge-all'),
        badgeToday: document.getElementById('badge-today'),
        badgeUpcoming: document.getElementById('badge-upcoming'),
        badgeCompleted: document.getElementById('badge-completed'),
        progressPercent: document.getElementById('progress-percent'),
        progressFill: document.getElementById('progress-fill'),
        progressSubtitle: document.getElementById('progress-subtitle')
    };

    function loadTasks() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function saveTasks() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
        } catch {
            showToast('Unable to save tasks to local storage.', 'error');
        }
    }

    function generateId() {
        if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
            return crypto.randomUUID();
        }
        return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    }

    // Parse YYYY-MM-DD in local time so comparisons against today do not shift by UTC offset.
    function parseLocalDate(dateStr) {
        if (!dateStr) return null;
        const parts = dateStr.split('-').map(Number);
        if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
        return new Date(parts[0], parts[1] - 1, parts[2]);
    }

    function startOfToday() {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    }

    function isOverdue(task, today) {
        if (!task.dueDate || task.completed) return false;
        const due = parseLocalDate(task.dueDate);
        return due !== null && due.getTime() < today.getTime();
    }

    function formatDate(dateStr) {
        const date = parseLocalDate(dateStr);
        if (!date) return '';

        const today = startOfToday();
        const diffDays = Math.round((date.getTime() - today.getTime()) / 86400000);

        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Tomorrow';
        if (diffDays === -1) return 'Yesterday';

        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    function capitalize(value) {
        return value ? value.charAt(0).toUpperCase() + value.slice(1) : '';
    }

    function updateHeaderClock() {
        const now = new Date();
        const hour = now.getHours();
        let greeting = 'Good evening';

        if (hour >= 5 && hour < 12) {
            greeting = 'Good morning';
        } else if (hour >= 12 && hour < 17) {
            greeting = 'Good afternoon';
        }

        dom.greeting.textContent = greeting;
        dom.dateText.textContent = now.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    }

    function getVisibleTasks() {
        const todayMs = startOfToday().getTime();
        let list = state.tasks.slice();

        if (state.filter === 'today') {
            list = list.filter((task) => {
                const due = parseLocalDate(task.dueDate);
                return due !== null && due.getTime() === todayMs;
            });
        } else if (state.filter === 'upcoming') {
            list = list.filter((task) => {
                if (task.completed) return false;
                const due = parseLocalDate(task.dueDate);
                return due !== null && due.getTime() > todayMs;
            });
        } else if (state.filter === 'completed') {
            list = list.filter((task) => task.completed);
        } else if (state.filter.startsWith('cat-')) {
            const category = state.filter.slice(4);
            list = list.filter((task) => task.category === category);
        }

        if (state.search) {
            const query = state.search.toLowerCase();
            list = list.filter((task) => {
                const inTitle = task.title.toLowerCase().includes(query);
                const inDesc = task.description && task.description.toLowerCase().includes(query);
                return inTitle || inDesc;
            });
        }

        list.sort((a, b) => {
            if (state.sortBy === 'priority') {
                return (PRIORITY_RANK[a.priority] ?? 9) - (PRIORITY_RANK[b.priority] ?? 9);
            }
            if (state.sortBy === 'dueDate') {
                if (!a.dueDate && !b.dueDate) return 0;
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return a.dueDate.localeCompare(b.dueDate);
            }
            if (state.sortBy === 'name') {
                return a.title.localeCompare(b.title);
            }
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });

        return list;
    }

    function createIconSvg(paths) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', '15');
        svg.setAttribute('height', '15');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2');
        svg.setAttribute('aria-hidden', 'true');
        svg.innerHTML = paths;
        return svg;
    }

    function createTaskElement(task, today) {
        const card = document.createElement('article');
        card.className = `task-card priority-${task.priority}${task.completed ? ' completed' : ''}`;
        card.dataset.taskId = task.id;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-check';
        checkbox.checked = Boolean(task.completed);
        checkbox.setAttribute('aria-label', `Mark "${task.title}" as ${task.completed ? 'incomplete' : 'completed'}`);

        const body = document.createElement('div');
        body.className = 'task-body';

        const title = document.createElement('p');
        title.className = 'task-title';
        title.textContent = task.title;
        body.appendChild(title);

        if (task.description) {
            const desc = document.createElement('p');
            desc.className = 'task-description';
            desc.textContent = task.description;
            body.appendChild(desc);
        }

        const meta = document.createElement('div');
        meta.className = 'task-meta';

        const categoryBadge = document.createElement('span');
        categoryBadge.className = 'badge';
        categoryBadge.textContent = capitalize(task.category);
        meta.appendChild(categoryBadge);

        const priorityBadge = document.createElement('span');
        priorityBadge.className = `badge badge-priority-${task.priority}`;
        priorityBadge.textContent = capitalize(task.priority);
        meta.appendChild(priorityBadge);

        if (task.dueDate) {
            const overdue = isOverdue(task, today);
            const due = document.createElement('span');
            due.className = `task-due${overdue ? ' overdue' : ''}`;
            due.textContent = overdue ? `${formatDate(task.dueDate)} (Overdue)` : formatDate(task.dueDate);
            meta.appendChild(due);
        }

        body.appendChild(meta);

        const actions = document.createElement('div');
        actions.className = 'task-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'task-action-btn';
        editBtn.dataset.action = 'edit';
        editBtn.setAttribute('aria-label', 'Edit task');
        editBtn.title = 'Edit';
        editBtn.appendChild(createIconSvg(
            '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>' +
            '<path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>'
        ));

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'task-action-btn delete';
        deleteBtn.dataset.action = 'delete';
        deleteBtn.setAttribute('aria-label', 'Delete task');
        deleteBtn.title = 'Delete';
        deleteBtn.appendChild(createIconSvg(
            '<polyline points="3 6 5 6 21 6"/>' +
            '<path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'
        ));

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        card.appendChild(checkbox);
        card.appendChild(body);
        card.appendChild(actions);

        return card;
    }

    function updateEmptyMessage() {
        if (state.search) {
            dom.emptyTitle.textContent = 'No matching tasks';
            dom.emptySubtitle.textContent = `Nothing matched "${state.search}".`;
        } else if (state.filter === 'completed') {
            dom.emptyTitle.textContent = 'No completed tasks';
            dom.emptySubtitle.textContent = 'Completed items will appear here.';
        } else if (state.filter === 'today') {
            dom.emptyTitle.textContent = 'Nothing due today';
            dom.emptySubtitle.textContent = 'Tasks due today will show up in this view.';
        } else {
            dom.emptyTitle.textContent = 'No tasks yet';
            dom.emptySubtitle.textContent = 'Add a task to start tracking your work.';
        }
    }

    function renderTasks() {
        const visible = getVisibleTasks();
        const today = startOfToday();
        const fragment = document.createDocumentFragment();

        visible.forEach((task) => {
            fragment.appendChild(createTaskElement(task, today));
        });

        dom.tasksList.replaceChildren(fragment);

        if (visible.length === 0) {
            updateEmptyMessage();
            dom.emptyState.hidden = false;
        } else {
            dom.emptyState.hidden = true;
        }
    }

    function renderSummary() {
        const total = state.tasks.length;
        const completed = state.tasks.filter((t) => t.completed).length;
        const pending = total - completed;
        const today = startOfToday();
        const todayMs = today.getTime();

        const overdue = state.tasks.filter((t) => isOverdue(t, today)).length;
        const todayCount = state.tasks.filter((t) => {
            const due = parseLocalDate(t.dueDate);
            return due !== null && due.getTime() === todayMs;
        }).length;
        const upcomingCount = state.tasks.filter((t) => {
            if (t.completed) return false;
            const due = parseLocalDate(t.dueDate);
            return due !== null && due.getTime() > todayMs;
        }).length;

        dom.statTotal.textContent = String(total);
        dom.statPending.textContent = String(pending);
        dom.statDone.textContent = String(completed);
        dom.statOverdue.textContent = String(overdue);

        dom.badgeAll.textContent = String(total);
        dom.badgeToday.textContent = String(todayCount);
        dom.badgeUpcoming.textContent = String(upcomingCount);
        dom.badgeCompleted.textContent = String(completed);

        const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
        dom.progressPercent.textContent = `${percent}%`;
        dom.progressFill.style.width = `${percent}%`;
        dom.progressSubtitle.textContent = `${completed} of ${total} completed`;
    }

    function render() {
        renderTasks();
        renderSummary();
    }

    function showToast(message, variant = 'default') {
        const toast = document.createElement('div');
        toast.className = `toast${variant === 'error' ? ' toast-error' : ''}`;
        toast.textContent = message;
        dom.toastContainer.appendChild(toast);

        window.setTimeout(() => {
            toast.remove();
        }, 2600);
    }

    function setSidebarOpen(isOpen) {
        dom.sidebar.classList.toggle('open', isOpen);
        dom.sidebarBackdrop.classList.toggle('visible', isOpen);
    }

    function setSortMenuOpen(isOpen) {
        dom.sortMenu.classList.toggle('show', isOpen);
        dom.sortToggle.setAttribute('aria-expanded', String(isOpen));
    }

    function openModal(taskId = null) {
        dom.taskForm.reset();
        state.editingId = taskId;

        if (taskId) {
            const task = state.tasks.find((t) => t.id === taskId);
            if (!task) return;

            dom.modalTitle.textContent = 'Edit Task';
            dom.submitBtn.textContent = 'Save Changes';
            dom.taskTitle.value = task.title;
            dom.taskDesc.value = task.description || '';
            dom.taskCategory.value = task.category;
            dom.taskPriority.value = task.priority;
            dom.taskDue.value = task.dueDate || '';
        } else {
            dom.modalTitle.textContent = 'New Task';
            dom.submitBtn.textContent = 'Save Task';
        }

        dom.modalOverlay.hidden = false;
        dom.taskTitle.focus();
    }

    function closeModal() {
        if (dom.modalOverlay.hidden) return;
        dom.modalOverlay.hidden = true;
        state.editingId = null;
    }

    function addTask(data) {
        state.tasks.unshift({
            id: generateId(),
            title: data.title,
            description: data.description,
            category: data.category,
            priority: data.priority,
            dueDate: data.dueDate,
            completed: false,
            createdAt: new Date().toISOString()
        });
        saveTasks();
        render();
        showToast('Task added.');
    }

    function updateTask(id, data) {
        const idx = state.tasks.findIndex((t) => t.id === id);
        if (idx === -1) return;
        state.tasks[idx] = { ...state.tasks[idx], ...data };
        saveTasks();
        render();
        showToast('Task updated.');
    }

    function toggleTask(id) {
        const task = state.tasks.find((t) => t.id === id);
        if (!task) return;
        task.completed = !task.completed;
        saveTasks();
        render();
    }

    function deleteTask(id) {
        state.tasks = state.tasks.filter((t) => t.id !== id);
        saveTasks();
        render();
        showToast('Task deleted.');
    }

    function clearCompleted() {
        const completedCount = state.tasks.filter((t) => t.completed).length;
        if (completedCount === 0) {
            showToast('No completed tasks to clear.');
            return;
        }
        state.tasks = state.tasks.filter((t) => !t.completed);
        saveTasks();
        render();
        showToast(`Cleared ${completedCount} completed ${completedCount === 1 ? 'task' : 'tasks'}.`);
    }

    function setFilter(filter) {
        state.filter = filter;
        dom.sidebarNav.querySelectorAll('.nav-item').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        dom.tasksTitle.textContent = FILTER_TITLES[filter] || 'All Tasks';
        renderTasks();
        setSidebarOpen(false);
    }

    function setSortBy(sortBy) {
        state.sortBy = sortBy;
        dom.sortLabel.textContent = SORT_LABELS[sortBy] || 'Date Added';
        dom.sortMenu.querySelectorAll('button').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.sort === sortBy);
        });
        setSortMenuOpen(false);
        renderTasks();
    }

    function bindEvents() {
        dom.sidebarNav.addEventListener('click', (event) => {
            const btn = event.target.closest('.nav-item');
            if (!btn || !btn.dataset.filter) return;
            setFilter(btn.dataset.filter);
        });

        dom.menuToggle.addEventListener('click', () => {
            const open = !dom.sidebar.classList.contains('open');
            setSidebarOpen(open);
        });

        dom.sidebarBackdrop.addEventListener('click', () => setSidebarOpen(false));

        dom.searchInput.addEventListener('input', (event) => {
            state.search = event.target.value.trim();
            renderTasks();
        });

        dom.openModalBtn.addEventListener('click', () => openModal());
        dom.closeModalBtn.addEventListener('click', closeModal);
        dom.cancelModalBtn.addEventListener('click', closeModal);

        dom.modalOverlay.addEventListener('click', (event) => {
            if (event.target === dom.modalOverlay) {
                closeModal();
            }
        });

        dom.taskForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const title = dom.taskTitle.value.trim();
            if (!title) {
                showToast('Please enter a task title.', 'error');
                dom.taskTitle.focus();
                return;
            }

            const payload = {
                title,
                description: dom.taskDesc.value.trim(),
                category: dom.taskCategory.value,
                priority: dom.taskPriority.value,
                dueDate: dom.taskDue.value
            };

            if (state.editingId) {
                updateTask(state.editingId, payload);
            } else {
                addTask(payload);
            }
            closeModal();
        });

        dom.tasksList.addEventListener('change', (event) => {
            if (!event.target.classList.contains('task-check')) return;
            const card = event.target.closest('.task-card');
            if (card) toggleTask(card.dataset.taskId);
        });

        dom.tasksList.addEventListener('click', (event) => {
            const btn = event.target.closest('[data-action]');
            if (!btn) return;
            const card = btn.closest('.task-card');
            if (!card) return;

            if (btn.dataset.action === 'edit') {
                openModal(card.dataset.taskId);
            } else if (btn.dataset.action === 'delete') {
                deleteTask(card.dataset.taskId);
            }
        });

        dom.sortToggle.addEventListener('click', () => {
            setSortMenuOpen(!dom.sortMenu.classList.contains('show'));
        });

        dom.sortMenu.addEventListener('click', (event) => {
            const btn = event.target.closest('[data-sort]');
            if (btn) setSortBy(btn.dataset.sort);
        });

        dom.clearCompletedBtn.addEventListener('click', clearCompleted);

        document.addEventListener('click', (event) => {
            if (!dom.sortControl.contains(event.target)) {
                setSortMenuOpen(false);
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                closeModal();
                setSortMenuOpen(false);
                setSidebarOpen(false);
                return;
            }

            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                dom.searchInput.focus();
                return;
            }

            const targetTag = event.target.tagName;
            const inEditable = targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT';
            if (!inEditable && event.key.toLowerCase() === 'n' && dom.modalOverlay.hidden) {
                event.preventDefault();
                openModal();
            }
        });
    }

    updateHeaderClock();
    setSortBy(state.sortBy);
    bindEvents();
    render();
})();
