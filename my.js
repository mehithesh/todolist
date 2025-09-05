document.addEventListener('DOMContentLoaded', () => {
  const taskInput = document.getElementById('task-input');
  const themeToggle = document.getElementById('theme-toggle');
  const dueDateInput = document.getElementById('due-date-input');
  const dueTimeInput = document.getElementById('due-time-input');
  const addTaskBtn = document.getElementById('add-task-btn');
  const taskList = document.getElementById('task-list');
  const filterBtns = document.querySelectorAll('.filter-btn');

  let currentEditLi = null;
  let currentFilter = 'all'; 

  const today = new Date().toISOString().split('T')[0];
  dueDateInput.setAttribute('min', today);

  const filterTasks = () => {
      const tasks = taskList.querySelectorAll('li');
      tasks.forEach(task => {
          switch (currentFilter) {
              case 'active':
                  task.style.display = task.classList.contains('completed') ? 'none' : 'flex';
                  break;
              case 'completed':
                  task.style.display = task.classList.contains('completed') ? 'flex' : 'none';
                  break;
              default: 
                  task.style.display = 'flex';
                  break;
          }
      });
  };

  const loadTasks = () => {
      const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
      tasks.forEach(task => createTaskElement(task.text, task.dueDate, task.dueTime, task.completed));
      filterTasks(); 
  };

  const saveTasks = () => {
      const tasks = [];
      document.querySelectorAll('#task-list li').forEach(li => {
          tasks.push({
              text: li.querySelector('.task-text').textContent,
              dueDate: li.dataset.dueDate,
              dueTime: li.dataset.dueTime,
              completed: li.classList.contains('completed')
          });
      });
      localStorage.setItem('tasks', JSON.stringify(tasks));
  };

  const createTaskElement = (taskText, dueDate, dueTime, completed) => {
      const li = document.createElement('li');
      if (completed) {
          li.classList.add('completed');
      }

      li.dataset.dueDate = dueDate;
      li.dataset.dueTime = dueTime || '';

      const taskInfoDiv = document.createElement('div');
      taskInfoDiv.className = 'task-info';
      const taskSpan = document.createElement('span');
      taskSpan.className = 'task-text';
      taskSpan.textContent = taskText;
      taskInfoDiv.appendChild(taskSpan);

      if (dueDate) {
          const dateTimeSpan = document.createElement('span');
          dateTimeSpan.className = 'date-time-info';
          let dateTimeString = `Due: ${dueDate}`;
          if (dueTime) {
              dateTimeString += ` at ${dueTime}`;
          }
          dateTimeSpan.textContent = dateTimeString;
          taskInfoDiv.appendChild(dateTimeSpan);
      }

      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'task-actions';

      const completeCheckbox = document.createElement('input');
      completeCheckbox.type = 'checkbox';
      completeCheckbox.checked = completed;
      completeCheckbox.addEventListener('change', () => {
          li.classList.toggle('completed');
          saveTasks();
          filterTasks(); 
      });

      const editBtn = document.createElement('button');
      editBtn.className = 'edit-btn';
      editBtn.innerHTML = '&#9998;';
      editBtn.addEventListener('click', () => {
          currentEditLi = li;
          taskInput.value = li.querySelector('.task-text').textContent;
          dueDateInput.value = li.dataset.dueDate;
          dueTimeInput.value = li.dataset.dueTime;
          addTaskBtn.textContent = 'Update';
          taskInput.focus();
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.innerHTML = '&#10006;';
      deleteBtn.addEventListener('click', () => {
          li.remove();
          saveTasks();
      });

      actionsDiv.appendChild(completeCheckbox);
      actionsDiv.appendChild(editBtn);
      actionsDiv.appendChild(deleteBtn);

      li.appendChild(taskInfoDiv);
      li.appendChild(actionsDiv);

      taskList.appendChild(li);
  };

  const handleAddOrUpdateTask = () => {
      const taskText = taskInput.value.trim();
      const dueDate = dueDateInput.value;
      const dueTime = dueTimeInput.value;

      if (taskText === '') {
          alert('Please enter a task.');
          return;
      }
      if (dueDate === '') {
          alert('Please select a due date.');
          return;
      }

      if (currentEditLi) {
          const taskSpan = currentEditLi.querySelector('.task-text');
          const dateTimeSpan = currentEditLi.querySelector('.date-time-info');
          taskSpan.textContent = taskText;
          currentEditLi.dataset.dueDate = dueDate;
          currentEditLi.dataset.dueTime = dueTime;
          
          let dateTimeString = `Due: ${dueDate}`;
          if (dueTime) {
              dateTimeString += ` at ${dueTime}`;
          }
          dateTimeSpan.textContent = dateTimeString;
          
          addTaskBtn.textContent = 'Add';
          currentEditLi = null;
      } else {
          createTaskElement(taskText, dueDate, dueTime, false);
      }

      saveTasks();
      filterTasks(); 
      taskInput.value = '';
      dueDateInput.value = '';
      dueTimeInput.value = '';
  };

  filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
          filterBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          currentFilter = btn.id.replace('filter-', '');
          filterTasks();
      });
  });

  addTaskBtn.addEventListener('click', handleAddOrUpdateTask);
  taskInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
          handleAddOrUpdateTask();
      }
  });

  themeToggle.addEventListener('change', () => {
    document.body.classList.toggle('dark-mode');
    if (document.body.classList.contains('dark-mode')) {
        localStorage.setItem('theme', 'dark');
    } else {
        localStorage.setItem('theme', 'light');
    }
});

const applySavedTheme = () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.checked = true;
    }
};

applySavedTheme();

  loadTasks();
});