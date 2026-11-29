


import { useState } from "react";
import { Link } from "react-router-dom";

const initialProjects = [
  { id: 1, name: "Website Redesign", description: "Redesign and improve the website.", tasks: 8, completed: 5 },
  { id: 2, name: "College Project", description: "Complete project milestones.", tasks: 6, completed: 2 },
  { id: 3, name: "Personal Goals", description: "Organize weekly goals.", tasks: 4, completed: 4 },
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
        name,
        description,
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

  return (
    <div className="min-h-screen bg-[#faf6f2] text-[#44323c] flex">
      <aside className="w-64 bg-[#44323c] text-white p-7 hidden md:flex flex-col">
        <Link to="/" className="text-2xl font-bold mb-12">PulseWorks</Link>

        <nav className="space-y-3">
          <Link to="/dashboard" className="block p-3 rounded-xl hover:bg-white/10">Dashboard</Link>
          <Link to="/tasks" className="block p-3 rounded-xl hover:bg-white/10">Tasks</Link>
          <Link to="/projects" className="block p-3 rounded-xl bg-white/10">Projects</Link>
          <Link to="/activity" className="block p-3 rounded-xl hover:bg-white/10">Activity</Link>
        </nav>

        <div className="mt-auto text-sm text-white/50">Organize. Focus. Progress.</div>
      </aside>

      <main className="flex-1 p-6 md:p-10">
        <div className="flex justify-between items-center flex-wrap gap-4 mb-10">
          <div>
            <p className="text-[#9b7187] text-sm font-medium">WORKSPACE</p>
            <h1 className="text-3xl font-bold mt-1">Projects</h1>
            <p className="text-gray-500 mt-2">Manage your work in one place.</p>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-[#8e5670] text-white px-5 py-3 rounded-xl hover:bg-[#74435b]"
          >
            + New project
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <div className="bg-white p-6 rounded-2xl border border-[#eee5e5]">
            <p className="text-gray-500 text-sm">Total projects</p>
            <h2 className="text-3xl font-bold mt-3">{projects.length}</h2>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#eee5e5]">
            <p className="text-gray-500 text-sm">Tasks assigned</p>
            <h2 className="text-3xl font-bold mt-3">
              {projects.reduce((sum, p) => sum + p.tasks, 0)}
            </h2>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#eee5e5]">
            <p className="text-gray-500 text-sm">Tasks completed</p>
            <h2 className="text-3xl font-bold mt-3">
              {projects.reduce((sum, p) => sum + p.completed, 0)}
            </h2>
          </div>
        </div>

        {showForm && (
          <form onSubmit={addProject} className="bg-white p-6 rounded-2xl border mb-8 space-y-4">
            <h2 className="text-xl font-semibold">Create a project</h2>

            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Project name"
              className="w-full p-3 border rounded-xl outline-none focus:border-[#8e5670]"
              required
            />

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Project description"
              className="w-full p-3 border rounded-xl outline-none focus:border-[#8e5670]"
              rows="3"
            />

            <div className="flex gap-3">
              <button className="bg-[#8e5670] text-white px-5 py-2 rounded-xl">
                Create
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-5 py-2 rounded-xl border"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {projects.map((project) => {
            const progress = project.tasks
              ? Math.round((project.completed / project.tasks) * 100)
              : 0;

            return (
              <div key={project.id} className="bg-white p-7 rounded-2xl border border-[#eee5e5]">
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <h2 className="text-xl font-semibold">{project.name}</h2>
                    <p className="text-gray-500 mt-2 text-sm">
                      {project.description || "No description added."}
                    </p>
                  </div>

                  <button
                    onClick={() => deleteProject(project.id)}
                    className="text-gray-400 hover:text-red-500"
                    title="Delete project"
                  >
                    ✕
                  </button>
                </div>

                <div className="flex justify-between mt-7 text-sm text-gray-500">
                  <span>{project.completed} of {project.tasks} tasks</span>
                  <span>{progress}%</span>
                </div>

                <div className="w-full h-2 bg-[#f1e9ec] rounded-full mt-3 overflow-hidden">
                  <div
                    className="h-full bg-[#a56783] rounded-full"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="mt-5 text-sm text-[#8e5670] font-medium">
                  {progress === 100 ? "Project completed" : "In progress"}
                </div>
              </div>
            );
          })}
        </div>

        {projects.length === 0 && (
          <div className="bg-white rounded-2xl border p-12 text-center">
            <h2 className="text-xl font-semibold">No projects yet</h2>
            <p className="text-gray-500 mt-2">Create your first project to get started.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default Projects;