import { useState } from "react";
import Layout from "../components/Layout";
import { useAuth } from "../main.jsx";

const initialProjects = [
  { id: 1, name: "Website Redesign", description: "Redesign and improve the website.", tasks: 8, completed: 5 },
  { id: 2, name: "College Project", description: "Complete project milestones.", tasks: 6, completed: 2 },
  { id: 3, name: "Personal Goals", description: "Organize weekly goals.", tasks: 4, completed: 4 },
];

const inputClass =
  "w-full bg-[#FBF8F2] border border-[#DCCBBB] rounded-xl px-3.5 py-2.5 text-[13px] text-[#49352D] placeholder-[#a8978a] outline-none focus:border-[#8B5140] focus:ring-4 focus:ring-[#8B5140]/10 transition";

const card =
  "bg-[#FBF8F2] border border-[#DCCBBB] rounded-2xl shadow-[0_8px_24px_rgba(73,53,45,0.06)]";

export default function Projects() {
  const { user } = useAuth();
  const isManager = user?.role === "manager";

  const [projects, setProjects] = useState(() => {
    const saved = localStorage.getItem("pulse-projects");
    return saved ? JSON.parse(saved) : initialProjects;
  });
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const save = (list) => {
    setProjects(list);
    localStorage.setItem("pulse-projects", JSON.stringify(list));
  };

  const addProject = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    save([
      ...projects,
      { id: Date.now(), name: name.trim(), description: description.trim(), tasks: 0, completed: 0 },
    ]);
    setName("");
    setDescription("");
    setShowForm(false);
  };

  const update = (id, fn) => save(projects.map((p) => (p.id === id ? fn(p) : p)));
  const remove = (id) => save(projects.filter((p) => p.id !== id));

  const totalTasks = projects.reduce((s, p) => s + p.tasks, 0);
  const doneTasks = projects.reduce((s, p) => s + p.completed, 0);

  const stats = [
    { label: "Projects", value: projects.length },
    { label: "Tasks assigned", value: totalTasks },
    { label: "Tasks completed", value: doneTasks },
  ];

  return (
    <Layout title="Projects" subtitle="Manage your work and track progress">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className={`${card} p-4`}>
            <p className="text-xs text-[#79675A]">{s.label}</p>
            <p className="font-serif text-2xl text-[#8B5140] mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-[#542D29] text-[#FBF8F2] text-xs px-4 py-2 rounded-full font-semibold hover:bg-[#8B5140] transition-colors"
        >
          {showForm ? "Close" : "+ New project"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={addProject} className={`${card} p-5 space-y-3`}>
          <h3 className="font-serif text-base text-[#542D29]">Create a new project</h3>
          <input
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Project name"
            required
          />
          <textarea
            className={`${inputClass} resize-none`}
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your project"
          />
          <button
            type="submit"
            className="bg-[#542D29] text-[#FBF8F2] text-xs px-4 py-2 rounded-full font-semibold hover:bg-[#8B5140] transition-colors"
          >
            Create project
          </button>
        </form>
      )}

      {projects.length === 0 ? (
        <div className={`${card} text-center p-8`}>
          <p className="text-sm font-medium text-[#542D29]">No projects yet</p>
          <p className="text-xs text-[#79675A] mt-1">Create your first project to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {projects.map((p) => {
            const pct = p.tasks ? Math.round((p.completed / p.tasks) * 100) : 0;
            return (
              <article key={p.id} className={`${card} p-5 hover:-translate-y-0.5 transition-transform`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="font-serif text-base text-[#542D29]">{p.name}</h4>
                    <p className="text-xs text-[#79675A] mt-1">
                      {p.description || "No description added."}
                    </p>
                  </div>
                  {isManager && (
                    <button
                      onClick={() => remove(p.id)}
                      className="text-xs text-[#79675A] hover:text-[#a8453f] transition-colors"
                    >
                      Delete
                    </button>
                  )}
                </div>

                <div className="flex justify-between text-[11px] text-[#79675A] mt-4">
                  <span>
                    {p.completed} of {p.tasks} tasks
                  </span>
                  <strong className="text-[#8B5140]">{pct}%</strong>
                </div>
                <div className="h-1.5 rounded-full bg-[#E9DDCE] mt-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#C3976D] to-[#8B5140] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between mt-4">
                  <span
                    className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${
                      pct === 100
                        ? "bg-[#e4ecdc] text-[#4f7a4a]"
                        : "bg-[#E9DDCE] text-[#8B5140]"
                    }`}
                  >
                    {pct === 100 ? "Completed" : "In progress"}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => update(p.id, (x) => ({ ...x, tasks: x.tasks + 1 }))}
                      className="text-[11px] px-2.5 py-1 rounded-lg border border-[#DCCBBB] text-[#79675A] hover:bg-[#E9DDCE]"
                    >
                      + task
                    </button>
                    <button
                      disabled={p.completed >= p.tasks}
                      onClick={() => update(p.id, (x) => ({ ...x, completed: x.completed + 1 }))}
                      className="text-[11px] px-2.5 py-1 rounded-lg border border-[#DCCBBB] text-[#8B5140] hover:bg-[#E9DDCE] disabled:opacity-40"
                    >
                      ✓ done
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </Layout>
  );
}