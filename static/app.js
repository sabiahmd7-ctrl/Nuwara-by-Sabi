
// STUDYFLOW - MAIN JAVASCRIPT

document.addEventListener("DOMContentLoaded", () => {
  const get = (id) => document.getElementById(id);

  // STORAGE
  let tasks = JSON.parse(localStorage.getItem("sf_tasks") || "[]");
  let notes = JSON.parse(localStorage.getItem("sf_notes") || "[]");

  function saveTasks() {
    localStorage.setItem("sf_tasks", JSON.stringify(tasks));
  }

  function saveNotes() {
    localStorage.setItem("sf_notes", JSON.stringify(notes));
  }

  // NAVIGATION
  document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", () => {
      const page = button.dataset.page;

      document.querySelectorAll(".page").forEach(p => {
        p.classList.remove("active");
      });

      const target = get(page);
      if (target) target.classList.add("active");

      document.querySelectorAll("[data-page]").forEach(b => {
        b.classList.remove("active");
      });

      button.classList.add("active");
    });
  });

  // TASKS
  function renderTasks() {
    const list = get("taskList");
    if (!list) return;

    list.innerHTML = "";

    tasks.forEach((task, index) => {
      const item = document.createElement("div");
      item.className = "task-item";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = task.done;

      checkbox.addEventListener("change", () => {
        tasks[index].done = checkbox.checked;
        saveTasks();
        renderTasks();
      });

      const label = document.createElement("span");
      label.textContent = task.name;
      if (task.done) label.style.textDecoration = "line-through";

      const remove = document.createElement("button");
      remove.textContent = "Delete";
      remove.addEventListener("click", () => {
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
      });

      item.append(checkbox, label, remove);
      list.appendChild(item);
    });

    const count = get("taskCount");
    if (count) {
      count.textContent = tasks.filter(t => t.done).length +
        " / " + tasks.length;
    }
  }

  const addTask = get("addTask");
  if (addTask) {
    addTask.addEventListener("click", () => {
      const input = get("taskInput");
      if (!input || !input.value.trim()) return;

      tasks.push({
        name: input.value.trim(),
        done: false
      });

      input.value = "";
      saveTasks();
      renderTasks();
    });
  }

  // NOTES
  function renderNotes() {
    const list = get("notesList");
    if (!list) return;

    list.innerHTML = "";

    notes.forEach((note, index) => {
      const card = document.createElement("div");
      card.className = "note-card";

      const heading = document.createElement("h3");
      heading.textContent = note.title;

      const content = document.createElement("p");
      content.textContent = note.content;

      const remove = document.createElement("button");
      remove.textContent = "Delete";
      remove.addEventListener("click", () => {
        notes.splice(index, 1);
        saveNotes();
        renderNotes();
      });

      card.append(heading, content, remove);
      list.appendChild(card);
    });
  }

  const addNote = get("addNote");
  if (addNote) {
    addNote.addEventListener("click", () => {
      const title = get("noteTitle");
      const content = get("noteContent");

      if (!title?.value.trim() || !content?.value.trim()) return;

      notes.push({
        title: title.value.trim(),
        content: content.value.trim()
      });

      title.value = "";
      content.value = "";

      saveNotes();
      renderNotes();
    });
  }

  // FOCUS TIMER
  let remaining = 25 * 60;
  let timer = null;

  function updateTimer() {
    const display = get("timerDisplay");
    if (!display) return;

    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;

    display.textContent =
      String(minutes).padStart(2, "0") + ":" +
      String(seconds).padStart(2, "0");
  }

  const startTimer = get("startTimer");
  const pauseTimer = get("pauseTimer");
  const resetTimer = get("resetTimer");

  if (startTimer) {
    startTimer.addEventListener("click", () => {
      if (timer !== null) return;

      timer = setInterval(() => {
        if (remaining > 0) {
          remaining--;
          updateTimer();
        } else {
          clearInterval(timer);
          timer = null;
          alert("Focus session completed! Great work!");
        }
      }, 1000);
    });
  }

  if (pauseTimer) {
    pauseTimer.addEventListener("click", () => {
      clearInterval(timer);
      timer = null;
    });
  }

  if (resetTimer) {
    resetTimer.addEventListener("click", () => {
      clearInterval(timer);
      timer = null;
      remaining = 25 * 60;
      updateTimer();
    });
  }

  // PROGRESS
  function updateProgress() {
    const completed = tasks.filter(t => t.done).length;
    const total = tasks.length;

    const progress = get("progressText");
    if (progress) {
      progress.textContent = total
        ? Math.round(completed / total * 100) + "%"
        : "0%";
    }
  }

  // INITIALIZE
  renderTasks();
  renderNotes();
  updateTimer();
  updateProgress();
});

