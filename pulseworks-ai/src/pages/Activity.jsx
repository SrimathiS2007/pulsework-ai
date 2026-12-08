import { useEffect, useState } from "react";
import api from "../api";
import Layout from "../components/Layout";
import { useAuth } from "../main.jsx";

const card =
  "bg-[#FBF8F2] border border-[#DCCBBB] rounded-2xl shadow-[0_8px_24px_rgba(73,53,45,0.06)]";

const ICONS = {
  task_created: { icon: "+", bg: "#E9DDCE", fg: "#8B5140" },
  task_updated: { icon: "✓", bg: "#e4ecdc", fg: "#4f7a4a" },
  task_deleted: { icon: "×", bg: "#f3d9d4", fg: "#a8453f" },
};

function timeAgo(date) {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

export default function Activity() {
  const { user } = useAuth();
  const isManager = user?.role === "manager";
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/activity");
        setItems(Array.isArray(res.data) ? res.data : []);
      } catch {
        // Fallback: if the activity route is not set up, show tasks as a timeline
        try {
          const res = await api.get("/tasks");
          const tasks = Array.isArray(res.data) ? res.data : [];
          setItems(
            tasks.map((t) => ({
              _id: t._id,
              action: t.completed ? "task_updated" : "task_created",
              message: `Task "${t.title}" is ${t.completed ? "completed" : "pending"}`,
              createdAt: t.updatedAt || t.createdAt,
              user: t.user,
            }))
          );
        } catch {
          setItems([]);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const count = (a) => items.filter((i) => i.action === a).length;
  const stats = [
    { label: "Total events", value: items.length },
    { label: "Tasks created", value: count("task_created") },
    { label: "Updates", value: count("task_updated") },
    { label: "Deletions", value: count("task_deleted") },
  ];

  return (
    <Layout
      title="Activity"
      subtitle={isManager ? "Everything happening across the workspace" : "Your recent activity"}
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className={`${card} p-4`}>
            <p className="text-xs text-[#79675A]">{s.label}</p>
            <p className="font-serif text-2xl text-[#8B5140] mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <section className={`${card} p-5`}>
        <h3 className="font-serif text-base text-[#542D29] mb-3">Recent activity</h3>

        {loading ? (
          <p className="text-xs text-[#79675A]">Loading activity...</p>
        ) : items.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-sm font-medium text-[#542D29]">No activity yet</p>
            <p className="text-xs text-[#79675A] mt-1">
              Create or complete a task and it will show up here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#E9DDCE]">
            {items.map((it) => {
              const style = ICONS[it.action] || ICONS.task_updated;
              const who = it.user && typeof it.user === "object" ? it.user.name : "";
              return (
                <li key={it._id} className="flex items-start gap-3 py-3">
                  <div
                    className="w-8 h-8 shrink-0 rounded-lg flex items-center justify-center text-sm font-bold"
                    style={{ background: style.bg, color: style.fg }}
                  >
                    {style.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium text-[#49352D]">{it.message}</p>
                    <p className="text-[11px] text-[#79675A] mt-0.5">
                      {isManager && who ? `${who} · ` : ""}
                      {timeAgo(it.createdAt)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </Layout>
  );
}