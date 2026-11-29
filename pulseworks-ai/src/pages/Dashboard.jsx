
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/tasks")
      .then((res) => setTasks(res.data))
      .catch(() => setTasks([]))
      .finally(() => setLoading(false));
  }, []);

  const completed = tasks.filter((t) => t.completed).length;
  const pending = tasks.filter((t) => !t.completed).length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#f7f5f3] text-[#352b32] flex">

      {/* Sidebar */}
      <aside className="hidden md:flex w-64 bg-[#382b32] text-white flex-col p-6">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-[#c58da4] rounded-xl flex items-center justify-center font-bold text-xl">
            P
          </div>
          <div>
            <h1 className="font-bold">PulseWorks</h1>
            <p className="text-xs text-[#cbb8c2]">Workspace</p>
          </div>
        </div>

        <p className="text-xs text-[#bba6b2] uppercase tracking-widest mb-4">
          Workspace
        </p>

        <nav className="space-y-2">
          <Link to="/dashboard" className="block px-4 py-3 rounded-xl bg-[#59434f] text-white">
            Overview
          </Link>
          <Link to="/tasks" className="block px-4 py-3 rounded-xl text-[#e0d3da] hover:bg-[#59434f]">
            Tasks
          </Link>
          <Link to="/projects" className="block px-4 py-3 rounded-xl text-[#e0d3da] hover:bg-[#59434f]">
            Projects
          </Link>
          <Link to="/activity" className="block px-4 py-3 rounded-xl text-[#e0d3da] hover:bg-[#59434f]">
            Activity
          </Link>
        </nav>

        <div className="mt-auto pt-6 border-t border-[#59434f]">
          <Link to="/" className="text-sm text-[#cbb8c2] hover:text-white">
            ← Back to home
          </Link>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0">

        {/* Top bar */}
        <header className="bg-white border-b border-[#ece6e8] px-6 md:px-10 py-5 flex justify-between items-center">
          <div>
            <p className="text-sm text-[#98858e]">Workspace / Overview</p>
            <h1 className="text-2xl font-bold mt-1">Dashboard</h1>
          </div>

          <Link
            to="/tasks"
            className="bg-[#8c536d] text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-[#704256] transition"
          >
            + New task
          </Link>
        </header>

        <div className="p-6 md:p-10 max-w-7xl mx-auto">

          {/* Welcome */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold">Your overview</h2>
            <p className="text-[#8c7b83] mt-2">
              Keep track of your work and make steady progress.
            </p>
          </div>

          {/* Stats */}
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">

            <div className="bg-white p-6 rounded-2xl border border-[#ece6e8]">
              <p className="text-sm text-[#8c7b83]">Total tasks</p>
              <h3 className="text-3xl font-bold mt-3">{tasks.length}</h3>
              <p className="text-xs text-[#a18d96] mt-2">Tasks in your workspace</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#ece6e8]">
              <p className="text-sm text-[#8c7b83]">Completed</p>
              <h3 className="text-3xl font-bold mt-3 text-[#648775]">{completed}</h3>
              <p className="text-xs text-[#a18d96] mt-2">Finished tasks</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#ece6e8]">
              <p className="text-sm text-[#8c7b83]">Pending</p>
              <h3 className="text-3xl font-bold mt-3 text-[#b17a61]">{pending}</h3>
              <p className="text-xs text-[#a18d96] mt-2">Yet to be completed</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#ece6e8]">
              <p className="text-sm text-[#8c7b83]">Completion</p>
              <h3 className="text-3xl font-bold mt-3">{progress}%</h3>
              <div className="w-full h-2 bg-[#f0e7eb] rounded-full mt-4 overflow-hidden">
                <div
                  className="h-full bg-[#b77d96] rounded-full"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Progress panel */}
          <div className="grid lg:grid-cols-3 gap-6 mt-8">

            <div className="lg:col-span-2 bg-white rounded-2xl border border-[#ece6e8] p-7">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold">Task progress</h3>
                  <p className="text-sm text-[#8c7b83] mt-1">Your overall completion</p>
                </div>
                <span className="text-[#8c536d] font-semibold">{progress}%</span>
              </div>

              <div className="w-full bg-[#f0e7eb] h-4 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#8c536d] rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="flex justify-between text-sm mt-4 text-[#8c7b83]">
                <span>{completed} completed</span>
                <span>{pending} remaining</span>
              </div>
            </div>

            {/* Quick actions */}
            <div className="bg-[#382b32] rounded-2xl p-7 text-white">
              <h3 className="font-bold text-lg">Quick actions</h3>
              <p className="text-sm text-[#cbb8c2] mt-2">What would you like to do?</p>

              <div className="space-y-3 mt-6">
                <Link to="/tasks" className="block bg-[#59434f] hover:bg-[#704256] rounded-xl px-4 py-3 text-sm transition">
                  + Create a task
                </Link>
                <Link to="/projects" className="block bg-[#59434f] hover:bg-[#704256] rounded-xl px-4 py-3 text-sm transition">
                  View projects →
                </Link>
                <Link to="/activity" className="block bg-[#59434f] hover:bg-[#704256] rounded-xl px-4 py-3 text-sm transition">
                  View activity →
                </Link>
              </div>
            </div>
          </div>

          {/* Recent tasks */}
          <div className="bg-white rounded-2xl border border-[#ece6e8] mt-8 overflow-hidden">
            <div className="px-7 py-6 flex justify-between items-center border-b border-[#ece6e8]">
              <div>
                <h3 className="text-lg font-bold">Recent tasks</h3>
                <p className="text-sm text-[#8c7b83] mt-1">Your latest tasks</p>
              </div>
              <Link to="/tasks" className="text-sm text-[#8c536d] font-semibold">
                View all →
              </Link>
            </div>

            {loading ? (
              <p className="p-7 text-[#8c7b83]">Loading tasks...</p>
            ) : tasks.length === 0 ? (
              <div className="p-10 text-center">
                <h4 className="font-semibold">No tasks yet</h4>
                <p className="text-sm text-[#8c7b83] mt-2">
                  Create your first task to get started.
                </p>
                <Link to="/tasks" className="inline-block mt-5 text-[#8c536d] font-semibold">
                  + Create task
                </Link>
              </div>
            ) : (
              <div>
                {tasks.slice(0, 5).map((task, i) => (
                  <div
                    key={task._id || task.id || i}
                    className="px-7 py-5 flex justify-between items-center border-b border-[#f0eaed] last:border-0"
                  >
                    <div className="min-w-0">
                      <p className={`font-medium truncate ${task.completed ? "line-through text-[#9b8992]" : ""}`}>
                        {task.title}
                      </p>
                      <p className="text-xs text-[#9b8992] mt-1">
                        {task.description || "No description"}
                      </p>
                    </div>

                    <span className={`ml-4 shrink-0 text-xs px-3 py-1.5 rounded-full ${task.completed ? "bg-[#e7f0e9] text-[#648775]" : "bg-[#f5e9ed] text-[#8c536d]"}`}>
                      {task.completed ? "Completed" : "Pending"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}

export default Dashboard;