/**
 * TaskFlow Pro — Advanced Modern To-Do Application
 * Vanilla JavaScript (ES6+) Architecture
 */

(function () {
  'use strict';

  // ==========================================================================
  // 1. Constants & Storage Keys
  // ==========================================================================
  const STORAGE_KEY_TASKS = 'taskflow_pro_tasks';
  const STORAGE_KEY_THEME = 'taskflow_pro_theme';

  // Sample seed tasks to wow first-time users
  const SAMPLE_TASKS = [
    {
      id: 'task-demo-1',
      title: 'Complete high-priority project presentation slides',
      description: 'Prepare executive summary, system architecture diagrams, and roadmap slides for stakeholders.',
      priority: 'high',
      deadline: getOffsetDateString(1), // Tomorrow
      createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
      completed: false,
      completedAt: null
    },
    {
      id: 'task-demo-2',
      title: 'Review team pull requests & refactor core utilities',
      description: 'Audit code quality, check unit test coverage, and optimize performance bottlenecks.',
      priority: 'medium',
      deadline: getOffsetDateString(0), // Today
      createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
      completed: false,
      completedAt: null
    },
    {
      id: 'task-demo-3',
      title: 'Submit quarterly compliance and security report',
      description: 'Finalize internal safety audit checklist and submit to compliance department.',
      priority: 'high',
      deadline: getOffsetDateString(-2), // Overdue by 2 days
      createdAt: new Date(Date.now() - 3600000 * 72).toISOString(),
      completed: false,
      completedAt: null
    },
    {
      id: 'task-demo-4',
      title: 'Organize design asset library & icon components',
      description: 'Export SVG icon assets, categorize design tokens, and update style documentation.',
      priority: 'low',
      deadline: getOffsetDateString(4), // In 4 days
      createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
      completed: false,
      completedAt: null
    },
    {
      id: 'task-demo-5',
      title: 'Initialize repository structure & CSS design tokens',
      description: 'Configured fluid responsive grid, theme variables, and accessible modal architecture.',
      priority: 'medium',
      deadline: getOffsetDateString(-1),
      createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
      completed: true,
      completedAt: new Date(Date.now() - 3600000 * 6).toISOString()
    }
  ];

  // ==========================================================================
  // 2. Application State
  // ==========================================================================
  const state = {
    tasks: [],
    currentFilter: 'all', // 'all' | 'active' | 'completed' | 'high' | 'medium' | 'low' | 'overdue'
    currentSort: 'deadline-asc',
    searchQuery: '',
    editingTaskId: null,
    deletingTaskId: null,
    theme: 'dark'
  };

  // ==========================================================================
  // 3. DOM Element References
  // ==========================================================================
  const DOM = {
    // Theme & Header
    html: document.documentElement,
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    currentDateDisplay: document.getElementById('currentDateDisplay'),
    openAddTaskBtn: document.getElementById('openAddTaskBtn'),
    mobileFabBtn: document.getElementById('mobileFabBtn'),
    clearCompletedBtn: document.getElementById('clearCompletedBtn'),
    clearCompletedCount: document.getElementById('clearCompletedCount'),
    deleteAllBtn: document.getElementById('deleteAllBtn'),
    deleteAllCount: document.getElementById('deleteAllCount'),
    seedDataBtn: document.getElementById('seedDataBtn'),

    // Statistics
    statTotal: document.getElementById('statTotal'),
    statActive: document.getElementById('statActive'),
    statCompleted: document.getElementById('statCompleted'),
    statCompletionRate: document.getElementById('statCompletionRate'),
    statProgressFill: document.getElementById('statProgressFill'),
    statOverdue: document.getElementById('statOverdue'),
    statOverdueSubtext: document.getElementById('statOverdueSubtext'),
    statHighPriority: document.getElementById('statHighPriority'),
    statCards: document.querySelectorAll('.stat-card'),

    // Search, Filter & Sort
    searchInput: document.getElementById('searchInput'),
    searchClearBtn: document.getElementById('searchClearBtn'),
    sortSelect: document.getElementById('sortSelect'),
    filterPills: document.querySelectorAll('.filter-pill'),
    badgeAll: document.getElementById('badgeAll'),
    badgeActive: document.getElementById('badgeActive'),
    badgeCompleted: document.getElementById('badgeCompleted'),
    badgeHigh: document.getElementById('badgeHigh'),
    badgeMedium: document.getElementById('badgeMedium'),
    badgeLow: document.getElementById('badgeLow'),
    badgeOverdue: document.getElementById('badgeOverdue'),

    // Task List & Header
    currentFilterTitle: document.getElementById('currentFilterTitle'),
    filteredTaskCount: document.getElementById('filteredTaskCount'),
    batchActionsContainer: document.getElementById('batchActionsContainer'),
    batchClearCompleted: document.getElementById('batchClearCompleted'),
    batchDeleteAll: document.getElementById('batchDeleteAll'),
    tasksContainer: document.getElementById('tasksContainer'),
    emptyState: document.getElementById('emptyState'),
    emptyStateTitle: document.getElementById('emptyStateTitle'),
    emptyStateDesc: document.getElementById('emptyStateDesc'),
    emptyStateActionBtn: document.getElementById('emptyStateActionBtn'),
    emptyStateResetFilterBtn: document.getElementById('emptyStateResetFilterBtn'),

    // Task Modal (Add/Edit)
    taskModal: document.getElementById('taskModal'),
    taskForm: document.getElementById('taskForm'),
    modalTitle: document.getElementById('modalTitle'),
    modalHeaderIcon: document.getElementById('modalHeaderIcon'),
    taskIdInput: document.getElementById('taskIdInput'),
    taskTitleInput: document.getElementById('taskTitleInput'),
    titleCharCounter: document.getElementById('titleCharCounter'),
    titleErrorMsg: document.getElementById('titleErrorMsg'),
    taskDescInput: document.getElementById('taskDescInput'),
    descCharCounter: document.getElementById('descCharCounter'),
    taskDeadlineInput: document.getElementById('taskDeadlineInput'),
    deadlineErrorMsg: document.getElementById('deadlineErrorMsg'),
    saveBtnText: document.getElementById('saveBtnText'),
    closeTaskModalBtn: document.getElementById('closeTaskModalBtn'),
    cancelTaskModalBtn: document.getElementById('cancelTaskModalBtn'),
    presetPills: document.querySelectorAll('.preset-pill'),

    // Delete Modal
    deleteModal: document.getElementById('deleteModal'),
    deleteTaskTitlePreview: document.getElementById('deleteTaskTitlePreview'),
    confirmDeleteBtn: document.getElementById('confirmDeleteBtn'),
    cancelDeleteBtn: document.getElementById('cancelDeleteBtn'),

    // Clear Completed Modal
    clearCompletedModal: document.getElementById('clearCompletedModal'),
    clearCompletedCountPrompt: document.getElementById('clearCompletedCountPrompt'),
    confirmClearCompletedBtn: document.getElementById('confirmClearCompletedBtn'),
    cancelClearCompletedBtn: document.getElementById('cancelClearCompletedBtn'),

    // Delete All Modal
    deleteAllModal: document.getElementById('deleteAllModal'),
    deleteAllCountPrompt: document.getElementById('deleteAllCountPrompt'),
    confirmDeleteAllBtn: document.getElementById('confirmDeleteAllBtn'),
    cancelDeleteAllBtn: document.getElementById('cancelDeleteAllBtn'),

    // Toast Container
    toastContainer: document.getElementById('toastContainer')
  };

  // ==========================================================================
  // 4. Date & Time Utility Helpers
  // ==========================================================================
  /**
   * Returns a YYYY-MM-DD string offset by dayCount from today
   */
  function getOffsetDateString(dayCount) {
    const d = new Date();
    d.setDate(d.getDate() + dayCount);
    return formatDateToInput(d);
  }

  /**
   * Format Date object into YYYY-MM-DD for date inputs
   */
  function formatDateToInput(dateObj) {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Compare a YYYY-MM-DD deadline with today
   * Returns:
   *  < 0 : Overdue (by Math.abs(diff) days)
   *  === 0 : Due Today
   *  === 1 : Due Tomorrow
   *  > 1 : Due in diff days
   */
  function getDeadlineDifferenceInDays(deadlineString) {
    if (!deadlineString) return 0;
    const parts = deadlineString.split('-');
    if (parts.length !== 3) return 0;

    const targetDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    targetDate.setHours(0, 0, 0, 0);

    const diffTime = targetDate.getTime() - today.getTime();
    return Math.round(diffTime / (1000 * 60 * 60 * 24));
  }

  /**
   * Check if a task is overdue
   */
  function isTaskOverdue(task) {
    if (task.completed) return false;
    if (!task.deadline) return false;
    const diffDays = getDeadlineDifferenceInDays(task.deadline);
    return diffDays < 0;
  }

  /**
   * Formats a deadline string to a human-friendly format
   */
  function formatHumanDeadline(deadlineString) {
    if (!deadlineString) return 'No deadline';
    const parts = deadlineString.split('-');
    if (parts.length !== 3) return deadlineString;

    const date = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    const formattedDate = date.toLocaleDateString('en-US', options);

    const diffDays = getDeadlineDifferenceInDays(deadlineString);
    let relativeLabel = '';
    let statusClass = '';

    if (diffDays < 0) {
      const pastDays = Math.abs(diffDays);
      relativeLabel = pastDays === 1 ? 'Overdue by 1 day' : `Overdue by ${pastDays} days`;
      statusClass = 'is-overdue';
    } else if (diffDays === 0) {
      relativeLabel = 'Due today';
      statusClass = 'is-today';
    } else if (diffDays === 1) {
      relativeLabel = 'Due tomorrow';
      statusClass = 'is-upcoming';
    } else {
      relativeLabel = `Due in ${diffDays} days`;
      statusClass = 'is-upcoming';
    }

    return {
      formattedDate,
      relativeLabel,
      diffDays,
      statusClass
    };
  }

  /**
   * Render top current date display
   */
  function renderCurrentDate() {
    const today = new Date();
    const options = { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' };
    DOM.currentDateDisplay.textContent = today.toLocaleDateString('en-US', options);
  }

  // ==========================================================================
  // 5. Local Storage Management
  // ==========================================================================
  function loadTasksFromStorage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_TASKS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          state.tasks = parsed;
          return;
        }
      }
    } catch (e) {
      console.error('Error loading tasks from localStorage:', e);
    }
    // If empty or invalid, seed sample demo tasks
    seedSampleTasks(false);
  }

  function saveTasksToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY_TASKS, JSON.stringify(state.tasks));
    } catch (e) {
      console.error('Error saving tasks to localStorage:', e);
      showToast('Error saving data to local storage', 'danger');
    }
  }

  function seedSampleTasks(notify = true) {
    state.tasks = JSON.parse(JSON.stringify(SAMPLE_TASKS));
    saveTasksToStorage();
    renderAll();
    if (notify) {
      showToast('Loaded demo tasks successfully!', 'info');
    }
  }

  // ==========================================================================
  // 6. Task Management Operations
  // ==========================================================================
  function generateTaskId() {
    return 'task_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
  }

  function addTask(taskData) {
    const newTask = {
      id: generateTaskId(),
      title: taskData.title.trim(),
      description: taskData.description.trim(),
      priority: taskData.priority,
      deadline: taskData.deadline,
      createdAt: new Date().toISOString(),
      completed: false,
      completedAt: null
    };

    state.tasks.unshift(newTask);
    saveTasksToStorage();
    renderAll();
    showToast('Task created successfully!', 'success');
  }

  function updateTask(taskId, taskData) {
    const index = state.tasks.findIndex(t => t.id === taskId);
    if (index === -1) return;

    state.tasks[index] = {
      ...state.tasks[index],
      title: taskData.title.trim(),
      description: taskData.description.trim(),
      priority: taskData.priority,
      deadline: taskData.deadline,
      updatedAt: new Date().toISOString()
    };

    saveTasksToStorage();
    renderAll();
    showToast('Task updated successfully!', 'success');
  }

  function deleteTask(taskId) {
    const taskToDelete = state.tasks.find(t => t.id === taskId);
    const title = taskToDelete ? taskToDelete.title : 'Task';

    state.tasks = state.tasks.filter(t => t.id !== taskId);
    saveTasksToStorage();
    renderAll();
    showToast(`"${truncateString(title, 25)}" deleted`, 'danger');
  }

  function toggleTask(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;

    task.completed = !task.completed;
    task.completedAt = task.completed ? new Date().toISOString() : null;

    saveTasksToStorage();
    renderAll();

    if (task.completed) {
      showToast('Task marked as completed! 🎉', 'success');
    } else {
      showToast('Task marked as active', 'info');
    }
  }

  function clearCompletedTasks() {
    const completedCount = state.tasks.filter(t => t.completed).length;
    if (completedCount === 0) {
      showToast('No completed tasks to clear.', 'warning');
      return;
    }

    state.tasks = state.tasks.filter(t => !t.completed);
    saveTasksToStorage();
    renderAll();
    showToast(`Cleared ${completedCount} completed task${completedCount > 1 ? 's' : ''}`, 'success');
  }

  function deleteAllTasks() {
    const count = state.tasks.length;
    if (count === 0) {
      showToast('No tasks to delete.', 'warning');
      return;
    }

    state.tasks = [];
    saveTasksToStorage();
    renderAll();
    showToast(`All ${count} task${count > 1 ? 's' : ''} deleted successfully.`, 'danger');
  }

  function truncateString(str, num) {
    if (!str) return '';
    if (str.length <= num) return str;
    return str.slice(0, num) + '...';
  }

  // ==========================================================================
  // 7. Filtering, Searching, & Sorting Engine
  // ==========================================================================
  function getFilteredAndSortedTasks() {
    let result = [...state.tasks];

    // 1. Search Query Filter
    if (state.searchQuery.trim()) {
      const q = state.searchQuery.toLowerCase().trim();
      result = result.filter(task => {
        const matchTitle = task.title && task.title.toLowerCase().includes(q);
        const matchDesc = task.description && task.description.toLowerCase().includes(q);
        return matchTitle || matchDesc;
      });
    }

    // 2. Category / Status Filter
    switch (state.currentFilter) {
      case 'active':
        result = result.filter(t => !t.completed);
        break;
      case 'completed':
        result = result.filter(t => t.completed);
        break;
      case 'high':
        result = result.filter(t => t.priority === 'high');
        break;
      case 'medium':
        result = result.filter(t => t.priority === 'medium');
        break;
      case 'low':
        result = result.filter(t => t.priority === 'low');
        break;
      case 'overdue':
        result = result.filter(t => isTaskOverdue(t));
        break;
      case 'all':
      default:
        // No filter applied
        break;
    }

    // 3. Sorting
    const priorityOrder = { high: 3, medium: 2, low: 1 };

    result.sort((a, b) => {
      // Completed items generally sort to the bottom unless explicitly sorting by completed
      if (state.currentFilter !== 'completed' && a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }

      switch (state.currentSort) {
        case 'deadline-asc': {
          const dateA = a.deadline ? new Date(a.deadline).getTime() : Infinity;
          const dateB = b.deadline ? new Date(b.deadline).getTime() : Infinity;
          return dateA - dateB;
        }
        case 'deadline-desc': {
          const dateA = a.deadline ? new Date(a.deadline).getTime() : -Infinity;
          const dateB = b.deadline ? new Date(b.deadline).getTime() : -Infinity;
          return dateB - dateA;
        }
        case 'priority-desc': {
          const pA = priorityOrder[a.priority] || 0;
          const pB = priorityOrder[b.priority] || 0;
          return pB - pA;
        }
        case 'priority-asc': {
          const pA = priorityOrder[a.priority] || 0;
          const pB = priorityOrder[b.priority] || 0;
          return pA - pB;
        }
        case 'created-desc': {
          const timeA = new Date(a.createdAt).getTime();
          const timeB = new Date(b.createdAt).getTime();
          return timeB - timeA;
        }
        case 'created-asc': {
          const timeA = new Date(a.createdAt).getTime();
          const timeB = new Date(b.createdAt).getTime();
          return timeA - timeB;
        }
        case 'title-asc':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    return result;
  }

  // ==========================================================================
  // 8. Statistics Calculator & UI Updater
  // ==========================================================================
  function updateStatistics() {
    const total = state.tasks.length;
    const completed = state.tasks.filter(t => t.completed).length;
    const active = total - completed;
    const overdue = state.tasks.filter(t => isTaskOverdue(t)).length;
    const high = state.tasks.filter(t => t.priority === 'high' && !t.completed).length;

    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Animate / Set Values
    animateCounter(DOM.statTotal, total);
    animateCounter(DOM.statActive, active);
    animateCounter(DOM.statCompleted, completed);
    animateCounter(DOM.statOverdue, overdue);
    animateCounter(DOM.statHighPriority, high);

    DOM.statCompletionRate.textContent = `${rate}%`;
    DOM.statProgressFill.style.width = `${rate}%`;

    // Overdue subtext
    if (overdue > 0) {
      DOM.statOverdueSubtext.textContent = `${overdue} item${overdue > 1 ? 's' : ''} past deadline!`;
      DOM.statOverdueSubtext.style.color = 'var(--color-status-overdue)';
    } else {
      DOM.statOverdueSubtext.textContent = 'All deadlines met!';
      DOM.statOverdueSubtext.style.color = 'var(--text-muted)';
    }

    // Header clear completed count badge
    DOM.clearCompletedCount.textContent = completed;
    if (completed > 0) {
      DOM.clearCompletedBtn.style.opacity = '1';
      DOM.clearCompletedBtn.style.pointerEvents = 'auto';
    } else {
      DOM.clearCompletedBtn.style.opacity = '0.5';
    }

    // Header delete all count badge
    if (DOM.deleteAllCount) {
      DOM.deleteAllCount.textContent = total;
    }
    if (DOM.deleteAllBtn) {
      if (total > 0) {
        DOM.deleteAllBtn.style.opacity = '1';
        DOM.deleteAllBtn.style.pointerEvents = 'auto';
      } else {
        DOM.deleteAllBtn.style.opacity = '0.5';
      }
    }

    // Update Filter Badges
    const badgeCounts = {
      all: total,
      active: active,
      completed: completed,
      high: state.tasks.filter(t => t.priority === 'high').length,
      medium: state.tasks.filter(t => t.priority === 'medium').length,
      low: state.tasks.filter(t => t.priority === 'low').length,
      overdue: overdue
    };

    DOM.badgeAll.textContent = badgeCounts.all;
    DOM.badgeActive.textContent = badgeCounts.active;
    DOM.badgeCompleted.textContent = badgeCounts.completed;
    DOM.badgeHigh.textContent = badgeCounts.high;
    DOM.badgeMedium.textContent = badgeCounts.medium;
    DOM.badgeLow.textContent = badgeCounts.low;
    DOM.badgeOverdue.textContent = badgeCounts.overdue;

    // Highlight active stat card
    DOM.statCards.forEach(card => {
      const filterAttr = card.dataset.statFilter;
      if (filterAttr === state.currentFilter) {
        card.classList.add('active-filter');
      } else {
        card.classList.remove('active-filter');
      }
    });
  }

  function animateCounter(element, target) {
    if (!element) return;
    const current = parseInt(element.textContent, 10) || 0;
    if (current === target) return;

    const diff = target - current;
    const steps = 10;
    let stepCount = 0;

    const timer = setInterval(() => {
      stepCount++;
      const val = Math.round(current + (diff * (stepCount / steps)));
      element.textContent = val;
      if (stepCount >= steps) {
        element.textContent = target;
        clearInterval(timer);
      }
    }, 20);
  }

  // ==========================================================================
  // 9. Renderer (Task Cards, Filter Headers, Empty State)
  // ==========================================================================
  function renderTasks() {
    const filteredTasks = getFilteredAndSortedTasks();
    const hasAnyTasks = state.tasks.length > 0;
    const hasFilteredTasks = filteredTasks.length > 0;

    // Update Header Count Indicator
    DOM.filteredTaskCount.textContent = `Showing ${filteredTasks.length} of ${state.tasks.length} task${state.tasks.length === 1 ? '' : 's'}`;

    // Update Filter Title
    const filterNames = {
      all: 'All Tasks',
      active: 'Active Tasks',
      completed: 'Completed Tasks',
      high: 'High Priority Tasks',
      medium: 'Medium Priority Tasks',
      low: 'Low Priority Tasks',
      overdue: 'Overdue Tasks'
    };
    DOM.currentFilterTitle.textContent = filterNames[state.currentFilter] || 'Tasks';

    // Show / Hide Batch actions in task list header
    const completedTasksCount = state.tasks.filter(t => t.completed).length;
    if (hasAnyTasks) {
      DOM.batchActionsContainer.style.display = 'flex';
      if (DOM.batchClearCompleted) {
        DOM.batchClearCompleted.style.display = completedTasksCount > 0 ? 'inline-flex' : 'none';
      }
      if (DOM.batchDeleteAll) {
        DOM.batchDeleteAll.style.display = 'inline-flex';
      }
    } else {
      DOM.batchActionsContainer.style.display = 'none';
    }

    // Handle Empty States
    if (!hasFilteredTasks) {
      DOM.tasksContainer.innerHTML = '';
      DOM.tasksContainer.style.display = 'none';
      DOM.emptyState.style.display = 'flex';

      if (!hasAnyTasks) {
        DOM.emptyStateTitle.textContent = 'Your workspace is empty';
        DOM.emptyStateDesc.textContent = 'Start organizing your day! Create your first task or load realistic demo tasks.';
        DOM.emptyStateActionBtn.style.display = 'inline-flex';
        DOM.emptyStateResetFilterBtn.style.display = 'none';
      } else {
        DOM.emptyStateTitle.textContent = 'No matching tasks found';
        DOM.emptyStateDesc.textContent = `No tasks match the active search "${state.searchQuery}" or filter "${filterNames[state.currentFilter]}".`;
        DOM.emptyStateActionBtn.style.display = 'none';
        DOM.emptyStateResetFilterBtn.style.display = 'inline-flex';
      }
      return;
    }

    // Tasks are present
    DOM.emptyState.style.display = 'none';
    DOM.tasksContainer.style.display = 'grid';

    // Build Task Cards
    const taskCardsHTML = filteredTasks.map(task => createTaskCardHTML(task)).join('');
    DOM.tasksContainer.innerHTML = taskCardsHTML;

    // Attach Event Listeners to Card Buttons
    attachTaskCardEventListeners();
  }

  function createTaskCardHTML(task) {
    const isOverdue = isTaskOverdue(task);
    const deadlineInfo = formatHumanDeadline(task.deadline);
    const priorityLabels = { high: 'High', medium: 'Medium', low: 'Low' };

    // Badges HTML
    let statusBadgeHTML = '';
    if (task.completed) {
      statusBadgeHTML = `
        <span class="badge badge-completed">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
          Completed
        </span>
      `;
    } else if (isOverdue) {
      statusBadgeHTML = `
        <span class="badge badge-overdue">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          Overdue
        </span>
      `;
    } else if (deadlineInfo.diffDays === 0) {
      statusBadgeHTML = `
        <span class="badge badge-today">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
          Due Today
        </span>
      `;
    }

    const priorityBadgeHTML = `
      <span class="badge badge-${task.priority}">
        <span class="status-dot dot-${task.priority}"></span>
        ${priorityLabels[task.priority]}
      </span>
    `;

    return `
      <article class="task-card priority-${task.priority} ${task.completed ? 'is-completed' : ''} ${isOverdue ? 'is-overdue' : ''}" data-id="${task.id}">
        <!-- Top Bar: Priority & Status Badges -->
        <div class="card-top-bar">
          <div class="card-badges-group">
            ${priorityBadgeHTML}
            ${statusBadgeHTML}
          </div>
        </div>

        <!-- Card Body: Checkbox, Title & Description -->
        <div class="card-body">
          <label class="task-checkbox-label" title="${task.completed ? 'Mark as incomplete' : 'Mark as completed'}">
            <input type="checkbox" class="task-checkbox" data-id="${task.id}" ${task.completed ? 'checked' : ''}>
            <div class="custom-checkbox">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
          </label>

          <div class="task-content-details">
            <h4 class="task-title">${escapeHTML(task.title)}</h4>
            ${task.description ? `<p class="task-desc">${escapeHTML(task.description)}</p>` : ''}
          </div>
        </div>

        <!-- Card Footer: Deadline & Action Buttons -->
        <div class="card-footer">
          <div class="card-deadline-info ${deadlineInfo.statusClass}" title="Deadline: ${deadlineInfo.formattedDate}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <span>${deadlineInfo.formattedDate} &bull; <strong>${deadlineInfo.relativeLabel}</strong></span>
          </div>

          <div class="card-actions-group">
            <button class="action-btn btn-edit" data-id="${task.id}" title="Edit task" aria-label="Edit task">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </button>
            <button class="action-btn btn-delete" data-id="${task.id}" title="Delete task" aria-label="Delete task">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                <line x1="10" y1="11" x2="10" y2="17"></line>
                <line x1="14" y1="11" x2="14" y2="17"></line>
              </svg>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function attachTaskCardEventListeners() {
    // Checkbox toggles
    DOM.tasksContainer.querySelectorAll('.task-checkbox').forEach(input => {
      input.addEventListener('change', e => {
        const id = e.target.dataset.id;
        toggleTask(id);
      });
    });

    // Edit button clicks
    DOM.tasksContainer.querySelectorAll('.btn-edit').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const id = btn.dataset.id;
        openTaskModal(id);
      });
    });

    // Delete button clicks
    DOM.tasksContainer.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const id = btn.dataset.id;
        openDeleteModal(id);
      });
    });
  }

  function escapeHTML(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function renderAll() {
    updateStatistics();
    renderTasks();
  }

  // ==========================================================================
  // 10. Modal Controllers
  // ==========================================================================

  // --- Add / Edit Task Modal ---
  function openTaskModal(taskId = null) {
    state.editingTaskId = taskId;
    DOM.titleErrorMsg.classList.remove('show');
    DOM.deadlineErrorMsg.classList.remove('show');
    DOM.taskTitleInput.classList.remove('is-invalid');
    DOM.taskDeadlineInput.classList.remove('is-invalid');

    if (taskId) {
      // Edit Mode
      const task = state.tasks.find(t => t.id === taskId);
      if (!task) return;

      DOM.modalTitle.textContent = 'Edit Task';
      DOM.saveBtnText.textContent = 'Update Task';
      DOM.taskIdInput.value = task.id;
      DOM.taskTitleInput.value = task.title;
      DOM.taskDescInput.value = task.description || '';
      DOM.taskDeadlineInput.value = task.deadline || formatDateToInput(new Date());

      // Set priority radio
      const priorityRadio = DOM.taskForm.querySelector(`input[name="taskPriority"][value="${task.priority}"]`);
      if (priorityRadio) priorityRadio.checked = true;

      // Update counters
      updateCharCounters();
    } else {
      // Add Mode
      DOM.modalTitle.textContent = 'Create New Task';
      DOM.saveBtnText.textContent = 'Save Task';
      DOM.taskForm.reset();
      DOM.taskIdInput.value = '';
      DOM.taskDeadlineInput.value = formatDateToInput(new Date()); // default to today
      const defaultPriority = DOM.taskForm.querySelector('input[name="taskPriority"][value="medium"]');
      if (defaultPriority) defaultPriority.checked = true;

      updateCharCounters();
    }

    DOM.taskModal.classList.add('is-open');
    DOM.taskModal.setAttribute('aria-hidden', 'false');
    setTimeout(() => DOM.taskTitleInput.focus(), 100);
  }

  function closeTaskModal() {
    DOM.taskModal.classList.remove('is-open');
    DOM.taskModal.setAttribute('aria-hidden', 'true');
    state.editingTaskId = null;
  }

  function updateCharCounters() {
    const titleLen = DOM.taskTitleInput.value.length;
    DOM.titleCharCounter.textContent = `${titleLen}/100`;

    const descLen = DOM.taskDescInput.value.length;
    DOM.descCharCounter.textContent = `${descLen}/500`;
  }

  // --- Delete Confirmation Modal ---
  function openDeleteModal(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;

    state.deletingTaskId = taskId;
    DOM.deleteTaskTitlePreview.textContent = `"${task.title}"`;
    DOM.deleteModal.classList.add('is-open');
    DOM.deleteModal.setAttribute('aria-hidden', 'false');
    DOM.confirmDeleteBtn.focus();
  }

  function closeDeleteModal() {
    DOM.deleteModal.classList.remove('is-open');
    DOM.deleteModal.setAttribute('aria-hidden', 'true');
    state.deletingTaskId = null;
  }

  // --- Clear Completed Confirmation Modal ---
  function openClearCompletedModal() {
    const completedCount = state.tasks.filter(t => t.completed).length;
    if (completedCount === 0) {
      showToast('No completed tasks to clear.', 'warning');
      return;
    }

    DOM.clearCompletedCountPrompt.textContent = completedCount;
    DOM.clearCompletedModal.classList.add('is-open');
    DOM.clearCompletedModal.setAttribute('aria-hidden', 'false');
    DOM.confirmClearCompletedBtn.focus();
  }

  function closeClearCompletedModal() {
    DOM.clearCompletedModal.classList.remove('is-open');
    DOM.clearCompletedModal.setAttribute('aria-hidden', 'true');
  }

  // --- Delete All Tasks Confirmation Modal ---
  function openDeleteAllModal() {
    const totalCount = state.tasks.length;
    if (totalCount === 0) {
      showToast('No tasks to delete.', 'warning');
      return;
    }

    if (DOM.deleteAllCountPrompt) {
      DOM.deleteAllCountPrompt.textContent = totalCount;
    }
    if (DOM.deleteAllModal) {
      DOM.deleteAllModal.classList.add('is-open');
      DOM.deleteAllModal.setAttribute('aria-hidden', 'false');
      DOM.confirmDeleteAllBtn.focus();
    }
  }

  function closeDeleteAllModal() {
    if (DOM.deleteAllModal) {
      DOM.deleteAllModal.classList.remove('is-open');
      DOM.deleteAllModal.setAttribute('aria-hidden', 'true');
    }
  }

  // ==========================================================================
  // 11. Toast Notification System
  // ==========================================================================
  function showToast(message, type = 'info', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let iconSVG = '';
    switch (type) {
      case 'success':
        iconSVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>';
        break;
      case 'danger':
        iconSVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>';
        break;
      case 'warning':
        iconSVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>';
        break;
      case 'info':
      default:
        iconSVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';
        break;
    }

    toast.innerHTML = `
      <div class="toast-icon-wrapper">${iconSVG}</div>
      <div class="toast-content">
        <div class="toast-message">${escapeHTML(message)}</div>
      </div>
      <button class="toast-close-btn" aria-label="Dismiss notification">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
      <div class="toast-progress"></div>
    `;

    DOM.toastContainer.appendChild(toast);

    const closeBtn = toast.querySelector('.toast-close-btn');
    const dismiss = () => {
      toast.classList.add('hiding');
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    };

    closeBtn.addEventListener('click', dismiss);

    // Auto dismiss
    setTimeout(dismiss, duration);
  }

  // ==========================================================================
  // 12. Theme Management (Dark / Light Mode)
  // ==========================================================================
  function initTheme() {
    const savedTheme = localStorage.getItem(STORAGE_KEY_THEME);
    if (savedTheme === 'light' || savedTheme === 'dark') {
      setTheme(savedTheme);
    } else {
      // Check system preference
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      setTheme(prefersDark ? 'dark' : 'light');
    }
  }

  function setTheme(theme) {
    state.theme = theme;
    DOM.html.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY_THEME, theme);
  }

  function toggleTheme() {
    const newTheme = state.theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    showToast(`Switched to ${newTheme} mode`, 'info', 2000);
  }

  // ==========================================================================
  // 13. Event Listeners Setup
  // ==========================================================================
  function setupEventListeners() {
    // Theme toggle
    DOM.themeToggleBtn.addEventListener('click', toggleTheme);

    // Add Task Button
    DOM.openAddTaskBtn.addEventListener('click', () => openTaskModal());
    DOM.mobileFabBtn.addEventListener('click', () => openTaskModal());
    DOM.emptyStateActionBtn.addEventListener('click', () => openTaskModal());

    // Reset Filters button in empty state
    DOM.emptyStateResetFilterBtn.addEventListener('click', () => {
      state.searchQuery = '';
      state.currentFilter = 'all';
      DOM.searchInput.value = '';
      DOM.searchClearBtn.style.display = 'none';
      DOM.filterPills.forEach(p => p.classList.toggle('active', p.dataset.filter === 'all'));
      renderAll();
    });

    // Clear completed button
    DOM.clearCompletedBtn.addEventListener('click', openClearCompletedModal);
    if (DOM.batchClearCompleted) {
      DOM.batchClearCompleted.addEventListener('click', openClearCompletedModal);
    }

    // Delete all tasks button
    if (DOM.deleteAllBtn) {
      DOM.deleteAllBtn.addEventListener('click', openDeleteAllModal);
    }
    if (DOM.batchDeleteAll) {
      DOM.batchDeleteAll.addEventListener('click', openDeleteAllModal);
    }

    // Demo Data Seed Button
    DOM.seedDataBtn.addEventListener('click', () => seedSampleTasks(true));

    // Form Character Counters & Live Validation
    DOM.taskTitleInput.addEventListener('input', () => {
      updateCharCounters();
      if (DOM.taskTitleInput.value.trim()) {
        DOM.titleErrorMsg.classList.remove('show');
        DOM.taskTitleInput.classList.remove('is-invalid');
      }
    });

    DOM.taskDescInput.addEventListener('input', updateCharCounters);

    // Date Presets in Modal
    DOM.presetPills.forEach(pill => {
      pill.addEventListener('click', () => {
        const preset = pill.dataset.preset;
        let targetDate = new Date();

        switch (preset) {
          case 'today':
            targetDate.setDate(targetDate.getDate());
            break;
          case 'tomorrow':
            targetDate.setDate(targetDate.getDate() + 1);
            break;
          case 'weekend': {
            const day = targetDate.getDay(); // 0 is Sunday, 6 is Saturday
            const daysUntilSaturday = (6 - day + 7) % 7 || 7;
            targetDate.setDate(targetDate.getDate() + daysUntilSaturday);
            break;
          }
          case 'next-week':
            targetDate.setDate(targetDate.getDate() + 7);
            break;
        }

        DOM.taskDeadlineInput.value = formatDateToInput(targetDate);
        DOM.deadlineErrorMsg.classList.remove('show');
        DOM.taskDeadlineInput.classList.remove('is-invalid');
      });
    });

    // Task Form Submit (Add / Edit)
    DOM.taskForm.addEventListener('submit', e => {
      e.preventDefault();

      const title = DOM.taskTitleInput.value.trim();
      const description = DOM.taskDescInput.value.trim();
      const deadline = DOM.taskDeadlineInput.value;
      const selectedPriority = DOM.taskForm.querySelector('input[name="taskPriority"]:checked');
      const priority = selectedPriority ? selectedPriority.value : 'medium';

      let hasError = false;

      // Validate Title
      if (!title) {
        DOM.titleErrorMsg.classList.add('show');
        DOM.taskTitleInput.classList.add('is-invalid');
        DOM.taskTitleInput.focus();
        hasError = true;
      } else {
        DOM.titleErrorMsg.classList.remove('show');
        DOM.taskTitleInput.classList.remove('is-invalid');
      }

      // Validate Deadline
      if (!deadline) {
        DOM.deadlineErrorMsg.classList.add('show');
        DOM.taskDeadlineInput.classList.add('is-invalid');
        if (!hasError) DOM.taskDeadlineInput.focus();
        hasError = true;
      } else {
        DOM.deadlineErrorMsg.classList.remove('show');
        DOM.taskDeadlineInput.classList.remove('is-invalid');
      }

      if (hasError) return;

      const taskPayload = { title, description, priority, deadline };

      if (state.editingTaskId) {
        updateTask(state.editingTaskId, taskPayload);
      } else {
        addTask(taskPayload);
      }

      closeTaskModal();
    });

    // Modal Close buttons
    DOM.closeTaskModalBtn.addEventListener('click', closeTaskModal);
    DOM.cancelTaskModalBtn.addEventListener('click', closeTaskModal);

    // Delete Modal Actions
    DOM.cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    DOM.confirmDeleteBtn.addEventListener('click', () => {
      if (state.deletingTaskId) {
        deleteTask(state.deletingTaskId);
        closeDeleteModal();
      }
    });

    // Clear Completed Modal Actions
    DOM.cancelClearCompletedBtn.addEventListener('click', closeClearCompletedModal);
    DOM.confirmClearCompletedBtn.addEventListener('click', () => {
      clearCompletedTasks();
      closeClearCompletedModal();
    });

    // Delete All Modal Actions
    if (DOM.cancelDeleteAllBtn) {
      DOM.cancelDeleteAllBtn.addEventListener('click', closeDeleteAllModal);
    }
    if (DOM.confirmDeleteAllBtn) {
      DOM.confirmDeleteAllBtn.addEventListener('click', () => {
        deleteAllTasks();
        closeDeleteAllModal();
      });
    }

    // Close Modals on Backdrop Click
    [DOM.taskModal, DOM.deleteModal, DOM.clearCompletedModal, DOM.deleteAllModal].forEach(modal => {
      if (!modal) return;
      modal.addEventListener('click', e => {
        if (e.target === modal) {
          modal.classList.remove('is-open');
          modal.setAttribute('aria-hidden', 'true');
        }
      });
    });

    // Search Input
    DOM.searchInput.addEventListener('input', e => {
      state.searchQuery = e.target.value;
      DOM.searchClearBtn.style.display = state.searchQuery ? 'flex' : 'none';
      renderTasks();
    });

    DOM.searchClearBtn.addEventListener('click', () => {
      state.searchQuery = '';
      DOM.searchInput.value = '';
      DOM.searchClearBtn.style.display = 'none';
      DOM.searchInput.focus();
      renderTasks();
    });

    // Sort Dropdown
    DOM.sortSelect.addEventListener('change', e => {
      state.currentSort = e.target.value;
      renderTasks();
    });

    // Filter Pills Bar
    DOM.filterPills.forEach(pill => {
      pill.addEventListener('click', () => {
        DOM.filterPills.forEach(p => {
          p.classList.remove('active');
          p.setAttribute('aria-selected', 'false');
        });
        pill.classList.add('active');
        pill.setAttribute('aria-selected', 'true');

        state.currentFilter = pill.dataset.filter;
        renderAll();
      });
    });

    // Stat Cards Filter Click Interaction
    DOM.statCards.forEach(card => {
      const applyCardFilter = () => {
        const targetFilter = card.dataset.statFilter;
        if (!targetFilter) return;

        state.currentFilter = targetFilter;

        // Update pills active state
        DOM.filterPills.forEach(p => {
          const isMatch = p.dataset.filter === targetFilter;
          p.classList.toggle('active', isMatch);
          p.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        });

        renderAll();
      };

      card.addEventListener('click', applyCardFilter);
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          applyCardFilter();
        }
      });
    });

    // Keyboard Shortcuts (N for New Task, / for Search, D for Theme, Esc for Modal Close)
    document.addEventListener('keydown', e => {
      // Don't trigger shortcuts if user is typing in inputs (except Escape)
      const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      const isInputActive = activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select';

      if (e.key === 'Escape') {
        if (DOM.taskModal.classList.contains('is-open')) closeTaskModal();
        if (DOM.deleteModal.classList.contains('is-open')) closeDeleteModal();
        if (DOM.clearCompletedModal.classList.contains('is-open')) closeClearCompletedModal();
        if (DOM.deleteAllModal && DOM.deleteAllModal.classList.contains('is-open')) closeDeleteAllModal();
        return;
      }

      if (isInputActive) return;

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        openTaskModal();
      } else if (e.key === '/') {
        e.preventDefault();
        DOM.searchInput.focus();
      } else if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        toggleTheme();
      }
    });
  }

  // ==========================================================================
  // 14. Initialization
  // ==========================================================================
  function init() {
    renderCurrentDate();
    initTheme();
    loadTasksFromStorage();
    setupEventListeners();
    renderAll();
  }

  // Run on DOM Ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
