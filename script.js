// نموذج المهمة: { id, title, priority, status }
// حالات: "todo", "doing", "done"

const taskInput = document.getElementById('taskInput');
const prioritySelect = document.getElementById('prioritySelect');
const addBtn = document.getElementById('addBtn');
const clearAllBtn = document.getElementById('clearAllBtn');

const todoListEl = document.getElementById('todoList');
const doingListEl = document.getElementById('doingList');
const doneListEl = document.getElementById('doneList');

const countTodo = document.getElementById('count-todo');
const countDoing = document.getElementById('count-doing');
const countDone = document.getElementById('count-done');

const template = document.getElementById('taskTemplate');

let tasks = [];

// Utilities
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2,7);
}

function saveTasks() {
  localStorage.setItem('todo_tasks_v1', JSON.stringify(tasks));
}

function loadTasks() {
  const raw = localStorage.getItem('todo_tasks_v1');
  if (raw) {
    try {
      tasks = JSON.parse(raw);
    } catch (e) {
      tasks = [];
      console.error('Failed to parse tasks from localStorage', e);
    }
  } else {
    tasks = [];
  }
}

// Create
function createTask(title, priority) {
  const task = {
    id: uid(),
    title: title.trim(),
    priority,
    status: 'todo'
  };
  tasks.unshift(task); // add to top of todo
  saveTasks();
  displayTasks();
}

// Delete single
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  displayTasks();
}

// Move task: direction 'forward' or 'back'
function moveTask(id, direction) {
  const t = tasks.find(x => x.id === id);
  if (!t) return;
  const order = ['todo','doing','done'];
  let idx = order.indexOf(t.status);
  if (direction === 'forward' && idx < order.length - 1) idx++;
  if (direction === 'back' && idx > 0) idx--;
  t.status = order[idx];
  saveTasks();
  displayTasks();
}

// Render
function createTaskElement(task) {
  const node = template.content.cloneNode(true);
  const wrapper = node.querySelector('.task');
  const titleEl = node.querySelector('.task-title');
  const prEl = node.querySelector('.task-priority');
  const btnLeft = node.querySelector('.move-left');
  const btnRight = node.querySelector('.move-right');
  const btnDelete = node.querySelector('.done');

  titleEl.textContent = task.title;
  prEl.textContent = task.priority === 'high' ? 'قصوى' : task.priority === 'medium' ? 'متوسطة' : 'منخفضة';
  prEl.classList.add(task.priority);

  btnLeft.addEventListener('click', () => moveTask(task.id, 'back'));
  btnRight.addEventListener('click', () => moveTask(task.id, 'forward'));
  btnDelete.addEventListener('click', () => {
    if (confirm('هل تريد حذف هذه المهمة؟')) deleteTask(task.id);
  });

  return node;
}

function displayTasks() {
  // clear lists
  todoListEl.innerHTML = '';
  doingListEl.innerHTML = '';
  doneListEl.innerHTML = '';

  const todo = tasks.filter(t => t.status === 'todo');
  const doing = tasks.filter(t => t.status === 'doing');
  const done = tasks.filter(t => t.status === 'done');

  // append
  todo.forEach(t => todoListEl.appendChild(createTaskElement(t)));
  doing.forEach(t => doingListEl.appendChild(createTaskElement(t)));
  done.forEach(t => doneListEl.appendChild(createTaskElement(t)));

  // counts
  countTodo.textContent = todo.length;
  countDoing.textContent = doing.length;
  countDone.textContent = done.length;
}

// Events
addBtn.addEventListener('click', () => {
  const title = taskInput.value;
  const priority = prioritySelect.value;
  if (!title.trim()) {
    alert('الرجاء كتابة عنوان المهمة.');
    return;
  }
  createTask(title, priority);
  taskInput.value = '';
  taskInput.focus();
});

taskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addBtn.click();
});

clearAllBtn.addEventListener('click', () => {
  if (!tasks.length) return;
  if (confirm('هل أنت متأكد من حذف كل المهام؟')) {
    tasks = [];
    saveTasks();
    displayTasks();
  }
});

// Initialize
loadTasks();
displayTasks();
