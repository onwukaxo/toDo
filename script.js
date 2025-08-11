// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
  // Select elements
  const taskInput = document.getElementById("task-input");
  const addTaskBtn = document.getElementById("add-task");
  const taskList = document.getElementById("task-list");
  const clearAllBtn = document.getElementById("clear-all");
  const emptyMessage = document.getElementById("empty-message");
  const themeToggle = document.getElementById("theme-toggle");

  // Load tasks from localStorage
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

  // Load theme from localStorage
  if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "☀️";
  }

  // Filter functionality
  const filterButtons = document.querySelectorAll('.filter-btn');
  let currentFilter = 'all';

  // Filter tasks based on current filter
  function getFilteredTasks() {
    switch (currentFilter) {
      case 'active':
        return tasks.filter(task => !task.completed);
      case 'completed':
        return tasks.filter(task => task.completed);
      default:
        return tasks;
    }
  }

// Render tasks
  function renderTasks() {
    taskList.innerHTML = "";
    const filteredTasks = getFilteredTasks();
    
    if (filteredTasks.length === 0) {
      emptyMessage.style.display = "block";
      emptyMessage.textContent = currentFilter === 'all' ? 
        "No tasks yet. Add one above!" : 
        `No ${currentFilter} tasks.`;
    } else {
      emptyMessage.style.display = "none";
    }

    filteredTasks.forEach((task) => {
      const taskIndex = tasks.indexOf(task);
      const li = document.createElement("li");
      li.className = task.completed ? "completed" : "";
      li.innerHTML = `
        <span>${task.text}</span>
        <div>
          <button class="complete-btn">✔</button>
          <button class="delete-btn">❌</button>
        </div>
      `;

      // Complete task
      li.querySelector(".complete-btn").addEventListener("click", () => {
        tasks[taskIndex].completed = !tasks[taskIndex].completed;
        saveTasks();
        renderTasks();
      });

      // Delete task
      li.querySelector(".delete-btn").addEventListener("click", () => {
        tasks.splice(taskIndex, 1);
        saveTasks();
        renderTasks();
      });

      taskList.appendChild(li);
    });
  }

  // Save tasks to localStorage
  function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }

  // Add task
  addTaskBtn.addEventListener("click", () => {
    const text = taskInput.value.trim();
    if (text !== "") {
      tasks.push({ text, completed: false });
      saveTasks();
      renderTasks();
      taskInput.value = "";
    }
  });

  // Add with Enter key
  taskInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      addTaskBtn.click();
    }
  });

  // Clear all tasks
  clearAllBtn.addEventListener("click", () => {
    tasks = [];
    saveTasks();
    renderTasks();
  });

  // Theme toggle
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    if (document.body.classList.contains("dark")) {
      localStorage.setItem("theme", "dark");
      themeToggle.textContent = "☀️";
    } else {
      localStorage.setItem("theme", "light");
      themeToggle.textContent = "🌙";
    }
  });

  // Filter button event listeners
  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      filterButtons.forEach(btn => btn.classList.remove("active"));
      button.classList.add("active");
      currentFilter = button.dataset.filter;
      renderTasks();
    });
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    // Delete key to clear completed tasks
    if (e.key === "Delete" && e.ctrlKey) {
      tasks = tasks.filter(task => !task.completed);
      saveTasks();
      renderTasks();
    }
    
    // Escape to clear input
    if (e.key === "Escape") {
      taskInput.value = "";
      taskInput.blur();
    }
  });

// Initial render
  renderTasks();
});
