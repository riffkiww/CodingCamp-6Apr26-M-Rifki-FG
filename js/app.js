const STORAGE_KEYS = {
  theme: "dashboard_theme",
  name: "dashboard_name",
  todos: "dashboard_todos",
  links: "dashboard_links"
};

const Storage = {
  get(key, fallbackValue) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallbackValue;
    } catch {
      return fallbackValue;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

const ThemeManager = {
  currentTheme: "light",

  apply(theme) {
    this.currentTheme = theme === "dark" ? "dark" : "light";
    document.body.setAttribute("data-theme", this.currentTheme);
    Storage.set(STORAGE_KEYS.theme, this.currentTheme);

    const toggleBtn = document.getElementById("theme-toggle-btn");
    toggleBtn.textContent = this.currentTheme === "dark" ? "Light Mode" : "Dark Mode";
  },

  init() {
    const saved = Storage.get(STORAGE_KEYS.theme, "light");
    this.apply(saved);

    document.getElementById("theme-toggle-btn").addEventListener("click", () => {
      const next = this.currentTheme === "light" ? "dark" : "light";
      this.apply(next);
    });
  }
};

const GreetingWidget = {
  name: "",

  getPeriodGreeting(hours) {
    if (hours >= 5 && hours < 12) return "Selamat pagi";
    if (hours >= 12 && hours < 15) return "Selamat siang";
    if (hours >= 15 && hours < 19) return "Selamat sore";
    return "Selamat malam";
  },

  renderGreeting(hours) {
    const base = this.getPeriodGreeting(hours);
    const text = this.name ? `${base}, ${this.name}!` : `${base}!`;
    document.getElementById("greeting-text").textContent = text;
  },

  tick() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");

    document.getElementById("clock").textContent = `${String(hours).padStart(2, "0")}:${minutes}:${seconds}`;
    document.getElementById("date-display").textContent = now.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });

    this.renderGreeting(hours);
  },

  saveName() {
    const input = document.getElementById("name-input");
    const trimmed = input.value.trim();
    this.name = trimmed;
    Storage.set(STORAGE_KEYS.name, this.name);
    this.tick();
  },

  init() {
    this.name = Storage.get(STORAGE_KEYS.name, "");

    const nameInput = document.getElementById("name-input");
    nameInput.value = this.name;

    document.getElementById("save-name-btn").addEventListener("click", () => this.saveName());
    nameInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        this.saveName();
      }
    });

    this.tick();
    setInterval(() => this.tick(), 1000);
  }
};

const FocusTimer = {
  totalSeconds: 25 * 60,
  remainingSeconds: 25 * 60,
  intervalId: null,

  render() {
    const mins = Math.floor(this.remainingSeconds / 60);
    const secs = this.remainingSeconds % 60;
    document.getElementById("timer-display").textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  },

  updateButtons(isRunning) {
    document.getElementById("btn-start").disabled = isRunning;
    document.getElementById("btn-stop").disabled = !isRunning;
  },

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.updateButtons(false);
  },

  onDone() {
    this.stop();
    const display = document.getElementById("timer-display");
    display.classList.add("timer-done");
  },

  tick() {
    if (this.remainingSeconds <= 0) {
      this.onDone();
      return;
    }

    this.remainingSeconds -= 1;
    this.render();

    if (this.remainingSeconds === 0) {
      this.onDone();
    }
  },

  start() {
    if (this.intervalId) return;
    document.getElementById("timer-display").classList.remove("timer-done");
    this.intervalId = setInterval(() => this.tick(), 1000);
    this.updateButtons(true);
  },

  reset() {
    this.stop();
    this.remainingSeconds = this.totalSeconds;
    document.getElementById("timer-display").classList.remove("timer-done");
    this.render();
  },

  init() {
    this.render();
    this.updateButtons(false);

    document.getElementById("btn-start").addEventListener("click", () => this.start());
    document.getElementById("btn-stop").addEventListener("click", () => this.stop());
    document.getElementById("btn-reset").addEventListener("click", () => this.reset());
  }
};

