import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import api from "../api";
import Layout from "../components/Layout";
import { useAuth } from "../main.jsx";

const schema = z.object({
  title: z.string().min(1, "Task title is required"),
  description: z.string().optional(),
  priority: z.enum(["low", "medium", "high"]),
  dueDate: z.string().optional(),
  assignedTo: z.string().optional(),
});

const inputClass =
  "w-full bg-[#FBF8F2] border border-[#DCCBBB] rounded-xl px-3.5 py-2.5 text-[13px] text-[#49352D] placeholder-[#a8978a] outline-none focus:border-[#8B5140] focus:ring-4 focus:ring-[#8B5140]/10 transition";

const card =
  "bg-[#FBF8F2] border border-[#DCCBBB] rounded-2xl shadow-[0_8px_24px_rgba(73,53,45,0.06)]";

const labelClass = "text-[11px] font-semibold text-[#79675A] block mb-1.5";

const PRIORITY_STYLE = {
  high: "bg-[#f3d9d4] text-[#a8453f]",
  medium: "bg-[#efe4cf] text-[#8a6a2e]",
  low: "bg-[#e4ecdc] text-[#4f7a4a]",
};

const EMPTY = { title: "", description: "", priority: "medium", dueDate: "", assignedTo: "" };

const todayStr = () => new Date().toLocaleDateString("en-CA");
const dueStr = (t) => (t.dueDate ? String(t.dueDate).slice(0, 10) : "");
const isOverdue = (t) => !t.completed && dueStr(t) && dueStr(t) < todayStr();
const showDate = (t) =>
  new Date(t.dueDate).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
const ownerName = (t) => (t.user && typeof t.user === "object" ? t.user.name : "");

