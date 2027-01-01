
document.addEventListener("DOMContentLoaded", () => {
  const $ = id => document.getElementById(id);

  // STORAGE
  let tasks = JSON.parse(localStorage.getItem("sf_tasks") || "[]");
  let notes = JSON.parse(localStorage.getItem("sf_notes") || "[]");
  let plans = JSON.parse(localStorage.getItem("sf_plans") || "[]");

  const save = () => {
    localStorage.setItem("sf_tasks", JSON.stringify(tasks));
    localStorage.setItem("sf_notes", JSON.stringify(notes));
    localStorage.setItem("sf_plans", JSON.stringify(plans));
  };

  // NAVIGATION
  function showPage(name) {
    document.querySelectorAll(".page").forEach(page => {
      page.classList.remove("active", "active-page");
    });

    const target = $("page-" + name);
    if (target) target.classList.add("active", "active-page");

    document.querySelectorAll("[data-page]").forEach(button => {
      button.classList.toggle("active", button.dataset.page === name);
    });

    const labels = {
      dashboard: "Overview",
      tasks: "My tasks",
      planner: "Study planner",
      notes: "My notes",
      focus: "Focus room"
    };

    $("crumb").textContent = labels[name] || "Overview";
  }

  document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", () => showPage(button.dataset.page));
  });

  document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => showPage(button.dataset.go));
  });

  // DATE
  $("todayDate").textContent = new Date().toLocaleDateString(
    "en-IN", { day: "numeric", month: "short", year: "numeric" }
  );

  // TASKS
  let filter = "all";

  function renderTasks() {
    const list = $("taskList");
    const dashboard = $("dashboardTasks");

    list.innerHTML = "";
    dashboard.innerHTML = "";

    const visible = tasks.filter(task =>
      filter === "all" ||
      (filter === "active" && !task.done) ||
      (filter === "done" && task.done)
    );

    visible.forEach(task => {
      const item = document.createElement("div");
      item.className = "task-item";

      const check = document.createElement("input");
      check.type = "checkbox";
      check.checked = task.done;
      check.addEventListener("change", () => {
        task.done = check.checked;
        save();
        refresh();
      });

      const text = document.createElement("span");
      text.textContent = task.name + " · " + task.subject;
      if (task.done) text.style.textDecoration = "line-through";

      const remove = document.createElement("button");
      remove.textContent = "Delete";
      remove.addEventListener("click", () => {
        tasks = tasks.filter(t => t !== task);
        save();
        refresh();
      });

      item.append(check, text, remove);
      list.appendChild(item);
    });

    tasks.filter(t => !t.done).slice(0, 4).forEach(task => {
      const item = document.createElement("div");
      item.className = "task-item";
      item.textContent = "○ " + task.name;
      dashboard.appendChild(item);
    });

    if (!dashboard.children.length) {
      dashboard.textContent = "You're all caught up. Add a task to get started ✨";
    }

    $("taskCountLabel").textContent = tasks.length + " tasks";
    $("taskNavCount").textContent = tasks.filter(t => !t.done).length;
    $("statDone").textContent = tasks.filter(t => t.done).length;
    $("statTotal").textContent = tasks.length;
  }

  $("taskForm").addEventListener("submit", event => {
    event.preventDefault();

    const name = $("taskInput").value.trim();
    if (!name) return;

    tasks.push({
      name,
      subject: $("taskSubject").value,
      done: false
    });

    $("taskInput").value = "";
    save();
    refresh();
  });

  document.querySelectorAll("[data-filter]").forEach(button => {
    button.addEventListener("click", () => {
      filter = button.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach(b =>
        b.classList.toggle("active", b === button)
      );
      renderTasks();
    });
  });

  // NOTES
  function renderNotes() {
    const list = $("notesList");
    list.innerHTML = "";

    notes.forEach(note => {
      const card = document.createElement("article");
      card.className = "note-card";

      const title = document.createElement("h3");
      title.textContent = note.title;

      const body = document.createElement("p");
      body.textContent = note.content;

      const remove = document.createElement("button");
      remove.textContent = "Delete";
      remove.addEventListener("click", () => {
        notes = notes.filter(n => n !== note);
        save();
        refresh();
      });

      card.append(title, body, remove);
      list.appendChild(card);
    });

    $("statNotes").textContent = notes.length;
  }

  $("noteForm").addEventListener("submit", event => {
    event.preventDefault();

    const title = $("noteTitle").value.trim();
    const content = $("noteBody").value.trim();

    if (!title || !content) return;

    notes.push({ title, content });
    $("noteForm").reset();
    save();
    refresh();
  });

  // STUDY PLANNER
  function renderPlans() {
    const list = $("plannerList");
    list.innerHTML = "";

    plans.forEach(plan => {
      const item = document.createElement("div");
      item.className = "planner-item";
      item.textContent = plan.day + " · " + plan.time + " · " + plan.subject;

      const remove = document.createElement("button");
      remove.textContent = "Delete";
      remove.addEventListener("click", () => {
        plans = plans.filter(p => p !== plan);
        save();
        refresh();
      });

      item.appendChild(remove);
      list.appendChild(item);
    });
  }

  $("planForm").addEventListener("submit", event => {
    event.preventDefault();

    plans.push({
      subject: $("planSubject").value.trim(),
      day: $("planDay").value,
      time: $("planTime").value
    });

    $("planForm").reset();
    save();
    refresh();
  });

  // FOCUS TIMER
  let remaining = 25 * 60;
  let timer = null;

  function updateTimer() {
    $("timerDisplay").textContent =
      String(Math.floor(remaining / 60)).padStart(2, "0") +
      ":" + String(remaining % 60).padStart(2, "0");
  }

  document.querySelectorAll("[data-minutes]").forEach(button => {
    button.addEventListener("click", () => {
      clearInterval(timer);
      timer = null;
      remaining = Number(button.dataset.minutes) * 60;
      updateTimer();

      document.querySelectorAll("[data-minutes]").forEach(b =>
        b.classList.toggle("active", b === button)
      );
    });
  });

  $("timerStart").addEventListener("click", () => {
    if (timer !== null) return;

    $("timerStatus").textContent = "Focus session in progress.";

    timer = setInterval(() => {
      if (remaining > 0) {
        remaining--;
        updateTimer();
      } else {
        clearInterval(timer);
        timer = null;
        $("timerStatus").textContent = "Session complete! Great work!";
        alert("Focus session completed!");
      }
    }, 1000);
  });

  $("timerReset").addEventListener("click", () => {
    clearInterval(timer);
    timer = null;
    remaining = 25 * 60;
    updateTimer();
    $("timerStatus").textContent = "Ready when you are.";
  });

  // PROGRESS
  function updateProgress() {
    const completed = tasks.filter(t => t.done).length;
    const total = tasks.length;
    const percent = total ? Math.round(completed / total * 100) : 0;

    $("progressPercent").textContent = percent + "%";
    $("progressCount").textContent = completed + " of " + total;
    $("progressBar").style.width = percent + "%";
    $("progressRing").style.background =
      `conic-gradient(#6558e8 ${percent}%, #e9eaf2 ${percent}%)`;
  }

  function refresh() {
    renderTasks();
    renderNotes();
    renderPlans();
    updateProgress();
  }

  refresh();
  updateTimer();
});
// MOBILE MENU
$("mobileMenu").addEventListener("click", () => {
  $("sidebar").classList.toggle("open");
});

document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => {
    $("sidebar").classList.remove("open");
  });
});
