
function Dashboard() {
  return (
    <div className="app-layout">

      <aside className="sidebar">
        <h2 className="logo">Pulse<span>Works.</span></h2>

        <p className="menu-label">WORKSPACE</p>

        <nav className="nav-links">
          <a href="/" className="active">▦ Dashboard</a>
          <a href="/projects">▣ Projects</a>
          <a href="/tasks">✓ My Tasks</a>
          <a href="/activity">◷ Activity</a>
        </nav>

        <div className="sidebar-bottom">
          <p>Stay focused.</p>
          <small>Make every day productive.</small>
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div>
            <p className="page-subtitle">YOUR WORKSPACE</p>
            <h1 className="page-title">Good evening ✨</h1>
            <p className="welcome-text">
              Welcome back! Let's make today productive.
            </p>
          </div>

          <a href="/tasks" className="primary-btn">
            + Create Task
          </a>
        </header>

        <h3 className="section-title">Overview</h3>

        <div className="card-grid">

          <div className="card">
            <p>Total Tasks</p>
            <h2>24</h2>
            <small>All your tasks</small>
          </div>

          <div className="card pink-card">
            <p>Completed</p>
            <h2>16</h2>
            <small>Tasks finished</small>
          </div>

          <div className="card">
            <p>Pending</p>
            <h2>08</h2>
            <small>Tasks remaining</small>
          </div>

        </div>

        <div className="dashboard-bottom">

          <section className="card">
            <h3>Today's Focus</h3>
            <p className="muted">Your tasks for today</p>

            <div className="task-item">
              <span className="task-dot"></span>
              Complete project design
              <span className="priority">High</span>
            </div>

            <div className="task-item">
              <span className="task-dot"></span>
              Review pending tasks
              <span className="priority">Medium</span>
            </div>

            <div className="task-item">
              <span className="task-dot"></span>
              Update project report
              <span className="priority">Low</span>
            </div>
          </section>

          <section className="card quote-card">
            <p className="quote-mark">“</p>
            <h3>Small steps lead to big achievements.</h3>
            <p className="muted">Keep moving forward.</p>
          </section>

        </div>

      </main>
    </div>
  )
}

export default Dashboard
