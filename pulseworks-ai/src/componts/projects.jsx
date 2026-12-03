
import { useState } from "react";
import { Link } from "react-router-dom";

const initialProjects = [
  {
    id: 1,
    name: "Website Redesign",
    description: "Redesign and improve the website.",
    tasks: 8,
    completed: 5,
  },
  {
    id: 2,
    name: "College Project",
    description: "Complete project milestones.",
    tasks: 6,
    completed: 2,
  },
  {
    id: 3,
    name: "Personal Goals",
    description: "Organize weekly goals.",
    tasks: 4,
    completed: 4,
  },
];

function Projects() {
  const [projects, setProjects] = useState(() => {
    const saved = localStorage.getItem("pulse-projects");
    return saved ? JSON.parse(saved) : initialProjects;
  });

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  function saveProjects(updated) {
    setProjects(updated);
    localStorage.setItem("pulse-projects", JSON.stringify(updated));
  }

  function addProject(e) {
    e.preventDefault();

    if (!name.trim()) return;

    saveProjects([
      ...projects,
      {
        id: Date.now(),
        name: name.trim(),
        description: description.trim(),
        tasks: 0,
        completed: 0,
      },
    ]);

    setName("");
    setDescription("");
    setShowForm(false);
  }

  function deleteProject(id) {
    saveProjects(projects.filter((p) => p.id !== id));
  }

  const totalTasks = projects.reduce((sum, p) => sum + p.tasks, 0);
  const completedTasks = projects.reduce(
    (sum, p) => sum + p.completed,
    0
  );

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
          <Link to="/projects" className="active">Projects</Link>
          <Link to="/activity">Activity</Link>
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
        <div className="page-header">
          <div>
            <p className="page-subtitle">WORKSPACE</p>
            <h1 className="page-title">Projects</h1>
            <p className="page-subtitle">
              Manage your work and track your progress.
            </p>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="primary-btn"
          >
            + New Project
          </button>
        </div>

        {/* STATISTICS */}
        <div className="card-grid">

          <div className="stat-card">
            <p className="stat-label">Total Projects</p>
            <h2 className="stat-number">{projects.length}</h2>
          </div>

          <div className="stat-card">
            <p className="stat-label">Tasks Assigned</p>
            <h2 className="stat-number">{totalTasks}</h2>
          </div>

          <div className="stat-card">
            <p className="stat-label">Tasks Completed</p>
            <h2 className="stat-number">{completedTasks}</h2>
          </div>

        </div>

        {/* CREATE PROJECT FORM */}
        {showForm && (
          <form
            onSubmit={addProject}
            className="form-container"
            style={{ marginTop: "30px", marginBottom: "30px" }}
          >
            <h2 className="card-title">Create a New Project</h2>

            <div className="form-group">
              <label>Project Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter project name"
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your project"
                rows="3"
              />
            </div>

            <div style={{ display: "flex", gap: "12px" }}>
              <button type="submit" className="primary-btn">
                Create Project
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="secondary-btn"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* PROJECT LIST */}
        <div style={{ marginTop: "30px" }}>
          <h2 className="card-title">Your Projects</h2>

          {projects.length > 0 ? (
            <div className="project-grid">

              {projects.map((project) => {
                const progress = project.tasks
                  ? Math.round(
                      (project.completed / project.tasks) * 100
                    )
                  : 0;

                return (
                  <div className="project-card" key={project.id}>

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: "12px",
                      }}
                    >
                      <div>
                        <h3>{project.name}</h3>

                        <p>
                          {project.description ||
                            "No description added."}
                        </p>
                      </div>

                      <button
                        onClick={() => deleteProject(project.id)}
                        className="danger-btn"
                        title="Delete project"
                      >
                        Delete
                      </button>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginTop: "25px",
                        fontSize: "13px",
                        color: "var(--text-light)",
                      }}
                    >
                      <span>
                        {project.completed} of {project.tasks} tasks
                      </span>

                      <strong>{progress}%</strong>
                    </div>

                    <div
                      style={{
                        width: "100%",
                        height: "8px",
                        background: "var(--pink-light)",
                        borderRadius: "20px",
                        marginTop: "12px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${progress}%`,
                          height: "100%",
                          background: "var(--pink-dark)",
                          borderRadius: "20px",
                          transition: "width 0.3s ease",
                        }}
                      />
                    </div>

                    <p
                      style={{
                        marginTop: "18px",
                        color: "var(--pink-dark)",
                        fontSize: "13px",
                        fontWeight: "600",
                      }}
                    >
                      {progress === 100
                        ? "Project Completed"
                        : "In Progress"}
                    </p>

                  </div>
                );
              })}

            </div>
          ) : (
            <div className="empty-state card">
              <h3>No Projects Yet</h3>
              <p>Create your first project to get started.</p>
            </div>
          )}
        </div>

      </main>
    </div>
  );
}

export default Projects;
