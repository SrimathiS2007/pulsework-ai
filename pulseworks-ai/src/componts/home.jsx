

import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="min-h-screen bg-[#faf7f4] text-[#42313d]">
      <nav className="flex items-center justify-between px-8 md:px-16 py-6">
        <h2 className="text-2xl font-bold tracking-tight">PulseWorks</h2>

        <div className="flex gap-6 items-center text-sm">
          <Link to="/projects" className="hover:text-[#a45d7d]">Projects</Link>
          <Link to="/login" className="hover:text-[#a45d7d]">Login</Link>
          <Link
            to="/dashboard"
            className="bg-[#925570] text-white px-5 py-3 rounded-xl hover:bg-[#78445e]"
          >
            Workspace →
          </Link>
        </div>
      </nav>

      <main className="px-8 md:px-16 pt-16 pb-20">
        <p className="text-xs uppercase tracking-[4px] text-[#a45d7d] font-semibold mb-6">
          Your space to make things happen
        </p>

        <h1 className="text-5xl md:text-7xl font-bold leading-tight max-w-4xl">
          Ideas into action.
          <span className="block text-[#a45d7d]">
            One task at a time.
          </span>
        </h1>

        <p className="mt-8 text-lg text-[#82727d] max-w-xl leading-8">
          Plan your projects, organize your everyday tasks and keep
          your momentum going — all from one workspace.
        </p>

        <div className="flex flex-wrap gap-4 mt-10">
          <Link
            to="/tasks"
            className="bg-[#925570] text-white px-7 py-4 rounded-xl hover:bg-[#78445e]"
          >
            + Add a task
          </Link>

          <Link
            to="/projects"
            className="border border-[#e4cbd7] bg-white px-7 py-4 rounded-xl hover:bg-[#f4e9ef]"
          >
            Explore projects →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-24">
          {[
            ["01", "Organize", "Bring your tasks and projects into one place."],
            ["02", "Focus", "Keep track of what matters today."],
            ["03", "Progress", "Turn small steps into completed goals."],
          ].map(([number, title, description]) => (
            <div
              key={number}
              className="bg-white border border-[#eee3e8] rounded-2xl p-7"
            >
              <p className="text-[#b17b97] text-sm">{number}</p>
              <h3 className="text-xl font-bold mt-4">{title}</h3>
              <p className="text-[#82727d] mt-3 leading-6">{description}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default Home;