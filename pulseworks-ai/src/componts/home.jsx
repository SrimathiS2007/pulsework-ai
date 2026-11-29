

import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="min-h-screen bg-[#faf6f2] text-[#44323c]">
      {/* Navbar */}
      <nav className="px-6 md:px-14 py-5 flex justify-between items-center border-b border-[#eee1e4]">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#8e5670] text-white flex items-center justify-center font-bold text-xl">
            P
          </div>
          <span className="font-bold text-xl">PulseWorks AI</span>
        </Link>

        <div className="flex items-center gap-4">
          <Link to="/login" className="text-sm font-medium">
            Login
          </Link>
          <Link
            to="/dashboard"
            className="bg-[#8e5670] text-white px-5 py-2.5 rounded-xl text-sm hover:bg-[#74445a] transition"
          >
            Workspace →
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 md:px-14 py-20 md:py-24">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-[#a56783] uppercase tracking-[0.18em] text-xs font-bold">
              Your space to make things happen
            </span>

            <h1 className="text-5xl md:text-7xl font-bold leading-[1.12] mt-5">
              Ideas into action.
              <span className="block text-[#a56783]">One task at a time.</span>
            </h1>

            <p className="text-[#86747c] text-lg leading-8 mt-6 max-w-lg">
              Plan your projects, organize your everyday tasks and keep your
              momentum going — all from one workspace.
            </p>

            <div className="flex gap-4 flex-wrap mt-8">
              <Link
                to="/tasks"
                className="bg-[#8e5670] text-white px-7 py-3.5 rounded-xl font-semibold hover:bg-[#74445a] transition"
              >
                + Add a task
              </Link>

              <Link
                to="/projects"
                className="bg-white border border-[#e5d2d9] px-7 py-3.5 rounded-xl font-semibold hover:bg-[#f3e7eb] transition"
              >
                Explore projects →
              </Link>
            </div>
          </div>

          {/* Decorative typography panel – no image */}
          <div className="bg-[#493840] rounded-[2rem] p-8 md:p-10 text-white min-h-[320px] flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <span className="text-sm text-[#e5b7c7]">A little reminder</span>
              <span className="text-[#e5b7c7] text-2xl">✳</span>
            </div>

            <div>
              <p className="text-4xl md:text-5xl font-semibold leading-tight">
                Progress
                <span className="block italic text-[#e5b7c7]">over perfection.</span>
              </p>
              <p className="text-[#dfcbd4] mt-6 leading-7">
                Clear your mind. Write it down. Start somewhere.
              </p>
            </div>

            <div className="border-t border-[#745664] pt-5 flex justify-between text-sm">
              <span className="text-[#dfcbd4]">Your workspace</span>
              <Link to="/dashboard" className="text-[#e5b7c7]">
                Open dashboard →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick access */}
      <section className="px-6 md:px-14 pb-20">
        <div className="max-w-6xl mx-auto">
          <div className="mb-9">
            <p className="text-[#a56783] text-xs uppercase tracking-[0.18em] font-bold">
              Your tools
            </p>
            <h2 className="text-3xl md:text-4xl font-bold mt-3">
              Make your workflow simpler.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Link
              to="/tasks"
              className="bg-white rounded-2xl border border-[#ead8df] p-6 hover:-translate-y-1 hover:shadow-md transition"
            >
              <div className="text-[#a56783] text-2xl font-bold">01</div>
              <h3 className="font-bold text-lg mt-4">Tasks</h3>
              <p className="text-sm text-[#86747c] mt-2 leading-6">
                Create, edit, complete and organize tasks.
              </p>
              <span className="text-[#a56783] font-medium text-sm inline-block mt-5">
                Add a task →
              </span>
            </Link>

            <Link
              to="/projects"
              className="bg-white rounded-2xl border border-[#ead8df] p-6 hover:-translate-y-1 hover:shadow-md transition"
            >
              <div className="text-[#a56783] text-2xl font-bold">02</div>
              <h3 className="font-bold text-lg mt-4">Projects</h3>
              <p className="text-sm text-[#86747c] mt-2 leading-6">
                Plan your work and manage your projects.
              </p>
              <span className="text-[#a56783] font-medium text-sm inline-block mt-5">
                View projects →
              </span>
            </Link>

            <Link
              to="/dashboard"
              className="bg-white rounded-2xl border border-[#ead8df] p-6 hover:-translate-y-1 hover:shadow-md transition"
            >
              <div className="text-[#a56783] text-2xl font-bold">03</div>
              <h3 className="font-bold text-lg mt-4">Dashboard</h3>
              <p className="text-sm text-[#86747c] mt-2 leading-6">
                See your workload and overall progress.
              </p>
              <span className="text-[#a56783] font-medium text-sm inline-block mt-5">
                View dashboard →
              </span>
            </Link>

            <Link
              to="/activity"
              className="bg-white rounded-2xl border border-[#ead8df] p-6 hover:-translate-y-1 hover:shadow-md transition"
            >
              <div className="text-[#a56783] text-2xl font-bold">04</div>
              <h3 className="font-bold text-lg mt-4">Activity</h3>
              <p className="text-sm text-[#86747c] mt-2 leading-6">
                Review your recent work and completed tasks.
              </p>
              <span className="text-[#a56783] font-medium text-sm inline-block mt-5">
                View activity →
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Closing banner */}
      <section className="px-6 md:px-14 pb-16">
        <div className="max-w-6xl mx-auto bg-[#ead5dd] rounded-3xl px-8 py-12 md:p-14 flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <h2 className="text-3xl font-bold">Ready to get things done?</h2>
            <p className="text-[#755966] mt-3">
              Your next step is only one task away.
            </p>
          </div>

          <Link
            to="/tasks"
            className="bg-[#493840] text-white px-7 py-3.5 rounded-xl font-semibold hover:bg-[#624b57] transition"
          >
            Create your task →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#ead8df] px-6 md:px-14 py-7 flex flex-col sm:flex-row justify-between gap-3">
        <span className="font-bold">PulseWorks AI</span>
        <span className="text-sm text-[#86747c]">
          Plan. Organize. Progress.
        </span>
      </footer>
    </div>
  );
}

export default Home;