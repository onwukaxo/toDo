
// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
  // Select elements
  const taskInput = document.getElementById("task-input");
  const taskDate = document.getElementById("task-date");
  const taskTime = document.getElementById("task-time");
  const addTaskBtn = document.getElementById("add-task");
  const taskList = document.getElementById("task-list");
  const clearAllBtn = document.getElementById("clear-all");
  const emptyMessage = document.getElementById("empty-message");
  const themeToggle = document.getElementById("theme-toggle");

  // Check if all elements exist
  if (!taskInput || !addTaskBtn || !taskList || !clearAllBtn || !emptyMessage || !themeToggle) {
    console.error("Some DOM elements are missing");
    return;
  }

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

    filteredTasks.forEach((task, index) => {
      const taskIndex = tasks.indexOf(task);
      const li = document.createElement("li");
      
      // Check if task is overdue
      let isOverdue = false;
      let dueDateText = '';
      
      if (task.date) {
        const taskDate = new Date(task.date + (task.time ? `T${task.time}` : 'T23:59'));
        const now = new Date();
        isOverdue = !task.completed && taskDate < now;
        
        const dateObj = new Date(task.date);
        const dateStr = dateObj.toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric', 
          year: 'numeric' 
        });
        
        dueDateText = `📅 ${dateStr}`;
        if (task.time) {
          const timeStr = new Date(`2000-01-01T${task.time}`).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
          });
          dueDateText += ` ⏰ ${timeStr}`;
        }
      }
      
      li.className = task.completed ? "completed" : (isOverdue ? "overdue" : "");
      li.style.animationDelay = `${index * 0.1}s`;
      
      li.innerHTML = `
        <div class="task-card">
          <div class="task-content">
            <h3 class="task-title">${task.text}</h3>
            ${dueDateText ? `<div class="task-meta">
              <span class="due-date">${dueDateText}</span>
            </div>` : ''}
          </div>
          <div class="task-actions">
            <button class="action-btn complete-btn" title="${task.completed ? 'Mark as incomplete' : 'Mark as complete'}">
              ${task.completed ? '↺' : '✓'}
            </button>
            <button class="action-btn delete-btn" title="Delete task">🗑</button>
          </div>
        </div>
      `;

      // Complete task
      li.querySelector(".complete-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        tasks[taskIndex].completed = !tasks[taskIndex].completed;
        saveTasks();
        renderTasks();
      });

      // Delete task
      li.querySelector(".delete-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        li.style.animation = 'slideOut 0.3s ease-in-out forwards';
        setTimeout(() => {
          tasks.splice(taskIndex, 1);
          saveTasks();
          renderTasks();
        }, 300);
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
      const newTask = { 
        text, 
        completed: false,
        date: taskDate ? taskDate.value || null : null,
        time: taskTime ? taskTime.value || null : null,
        createdAt: new Date().toISOString()
      };
      tasks.push(newTask);
      saveTasks();
      renderTasks();
      taskInput.value = "";
      if (taskDate) taskDate.value = "";
      if (taskTime) taskTime.value = "";
      
      // Add success feedback
      addTaskBtn.style.transform = 'scale(0.95)';
      setTimeout(() => {
        addTaskBtn.style.transform = 'scale(1)';
      }, 150);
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
    if (tasks.length > 0 && confirm("Are you sure you want to clear all tasks?")) {
      tasks = [];
      saveTasks();
      renderTasks();
    }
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
      const completedTasks = tasks.filter(task => task.completed);
      if (completedTasks.length > 0 && confirm("Clear all completed tasks?")) {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
      }
    }
    
    // Escape to clear input
    if (e.key === "Escape") {
      taskInput.value = "";
      if (taskDate) taskDate.value = "";
      if (taskTime) taskTime.value = "";
      taskInput.blur();
    }
  });

  // Initial render
  renderTasks();
});
