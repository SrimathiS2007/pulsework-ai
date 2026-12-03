
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

function Activity() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/tasks")
      .then((res) =>
        setTasks(
          Array.isArray(res.data)
            ? res.data
            : res.data.tasks || []
        )
      )
      .catch(() => setTasks([]))
      .finally(() => setLoading(false));
  }, []);

  const completed = tasks.filter((t) => t.completed);
  const pending = tasks.filter((t) => !t.completed);

  return (
    <div className="app-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <Link to="/" className="logo">
          PulseWorks
        </Link>

        <nav className="nav-links">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/tasks">Tasks</Link>
          <Link to="/projects">Projects</Link>
          <Link to="/activity" className="active">Activity</Link>
        </nav>

        <div className="sidebar-bottom">
          <p className="page-subtitle">
            Organize. Focus. Progress.
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* HEADER */}
        <header className="page-header">
          <div>
            <p className="page-subtitle">WORKSPACE</p>
            <h1 className="page-title">Activity</h1>
            <p className="page-subtitle">
              Track your tasks and monitor your progress.
            </p>
          </div>
        </header>

        {/* STATISTICS */}
        <div className="card-grid">

          <div className="stat-card">
            <p className="stat-label">Total Tasks</p>
            <h2 className="stat-number">{tasks.length}</h2>
          </div>

          <div className="stat-card">
            <p className="stat-label">Completed Tasks</p>
            <h2 className="stat-number">{completed.length}</h2>
          </div>

          <div className="stat-card">
            <p className="stat-label">Pending Tasks</p>
            <h2 className="stat-number">{pending.length}</h2>
          </div>

        </div>

        {/* ACTIVITY SECTION */}
        <section className="card" style={{ marginTop: "30px" }}>

          <h2 className="card-title">Recent Activity</h2>

          {loading ? (
            <div className="empty-state">
              <p>Loading activity...</p>
            </div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <h3>No Activity Yet</h3>
              <p>Your task activity will appear here.</p>
            </div>
          ) : (
            <div>

              {tasks.map((task, index) => (
                <div
                  key={task._id || task.id || index}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "16px",
                    padding: "20px 0",
                    borderBottom:
                      index !== tasks.length - 1
                        ? "1px solid var(--border)"
                        : "none",
                  }}
                >

                  {/* ACTIVITY ICON */}
                  <div
                    style={{
                      width: "42px",
                      height: "42px",
                      minWidth: "42px",
                      borderRadius: "12px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "20px",
                      fontWeight: "bold",
                      background: task.completed
                        ? "#E6F0E7"
                        : "var(--pink-light)",
                      color: task.completed
                        ? "#527A59"
                        : "var(--pink-dark)",
                    }}
                  >
                    {task.completed ? "✓" : "○"}
                  </div>

                  {/* TASK DETAILS */}
                  <div style={{ flex: 1, minWidth: 0 }}>

                    <h3
                      style={{
                        fontSize: "15px",
                        fontWeight: "600",
                        color: "var(--text)",
                      }}
                    >
                      {task.title}
                    </h3>

                    <p
                      style={{
                        fontSize: "13px",
                        color: "var(--text-light)",
                        marginTop: "6px",
                      }}
                    >
                      {task.completed
                        ? "Task completed"
                        : "Task pending"}
                    </p>

                    {task.description && (
                      <p
                        style={{
                          fontSize: "13px",
                          color: "var(--text-light)",
                          marginTop: "6px",
                        }}
                      >
                        {task.description}
                      </p>
                    )}

                  </div>

                  {/* STATUS */}
                  <span
                    className={`status ${
                      task.completed
                        ? "status-completed"
                        : "status-pending"
                    }`}
                  >
                    {task.completed ? "Completed" : "Pending"}
                  </span>

                </div>
              ))}

            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default Activity;
