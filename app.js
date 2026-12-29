// Keys used to store tasks, exams, timetable, and theme in localStorage
const STORAGE_KEY = "studyflow_tasks";
const THEME_KEY = "studyflow_theme";
const EXAMS_KEY = "studyflow_exams";
const TIMETABLE_KEY = "studyflow_timetable";

const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const STUDY_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

// Select HTML elements we need to interact with
const todayDateEl = document.getElementById("today-date");
const themeToggleBtn = document.getElementById("theme-toggle");
const totalCountEl = document.getElementById("total-count");
const pendingCountEl = document.getElementById("pending-count");
const completedCountEl = document.getElementById("completed-count");

const taskForm = document.getElementById("task-form");
const titleInput = document.getElementById("task-title");
const subjectInput = document.getElementById("task-subject");
const dueInput = document.getElementById("task-due");
const priorityInput = document.getElementById("task-priority");
const notesInput = document.getElementById("task-notes");

const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");
const taskListEl = document.getElementById("task-list");
const emptyStateEl = document.getElementById("empty-state");
const emptyTitleEl = document.getElementById("empty-title");
const emptySubtitleEl = document.getElementById("empty-subtitle");
const filterButtons = document.querySelectorAll(".filter-btn");

// Timer elements
const timerModeBadgeEl = document.getElementById("timer-mode-badge");
const timerDisplayEl = document.getElementById("timer-display");
const timerMessageEl = document.getElementById("timer-message");
const timerModeButtons = document.querySelectorAll(".mode-btn");
const timerStartBtn = document.getElementById("timer-start");
const timerPauseBtn = document.getElementById("timer-pause");
const timerResumeBtn = document.getElementById("timer-resume");
const timerResetBtn = document.getElementById("timer-reset");

// Progress Dashboard elements
const progressPercentEl = document.getElementById("progress-percent");
const progressBarFillEl = document.getElementById("progress-bar-fill");
const progressTotalEl = document.getElementById("progress-total");
const progressCompletedEl = document.getElementById("progress-completed");
const progressPendingEl = document.getElementById("progress-pending");
const weeklyChartEl = document.getElementById("weekly-chart");

// Exam Countdown elements
const examForm = document.getElementById("exam-form");
const examNameInput = document.getElementById("exam-name");
const examSubjectInput = document.getElementById("exam-subject");
const examDateInput = document.getElementById("exam-date");
const examEmptyEl = document.getElementById("exam-empty");
const examListEl = document.getElementById("exam-list");

// Timetable elements
const timetableForm = document.getElementById("timetable-form");
const ttDayInput = document.getElementById("tt-day");
const ttSubjectInput = document.getElementById("tt-subject");
const ttStartInput = document.getElementById("tt-start");
const ttEndInput = document.getElementById("tt-end");
const ttTopicInput = document.getElementById("tt-topic");
const ttErrorEl = document.getElementById("tt-error");
const timetableGridEl = document.getElementById("timetable-grid");

// Backup & Restore elements
const exportBtn = document.getElementById("export-btn");
const importBtn = document.getElementById("import-btn");
const importFileInput = document.getElementById("import-file");
const importConfirmBox = document.getElementById("import-confirm-box");
const importConfirmText = document.getElementById("import-confirm-text");
const confirmImportBtn = document.getElementById("confirm-import-btn");
const cancelImportBtn = document.getElementById("cancel-import-btn");
const backupStatusEl = document.getElementById("backup-status");

// Application state
let tasks = loadFromStorage(STORAGE_KEY);
let exams = loadFromStorage(EXAMS_KEY);
let timetable = loadFromStorage(TIMETABLE_KEY);

let currentFilter = "all";
let searchQuery = "";
let currentSort = "recent";
let editingTaskId = null;
let editingExamId = null;
let editingSessionId = null;
let pendingImportData = null;

// Timer state
let timerMode = "study";
let timerSecondsLeft = STUDY_SECONDS;
let timerStatus = "idle"; // "idle" | "running" | "paused"
let timerInterval = null;

// Apply light or dark theme to the page and update the toggle button
function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
  themeToggleBtn.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
  themeToggleBtn.setAttribute(
    "aria-label",
    isDark ? "Switch to Light Mode" : "Switch to Dark Mode"
  );
}

// Load saved theme from localStorage (defaults to light mode)
function loadTheme() {
  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    applyTheme(savedTheme === "dark" ? "dark" : "light");
  } catch (error) {
    console.error("Could not load theme from localStorage:", error);
    applyTheme("light");
  }
}

// Toggle between light and dark mode and save the choice
function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const nextTheme = currentTheme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  localStorage.setItem(THEME_KEY, nextTheme);
}

// Show today's date in the header
function showTodayDate() {
  const today = new Date();
  todayDateEl.textContent = today.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Load saved JSON array from localStorage (returns an empty array if none exist)
function loadFromStorage(key) {
  try {
    const saved = localStorage.getItem(key);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error(`Could not load data for ${key} from localStorage:`, error);
    return [];
  }
}

// Save tasks array to localStorage
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Save exams array to localStorage
function saveExams() {
  localStorage.setItem(EXAMS_KEY, JSON.stringify(exams));
}

// Save timetable array to localStorage
function saveTimetable() {
  localStorage.setItem(TIMETABLE_KEY, JSON.stringify(timetable));
}

// Return today's date as YYYY-MM-DD in local time
function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Generate a simple unique ID string
function createId() {
  return Date.now().toString() + "-" + Math.random().toString(36).slice(2, 6);
}

// Update the top dashboard and Study Progress Dashboard numbers
function updateDashboard() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const pending = total - completed;

  totalCountEl.textContent = total;
  pendingCountEl.textContent = pending;
  completedCountEl.textContent = completed;

  updateProgressDashboard(total, completed, pending);
}