function Tasks() {
  const { user } = useAuth();
  const isManager = user?.role === "manager";

  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: EMPTY });

  const fetchTasks = async () => {
    try {
      const res = await api.get("/tasks");
      setTasks(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setTasks([]);
      setMessage(e.friendly || "Could not load tasks");
    } finally {
      setLoading(false);
    }
  };

  const fetchMembers = async () => {
    try {
      const res = await api.get("/tasks/members");
      const list = Array.isArray(res.data) ? res.data : [];
      setMembers(list);
      if (list.length === 0) setMessage("Members list came back empty");
    } catch (e) {
      setMembers([]);
      setMessage(
        "Members failed: " +
          (e.response?.status || "") +
          " " +
          (e.response?.data?.message || e.message)
      );
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    if (isManager) fetchMembers();
  }, [isManager]);

  const handleImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setMessage("");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await api.post("/upload", fd);
      setImageUrl(res.data.url);
    } catch (err) {
      setMessage(err.friendly || "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const generateDescription = async () => {
    const title = (getValues("title") || "").trim();
    if (!title) {
      setMessage("Type a task title first, then click Generate with AI");
      return;
    }
    setMessage("");
    setAiLoading(true);
    try {
      const res = await api.post("/tasks/ai-description", { title });
      setValue("description", res.data.description || "", { shouldDirty: true });
    } catch (err) {
      setMessage(
        err.response?.data?.message || err.friendly || "AI is unavailable right now"
      );
    } finally {
      setAiLoading(false);
    }
  };

  const clearForm = () => {
    reset(EMPTY);
    setImageUrl("");
    setEditingId(null);
  };

  const submitTask = async (data) => {
    setMessage("");
    const { assignedTo, ...rest } = data;
    const body = { ...rest, dueDate: data.dueDate || "", image: imageUrl };
    try {
      if (editingId) {
        const res = await api.put(`/tasks/${editingId}`, body);
        setTasks((prev) => prev.map((t) => (t._id === editingId ? res.data : t)));
      } else {
        if (isManager && assignedTo) body.assignedTo = assignedTo;
        const res = await api.post("/tasks", body);
        setTasks((prev) => [res.data, ...prev]);
      }
      clearForm();
    } catch (err) {
      setMessage(err.friendly || "Unable to save task");
    }
  };

  const startEdit = (task) => {
    setEditingId(task._id);
    setImageUrl(task.image || "");
    reset({
      title: task.title,
      description: task.description || "",
      priority: task.priority || "medium",
      dueDate: dueStr(task),
      assignedTo: "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleTask = async (task) => {
    setMessage("");
    try {
      const res = await api.put(`/tasks/${task._id}`, { completed: !task.completed });
      setTasks((prev) => prev.map((t) => (t._id === task._id ? res.data : t)));
    } catch (err) {
      setMessage(err.friendly || "Unable to update task");
    }
  };

  const deleteTask = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    setMessage("");
    try {
      await api.delete(`/tasks/${task._id}`);
      setTasks((prev) => prev.filter((t) => t._id !== task._id));
      if (editingId === task._id) clearForm();
    } catch (err) {
      setMessage(err.friendly || "Unable to delete task");
    }
  };

  const completed = tasks.filter((t) => t.completed).length;
  const pending = tasks.length - completed;
  const overdue = tasks.filter(isOverdue).length;

  const stats = [
    { label: "Total", value: tasks.length },
    { label: "Pending", value: pending },
    { label: "Completed", value: completed },
    { label: "Overdue", value: overdue },
  ];

  const visible = tasks.filter((t) => {
    if (filter === "pending" && t.completed) return false;
    if (filter === "completed" && !t.completed) return false;
    if (filter === "overdue" && !isOverdue(t)) return false;
    const q = search.trim().toLowerCase();
    if (q) {
      const hay = `${t.title} ${t.description || ""} ${ownerName(t)}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const tabs = [
    ["all", "All"],
    ["pending", "Pending"],
    ["completed", "Completed"],
    ["overdue", "Overdue"],
  ];

  return (
    <Layout
      title="Tasks"
      subtitle={
        isManager
          ? "Security Manager: create tasks for members and manage every task"
          : "Create and manage your own tasks"
      }
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className={`${card} p-4`}>
            <p className="text-xs text-[#79675A]">{s.label}</p>
            <p className="font-serif text-2xl text-[#8B5140] mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {message && (
        <div className="rounded-xl border border-[#e3b9b2] bg-[#f3d9d4] text-[#a8453f] text-xs px-4 py-2.5">
          {message}
        </div>
      )}

      <section className={`${card} p-5`}>
        <h3 className="font-serif text-base text-[#542D29]">
          {editingId ? "Edit task" : "New task"}
        </h3>

        <form onSubmit={handleSubmit(submitTask)} className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Title</label>
            <input
              {...register("title")}
              placeholder="What needs to be done?"
              className={inputClass}
            />
            {errors.title && (
              <p className="text-[#a8453f] text-xs mt-1.5">{errors.title.message}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-semibold text-[#79675A]">Description</label>
              <button
                type="button"
                onClick={generateDescription}
                disabled={aiLoading}
                className="text-[11px] font-medium bg-[#E9DDCE] text-[#8B5140] hover:bg-[#DCCBBB] px-3 py-1 rounded-full transition-colors disabled:opacity-50"
              >
                {aiLoading ? "Generating..." : "✨ Generate with AI"}
              </button>
            </div>
            <textarea
              {...register("description")}
              placeholder="Add details (optional)"
              rows={3}
              className={`${inputClass} resize-none`}
            />
          </div>

          <div
            className={`grid grid-cols-1 gap-3 ${
              isManager && !editingId ? "sm:grid-cols-3" : "sm:grid-cols-2"
            }`}
          >
            <div>
              <label className={labelClass}>Priority</label>
              <select {...register("priority")} className={inputClass}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Due date</label>
              <input type="date" {...register("dueDate")} className={inputClass} />
            </div>
            {isManager && !editingId && (
              <div>
                <label className={labelClass}>Assign to member</label>
                <select {...register("assignedTo")} className={inputClass}>
                  <option value="">Myself</option>
                  {members.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div>
            <label className={labelClass}>Image (optional)</label>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer bg-[#E9DDCE] text-[#8B5140] hover:bg-[#DCCBBB] px-3.5 py-2 rounded-lg text-xs font-medium transition-colors">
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
                  className="w-12 h-12 object-cover rounded-lg border border-[#DCCBBB]"
                />
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isSubmitting || uploading}
              className="bg-[#542D29] text-[#FBF8F2] text-xs px-5 py-2.5 rounded-full font-semibold hover:bg-[#8B5140] transition-colors disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : editingId ? "Save changes" : "Add task"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={clearForm}
                className="text-xs px-5 py-2.5 rounded-full border border-[#DCCBBB] text-[#79675A] hover:bg-[#E9DDCE] transition-colors"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <h3 className="font-serif text-base text-[#542D29]">
            {isManager ? "All tasks" : "Your tasks"}
          </h3>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks or people..."
            className="bg-[#FBF8F2] border border-[#DCCBBB] rounded-xl px-3.5 py-2 text-xs outline-none focus:border-[#8B5140] focus:ring-4 focus:ring-[#8B5140]/10 sm:w-60"
          />
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {tabs.map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-3.5 py-1.5 rounded-full text-xs transition-colors ${
                filter === key
                  ? "bg-[#542D29] text-[#FBF8F2] font-medium"
                  : "bg-[#FBF8F2] border border-[#DCCBBB] text-[#79675A] hover:bg-[#E9DDCE]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-xs text-[#79675A]">Loading tasks...</p>
        ) : visible.length === 0 ? (
          <div className={`${card} text-center p-8`}>
            <p className="text-sm font-medium text-[#542D29]">No tasks to show</p>
            <p className="text-xs text-[#79675A] mt-1">
              {tasks.length === 0
                ? "Fill in the form above and add your first task."
                : "Try another filter or search."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {visible.map((task) => (
              <article
                key={task._id}
                className={`${card} overflow-hidden hover:-translate-y-0.5 transition-transform`}
              >
                {task.image && (
                  <img src={task.image} alt="" className="w-full h-32 object-cover" />
                )}

                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleTask(task)}
                      aria-label="Mark task as done"
                      className={`w-5 h-5 shrink-0 rounded-full border-2 flex items-center justify-center mt-0.5 text-[10px] transition-colors ${
                        task.completed
                          ? "bg-[#8B5140] border-[#8B5140] text-white"
                          : "border-[#C6AD96] hover:border-[#8B5140]"
                      }`}
                    >
                      {task.completed && "✓"}
                    </button>
                    <div className="min-w-0">
                      <h4
                        className={`text-sm font-semibold ${
                          task.completed ? "line-through text-[#a8978a]" : "text-[#49352D]"
                        }`}
                      >
                        {task.title}
                      </h4>
                      <p className="text-xs text-[#79675A] mt-1">
                        {task.description || "No description"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <span
                      className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${
                        task.completed
                          ? "bg-[#e4ecdc] text-[#4f7a4a]"
                          : isOverdue(task)
                          ? "bg-[#f3d9d4] text-[#a8453f]"
                          : "bg-[#E9DDCE] text-[#8B5140]"
                      }`}
                    >
                      {task.completed ? "Completed" : isOverdue(task) ? "Overdue" : "Pending"}
                    </span>
                    <span
                      className={`text-[11px] font-medium px-2.5 py-1 rounded-full capitalize ${
                        PRIORITY_STYLE[task.priority || "medium"]
                      }`}
                    >
                      {task.priority || "medium"}
                    </span>
                    {task.dueDate && (
                      <span className="text-[11px] text-[#79675A]">Due {showDate(task)}</span>
                    )}
                  </div>

                  {isManager && ownerName(task) && (
                    <p className="text-[11px] text-[#79675A] mt-2.5">
                      Assigned to {ownerName(task)}
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-4 mt-3">
                    <button
                      onClick={() => startEdit(task)}
                      className="text-xs text-[#8B5140] hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteTask(task)}
                      className="text-xs text-[#79675A] hover:text-[#a8453f] transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </Layout>
  );
}

export default Tasks;