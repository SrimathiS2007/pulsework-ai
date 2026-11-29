


import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

function Activity() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/tasks")
      .then((res) => setTasks(Array.isArray(res.data) ? res.data : res.data.tasks || []))
      .catch(() => setTasks([]))
      .finally(() => setLoading(false));
  }, []);

  const completed = tasks.filter((t) => t.completed);
  const pending = tasks.filter((t) => !t.completed);

  return (
    <div className="min-h-screen bg-[#faf6f2] text-[#44323c] flex">
      <aside className="w-64 bg-[#44323c] text-white p-7 hidden md:flex flex-col">
        <Link to="/" className="text-2xl font-bold mb-12">PulseWorks</Link>
        <nav className="space-y-3">
          <Link to="/dashboard" className="block p-3 rounded-xl hover:bg-white/10">Dashboard</Link>
          <Link to="/tasks" className="block p-3 rounded-xl hover:bg-white/10">Tasks</Link>
          <Link to="/projects" className="block p-3 rounded-xl hover:bg-white/10">Projects</Link>
          <Link to="/activity" className="block p-3 rounded-xl bg-white/10">Activity</Link>
        </nav>
        <div className="mt-auto text-sm text-white/50">Organize. Focus. Progress.</div>
      </aside>

      <main className="flex-1 p-6 md:p-10">
        <header className="mb-10">
          <p className="text-sm text-[#9b7187] font-medium">WORKSPACE</p>
          <h1 className="text-3xl font-bold mt-1">Activity</h1>
          <p className="text-gray-500 mt-2">Track your task progress and activity.</p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <div className="bg-white border rounded-2xl p-6">
            <p className="text-gray-500 text-sm">Total tasks</p>
            <h2 className="text-3xl font-bold mt-3">{tasks.length}</h2>
          </div>
          <div className="bg-white border rounded-2xl p-6">
            <p className="text-gray-500 text-sm">Completed</p>
            <h2 className="text-3xl font-bold mt-3">{completed.length}</h2>
          </div>
          <div className="bg-white border rounded-2xl p-6">
            <p className="text-gray-500 text-sm">Pending</p>
            <h2 className="text-3xl font-bold mt-3">{pending.length}</h2>
          </div>
        </div>

        <section className="bg-white border rounded-2xl p-6 md:p-8">
          <h2 className="text-xl font-semibold mb-6">Recent activity</h2>

          {loading ? (
            <p className="text-gray-500">Loading activity...</p>
          ) : tasks.length === 0 ? (
            <p className="text-gray-500">No activity yet.</p>
          ) : (
            <div className="space-y-5">
              {tasks.map((task, index) => (
                <div key={task._id || task.id || index}
                  className="flex gap-4 items-start border-b pb-5 last:border-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    task.completed ? "bg-green-100 text-green-700" : "bg-[#f1e5eb] text-[#8e5670]"
                  }`}>
                    {task.completed ? "✓" : "○"}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium">{task.title}</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {task.completed ? "Task completed" : "Task pending"}
                    </p>
                    {task.description && (
                      <p className="text-sm text-gray-400 mt-1">{task.description}</p>
                    )}
                  </div>
                  <span className={`text-xs px-3 py-1 rounded-full ${
                    task.completed ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                  }`}>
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