// Format a YYYY-MM-DD date string into a readable date
function formatDueDate(dateString) {
  if (!dateString) return "No due date";
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return "Due: " + date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Check if a pending task's due date is before today
function isTaskOverdue(task) {
  if (task.completed || !task.dueDate) return false;
  const [year, month, day] = task.dueDate.split("-").map(Number);
  const dueDate = new Date(year, month - 1, day);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return dueDate < today;
}

// Build a single task <li> element safely using textContent
function createTaskElement(task) {
  const overdue = isTaskOverdue(task);
  const priority = task.priority || "medium";

  const li = document.createElement("li");
  li.className =
    "task-item" +
    (task.completed ? " completed" : "") +
    (overdue ? " overdue" : "");
  li.dataset.id = task.id;

  // Left side: title, badges, due date, and notes
  const mainDiv = document.createElement("div");
  mainDiv.className = "task-main";

  const topDiv = document.createElement("div");
  topDiv.className = "task-top";

  const titleEl = document.createElement("span");
  titleEl.className = "task-title";
  titleEl.textContent = task.title;
  topDiv.appendChild(titleEl);

  if (task.subject) {
    const subjectBadge = document.createElement("span");
    subjectBadge.className = "badge badge-subject";
    subjectBadge.textContent = task.subject;
    topDiv.appendChild(subjectBadge);
  }

  const priorityBadge = document.createElement("span");
  priorityBadge.className = `badge badge-priority-${priority}`;
  priorityBadge.textContent =
    priority.charAt(0).toUpperCase() + priority.slice(1) + " Priority";
  topDiv.appendChild(priorityBadge);

  if (overdue) {
    const overdueBadge = document.createElement("span");
    overdueBadge.className = "badge badge-overdue";
    overdueBadge.textContent = "Overdue";
    topDiv.appendChild(overdueBadge);
  }

  const metaEl = document.createElement("p");
  metaEl.className = "task-meta" + (overdue ? " task-meta--overdue" : "");
  metaEl.textContent = formatDueDate(task.dueDate);

  mainDiv.appendChild(topDiv);
  mainDiv.appendChild(metaEl);

  if (task.notes) {
    const notesEl = document.createElement("p");
    notesEl.className = "task-notes";
    notesEl.textContent = task.notes;
    mainDiv.appendChild(notesEl);
  }

  // Right side: Complete, Edit, and Delete buttons
  const actionsDiv = document.createElement("div");
  actionsDiv.className = "task-actions";

  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.className = "action-btn action-btn--complete";
  toggleBtn.textContent = task.completed ? "Undo" : "Complete";
  toggleBtn.addEventListener("click", () => toggleTask(task.id));

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "action-btn action-btn--edit";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => startEditTask(task.id));

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "action-btn action-btn--delete";
  deleteBtn.textContent = "Delete";
  deleteBtn.addEventListener("click", () => deleteTask(task.id));

  actionsDiv.appendChild(toggleBtn);
  actionsDiv.appendChild(editBtn);
  actionsDiv.appendChild(deleteBtn);

  li.appendChild(mainDiv);
  li.appendChild(actionsDiv);

  return li;
}

// Build an inline edit form inside a task card
function createEditTaskElement(task) {
  const li = document.createElement("li");
  li.className = "task-item task-item--editing";
  li.dataset.id = task.id;

  const form = document.createElement("form");
  form.className = "task-edit-form";

  const titleGroup = document.createElement("div");
  titleGroup.className = "form-group";
  const titleLabel = document.createElement("label");
  titleLabel.textContent = "Task Title *";
  const editTitle = document.createElement("input");
  editTitle.type = "text";
  editTitle.value = task.title;
  editTitle.maxLength = 100;
  editTitle.required = true;
  titleGroup.appendChild(titleLabel);
  titleGroup.appendChild(editTitle);

  const subjectGroup = document.createElement("div");
  subjectGroup.className = "form-group";
  const subjectLabel = document.createElement("label");
  subjectLabel.textContent = "Subject / Course";
  const editSubject = document.createElement("input");
  editSubject.type = "text";
  editSubject.value = task.subject || "";
  editSubject.maxLength = 50;
  subjectGroup.appendChild(subjectLabel);
  subjectGroup.appendChild(editSubject);

  const row = document.createElement("div");
  row.className = "form-row";

  const dueGroup = document.createElement("div");
  dueGroup.className = "form-group";
  const dueLabel = document.createElement("label");
  dueLabel.textContent = "Due Date";
  const editDue = document.createElement("input");
  editDue.type = "date";
  editDue.value = task.dueDate || "";
  dueGroup.appendChild(dueLabel);
  dueGroup.appendChild(editDue);

  const priorityGroup = document.createElement("div");
  priorityGroup.className = "form-group";
  const priorityLabel = document.createElement("label");
  priorityLabel.textContent = "Priority";
  const editPriority = document.createElement("select");
  [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
  ].forEach((opt) => {
    const optionEl = document.createElement("option");
    optionEl.value = opt.value;
    optionEl.textContent = opt.label;
    editPriority.appendChild(optionEl);
  });
  editPriority.value = task.priority || "medium";
  priorityGroup.appendChild(priorityLabel);
  priorityGroup.appendChild(editPriority);

  row.appendChild(dueGroup);
  row.appendChild(priorityGroup);

  const notesGroup = document.createElement("div");
  notesGroup.className = "form-group";
  const notesLabel = document.createElement("label");
  notesLabel.textContent = "Study Notes (Optional)";
  const editNotes = document.createElement("textarea");
  editNotes.rows = 2;
  editNotes.maxLength = 250;
  editNotes.value = task.notes || "";
  notesGroup.appendChild(notesLabel);
  notesGroup.appendChild(editNotes);

  const editActions = document.createElement("div");
  editActions.className = "edit-actions";

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "btn btn-secondary btn-sm";
  cancelBtn.textContent = "Cancel";
  cancelBtn.addEventListener("click", cancelEditTask);

  const saveBtn = document.createElement("button");
  saveBtn.type = "submit";
  saveBtn.className = "btn btn-primary btn-sm";
  saveBtn.textContent = "Save Changes";

  editActions.appendChild(cancelBtn);
  editActions.appendChild(saveBtn);

  form.appendChild(titleGroup);
  form.appendChild(subjectGroup);
  form.appendChild(row);
  form.appendChild(notesGroup);
  form.appendChild(editActions);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const updatedTitle = editTitle.value.trim();
    if (!updatedTitle) {
      editTitle.focus();
      return;
    }

    saveEditedTask(task.id, {
      title: updatedTitle,
      subject: editSubject.value.trim(),
      dueDate: editDue.value,
      priority: editPriority.value,
      notes: editNotes.value.trim(),
    });
  });

  li.appendChild(form);
  return li;
}

