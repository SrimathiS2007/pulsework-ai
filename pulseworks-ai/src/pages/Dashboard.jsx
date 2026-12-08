import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import Layout from "../components/Layout";
import { useAuth } from "../main.jsx";

const card =
  "bg-[#FBF8F2] border border-[#DCCBBB] rounded-2xl shadow-[0_8px_24px_rgba(73,53,45,0.06)]";

const isDone = (t) => t.status === "Completed" || t.completed;

const dayKey = (d) =>
  new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

const dueKey = (t) => new Date(t.dueDate).toISOString().slice(0, 10);

const isOverdue = (t) => t.dueDate && !isDone(t) && dueKey(t) < dayKey(new Date());

function dueLabel(t) {
  const k = dueKey(t);
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 86400000);
  if (k < dayKey(now)) return "Overdue";
  if (k === dayKey(now)) return "Today";
  if (k === dayKey(tomorrow)) return "Tomorrow";
  return new Date(t.dueDate).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
}

function Ring({ pct }) {
  const r = 54;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative w-28 h-28 shrink-0">
      <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
        <circle cx="70" cy="70" r={r} fill="none" stroke="rgba(251,248,242,0.15)" strokeWidth="10" />
        <circle
          cx="70"
          cy="70"
          r={r}
          fill="none"
          stroke="#C3976D"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          style={{ transition: "stroke-dashoffset 1s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-serif text-xl text-[#FBF8F2]">{pct}%</span>
        <span className="text-[9px] tracking-[0.2em] uppercase text-[#C3976D]">done</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/tasks")
      .then((r) => setTasks(Array.isArray(r.data) ? r.data : []))
      .catch((error) => console.error("Task loading failed:", error))
      .finally(() => setLoading(false));
  }, []);

  const done = tasks.filter(isDone).length;
  const pending = tasks.length - done;
  const overdue = tasks.filter(isOverdue).length;
  const inProgress = tasks.filter((t) => t.status === "In Progress").length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const isManager = user?.role === "manager";

  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const firstName = user?.name?.split(" ")[0] || "there";

  const todayKey = dayKey(new Date());
  const dueToday = tasks.filter((t) => t.dueDate && !isDone(t) && dueKey(t) === todayKey).length;

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() + i * 86400000);
    const key = dayKey(d);
    return {
      key,
      label: i === 0 ? "Today" : d.toLocaleDateString("en-GB", { weekday: "short" }),
      count: tasks.filter((t) => t.dueDate && !isDone(t) && dueKey(t) === key).length,
    };
  });
  const weekMax = Math.max(1, ...week.map((w) => w.count));

  const priorities = ["High", "Medium", "Low"].map((p) => ({
    name: p,
    count: tasks.filter((t) => (t.priority || "Medium").toLowerCase() === p.toLowerCase()).length,
    color: p === "High" ? "#a8453f" : p === "Medium" ? "#C3976D" : "#4f7a4a",
  }));

  const upcoming = tasks
    .filter((t) => t.dueDate && !isDone(t))
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);

  const stats = [
    { label: "Total tasks", value: tasks.length, icon: "▦", note: "In your workspace", accent: "#8B5140" },
    { label: "Completed", value: done, icon: "✓", note: `${pct}% finished`, accent: "#4f7a4a" },
    { label: "In progress", value: inProgress, icon: "◷", note: `${pending} still open`, accent: "#a8742a" },
    { label: "Overdue", value: overdue, icon: "!", note: overdue ? "Needs attention" : "All on time", accent: "#a8453f" },
  ];

  const label = "text-[10px] tracking-[0.2em] uppercase font-semibold text-[#8B5140]";

  return (
    <Layout
      title={`${greet}, ${firstName}`}
      subtitle="Your workspace, your progress, your success."
    >
      {loading ? (
        <p className="text-sm text-[#79675A]">Loading your workspace...</p>
      ) : (
        <>
          <section className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-[#542D29] via-[#49352D] to-[#241916] text-[#FBF8F2]">
            <div className="absolute -top-16 -left-16 w-48 h-48 rounded-full bg-[#C3976D]/10" />
            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-md">
                <p className="text-[10px] tracking-[0.25em] uppercase text-[#C3976D]">
                  {new Date().toLocaleDateString("en-GB", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                </p>
                <h2 className="font-serif text-lg md:text-xl mt-2 leading-snug">
                  {tasks.length === 0
                    ? "A fresh start. Let's add your first task."
                    : pending === 0
                    ? "Everything is done. Well played."
                    : `You have ${pending} open task${pending === 1 ? "" : "s"}${
                        dueToday ? `, ${dueToday} due today` : ""
                      }.`}
                </h2>
                <p className="text-[13px] text-[#D8C4AA] mt-2">
                  {overdue
                    ? `${overdue} task${overdue === 1 ? " is" : "s are"} overdue. Start there.`
                    : "Nothing is overdue. Keep the momentum going."}
                </p>
                <div className="flex flex-wrap gap-2 mt-4">
                  <Link
                    to="/tasks"
                    className="bg-[#C3976D] text-[#241916] text-xs font-semibold px-4 py-2 rounded-full hover:bg-[#FBF8F2] transition-colors"
                  >
                    + New task
                  </Link>
                  <Link
                    to="/projects"
                    className="border border-[#C3976D]/50 text-[#FBF8F2] text-xs font-semibold px-4 py-2 rounded-full hover:bg-[#FBF8F2]/10 transition-colors"
                  >
                    View projects
                  </Link>
                </div>
              </div>
              <Ring pct={pct} />
            </div>
          </section>

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div key={s.label} className={`${card} p-4 relative overflow-hidden`}>
                <span className="absolute left-0 top-0 h-full w-1" style={{ background: s.accent }} />
                <div className="flex items-center justify-between">
                  <p className="text-xs text-[#79675A] font-medium">{s.label}</p>
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold"
                    style={{ background: `${s.accent}1f`, color: s.accent }}
                  >
                    {s.icon}
                  </span>
                </div>
                <p className="font-serif text-3xl mt-2" style={{ color: s.accent }}>
                  {s.value}
                </p>
                <p className="text-[11px] text-[#79675A] mt-0.5">{s.note}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
            <section className={`${card} p-5 lg:col-span-3`}>
              <p className={label}>Next 7 days</p>
              <h3 className="font-serif text-base text-[#542D29] mt-1">Due this week</h3>
              <div className="flex items-end justify-between gap-3 h-32 mt-4">
                {week.map((w) => (
                  <div key={w.key} className="flex-1 flex flex-col items-center justify-end h-full gap-1.5">
                    <span className="text-[11px] font-semibold text-[#542D29]">{w.count || ""}</span>
                    <div
                      className="w-full rounded-t-lg bg-gradient-to-t from-[#542D29] to-[#C3976D]"
                      style={{
                        height: `${w.count ? 12 + (w.count / weekMax) * 78 : 6}%`,
                        opacity: w.count ? 1 : 0.25,
                      }}
                    />
                    <span className="text-[10px] text-[#79675A]">{w.label}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className={`${card} p-5 lg:col-span-2`}>
              <p className={label}>Focus</p>
              <h3 className="font-serif text-base text-[#542D29] mt-1">By priority</h3>
              <div className="space-y-4 mt-4">
                {priorities.map((p) => (
                  <div key={p.name}>
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-[#49352D]">{p.name}</span>
                      <span className="text-[#79675A]">{p.count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E9DDCE] mt-1.5 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${tasks.length ? (p.count / tasks.length) * 100 : 0}%`,
                          background: p.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-[#79675A] mt-4">
                {isManager ? "Security Manager view: all workspace tasks." : "Showing your own tasks."}
              </p>
            </section>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className={`${card} p-5`}>
              <p className={label}>Coming up</p>
              <h3 className="font-serif text-base text-[#542D29] mt-1 mb-2">Upcoming deadlines</h3>
              {upcoming.length === 0 ? (
                <p className="text-xs text-[#79675A] py-4">No upcoming deadlines. Enjoy the calm.</p>
              ) : (
                <ul>
                  {upcoming.map((t) => {
                    const l = dueLabel(t);
                    return (
                      <li
                        key={t._id}
                        className="flex items-center justify-between gap-3 py-2.5 border-t border-[#E9DDCE]"
                      >
                        <p className="text-[13px] font-medium text-[#49352D] truncate">{t.title}</p>
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${
                            l === "Overdue"
                              ? "bg-[#f3d9d4] text-[#a8453f]"
                              : l === "Today"
                              ? "bg-[#542D29] text-[#FBF8F2]"
                              : "bg-[#E9DDCE] text-[#8B5140]"
                          }`}
                        >
                          {l}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className={`${card} p-5`}>
              <div className="flex justify-between items-start">
                <div>
                  <p className={label}>Workspace</p>
                  <h3 className="font-serif text-base text-[#542D29] mt-1 mb-2">Recent tasks</h3>
                </div>
                <Link to="/tasks" className="text-xs font-semibold text-[#8B5140] hover:underline">
                  View all →
                </Link>
              </div>
              {tasks.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-sm font-medium text-[#542D29]">Nothing here yet</p>
                  <Link to="/tasks" className="inline-block mt-2 text-xs text-[#8B5140] font-semibold">
                    Create a task →
                  </Link>
                </div>
              ) : (
                <ul>
                  {tasks.slice(0, 5).map((t) => {
                    const completed = isDone(t);
                    const late = isOverdue(t);
                    return (
                      <li
                        key={t._id}
                        className="flex items-center justify-between gap-3 py-2.5 border-t border-[#E9DDCE]"
                      >
                        <p
                          className={`text-[13px] font-medium truncate ${
                            completed ? "line-through text-[#a8978a]" : "text-[#49352D]"
                          }`}
                        >
                          {t.title}
                        </p>
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${
                            completed
                              ? "bg-[#e4ecdc] text-[#4f7a4a]"
                              : late
                              ? "bg-[#f3d9d4] text-[#a8453f]"
                              : t.status === "In Progress"
                              ? "bg-[#efe4cf] text-[#8a6a2e]"
                              : "bg-[#E9DDCE] text-[#8B5140]"
                          }`}
                        >
                          {completed ? "Completed" : late ? "Overdue" : t.status || "Pending"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </Layout>
  );
}