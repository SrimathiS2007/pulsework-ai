

import { useState } from "react";

function CreateTask() {
  const [task, setTask] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("All");

  function addTask() {
    if (!task.trim()) return;

    setTasks([...tasks, {
      id: Date.now(),
      name: task,
      priority,
      completed: false
    }]);

    setTask("");
    setPriority("Medium");
  }

  function deleteTask(id) {
    setTasks(tasks.filter(item => item.id !== id));
  }

  function toggleTask(id) {
    setTasks(tasks.map(item =>
      item.id === id
        ? { ...item, completed: !item.completed }
        : item
    ));
  }

  const completed = tasks.filter(item => item.completed).length;
  const pending = tasks.length - completed;

  const filteredTasks = tasks.filter(item => {
    if (filter === "Pending") return !item.completed;
    if (filter === "Completed") return item.completed;
    return true;
  });

  return (
    <section className="task-section">
      <span className="event-tag">STAY PRODUCTIVE</span>
      <h1>Task <span>Manager</span></h1>
      <p>Organize your day. Get things done.</p>

      <div className="stats-grid">
        <div className="stat-card">
          <h2>{tasks.length}</h2>
          <p>Total Tasks</p>
        </div>
        <div className="stat-card">
          <h2>{pending}</h2>
          <p>Pending</p>
        </div>
        <div className="stat-card">
          <h2>{completed}</h2>
          <p>Completed</p>
        </div>
      </div>

      <div className="task-box">
        <h2>Create New Task</h2>
        <div className="task-input">
          <input
            value={task}
            onChange={e => setTask(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addTask()}
            placeholder="Enter your task..."
          />

          <select value={priority} onChange={e => setPriority(e.target.value)}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>

          <button onClick={addTask}>+ Add Task</button>
        </div>
      </div>

      <div className="task-box">
        <div className="task-heading">
          <h2>Your Tasks</h2>
          <button className="clear-btn" onClick={() => setTasks([])}>Clear All</button>
        </div>

        <div className="filters">
          {["All", "Pending", "Completed"].map(item => (
            <button
              key={item}
              className={filter === item ? "active-filter" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {filteredTasks.length === 0 ? (
          <p className="empty-message">No tasks yet. Add your first task!</p>
        ) : (
          filteredTasks.map(item => (
            <div className="task-item" key={item.id}>
              <div>
                <h3 className={item.completed ? "done" : ""}>{item.name}</h3>
                <span className={`priority ${item.priority.toLowerCase()}`}>
                  {item.priority} Priority
                </span>
              </div>

              <div className="task-actions">
                <button onClick={() => toggleTask(item.id)}>
                  {item.completed ? "Undo" : "Complete"}
                </button>
                <button className="delete-btn" onClick={() => deleteTask(item.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default CreateTask;
