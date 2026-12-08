import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import { useAuth } from "./main.jsx";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import Projects from "./componts/projects";
import Activity from "./pages/Activity";
import Approvals from "./pages/Approvals";
import "./App.css";

function Landing() {
  const { user } = useAuth();
  const primaryTo = user ? "/dashboard" : "/login";

  return (
    <div
      className="min-h-screen w-full bg-[#110C0A] text-[#F6EFE6] overflow-x-hidden selection:bg-[#D49B6A] selection:text-[#110C0A]"
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .serif-accent { font-family: 'Instrument Serif', Georgia, serif; }
        .coffee-grid {
          background-image: radial-gradient(rgba(212, 155, 106, 0.11) 1px, transparent 1px);
          background-size: 28px 28px;
        }
      `}</style>

      {/* Ambient Glow + Subtle Dot Grid */}
      <div className="relative coffee-grid">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] max-w-full h-[480px] blur-[130px] opacity-35"
          style={{ background: "radial-gradient(circle, #C88A55 0%, #542D29 45%, transparent 75%)" }}
        />

        {/* Floating Glass Navbar */}
        <div className="sticky top-4 z-40 px-4 md:px-10 pt-4">
          <header className="max-w-7xl mx-auto rounded-full border border-white/10 bg-[#1B1310]/85 backdrop-blur-xl px-5 md:px-7 py-3 flex items-center justify-between shadow-2xl">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#E2B284] to-[#9D5C43] text-[#110C0A] font-extrabold text-xs grid place-items-center">
                P
              </span>
              <span className="text-sm font-bold tracking-tight text-[#F6EFE6]">
                PulseWorks
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-8 text-xs font-medium text-[#B8A89A]">
              <a href="#features" className="hover:text-[#F6EFE6] transition">Features</a>
              <a href="#teams" className="hover:text-[#F6EFE6] transition">For Teams</a>
            </nav>

            <div className="flex items-center gap-2.5 text-xs font-semibold">
              <Link
                to={user ? "/dashboard" : "/register"}
                className="hidden sm:inline-block px-3.5 py-1.5 text-[#CBBBA9] hover:text-white transition"
              >
                {user ? "Workspace" : "Create Account"}
              </Link>
              <Link
                to={primaryTo}
                className="px-4 py-2 rounded-full bg-[#F6EFE6] text-[#110C0A] hover:bg-[#D49B6A] transition font-bold"
              >
                {user ? "Open App →" : "Sign in →"}
              </Link>
            </div>
          </header>
        </div>

        {/* Full-Page Centered Hero */}
        <section className="relative max-w-7xl mx-auto px-5 md:px-12 min-h-[70vh] flex flex-col items-center justify-center text-center py-20">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#D49B6A]/30 bg-[#D49B6A]/10 text-[11px] font-semibold text-[#E5B88B] mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D49B6A] animate-pulse" />
            Simple · Organized · Built for Teams
          </div>

          <h1
            className="font-extrabold tracking-tight leading-[1.02] text-[#F6EFE6] max-w-5xl mx-auto"
            style={{ fontSize: "clamp(2.8rem, 7vw, 5.6rem)" }}
          >
            Organize your team with{" "}
            <span className="serif-accent italic font-normal text-[#D49B6A]">effortless</span>{" "}
            clarity.
          </h1>

          <p className="mt-7 text-sm md:text-lg text-[#B5A495] max-w-2xl mx-auto leading-relaxed">
            Bring tasks, projects, and daily team check-ins together in one calm workspace — so
            managers stay in control and team members stay focused on what matters.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              to={primaryTo}
              className="px-8 py-4 rounded-full bg-gradient-to-r from-[#E2B284] to-[#C27D4E] text-[#110C0A] text-xs font-extrabold uppercase tracking-wider hover:brightness-110 transition shadow-[0_10px_35px_rgba(212,155,106,0.3)]"
            >
              {user ? "Open Workspace" : "Get Started"}
            </Link>
            <Link
              to="/register"
              className="px-8 py-4 rounded-full border border-white/15 bg-white/[0.03] text-[#F6EFE6] text-xs font-bold uppercase tracking-wider hover:bg-white/[0.08] transition"
            >
              Create Account
            </Link>
          </div>

          {/* Everyday User Highlights */}
          <div className="mt-16 w-full grid grid-cols-2 md:grid-cols-4 gap-3 text-left">
            {[
              { k: "Daily Tasks", v: "Clear & Trackable" },
              { k: "Team Sign-ins", v: "One-Click Approval" },
              { k: "Progress", v: "Live Updates" },
              { k: "Account Safety", v: "Always Protected" },
            ].map((item) => (
              <div
                key={item.k}
                className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur px-5 py-4"
              >
                <p className="text-[11px] uppercase tracking-wider text-[#9E8D7F]">{item.k}</p>
                <p className="text-base md:text-lg font-bold text-[#F6EFE6] mt-1">{item.v}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bento Features Grid */}
      <section id="features" className="max-w-7xl mx-auto px-5 md:px-12 py-16">
        <div className="mb-10">
          <p className="text-[11px] uppercase tracking-[0.25em] font-bold text-[#D49B6A]">
            Made For Everyday Work
          </p>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mt-2">
            Everything your team needs.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          <div className="md:col-span-2 rounded-3xl border border-white/10 bg-[#1A120F] p-8 flex flex-col justify-between gap-6">
            <div>
              <span className="text-xs font-bold text-[#D49B6A]">01 · TEAM APPROVALS</span>
              <h3 className="text-2xl font-bold mt-2">Approve teammates in one click</h3>
              <p className="text-sm text-[#A9988A] mt-2.5 max-w-xl leading-relaxed">
                Get notified right on your screen the moment a teammate signs in. Assign them to
                the right team or decline access without interrupting your workflow.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-[11px] text-[#E5B88B]">
              {["Instant Alerts", "Team Assignment", "Total Control"].map((t) => (
                <span key={t} className="px-3 py-1 rounded-full bg-[#D49B6A]/10 border border-[#D49B6A]/20">
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-[#231813] to-[#17100D] p-8 flex flex-col justify-between gap-6">
            <div>
              <span className="text-xs font-bold text-[#D49B6A]">02 · ACCOUNT SAFETY</span>
              <h3 className="text-xl font-bold mt-2">Built-in Sign-in Protection</h3>
              <p className="text-sm text-[#A9988A] mt-2 leading-relaxed">
                Repeated wrong password attempts automatically pause access so your team&apos;s
                workspace stays safe.
              </p>
            </div>
            <div className="text-xs font-medium text-[#E5B88B] bg-black/30 rounded-xl p-3 border border-white/5">
              ✓ Automatic lock after 3 failed tries
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#1A120F] p-8">
            <span className="text-xs font-bold text-[#D49B6A]">03 · PRIVATE FOCUS</span>
            <h3 className="text-xl font-bold mt-2">Your Work Stays Yours</h3>
            <p className="text-sm text-[#A9988A] mt-2.5 leading-relaxed">
              Every team member sees only the tasks assigned to them, keeping everyone focused with
              zero clutter.
            </p>
          </div>

          <div id="teams" className="md:col-span-2 rounded-3xl border border-white/10 bg-[#1A120F] p-8 grid sm:grid-cols-2 gap-6">
            <div>
              <span className="text-xs font-bold text-[#D49B6A]">FOR MANAGERS</span>
              <h4 className="text-lg font-bold mt-1.5">Lead with clarity</h4>
              <ul className="mt-3 space-y-2 text-xs md:text-sm text-[#B5A495]">
                <li>• Create, edit, and assign tasks to any member</li>
                <li>• Mark tasks as pending or completed anytime</li>
                <li>• Approve sign-ins &amp; view full team activity</li>
              </ul>
            </div>
            <div className="sm:border-l sm:border-white/10 sm:pl-6">
              <span className="text-xs font-bold text-[#D49B6A]">FOR MEMBERS</span>
              <h4 className="text-lg font-bold mt-1.5">Stay in your flow</h4>
              <ul className="mt-3 space-y-2 text-xs md:text-sm text-[#B5A495]">
                <li>• View only your own assigned tasks &amp; deadlines</li>
                <li>• Update your progress as soon as work is done</li>
                <li>• Review your personal activity history anytime</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-7xl mx-auto px-5 md:px-12 py-16">
        <div className="rounded-3xl border border-[#D49B6A]/25 bg-gradient-to-br from-[#281A14] via-[#1B120F] to-[#120C0A] p-10 md:p-16 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Ready to start your day?
          </h2>
          <p className="text-sm md:text-base text-[#B5A495] mt-3 max-w-lg mx-auto">
            Sign in to organize your tasks, collaborate with your team, and keep every project
            moving forward.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link
              to={primaryTo}
              className="px-8 py-4 rounded-full bg-[#F6EFE6] text-[#110C0A] text-xs font-extrabold uppercase tracking-wider hover:bg-[#D49B6A] transition"
            >
              {user ? "Open Workspace →" : "Sign in Now →"}
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 max-w-7xl mx-auto px-5 md:px-12 py-8 flex flex-wrap justify-between gap-3 text-xs text-[#7D6D60]">
        <span className="font-bold text-[#F6EFE6]">PulseWorks</span>
        <span>Your Space. Your Pace.</span>
        <span>© 2026 PulseWorks</span>
      </footer>
    </div>
  );
}

function Protected({ children, managerOnly = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#110C0A] grid place-items-center text-[#D49B6A] text-sm font-semibold">
        Loading your workspace...
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (managerOnly && user.role !== "manager") return <Navigate to="/dashboard" replace />;
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
        <Route path="/tasks" element={<Protected><Tasks /></Protected>} />
        <Route path="/projects" element={<Protected><Projects /></Protected>} />
        <Route path="/activity" element={<Protected><Activity /></Protected>} />
        <Route
          path="/approvals"
          element={
            <Protected managerOnly>
              <Approvals />
            </Protected>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;