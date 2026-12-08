import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post("/auth/register", form);
      navigate("/login");
    } catch (err) {
      setError(err.friendly || "Registration failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3ECE1] text-[#2A1B17] flex flex-col justify-between p-6 md:p-12">
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between">
        <Link to="/" className="text-sm font-extrabold tracking-[0.2em] uppercase">
          PULSE <span className="text-[#9D5C43]">/ WORKS</span>
        </Link>
        <Link
          to="/login"
          className="px-4 py-2 rounded-full border border-[#2A1B17]/20 text-xs font-bold hover:bg-[#2A1B17] hover:text-[#F7F1E8] transition"
        >
          Log in
        </Link>
      </header>

      <main className="max-w-md w-full mx-auto bg-[#FAF6F0] border border-[#2A1B17]/10 rounded-3xl p-8 md:p-10 shadow-xl my-8">
        <p className="text-[10px] tracking-[0.25em] uppercase font-bold text-[#9D5C43]">
          CREATE ACCOUNT
        </p>
        <h1 className="font-serif text-3xl font-bold mt-1 mb-6">Join workspace.</h1>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Alex Rivera"
              className="w-full rounded-2xl border border-[#2A1B17]/15 bg-[#F3ECE1] px-4 py-3 text-sm focus:outline-none focus:border-[#9D5C43]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="alex@pulseworks.ai"
              className="w-full rounded-2xl border border-[#2A1B17]/15 bg-[#F3ECE1] px-4 py-3 text-sm focus:outline-none focus:border-[#9D5C43]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 6-8 characters"
              className="w-full rounded-2xl border border-[#2A1B17]/15 bg-[#F3ECE1] px-4 py-3 text-sm focus:outline-none focus:border-[#9D5C43]"
            />
          </div>

          {error && <p className="text-xs font-semibold text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3.5 rounded-full bg-[#2A1B17] text-[#F7F1E8] text-xs font-bold tracking-wider uppercase hover:bg-[#9D5C43] transition disabled:opacity-50"
          >
            {busy ? "Creating..." : "Create Account →"}
          </button>
        </form>
      </main>

      <footer className="max-w-6xl w-full mx-auto text-[11px] text-[#6E5A50] flex justify-between">
        <span>PULSEWORKS</span>
        <span>YOUR SPACE. YOUR PACE.</span>
      </footer>
    </div>
  );
}