// Sort a copy of tasks based on the selected sort option
function sortTasks(taskList) {
  const sorted = [...taskList];
  const priorityOrder = { high: 3, medium: 2, low: 1 };

  if (currentSort === "due-asc") {
    sorted.sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    });
  } else if (currentSort === "due-desc") {
    sorted.sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return b.dueDate.localeCompare(a.dueDate);
    });
  } else if (currentSort === "priority") {
    sorted.sort((a, b) => {
      const weightA = priorityOrder[a.priority || "medium"] || 2;
      const weightB = priorityOrder[b.priority || "medium"] || 2;
      return weightB - weightA;
    });
  }

  return sorted;
}

// Update the empty state wording depending on search/filter state
function updateEmptyStateMessage() {
  if (tasks.length === 0) {
    emptyTitleEl.textContent = "No study tasks here yet.";
    emptySubtitleEl.textContent =
      "Use the form to add your first assignment or study goal!";
  } else if (searchQuery) {
    emptyTitleEl.textContent = "No matching tasks found.";
    emptySubtitleEl.textContent =
      "Try a different task title or subject, or clear the search box.";
  } else if (currentFilter === "pending") {
    emptyTitleEl.textContent = "No pending tasks.";
    emptySubtitleEl.textContent = "Great job! All your tasks are completed.";
  } else {
    emptyTitleEl.textContent = "No completed tasks yet.";
    emptySubtitleEl.textContent =
      "Mark a task as Complete to see it listed here.";
  }
}

// Render the filtered, searched, and sorted task list and update the dashboard
function renderTasks() {
  updateDashboard();

  const normalizedQuery = searchQuery.toLowerCase();

  // Filter tasks by status tab and search query
  const filteredTasks = tasks.filter((task) => {
    if (currentFilter === "pending" && task.completed) return false;
    if (currentFilter === "completed" && !task.completed) return false;

    if (normalizedQuery) {
      const titleMatch = task.title.toLowerCase().includes(normalizedQuery);
      const subjectMatch = (task.subject || "")
        .toLowerCase()
        .includes(normalizedQuery);
      return titleMatch || subjectMatch;
    }

    return true;
  });

  const visibleTasks = sortTasks(filteredTasks);

  // Clear current list before re-rendering
  taskListEl.innerHTML = "";

  // Show or hide the empty state message
  if (visibleTasks.length === 0) {
    updateEmptyStateMessage();
    emptyStateEl.style.display = "block";
  } else {
    emptyStateEl.style.display = "none";
    visibleTasks.forEach((task) => {
      const itemEl =
        task.id === editingTaskId
          ? createEditTaskElement(task)
          : createTaskElement(task);
      taskListEl.appendChild(itemEl);
    });
  }
}

// Add a new task when the form is submitted
function handleAddTask(event) {
  event.preventDefault();

  const title = titleInput.value.trim();
  if (!title) {
    titleInput.focus();
    return;
  }

  const newTask = {
    id: createId(),
    title: title,
    subject: subjectInput.value.trim(),
    dueDate: dueInput.value,
    priority: priorityInput.value,
    notes: notesInput.value.trim(),
    completed: false,
    createdAt: getTodayISO(),
    completedAt: null,
  };

  // Add newest task to the top of the list
  tasks.unshift(newTask);
  saveTasks();
  renderTasks();

  // Reset the form and move cursor back to the title field
  taskForm.reset();
  priorityInput.value = "medium";
  titleInput.focus();
}

// Enter inline edit mode for a task
function startEditTask(taskId) {
  editingTaskId = taskId;
  renderTasks();
}

// Cancel inline edit mode without saving
function cancelEditTask() {
  editingTaskId = null;
  renderTasks();
}

// Save updated fields for an edited task
function saveEditedTask(taskId, updatedFields) {
  tasks = tasks.map((task) =>
    task.id === taskId ? { ...task, ...updatedFields } : task
  );
  editingTaskId = null;
  saveTasks();
  renderTasks();
}

