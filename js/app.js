// app logic — implemented in tasks 2–10

const Storage = {
  get(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // silently swallow errors
    }
  }
};

const GreetingWidget = {
  tick() {
    const now = new Date();
    const h = now.getHours();
    const m = now.getMinutes();

    const time = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    const date = now.toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
    });

    let greeting;
    if (h >= 5 && h <= 11)       greeting = 'Good morning';
    else if (h >= 12 && h <= 17) greeting = 'Good afternoon';
    else if (h >= 18 && h <= 21) greeting = 'Good evening';
    else                          greeting = 'Good night';

    document.getElementById('clock').textContent = time;
    document.getElementById('date-display').textContent = date;
    document.getElementById('greeting').textContent = greeting;
  },

  init() {
    this.tick();
    setInterval(() => this.tick(), 1000);
  }
};

const TodoList = {
  tasks: [],

  save() {
    Storage.set('todos', this.tasks);
  },

  render() {
    const list = document.getElementById('todo-list');
    list.innerHTML = '';
    this.tasks.forEach(task => {
      const li = document.createElement('li');
      if (task.done) li.classList.add('task-done');

      const toggleBtn = document.createElement('button');
      toggleBtn.textContent = task.done ? '✓' : '○';
      toggleBtn.setAttribute('aria-label', task.done ? 'Mark incomplete' : 'Mark complete');
      toggleBtn.addEventListener('click', () => this.toggleTask(task.id));

      const span = document.createElement('span');
      span.className = 'task-text';
      span.textContent = task.text;

      const editBtn = document.createElement('button');
      editBtn.textContent = 'Edit';
      editBtn.setAttribute('aria-label', 'Edit task');
      editBtn.addEventListener('click', () => this.startEdit(task.id));

      const deleteBtn = document.createElement('button');
      deleteBtn.textContent = 'Delete';
      deleteBtn.setAttribute('aria-label', 'Delete task');
      deleteBtn.addEventListener('click', () => this.deleteTask(task.id));

      li.append(toggleBtn, span, editBtn, deleteBtn);
      list.appendChild(li);
    });
  },

  addTask(text) {
    const trimmed = text.trim();
    if (!trimmed) {
      document.getElementById('todo-input').focus();
      return;
    }
    this.tasks.push({ id: Date.now().toString(), text: trimmed, done: false });
    this.save();
    this.render();
    document.getElementById('todo-input').value = '';
  },

  deleteTask(id) {
    this.tasks = this.tasks.filter(t => t.id !== id);
    this.save();
    this.render();
  },

  toggleTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) task.done = !task.done;
    this.save();
    this.render();
  },

  startEdit(id) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return;
    const list = document.getElementById('todo-list');
    const li = [...list.children].find(el => {
      const deleteBtn = el.querySelector('button[aria-label="Delete task"]');
      return deleteBtn && el.querySelector('.task-text')?.textContent === task.text;
    });
    if (!li) return;
    const span = li.querySelector('.task-text');
    const input = document.createElement('input');
    input.type = 'text';
    input.value = task.text;
    input.className = 'task-edit-input';
    span.replaceWith(input);
    input.focus();
    input.addEventListener('blur', () => this.confirmEdit(id, input.value));
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') input.blur();
      if (e.key === 'Escape') { input.value = task.text; input.blur(); }
    });
  },

  confirmEdit(id, value) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return;
    const trimmed = value.trim();
    if (trimmed) task.text = trimmed;
    this.save();
    this.render();
  },

  init() {
    this.tasks = Storage.get('todos') ?? [];
    this.render();
    const addBtn = document.getElementById('todo-add-btn');
    const input = document.getElementById('todo-input');
    addBtn.addEventListener('click', () => this.addTask(input.value));
    input.addEventListener('keypress', e => {
      if (e.key === 'Enter') this.addTask(input.value);
    });
  }
};

const FocusTimer = {
  remaining: 1500,
  intervalId: null,

  render() {
    const mins = Math.floor(this.remaining / 60);
    const secs = this.remaining % 60;
    document.getElementById('timer-display').textContent =
      `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  },

  tick() {
    this.remaining -= 1;
    this.render();
    if (this.remaining === 0) this.onComplete();
  },

  start() {
    this.intervalId = setInterval(() => this.tick(), 1000);
    document.getElementById('btn-start').disabled = true;
    document.getElementById('btn-stop').disabled = false;
  },

  stop() {
    clearInterval(this.intervalId);
    this.intervalId = null;
    document.getElementById('btn-start').disabled = false;
    document.getElementById('btn-stop').disabled = true;
  },

  reset() {
    this.stop();
    this.remaining = 1500;
    this.render();
    document.getElementById('timer-display').classList.remove('timer-done');
  },

  onComplete() {
    this.stop();
    document.getElementById('timer-display').classList.add('timer-done');
  },

  init() {
    this.render();
    document.getElementById('btn-stop').disabled = true;
    document.getElementById('btn-start').addEventListener('click', () => this.start());
    document.getElementById('btn-stop').addEventListener('click', () => this.stop());
    document.getElementById('btn-reset').addEventListener('click', () => this.reset());
  }
};

const QuickLinks = {
  links: [],

  save() {
    Storage.set('links', this.links);
  },

  render() {
    const container = document.getElementById('links-container');
    container.innerHTML = '';
    this.links.forEach(link => {
      const a = document.createElement('a');
      a.href = link.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = link.label;
      a.className = 'quick-link-btn';

      const deleteBtn = document.createElement('button');
      deleteBtn.textContent = '✕';
      deleteBtn.setAttribute('aria-label', `Delete ${link.label}`);
      deleteBtn.className = 'link-delete-btn';
      deleteBtn.addEventListener('click', () => this.deleteLink(link.id));

      const wrapper = document.createElement('div');
      wrapper.className = 'link-item';
      wrapper.append(a, deleteBtn);
      container.appendChild(wrapper);
    });
    document.getElementById('link-validation-msg').hidden = true;
  },

  addLink(label, url) {
    const trimLabel = label.trim();
    const trimUrl = url.trim();
    if (!trimLabel || !trimUrl) {
      document.getElementById('link-validation-msg').hidden = false;
      return;
    }
    this.links.push({ id: Date.now().toString(), label: trimLabel, url: trimUrl });
    this.save();
    this.render();
    document.getElementById('link-label-input').value = '';
    document.getElementById('link-url-input').value = '';
  },

  deleteLink(id) {
    this.links = this.links.filter(l => l.id !== id);
    this.save();
    this.render();
  },

  init() {
    this.links = Storage.get('links') ?? [];
    this.render();
    document.getElementById('link-add-btn').addEventListener('click', () => {
      const label = document.getElementById('link-label-input').value;
      const url = document.getElementById('link-url-input').value;
      this.addLink(label, url);
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  GreetingWidget.init();
  FocusTimer.init();
  TodoList.init();
  QuickLinks.init();
});