const TodoList = {
  tasks: [],

  normalize(value) {
    return value.trim().toLowerCase();
  },

  save() {
    Storage.set(STORAGE_KEYS.todos, this.tasks);
  },

  setMessage(message) {
    document.getElementById("todo-message").textContent = message;
  },

  isDuplicate(text, excludeId = null) {
    const normalized = this.normalize(text);
    return this.tasks.some((task) => task.id !== excludeId && this.normalize(task.text) === normalized);
  },

  addTask(text) {
    const trimmed = text.trim();
    if (!trimmed) {
      this.setMessage("Task tidak boleh kosong.");
      return;
    }

    if (this.isDuplicate(trimmed)) {
      this.setMessage("Task yang sama sudah ada.");
      return;
    }

    this.tasks.push({
      id: crypto.randomUUID(),
      text: trimmed,
      done: false
    });

    this.setMessage("");
    this.save();
    this.render();
    document.getElementById("todo-input").value = "";
  },

  toggleTask(id) {
    this.tasks = this.tasks.map((task) =>
      task.id === id ? { ...task, done: !task.done } : task
    );
    this.save();
    this.render();
  },

  deleteTask(id) {
    this.tasks = this.tasks.filter((task) => task.id !== id);
    this.save();
    this.render();
  },

  editTask(id, newText) {
    const trimmed = newText.trim();
    if (!trimmed) {
      this.setMessage("Task edit tidak boleh kosong.");
      this.render();
      return;
    }

    if (this.isDuplicate(trimmed, id)) {
      this.setMessage("Task yang sama sudah ada.");
      this.render();
      return;
    }

    this.tasks = this.tasks.map((task) =>
      task.id === id ? { ...task, text: trimmed } : task
    );

    this.setMessage("");
    this.save();
    this.render();
  },

  render() {
    const list = document.getElementById("todo-list");
    list.innerHTML = "";

    this.tasks.forEach((task) => {
      const item = document.createElement("li");
      item.className = `todo-item${task.done ? " done" : ""}`;

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.textContent = task.done ? "Undo" : "Done";
      toggleBtn.addEventListener("click", () => this.toggleTask(task.id));

      const text = document.createElement("span");
      text.className = "todo-text";
      text.textContent = task.text;

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => {
        const input = document.createElement("input");
        input.type = "text";
        input.className = "todo-edit-input";
        input.value = task.text;
        text.replaceWith(input);
        input.focus();

        const finishEdit = () => this.editTask(task.id, input.value);
        input.addEventListener("blur", finishEdit, { once: true });
        input.addEventListener("keydown", (event) => {
          if (event.key === "Enter") finishEdit();
          if (event.key === "Escape") this.render();
        });
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.textContent = "Hapus";
      deleteBtn.className = "danger-btn";
      deleteBtn.addEventListener("click", () => this.deleteTask(task.id));

      item.append(toggleBtn, text, editBtn, deleteBtn);
      list.appendChild(item);
    });
  },

  init() {
    this.tasks = Storage.get(STORAGE_KEYS.todos, []);
    this.render();

    const input = document.getElementById("todo-input");
    document.getElementById("todo-add-btn").addEventListener("click", () => this.addTask(input.value));

    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        this.addTask(input.value);
      }
    });
  }
};

const QuickLinks = {
  links: [],

  save() {
    Storage.set(STORAGE_KEYS.links, this.links);
  },

  setMessage(message) {
    document.getElementById("link-message").textContent = message;
  },

  normalizeUrl(urlText) {
    const withProtocol = /^https?:\/\//i.test(urlText) ? urlText : `https://${urlText}`;
    return new URL(withProtocol).toString();
  },

  addLink(label, url) {
    const cleanLabel = label.trim();
    const cleanUrl = url.trim();

    if (!cleanLabel || !cleanUrl) {
      this.setMessage("Nama link dan URL wajib diisi.");
      return;
    }

    let normalized;
    try {
      normalized = this.normalizeUrl(cleanUrl);
    } catch {
      this.setMessage("Format URL tidak valid.");
      return;
    }

    this.links.push({ id: crypto.randomUUID(), label: cleanLabel, url: normalized });
    this.save();
    this.render();

    this.setMessage("");
    document.getElementById("link-label-input").value = "";
    document.getElementById("link-url-input").value = "";
  },

  deleteLink(id) {
    this.links = this.links.filter((link) => link.id !== id);
    this.save();
    this.render();
  },

  render() {
    const container = document.getElementById("links-container");
    container.innerHTML = "";

    this.links.forEach((link) => {
      const chip = document.createElement("div");
      chip.className = "link-chip";

      const anchor = document.createElement("a");
      anchor.href = link.url;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      anchor.className = "quick-link-btn";
      anchor.textContent = link.label;

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.textContent = "Hapus";
      deleteBtn.className = "danger-btn";
      deleteBtn.addEventListener("click", () => this.deleteLink(link.id));

      chip.append(anchor, deleteBtn);
      container.appendChild(chip);
    });
  },

  init() {
    this.links = Storage.get(STORAGE_KEYS.links, []);
    this.render();

    const labelInput = document.getElementById("link-label-input");
    const urlInput = document.getElementById("link-url-input");

    document.getElementById("link-add-btn").addEventListener("click", () => {
      this.addLink(labelInput.value, urlInput.value);
    });
  }
};

document.addEventListener("DOMContentLoaded", () => {
  ThemeManager.init();
  GreetingWidget.init();
  FocusTimer.init();
  TodoList.init();
  QuickLinks.init();
});