// Toggle a task between completed and pending
function toggleTask(taskId) {
  const todayISO = getTodayISO();
  tasks = tasks.map((task) => {
    if (task.id !== taskId) return task;
    const nextCompleted = !task.completed;
    return {
      ...task,
      completed: nextCompleted,
      completedAt: nextCompleted ? todayISO : null,
    };
  });
  saveTasks();
  renderTasks();
}

// Delete a task by its ID
function deleteTask(taskId) {
  if (editingTaskId === taskId) {
    editingTaskId = null;
  }
  tasks = tasks.filter((task) => task.id !== taskId);
  saveTasks();
  renderTasks();
}

// Handle filter button clicks (All / Pending / Completed)
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    currentFilter = button.dataset.filter;
    renderTasks();
  });
});

// Listen for search typing, sort changes, theme toggle, and form submission
searchInput.addEventListener("input", (event) => {
  searchQuery = event.target.value.trim();
  renderTasks();
});

sortSelect.addEventListener("change", (event) => {
  currentSort = event.target.value;
  renderTasks();
});

themeToggleBtn.addEventListener("click", toggleTheme);
taskForm.addEventListener("submit", handleAddTask);

// Refresh today's date, overdue status, and exam countdowns when returning to the tab
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    showTodayDate();
    renderTasks();
    renderExams();
  }
});

/* ==========================================
   FEATURE 2: Study Focus Timer (Pomodoro)
   ========================================== */

function formatTimer(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function setTimerMessage(text, type = "info") {
  timerMessageEl.textContent = text;
  timerMessageEl.className = "status-banner";
  if (type === "success") {
    timerMessageEl.classList.add("status-banner--success");
  } else if (type === "error") {
    timerMessageEl.classList.add("status-banner--error");
  }
}

function playTimerChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 660;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch (error) {
    // Ignore audio errors if browser blocks autoplay
  }
}

function updateTimerUI() {
  timerDisplayEl.textContent = formatTimer(timerSecondsLeft);
  timerModeBadgeEl.textContent =
    timerMode === "study" ? "Study Session" : "Break Time";

  timerStartBtn.disabled = timerStatus !== "idle";
  timerPauseBtn.disabled = timerStatus !== "running";
  timerResumeBtn.disabled = timerStatus !== "paused";
}

function stopTimerInterval() {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function startCountdownLoop() {
  // Prevent multiple timers from running at the same time
  if (timerInterval !== null) return;

  timerStatus = "running";
  updateTimerUI();

  timerInterval = setInterval(() => {
    if (timerSecondsLeft > 0) {
      timerSecondsLeft -= 1;
      timerDisplayEl.textContent = formatTimer(timerSecondsLeft);
    }

    if (timerSecondsLeft <= 0) {
      stopTimerInterval();
      timerStatus = "idle";
      playTimerChime();

      if (timerMode === "study") {
        setTimerMessage(
          "Study session finished! Great focus—time for a 5-minute break.",
          "success"
        );
      } else {
        setTimerMessage(
          "Break finished! Ready to start another 25-minute study session.",
          "success"
        );
      }
      updateTimerUI();
    }
  }, 1000);
}

function handleStartTimer() {
  if (timerStatus !== "idle" || timerInterval !== null) return;
  if (timerSecondsLeft <= 0) {
    timerSecondsLeft = timerMode === "study" ? STUDY_SECONDS : BREAK_SECONDS;
  }
  setTimerMessage(
    timerMode === "study"
      ? "Focus session in progress. Stay off distractions!"
      : "Break in progress. Stretch and rest your eyes."
  );
  startCountdownLoop();
}

function handlePauseTimer() {
  if (timerStatus !== "running") return;
  stopTimerInterval();
  timerStatus = "paused";
  setTimerMessage("Timer paused. Click Resume when you are ready.");
  updateTimerUI();
}

function handleResumeTimer() {
  if (timerStatus !== "paused" || timerInterval !== null) return;
  setTimerMessage(
    timerMode === "study"
      ? "Resumed study session. Keep going!"
      : "Resumed break timer."
  );
  startCountdownLoop();
}

function handleResetTimer() {
  stopTimerInterval();
  timerStatus = "idle";
  timerSecondsLeft = timerMode === "study" ? STUDY_SECONDS : BREAK_SECONDS;
  setTimerMessage(
    timerMode === "study"
      ? "Ready for a 25-minute focused study session."
      : "Ready for a 5-minute break."
  );
  updateTimerUI();
}

timerModeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    timerModeButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    timerMode = button.dataset.mode;
    handleResetTimer();
  });
});

timerStartBtn.addEventListener("click", handleStartTimer);
timerPauseBtn.addEventListener("click", handlePauseTimer);
timerResumeBtn.addEventListener("click", handleResumeTimer);
timerResetBtn.addEventListener("click", handleResetTimer);

/* ==========================================
   FEATURE 3: Study Progress Dashboard
   ========================================== */

function getWeekdayIndex(dateString) {
  if (!dateString) return -1;
  const parts = dateString.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return -1;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  // Convert JS getDay() (0=Sun..6=Sat) to 0=Mon..6=Sun
  return (date.getDay() + 6) % 7;
}

function updateProgressDashboard(total, completed, pending) {
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  progressPercentEl.textContent = `${percent}%`;
  progressBarFillEl.style.width = `${percent}%`;
  progressTotalEl.textContent = total;
  progressCompletedEl.textContent = completed;
  progressPendingEl.textContent = pending;

  renderWeeklyChart();
}

