

  import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import api from "../api";

const schema = z.object({
  title: z.string().min(1, "Task title is required"),
  description: z.string().optional(),
});

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
  });

  const fetchTasks = async () => {
    try {
      const res = await api.get("/tasks");
      setTasks(res.data);
    } catch {
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async (data) => {
    try {
      const res = await api.post("/tasks", data);
      setTasks((prev) => [res.data, ...prev]);
      reset();
    } catch (error) {
      alert(error.friendly || "Unable to create task");
    }
  };

  const toggleTask = async (task) => {
    try {
      const res = await api.put(`/tasks/${task._id || task.id}`, {
        ...task,
        completed: !task.completed,
      });

      setTasks((prev) =>
        prev.map((t) =>
          (t._id || t.id) === (task._id || task.id) ? res.data : t
        )
      );
    } catch (error) {
      alert(error.friendly || "Unable to update task");
    }
  };

  const deleteTask = async (task) => {
    try {
      await api.delete(`/tasks/${task._id || task.id}`);
      setTasks((prev) =>
        prev.filter((t) => (t._id || t.id) !== (task._id || task.id))
      );
    } catch (error) {
      alert(error.friendly || "Unable to delete task");
    }
  };

  const completed = tasks.filter((t) => t.completed).length;
  const pending = tasks.filter((t) => !t.completed).length;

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
          <Link to="/dashboard" className="block px-4 py-3 rounded-xl text-[#e0d3da] hover:bg-[#59434f]">
            Overview
          </Link>
          <Link to="/tasks" className="block px-4 py-3 rounded-xl bg-[#59434f]">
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
        <header className="bg-white border-b border-[#ece6e8] px-6 md:px-10 py-5">
          <p className="text-sm text-[#98858e]">Workspace / Tasks</p>
          <h1 className="text-2xl font-bold mt-1">Tasks</h1>
        </header>

        <div className="p-6 md:p-10 max-w-7xl mx-auto">

          {/* Intro */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold">Manage your tasks</h2>
            <p className="text-[#8c7b83] mt-2">
              Create tasks, keep track of them and get things done.
            </p>
          </div>

          {/* Stats */}
          <div className="grid sm:grid-cols-3 gap-5 mb-8">
            <div className="bg-white border border-[#ece6e8] rounded-2xl p-6">
              <p className="text-sm text-[#8c7b83]">Total tasks</p>
              <h3 className="text-3xl font-bold mt-3">{tasks.length}</h3>
            </div>
            <div className="bg-white border border-[#ece6e8] rounded-2xl p-6">
              <p className="text-sm text-[#8c7b83]">Pending</p>
              <h3 className="text-3xl font-bold mt-3 text-[#b17a61]">{pending}</h3>
            </div>
            <div className="bg-white border border-[#ece6e8] rounded-2xl p-6">
              <p className="text-sm text-[#8c7b83]">Completed</p>
              <h3 className="text-3xl font-bold mt-3 text-[#648775]">{completed}</h3>
            </div>
          </div>

          {/* Add Task Form */}
          <div className="bg-white border border-[#ece6e8] rounded-2xl p-7 mb-8">
            <h3 className="text-lg font-bold">Create a new task</h3>
            <p className="text-sm text-[#8c7b83] mt-1 mb-6">
              Add something you need to accomplish.
            </p>

            <form onSubmit={handleSubmit(addTask)} className="space-y-5">
              <div>
                <label className="text-sm font-semibold block mb-2">
                  Task title
                </label>
                <input
                  {...register("title")}
                  placeholder="What needs to be done?"
                  className="w-full border border-[#e8dce1] bg-[#faf7f5] rounded-xl px-4 py-3 outline-none focus:border-[#a56783]"
                />
                {errors.title && (
                  <p className="text-red-500 text-sm mt-2">
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold block mb-2">
                  Description
                </label>
                <textarea
                  {...register("description")}
                  placeholder="Add some details (optional)"
                  rows={3}
                  className="w-full border border-[#e8dce1] bg-[#faf7f5] rounded-xl px-4 py-3 outline-none focus:border-[#a56783] resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#8c536d] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#704256] transition disabled:opacity-60"
              >
                {isSubmitting ? "Adding..." : "+ Add task"}
              </button>
            </form>
          </div>

          {/* Task List */}
          <div className="bg-white border border-[#ece6e8] rounded-2xl overflow-hidden">
            <div className="px-7 py-6 border-b border-[#ece6e8]">
              <h3 className="text-lg font-bold">Your task list</h3>
              <p className="text-sm text-[#8c7b83] mt-1">
                Manage and update your tasks.
              </p>
            </div>

            {loading ? (
              <p className="p-7 text-[#8c7b83]">Loading tasks...</p>
            ) : tasks.length === 0 ? (
              <div className="text-center p-10">
                <h4 className="font-semibold">Your task list is empty</h4>
                <p className="text-sm text-[#8c7b83] mt-2">
                  Create your first task above.
                </p>
              </div>
            ) : (
              <div>
                {tasks.map((task, i) => (
                  <div
                    key={task._id || task.id || i}
                    className="px-6 md:px-7 py-5 border-b border-[#f0eaed] last:border-0 flex flex-col sm:flex-row justify-between gap-4 sm:items-center"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <button
                        onClick={() => toggleTask(task)}
                        className={`w-6 h-6 shrink-0 rounded-md border flex items-center justify-center mt-1 ${task.completed ? "bg-[#648775] border-[#648775] text-white" : "border-[#d8c5ce]"}`}
                      >
                        {task.completed && "✓"}
                      </button>

                      <div className="min-w-0">
                        <h4 className={`font-semibold ${task.completed ? "line-through text-[#9b8992]" : ""}`}>
                          {task.title}
                        </h4>
                        <p className="text-sm text-[#8c7b83] mt-1">
                          {task.description || "No description"}
                        </p>
                        <span className={`inline-block mt-3 text-xs px-3 py-1 rounded-full ${task.completed ? "bg-[#e7f0e9] text-[#648775]" : "bg-[#f5e9ed] text-[#8c536d]"}`}>
                          {task.completed ? "Completed" : "Pending"}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => deleteTask(task)}
                      className="text-sm text-[#ad617f] hover:text-red-600 font-medium self-start sm:self-center"
                    >
                      Delete
                    </button>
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

export default Tasks;