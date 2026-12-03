const STORAGE_KEY = 'dailyTasks';

const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const taskCount = document.getElementById('task-count');
const allCount = document.getElementById('all-count');
const activeCount = document.getElementById('active-count');
const completedCount = document.getElementById('completed-count');
const remainingText = document.getElementById('remaining-text');
const clearCompletedButton = document.getElementById('clear-completed');
const filterButtons = document.querySelectorAll('.filter');

let tasks = loadTasks();
let currentFilter = 'all';

function loadTasks() {
  const savedTasks = localStorage.getItem(STORAGE_KEY);

  if (!savedTasks) return [];

  try {
    const parsedTasks = JSON.parse(savedTasks);
    return Array.isArray(parsedTasks) ? parsedTasks : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function addTask(taskText) {
  const newTask = {
    id: Date.now(),
    text: taskText,
    completed: false
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
}

function toggleTask(taskId) {
  tasks = tasks.map(task => {
    if (task.id === taskId) {
      return { ...task, completed: !task.completed };
    }
    return task;
  });

  saveTasks();
  renderTasks();
}

function deleteTask(taskId) {
  tasks = tasks.filter(task => task.id !== taskId);
  saveTasks();
  renderTasks();
}

function clearCompletedTasks() {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  renderTasks();
}

function getVisibleTasks() {
  if (currentFilter === 'active') {
    return tasks.filter(task => !task.completed);
  }

  if (currentFilter === 'completed') {
    return tasks.filter(task => task.completed);
  }

  return tasks;
}

function renderTasks() {
  const visibleTasks = getVisibleTasks();
  const completedTotal = tasks.filter(task => task.completed).length;
  const activeTotal = tasks.length - completedTotal;

  taskList.innerHTML = '';

  visibleTasks.forEach(task => {
    const listItem = document.createElement('li');
    listItem.className = `task-item${task.completed ? ' completed' : ''}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-check';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', `Mark "${task.text}" as ${task.completed ? 'incomplete' : 'complete'}`);
    checkbox.addEventListener('change', () => toggleTask(task.id));

    const text = document.createElement('span');
    text.className = 'task-text';
    text.textContent = task.text;

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '×';
    deleteButton.setAttribute('aria-label', `Delete "${task.text}"`);
    deleteButton.addEventListener('click', () => deleteTask(task.id));

    listItem.append(checkbox, text, deleteButton);
    taskList.appendChild(listItem);
  });

  const hasVisibleTasks = visibleTasks.length > 0;
  emptyState.hidden = hasVisibleTasks;
  taskList.hidden = !hasVisibleTasks;

  taskCount.textContent = tasks.length;
  allCount.textContent = tasks.length;
  activeCount.textContent = activeTotal;
  completedCount.textContent = completedTotal;
  remainingText.textContent = activeTotal === 0
    ? 'You’re all caught up.'
    : `${activeTotal} task${activeTotal === 1 ? '' : 's'} left to complete`;

  clearCompletedButton.disabled = completedTotal === 0;
  clearCompletedButton.style.opacity = completedTotal === 0 ? '0.45' : '1';
}

taskForm.addEventListener('submit', event => {
  event.preventDefault();

  const taskText = taskInput.value.trim();
  if (!taskText) return;

  addTask(taskText);
  taskInput.value = '';
  taskInput.focus();
});

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;

    filterButtons.forEach(filterButton => {
      filterButton.classList.toggle('active', filterButton === button);
    });

    renderTasks();
  });
});

clearCompletedButton.addEventListener('click', clearCompletedTasks);

document.getElementById('today').textContent = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric'
}).format(new Date());

renderTasks();