function renderWeeklyChart() {
  const todayISO = getTodayISO();
  const todayIndex = getWeekdayIndex(todayISO);

  // Track total and completed tasks for Monday (0) through Sunday (6)
  const dayTotals = Array(7).fill(0);
  const dayCompleted = Array(7).fill(0);

  tasks.forEach((task) => {
    const refDate = task.dueDate || task.completedAt || task.createdAt || todayISO;
    const idx = getWeekdayIndex(refDate);
    if (idx >= 0 && idx < 7) {
      dayTotals[idx] += 1;
      if (task.completed) {
        dayCompleted[idx] += 1;
      }
    }
  });

  const maxTotal = Math.max(1, ...dayTotals);
  weeklyChartEl.innerHTML = "";

  const shortDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  shortDays.forEach((label, index) => {
    const totalCount = dayTotals[index];
    const completedCount = dayCompleted[index];

    const col = document.createElement("div");
    col.className = "chart-column" + (index === todayIndex ? " chart-column--today" : "");

    const countEl = document.createElement("span");
    countEl.className = "chart-count";
    countEl.textContent = totalCount > 0 ? `${completedCount}/${totalCount}` : "0";

    const barBg = document.createElement("div");
    barBg.className = "chart-bar-bg";
    barBg.title = `${DAYS_OF_WEEK[index]}: ${completedCount} completed of ${totalCount} task(s)`;

    const totalBar = document.createElement("div");
    totalBar.className = "chart-bar-total";
    const totalHeightPct = totalCount === 0 ? 0 : Math.round((totalCount / maxTotal) * 100);
    totalBar.style.height = `${totalHeightPct}%`;

    const completedBar = document.createElement("div");
    completedBar.className = "chart-bar-completed";
    const completedPctOfTotal =
      totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
    completedBar.style.height = `${completedPctOfTotal}%`;

    totalBar.appendChild(completedBar);
    barBg.appendChild(totalBar);

    const dayEl = document.createElement("span");
    dayEl.className = "chart-day";
    dayEl.textContent = label;

    col.appendChild(countEl);
    col.appendChild(barBg);
    col.appendChild(dayEl);
    weeklyChartEl.appendChild(col);
  });
}

/* ==========================================
   FEATURE 1: Exam Countdown
   ========================================== */

function getDaysRemaining(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  const examDate = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((examDate - today) / (1000 * 60 * 60 * 24));
}

function formatReadableDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function createExamElement(exam) {
  const daysLeft = getDaysRemaining(exam.date);
  const isSoon = daysLeft >= 0 && daysLeft <= 7;
  const isPassed = daysLeft < 0;

  const li = document.createElement("li");
  li.className =
    "exam-card" +
    (isSoon ? " exam-card--soon" : "") +
    (isPassed ? " exam-card--passed" : "");
  li.dataset.id = exam.id;

  const header = document.createElement("div");
  header.className = "exam-card-header";

  const nameEl = document.createElement("h3");
  nameEl.className = "exam-name";
  nameEl.textContent = exam.name;

  const countdownBadge = document.createElement("span");
  countdownBadge.className = "exam-countdown-badge";
  if (daysLeft === 0) {
    countdownBadge.textContent = "Today!";
  } else if (daysLeft === 1) {
    countdownBadge.textContent = "1 day left";
  } else if (daysLeft > 1) {
    countdownBadge.textContent = `${daysLeft} days left`;
  } else {
    countdownBadge.textContent = `Passed (${Math.abs(daysLeft)}d ago)`;
  }

  header.appendChild(nameEl);
  header.appendChild(countdownBadge);

  const subjectBadge = document.createElement("span");
  subjectBadge.className = "badge badge-subject";
  subjectBadge.style.alignSelf = "flex-start";
  subjectBadge.textContent = exam.subject;

  const dateEl = document.createElement("p");
  dateEl.className = "exam-meta";
  dateEl.textContent = `Exam Date: ${formatReadableDate(exam.date)}`;

  const actions = document.createElement("div");
  actions.className = "exam-actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "action-btn action-btn--edit";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => {
    editingExamId = exam.id;
    renderExams();
  });

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "action-btn action-btn--delete";
  deleteBtn.textContent = "Delete";
  deleteBtn.addEventListener("click", () => {
    if (editingExamId === exam.id) editingExamId = null;
    exams = exams.filter((item) => item.id !== exam.id);
    saveExams();
    renderExams();
  });

  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);

  li.appendChild(header);
  li.appendChild(subjectBadge);
  li.appendChild(dateEl);
  li.appendChild(actions);

  return li;
}

