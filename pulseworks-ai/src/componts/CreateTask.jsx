


import { useState } from 'react'
import './CreateTask.css'

function CreateTask({ onTaskCreated, onClose }) {
  const [task, setTask] = useState({
    title: '',
    description: '',
    dueDate: '',
    priority: 'Medium',
    status: 'Pending'
  })

  const handleChange = (e) => {
    setTask({
      ...task,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (onTaskCreated) {
      onTaskCreated(task)
    }

    setTask({
      title: '',
      description: '',
      dueDate: '',
      priority: 'Medium',
      status: 'Pending'
    })
  }

  return (
    <div className="create-task-page">
      <div className="create-task-header">
        <span className="eyebrow">YOUR WORKSPACE / TASKS</span>
        <h1>Create a new task</h1>
        <p>Plan your work. Make progress every day.</p>
      </div>

      <form className="create-task-card" onSubmit={handleSubmit}>

        <div className="form-heading">
          <h2>Task details</h2>
          <p>Fill in the details below.</p>
        </div>

        <div className="pw-field">
          <label>Task title *</label>
          <input
            name="title"
            value={task.title}
            onChange={handleChange}
            placeholder="e.g. Complete project design"
            required
          />
        </div>

        <div className="pw-field">
          <label>Description</label>
          <textarea
            name="description"
            value={task.description}
            onChange={handleChange}
            placeholder="Add a few details about your task..."
            rows="4"
          />
        </div>

        <div className="pw-form-row">
          <div className="pw-field">
            <label>Due date *</label>
            <input
              type="date"
              name="dueDate"
              value={task.dueDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="pw-field">
            <label>Priority</label>
            <select
              name="priority"
              value={task.priority}
              onChange={handleChange}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>
        </div>

        <div className="pw-field">
          <label>Status</label>
          <select
            name="status"
            value={task.status}
            onChange={handleChange}
          >
            <option>Pending</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>
        </div>

        <div className="pw-form-actions">
          <button
            type="button"
            className="pw-cancel"
            onClick={onClose}
          >
            Cancel
          </button>

          <button type="submit" className="pw-submit">
            Create Task <span>→</span>
          </button>
        </div>

      </form>
    </div>
  )
}

export default CreateTask
