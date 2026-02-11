(function () {
  "use strict";

  const STORAGE_KEY = "todo-app-tasks";

  // State
  let todos = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  let currentFilter = "all";

  // DOM elements
  const form = document.getElementById("todo-form");
  const input = document.getElementById("todo-input");
  const list = document.getElementById("todo-list");
  const taskCount = document.getElementById("task-count");
  const clearCompletedBtn = document.getElementById("clear-completed");
  const filterBtns = document.querySelectorAll(".filter-btn");

  // Persist to localStorage
  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  // ---- CRUD operations ----

  function createTodo(text) {
    const todo = {
      id: Date.now().toString(),
      text: text.trim(),
      completed: false,
    };
    todos.push(todo);
    save();
    render();
  }

  function updateTodoText(id, newText) {
    const todo = todos.find(function (t) { return t.id === id; });
    if (todo) {
      todo.text = newText.trim();
      save();
      render();
    }
  }

  function toggleTodo(id) {
    const todo = todos.find(function (t) { return t.id === id; });
    if (todo) {
      todo.completed = !todo.completed;
      save();
      render();
    }
  }

  function deleteTodo(id) {
    todos = todos.filter(function (t) { return t.id !== id; });
    save();
    render();
  }

  function clearCompleted() {
    todos = todos.filter(function (t) { return !t.completed; });
    save();
    render();
  }

  // ---- Filtering ----

  function getFilteredTodos() {
    if (currentFilter === "active") {
      return todos.filter(function (t) { return !t.completed; });
    }
    if (currentFilter === "completed") {
      return todos.filter(function (t) { return t.completed; });
    }
    return todos;
  }

  // ---- Rendering ----

  function render() {
    var filtered = getFilteredTodos();

    list.innerHTML = "";

    filtered.forEach(function (todo) {
      var li = document.createElement("li");
      li.className = "todo-item" + (todo.completed ? " completed" : "");
      li.dataset.id = todo.id;

      // Checkbox
      var checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "todo-checkbox";
      checkbox.checked = todo.completed;
      checkbox.addEventListener("change", function () {
        toggleTodo(todo.id);
      });

      // Text span
      var span = document.createElement("span");
      span.className = "todo-text";
      span.textContent = todo.text;

      // Actions
      var actions = document.createElement("div");
      actions.className = "todo-actions";

      var editBtn = document.createElement("button");
      editBtn.className = "edit-btn";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", function () {
        enterEditMode(li, todo);
      });

      var deleteBtn = document.createElement("button");
      deleteBtn.className = "delete-btn";
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", function () {
        deleteTodo(todo.id);
      });

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);

      li.appendChild(checkbox);
      li.appendChild(span);
      li.appendChild(actions);
      list.appendChild(li);
    });

    updateStatusBar();
  }

  function enterEditMode(li, todo) {
    // Replace the text span and action buttons with an input and save/cancel
    var span = li.querySelector(".todo-text");
    var actions = li.querySelector(".todo-actions");

    var editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "todo-edit-input";
    editInput.value = todo.text;

    var newActions = document.createElement("div");
    newActions.className = "todo-actions";

    var saveBtn = document.createElement("button");
    saveBtn.className = "save-btn";
    saveBtn.textContent = "Save";
    saveBtn.addEventListener("click", function () {
      if (editInput.value.trim()) {
        updateTodoText(todo.id, editInput.value);
      }
    });

    var cancelBtn = document.createElement("button");
    cancelBtn.className = "cancel-btn";
    cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", function () {
      render();
    });

    newActions.appendChild(saveBtn);
    newActions.appendChild(cancelBtn);

    li.replaceChild(editInput, span);
    li.replaceChild(newActions, actions);

    editInput.focus();
    editInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && editInput.value.trim()) {
        updateTodoText(todo.id, editInput.value);
      }
      if (e.key === "Escape") {
        render();
      }
    });
  }

  function updateStatusBar() {
    var activeCount = todos.filter(function (t) { return !t.completed; }).length;
    var completedCount = todos.length - activeCount;

    taskCount.textContent = activeCount + " task" + (activeCount !== 1 ? "s" : "") + " remaining";
    clearCompletedBtn.hidden = completedCount === 0;
  }

  // ---- Event listeners ----

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (text) {
      createTodo(text);
      input.value = "";
      input.focus();
    }
  });

  clearCompletedBtn.addEventListener("click", clearCompleted);

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      render();
    });
  });

  // Initial render
  render();
})();