function createEditExamElement(exam) {
  const li = document.createElement("li");
  li.className = "exam-card";

  const form = document.createElement("form");
  form.className = "task-edit-form";

  const nameGroup = document.createElement("div");
  nameGroup.className = "form-group";
  const nameLabel = document.createElement("label");
  nameLabel.textContent = "Exam Name *";
  const nameInput = document.createElement("input");
  nameInput.type = "text";
  nameInput.value = exam.name;
  nameInput.maxLength = 80;
  nameInput.required = true;
  nameGroup.appendChild(nameLabel);
  nameGroup.appendChild(nameInput);

  const subjectGroup = document.createElement("div");
  subjectGroup.className = "form-group";
  const subjectLabel = document.createElement("label");
  subjectLabel.textContent = "Subject *";
  const subjectInput = document.createElement("input");
  subjectInput.type = "text";
  subjectInput.value = exam.subject;
  subjectInput.maxLength = 50;
  subjectInput.required = true;
  subjectGroup.appendChild(subjectLabel);
  subjectGroup.appendChild(subjectInput);

  const dateGroup = document.createElement("div");
  dateGroup.className = "form-group";
  const dateLabel = document.createElement("label");
  dateLabel.textContent = "Exam Date *";
  const dateInput = document.createElement("input");
  dateInput.type = "date";
  dateInput.value = exam.date;
  dateInput.required = true;
  dateGroup.appendChild(dateLabel);
  dateGroup.appendChild(dateInput);

  const actions = document.createElement("div");
  actions.className = "edit-actions";

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "btn btn-secondary btn-sm";
  cancelBtn.textContent = "Cancel";
  cancelBtn.addEventListener("click", () => {
    editingExamId = null;
    renderExams();
  });

  const saveBtn = document.createElement("button");
  saveBtn.type = "submit";
  saveBtn.className = "btn btn-primary btn-sm";
  saveBtn.textContent = "Save";

  actions.appendChild(cancelBtn);
  actions.appendChild(saveBtn);

  form.appendChild(nameGroup);
  form.appendChild(subjectGroup);
  form.appendChild(dateGroup);
  form.appendChild(actions);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const updatedName = nameInput.value.trim();
    const updatedSubject = subjectInput.value.trim();
    const updatedDate = dateInput.value;
    if (!updatedName || !updatedSubject || !updatedDate) return;

    exams = exams.map((item) =>
      item.id === exam.id
        ? {
            ...item,
            name: updatedName,
            subject: updatedSubject,
            date: updatedDate,
          }
        : item
    );
    editingExamId = null;
    saveExams();
    renderExams();
  });

  li.appendChild(form);
  return li;
}

function renderExams() {
  examListEl.innerHTML = "";

  if (exams.length === 0) {
    examEmptyEl.style.display = "block";
    return;
  }

  examEmptyEl.style.display = "none";

  // Sort upcoming exams soonest first, passed exams at the bottom
  const sortedExams = [...exams].sort((a, b) => {
    const daysA = getDaysRemaining(a.date);
    const daysB = getDaysRemaining(b.date);
    if (daysA >= 0 && daysB < 0) return -1;
    if (daysA < 0 && daysB >= 0) return 1;
    return daysA - daysB;
  });

  sortedExams.forEach((exam) => {
    const card =
      exam.id === editingExamId
        ? createEditExamElement(exam)
        : createExamElement(exam);
    examListEl.appendChild(card);
  });
}

examForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = examNameInput.value.trim();
  const subject = examSubjectInput.value.trim();
  const date = examDateInput.value;

  if (!name || !subject || !date) return;

  exams.push({
    id: createId(),
    name,
    subject,
    date,
  });

  saveExams();
  renderExams();
  examForm.reset();
  examNameInput.focus();
});

/* ==========================================
   FEATURE 4: Weekly Study Timetable
   ========================================== */

