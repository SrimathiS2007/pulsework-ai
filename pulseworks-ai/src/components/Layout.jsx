import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import api from "../api";
import { useAuth } from "../main.jsx";

export function Layout({ children, title, subtitle }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [pending, setPending] = useState([]);
  const [teams, setTeams] = useState({});
  const [toast, setToast] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/tasks", label: "Tasks" },
    { to: "/projects", label: "Projects" },
    { to: "/activity", label: "Activity" },
  ];
  if (user?.role === "manager") {
    links.push({ to: "/approvals", label: "Approvals" });
  }

  useEffect(() => {
    if (user?.role !== "manager") return;

    api.get("/admin/pending-logins").then((r) => setPending(r.data)).catch(() => {});

    const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5001", { withCredentials: true });
    socket.on("signin-request", (req) => {
      setPending((prev) => [req, ...prev.filter((item) => item.id !== req.id)]);
      setToast(`New sign-in request from ${req.user.name}`);
    });

    return () => socket.disconnect();
  }, [user?.role]);

  const approve = async (id) => {
    const team = teams[id] || "Full Stack";
    try {
      const { data } = await api.post(`/admin/approve/${id}`, { team });
      setPending((prev) => prev.filter((r) => r.id !== id));
      setToast(data.message);
      setTimeout(() => setToast(""), 4500);
    } catch (err) {
      setToast(err.friendly || "Approval failed");
    }
  };

  const decline = async (id) => {
    try {
      const { data } = await api.post(`/admin/decline/${id}`);
      setPending((prev) => prev.filter((r) => r.id !== id));
      setToast(data.message);
      setTimeout(() => setToast(""), 4500);
    } catch (err) {
      setToast(err.friendly || "Decline failed");
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#F3ECE1] text-[#2A1B17] flex flex-col">
      {/* Navbar */}
      <nav className="border-b border-[#2A1B17]/10 bg-[#F3ECE1]/90 backdrop-blur px-4 md:px-10 py-4 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-7">
            <Link to="/dashboard" className="text-sm font-extrabold tracking-[0.18em] uppercase text-[#2A1B17]">
              PULSE <span className="text-[#9D5C43]">/ WORKS</span>
            </Link>

            <div className="hidden md:flex items-center gap-1.5">
              {links.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                    location.pathname === l.to
                      ? "bg-[#2A1B17] text-[#F7F1E8]"
                      : "text-[#6E5A50] hover:bg-[#E7DDD0] hover:text-[#2A1B17]"
                  }`}
                >
                  {l.label}
                  {l.to === "/approvals" && pending.length > 0 && (
                    <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-[#9D5C43] text-white text-[10px]">
                      {pending.length}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3 text-xs">
            {user?.role === "manager" && (
              <Link
                to="/approvals"
                className="px-3.5 py-1.5 rounded-full bg-[#E7DDD0] text-[#2A1B17] font-semibold hover:bg-[#DDD0C0]"
              >
                Notifications ({pending.length})
              </Link>
            )}
            <span className="text-[#6E5A50]">
              {user?.name}
              <span className="ml-1.5 px-2.5 py-0.5 rounded-full border border-[#2A1B17]/20 text-[#9D5C43] uppercase text-[10px] font-bold">
                {user?.role}
              </span>
            </span>
            <button
              onClick={handleLogout}
              className="px-4 py-1.5 rounded-full bg-[#2A1B17] text-[#F7F1E8] font-semibold hover:bg-[#9D5C43] transition"
            >
              Logout
            </button>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden px-3.5 py-1.5 rounded-full border border-[#2A1B17]/25 text-xs font-bold"
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-[#2A1B17]/10 flex flex-col gap-1.5">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setMenuOpen(false)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold ${
                  location.pathname === l.to ? "bg-[#2A1B17] text-[#F7F1E8]" : "text-[#6E5A50]"
                }`}
              >
                {l.label}
              </Link>
            ))}
            <button
              onClick={handleLogout}
              className="text-left px-3.5 py-2 rounded-full text-xs font-bold text-[#9D5C43]"
            >
              Logout ({user?.name})
            </button>
          </div>
        )}
      </nav>

      {/* Page Body */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-10">
        {(title || subtitle) && (
          <div className="mb-7">
            {title && <h1 className="font-serif text-3xl md:text-4xl font-bold text-[#2A1B17]">{title}</h1>}
            {subtitle && <p className="text-xs text-[#6E5A50] mt-1">{subtitle}</p>}
          </div>
        )}
        {children}
      </main>

      {/* Same-Screen Live Socket.IO Pop-up */}
      {(toast || (user?.role === "manager" && pending.length > 0)) && (
        <div className="fixed bottom-5 right-5 z-50 w-96 max-w-[92vw] space-y-3">
          {toast && (
            <div className="rounded-2xl bg-[#2A1B17] text-[#F7F1E8] px-4 py-3 shadow-xl text-xs flex items-center justify-between gap-3">
              <span>{toast}</span>
              <button onClick={() => setToast("")} className="opacity-70 hover:opacity-100">
                ✕
              </button>
            </div>
          )}

          {user?.role === "manager" &&
            pending.map((r) => (
              <div
                key={r.id}
                className="rounded-3xl bg-[#FAF6F0] border-2 border-[#9D5C43] p-5 shadow-2xl space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] tracking-[0.22em] uppercase font-bold text-[#9D5C43]">
                      Live Sign-in Request
                    </p>
                    <p className="font-serif text-lg font-bold text-[#2A1B17] mt-0.5">
                      {r.user?.name}
                    </p>
                    <p className="text-xs text-[#6E5A50]">{r.user?.email}</p>
                  </div>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#9D5C43] animate-pulse mt-1" />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={teams[r.id] || "Full Stack"}
                    onChange={(e) => setTeams({ ...teams, [r.id]: e.target.value })}
                    className="flex-1 rounded-full border border-[#2A1B17]/20 bg-[#F3ECE1] px-3 py-2 text-xs text-[#2A1B17]"
                  >
                    <option>Full Stack</option>
                    <option>Frontend</option>
                    <option>Backend</option>
                    <option>Security</option>
                  </select>
                  <button
                    onClick={() => approve(r.id)}
                    className="px-4 py-2 rounded-full bg-[#2A1B17] text-[#F7F1E8] text-xs font-bold hover:bg-[#9D5C43] transition"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => decline(r.id)}
                    className="px-3.5 py-2 rounded-full border border-[#2A1B17]/25 text-[#6E5A50] text-xs font-semibold hover:bg-[#E7DDD0]"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

export default Layout;