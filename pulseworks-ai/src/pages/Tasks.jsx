import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import api from "../api";

const UPLOAD_URL = "http://localhost:5000/api/upload";

const schema = z.object({
  title: z.string().min(1, "Task title is required"),
  description: z.string().optional(),
});

const NAV = [
  { to: "/dashboard", label: "Overview" },
  { to: "/tasks", label: "Tasks" },
  { to: "/projects", label: "Projects" },
  { to: "/activity", label: "Activity" },
];

const inputClass =
  "w-full bg-[#1b2230] border border-[#2b3445] rounded-lg px-4 py-3 text-white placeholder-[#5d6679] outline-none focus:border-[#2dd4bf] focus:ring-2 focus:ring-[#2dd4bf]/20 transition";

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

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

  const handleImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadError("");
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(UPLOAD_URL, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Upload failed");
      }

      setImageUrl(data.url);
    } catch (err) {
      setUploadError(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const addTask = async (data) => {
    try {
      const res = await api.post("/tasks", { ...data, image: imageUrl });
      setTasks((prev) => [res.data, ...prev]);
      reset();
      setImageUrl("");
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
    <div className="min-h-screen bg-[#0e1117] text-[#e6e9ef] flex">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col bg-[#11151d] border-r border-[#232a37] p-6">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-xl bg-[#2dd4bf] text-[#0e1117] flex items-center justify-center font-extrabold text-lg">
            P
          </div>
          <div>
            <h1 className="font-bold text-white leading-tight">PulseWorks</h1>
            <p className="text-xs text-[#8a93a5]">Workspace</p>
          </div>
        </div>

        <nav className="space-y-1">
          {NAV.map((item) => {
            const active = item.to === "/tasks";
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#1b2230] text-white border border-[#2b3445]"
                    : "text-[#8a93a5] hover:text-white hover:bg-[#161c27] border border-transparent"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-6 border-t border-[#232a37]">
          <Link to="/" className="text-sm text-[#8a93a5] hover:text-white">
            Back to home
          </Link>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0">
        <div className="md:hidden flex gap-2 overflow-x-auto px-4 py-3 bg-[#11151d] border-b border-[#232a37]">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="px-3 py-1.5 rounded-lg text-sm whitespace-nowrap text-[#c5cad6] bg-[#1b2230]"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <header className="px-6 md:px-10 py-6 border-b border-[#232a37]">
          <h2 className="text-2xl font-bold text-white">Tasks</h2>
          <p className="text-sm text-[#8a93a5] mt-1">
            {tasks.length} total, {pending} pending, {completed} completed
          </p>
        </header>

        <div className="p-6 md:p-10 max-w-4xl space-y-6">
          {/* Create task */}
          <section className="bg-[#141922] border border-[#232a37] rounded-2xl p-7">
            <h3 className="font-semibold text-white">New task</h3>

            <form onSubmit={handleSubmit(addTask)} className="space-y-5 mt-5">
              <div>
                <label className="text-sm font-medium text-[#c5cad6] block mb-2">
                  Title
                </label>
                <input
                  {...register("title")}
                  placeholder="What needs to be done?"
                  className={inputClass}
                />
                {errors.title && (
                  <p className="text-red-400 text-sm mt-2">{errors.title.message}</p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-[#c5cad6] block mb-2">
                  Description
                </label>
                <textarea
                  {...register("description")}
                  placeholder="Add details (optional)"
                  rows={3}
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-[#c5cad6] block mb-2">
                  Image
                </label>
                <div className="flex items-center gap-4">
                  <label className="cursor-pointer bg-[#1b2230] border border-[#2b3445] text-[#c5cad6] hover:text-white hover:bg-[#222b3c] px-4 py-2.5 rounded-lg text-sm font-medium transition-colors">
                    {uploading ? "Uploading..." : imageUrl ? "Change image" : "Choose image"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImage}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                  {imageUrl && (
                    <img
                      src={imageUrl}
                      alt="Preview"
                      className="w-16 h-16 object-cover rounded-lg border border-[#2b3445]"
                    />
                  )}
                </div>
                {uploadError && (
                  <p className="text-red-400 text-sm mt-2">{uploadError}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting || uploading}
                className="bg-[#2dd4bf] text-[#0e1117] px-6 py-2.5 rounded-lg font-bold hover:bg-[#5eead4] transition-colors disabled:opacity-50"
              >
                {isSubmitting ? "Adding..." : "Add task"}
              </button>
            </form>
          </section>

          {/* Task list */}
          <section className="bg-[#141922] border border-[#232a37] rounded-2xl overflow-hidden">
            <div className="px-7 py-5 border-b border-[#232a37]">
              <h3 className="font-semibold text-white">Your tasks</h3>
            </div>

            {loading ? (
              <p className="p-7 text-[#8a93a5]">Loading tasks...</p>
            ) : tasks.length === 0 ? (
              <div className="text-center p-10">
                <p className="font-semibold text-white">No tasks yet</p>
                <p className="text-sm text-[#8a93a5] mt-2">
                  Fill in the form above and add your first task.
                </p>
              </div>
            ) : (
              <ul>
                {tasks.map((task, i) => (
                  <li
                    key={task._id || task.id || i}
                    className="px-6 md:px-7 py-5 border-b border-[#1c2230] last:border-0 flex flex-col sm:flex-row justify-between gap-4 sm:items-center hover:bg-[#171d28] transition-colors"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <button
                        onClick={() => toggleTask(task)}
                        aria-label="Mark task as done"
                        className={`w-6 h-6 shrink-0 rounded-md border flex items-center justify-center mt-1 text-sm ${
                          task.completed
                            ? "bg-[#2dd4bf] border-[#2dd4bf] text-[#0e1117]"
                            : "border-[#3a4357] hover:border-[#2dd4bf]"
                        }`}
                      >
                        {task.completed && "✓"}
                      </button>

                      {task.image && (
                        <img
                          src={task.image}
                          alt=""
                          className="w-14 h-14 shrink-0 object-cover rounded-lg border border-[#2b3445]"
                        />
                      )}

                      <div className="min-w-0">
                        <h4
                          className={`font-semibold ${
                            task.completed ? "line-through text-[#5d6679]" : "text-white"
                          }`}
                        >
                          {task.title}
                        </h4>
                        <p className="text-sm text-[#8a93a5] mt-1">
                          {task.description || "No description"}
                        </p>
                        <span
                          className={`inline-block mt-3 text-xs font-medium px-3 py-1 rounded-full ${
                            task.completed
                              ? "bg-[#12302d] text-[#2dd4bf]"
                              : "bg-[#35290f] text-[#f5b45a]"
                          }`}
                        >
                          {task.completed ? "Completed" : "Pending"}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => deleteTask(task)}
                      className="text-sm font-medium text-[#8a93a5] hover:text-red-400 self-start sm:self-center transition-colors"
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default Tasks;