function formatTime12Hour(timeStr) {
  if (!timeStr) return "";
  const [hoursStr, minsStr] = timeStr.split(":");
  const hours = Number(hoursStr);
  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${minsStr} ${period}`;
}

function showTimetableError(message) {
  if (!message) {
    ttErrorEl.hidden = true;
    ttErrorEl.textContent = "";
  } else {
    ttErrorEl.textContent = message;
    ttErrorEl.hidden = false;
  }
}

function createSessionCard(session) {
  const card = document.createElement("div");
  card.className = "session-card";
  card.dataset.id = session.id;

  const timeEl = document.createElement("div");
  timeEl.className = "session-time";
  timeEl.textContent = `${formatTime12Hour(session.startTime)} – ${formatTime12Hour(
    session.endTime
  )}`;

  const subjectEl = document.createElement("div");
  subjectEl.className = "session-subject";
  subjectEl.textContent = session.subject;

  const topicEl = document.createElement("div");
  topicEl.className = "session-topic";
  topicEl.textContent = session.topic;

  const actions = document.createElement("div");
  actions.className = "session-actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "action-btn action-btn--edit";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => {
    editingSessionId = session.id;
    renderTimetable();
  });

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "action-btn action-btn--delete";
  deleteBtn.textContent = "Delete";
  deleteBtn.addEventListener("click", () => {
    if (editingSessionId === session.id) editingSessionId = null;
    timetable = timetable.filter((item) => item.id !== session.id);
    saveTimetable();
    renderTimetable();
  });

  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);

  card.appendChild(timeEl);
  card.appendChild(subjectEl);
  card.appendChild(topicEl);
  card.appendChild(actions);
  return card;
}

function createEditSessionCard(session) {
  const card = document.createElement("div");
  card.className = "session-card";

  const form = document.createElement("form");
  form.className = "task-edit-form";

  const dayGroup = document.createElement("div");
  dayGroup.className = "form-group";
  const dayLabel = document.createElement("label");
  dayLabel.textContent = "Day *";
  const daySelect = document.createElement("select");
  DAYS_OF_WEEK.forEach((dayName) => {
    const opt = document.createElement("option");
    opt.value = dayName;
    opt.textContent = dayName;
    daySelect.appendChild(opt);
  });
  daySelect.value = session.day;
  dayGroup.appendChild(dayLabel);
  dayGroup.appendChild(daySelect);

  const subjectGroup = document.createElement("div");
  subjectGroup.className = "form-group";
  const subjectLabel = document.createElement("label");
  subjectLabel.textContent = "Subject *";
  const subjectInput = document.createElement("input");
  subjectInput.type = "text";
  subjectInput.value = session.subject;
  subjectInput.maxLength = 50;
  subjectInput.required = true;
  subjectGroup.appendChild(subjectLabel);
  subjectGroup.appendChild(subjectInput);

  const timeRow = document.createElement("div");
  timeRow.className = "form-row";

  const startGroup = document.createElement("div");
  startGroup.className = "form-group";
  const startLabel = document.createElement("label");
  startLabel.textContent = "Start *";
  const startInput = document.createElement("input");
  startInput.type = "time";
  startInput.value = session.startTime;
  startInput.required = true;
  startGroup.appendChild(startLabel);
  startGroup.appendChild(startInput);

  const endGroup = document.createElement("div");
  endGroup.className = "form-group";
  const endLabel = document.createElement("label");
  endLabel.textContent = "End *";
  const endInput = document.createElement("input");
  endInput.type = "time";
  endInput.value = session.endTime;
  endInput.required = true;
  endGroup.appendChild(endLabel);
  endGroup.appendChild(endInput);

  timeRow.appendChild(startGroup);
  timeRow.appendChild(endGroup);

  const topicGroup = document.createElement("div");
  topicGroup.className = "form-group";
  const topicLabel = document.createElement("label");
  topicLabel.textContent = "Study Topic *";
  const topicInput = document.createElement("input");
  topicInput.type = "text";
  topicInput.value = session.topic;
  topicInput.maxLength = 80;
  topicInput.required = true;
  topicGroup.appendChild(topicLabel);
  topicGroup.appendChild(topicInput);

  const errorEl = document.createElement("p");
  errorEl.className = "form-error";
  errorEl.hidden = true;

  const actions = document.createElement("div");
  actions.className = "edit-actions";

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "btn btn-secondary btn-sm";
  cancelBtn.textContent = "Cancel";
  cancelBtn.addEventListener("click", () => {
    editingSessionId = null;
    renderTimetable();
  });

  const saveBtn = document.createElement("button");
  saveBtn.type = "submit";
  saveBtn.className = "btn btn-primary btn-sm";
  saveBtn.textContent = "Save";

  actions.appendChild(cancelBtn);
  actions.appendChild(saveBtn);

  form.appendChild(dayGroup);
  form.appendChild(subjectGroup);
  form.appendChild(timeRow);
  form.appendChild(topicGroup);
  form.appendChild(errorEl);
  form.appendChild(actions);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const updatedSubject = subjectInput.value.trim();
    const updatedTopic = topicInput.value.trim();
    const updatedStart = startInput.value;
    const updatedEnd = endInput.value;

    if (!updatedSubject || !updatedTopic || !updatedStart || !updatedEnd) return;
    if (updatedEnd <= updatedStart) {
      errorEl.textContent = "End time must be after start time.";
      errorEl.hidden = false;
      return;
    }

    timetable = timetable.map((item) =>
      item.id === session.id
        ? {
            ...item,
            day: daySelect.value,
            subject: updatedSubject,
            startTime: updatedStart,
            endTime: updatedEnd,
            topic: updatedTopic,
          }
        : item
    );
    editingSessionId = null;
    saveTimetable();
    renderTimetable();
  });

  card.appendChild(form);
  return card;
}

function renderTimetable() {
  timetableGridEl.innerHTML = "";

  DAYS_OF_WEEK.forEach((dayName) => {
    const dayCol = document.createElement("div");
    dayCol.className = "day-column";
    dayCol.dataset.day = dayName;

    const daySessions = timetable
      .filter((item) => item.day === dayName)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    const header = document.createElement("div");
    header.className = "day-header";

    const dayTitle = document.createElement("span");
    dayTitle.textContent = dayName;

    const countBadge = document.createElement("span");
    countBadge.className = "day-count";
    countBadge.textContent = daySessions.length;

    header.appendChild(dayTitle);
    header.appendChild(countBadge);
    dayCol.appendChild(header);

    if (daySessions.length === 0) {
      const emptyEl = document.createElement("p");
      emptyEl.className = "day-empty";
      emptyEl.textContent = "No sessions scheduled";
      dayCol.appendChild(emptyEl);
    } else {
      daySessions.forEach((session) => {
        const card =
          session.id === editingSessionId
            ? createEditSessionCard(session)
            : createSessionCard(session);
        dayCol.appendChild(card);
      });
    }

    timetableGridEl.appendChild(dayCol);
  });
}

timetableForm.addEventListener("submit", (event) => {
  event.preventDefault();
  showTimetableError("");

  const day = ttDayInput.value;
  const subject = ttSubjectInput.value.trim();
  const startTime = ttStartInput.value;
  const endTime = ttEndInput.value;
  const topic = ttTopicInput.value.trim();

  if (!day || !subject || !startTime || !endTime || !topic) return;

  if (endTime <= startTime) {
    showTimetableError("End time must be after start time.");
    ttEndInput.focus();
    return;
  }

  timetable.push({
    id: createId(),
    day,
    subject,
    startTime,
    endTime,
    topic,
  });

  saveTimetable();
  renderTimetable();
  timetableForm.reset();
  ttDayInput.value = day;
  ttSubjectInput.focus();
});

/* ==========================================
   FEATURE 5: Backup & Restore (JSON)
   ========================================== */

function setBackupStatus(message, type = "info") {
  if (!message) {
    backupStatusEl.hidden = true;
    backupStatusEl.textContent = "";
    backupStatusEl.className = "status-banner";
    return;
  }

  backupStatusEl.textContent = message;
  backupStatusEl.className = "status-banner";
  if (type === "success") {
    backupStatusEl.classList.add("status-banner--success");
  } else if (type === "error") {
    backupStatusEl.classList.add("status-banner--error");
  }
  backupStatusEl.hidden = false;
}

function isValidDateString(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isValidTimeString(value) {
  return typeof value === "string" && /^\d{2}:\d{2}$/.test(value);
}

function validateBackupData(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return null;
  }

  if (
    !Array.isArray(data.tasks) ||
    !Array.isArray(data.exams) ||
    !Array.isArray(data.timetable)
  ) {
    return null;
  }

  const validPriorities = ["low", "medium", "high"];

  for (const task of data.tasks) {
    if (!task || typeof task !== "object") return null;
    if (typeof task.title !== "string" || !task.title.trim()) return null;
    if (task.priority && !validPriorities.includes(task.priority)) return null;
    if (task.dueDate && !isValidDateString(task.dueDate)) return null;
  }

  for (const exam of data.exams) {
    if (!exam || typeof exam !== "object") return null;
    if (typeof exam.name !== "string" || !exam.name.trim()) return null;
    if (typeof exam.subject !== "string" || !exam.subject.trim()) return null;
    if (!isValidDateString(exam.date)) return null;
  }

  for (const session of data.timetable) {
    if (!session || typeof session !== "object") return null;
    if (!DAYS_OF_WEEK.includes(session.day)) return null;
    if (typeof session.subject !== "string" || !session.subject.trim()) return null;
    if (typeof session.topic !== "string" || !session.topic.trim()) return null;
    if (!isValidTimeString(session.startTime) || !isValidTimeString(session.endTime)) {
      return null;
    }
    if (session.endTime <= session.startTime) return null;
  }

  return {
    tasks: data.tasks.map((task) => ({
      id: typeof task.id === "string" && task.id ? task.id : createId(),
      title: task.title.trim(),
      subject: typeof task.subject === "string" ? task.subject.trim() : "",
      dueDate: typeof task.dueDate === "string" ? task.dueDate : "",
      priority: validPriorities.includes(task.priority) ? task.priority : "medium",
      notes: typeof task.notes === "string" ? task.notes.trim() : "",
      completed: Boolean(task.completed),
      createdAt: isValidDateString(task.createdAt) ? task.createdAt : getTodayISO(),
      completedAt: isValidDateString(task.completedAt) ? task.completedAt : null,
    })),
    exams: data.exams.map((exam) => ({
      id: typeof exam.id === "string" && exam.id ? exam.id : createId(),
      name: exam.name.trim(),
      subject: exam.subject.trim(),
      date: exam.date,
    })),
    timetable: data.timetable.map((session) => ({
      id: typeof session.id === "string" && session.id ? session.id : createId(),
      day: session.day,
      subject: session.subject.trim(),
      startTime: session.startTime,
      endTime: session.endTime,
      topic: session.topic.trim(),
    })),
  };
}

exportBtn.addEventListener("click", () => {
  const backupPayload = {
    app: "StudyFlow",
    version: 1,
    exportedAt: new Date().toISOString(),
    tasks,
    exams,
    timetable,
  };

  const jsonString = JSON.stringify(backupPayload, null, 2);
  const blob = new Blob([jsonString], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `studyflow-backup-${getTodayISO()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  setBackupStatus(
    `Exported ${tasks.length} task(s), ${exams.length} exam(s), and ${timetable.length} timetable session(s).`,
    "success"
  );
});

importBtn.addEventListener("click", () => {
  importFileInput.value = "";
  importFileInput.click();
});

importFileInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const validated = validateBackupData(parsed);

      if (!validated) {
        pendingImportData = null;
        importConfirmBox.hidden = true;
        setBackupStatus(
          "Invalid backup file format. Your existing data was preserved.",
          "error"
        );
        return;
      }

      pendingImportData = validated;
      importConfirmText.textContent = `Replace existing data with ${validated.tasks.length} task(s), ${validated.exams.length} exam(s), and ${validated.timetable.length} timetable session(s)?`;
      importConfirmBox.hidden = false;
      setBackupStatus("");
    } catch (error) {
      pendingImportData = null;
      importConfirmBox.hidden = true;
      setBackupStatus(
        "Could not read JSON file. Please choose a valid StudyFlow backup.",
        "error"
      );
    }
  };
  reader.readAsText(file);
});

confirmImportBtn.addEventListener("click", () => {
  if (!pendingImportData) return;

  tasks = pendingImportData.tasks;
  exams = pendingImportData.exams;
  timetable = pendingImportData.timetable;
  pendingImportData = null;

  editingTaskId = null;
  editingExamId = null;
  editingSessionId = null;

  saveTasks();
  saveExams();
  saveTimetable();

  renderTasks();
  renderExams();
  renderTimetable();

  importConfirmBox.hidden = true;
  setBackupStatus(
    `Backup restored: ${tasks.length} task(s), ${exams.length} exam(s), and ${timetable.length} timetable session(s) loaded.`,
    "success"
  );
});

cancelImportBtn.addEventListener("click", () => {
  pendingImportData = null;
  importConfirmBox.hidden = true;
  setBackupStatus("Import cancelled. Your existing data was preserved.");
});

// Initialize the app on page load
loadTheme();
showTodayDate();
updateTimerUI();
renderTasks();
renderExams();
renderTimetable();
