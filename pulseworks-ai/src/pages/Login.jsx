import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { io } from "socket.io-client";
import { useAuth } from "../main.jsx";

export default function Login() {
  const { login, finishApprovalLogin } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [waitingId, setWaitingId] = useState(null);

  useEffect(() => {
    if (!waitingId) return;
    const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5001", { withCredentials: true });

    socket.on(`signin-approved-${waitingId}`, ({ accessToken, user }) => {
      finishApprovalLogin(accessToken, user);
      navigate("/dashboard");
    });

    socket.on(`signin-declined-${waitingId}`, ({ message }) => {
      setWaitingId(null);
      setError(message || "Sign-in declined.");
    });

    return () => socket.disconnect();
  }, [waitingId, finishApprovalLogin, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await login(email, password);
      if (res?.requiresApproval) setWaitingId(res.requestId);
      else navigate("/dashboard");
    } catch (err) {
      setError(err.friendly || "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#111113] text-white grid place-items-center px-4">
      <div className="w-full max-w-md bg-[#18181b] border border-zinc-800 rounded-2xl p-8 shadow-xl">
        <div className="text-center mb-6">
          <div className="w-10 h-10 mx-auto rounded-lg bg-white text-black font-bold grid place-items-center mb-3">
            P
          </div>
          <p className="text-xs text-zinc-400">PulseWorks AI</p>
          <h1 className="text-2xl font-bold mt-1">Sign in</h1>
          <p className="text-xs text-zinc-400 mt-1">Enter your email and password to continue</p>
        </div>

        {waitingId ? (
          <div className="text-center py-6 space-y-3">
            <p className="text-sm font-semibold">Waiting for Manager Approval...</p>
            <p className="text-xs text-zinc-400">
              Your live request was sent to the Manager. You will enter automatically once approved.
            </p>
            <button
              onClick={() => setWaitingId(null)}
              className="text-xs underline text-zinc-400 hover:text-white"
            >
              Cancel
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs text-zinc-300 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="manager@pulseworks.ai"
                className="w-full bg-[#111113] border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-300 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-[#111113] border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-white"
              />
            </div>

            {error && <p className="text-xs text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="w-full bg-white text-black font-semibold py-2.5 rounded-lg text-sm hover:bg-zinc-200 disabled:opacity-50"
            >
              {busy ? "Logging in..." : "Login"}
            </button>

            <p className="text-center text-xs text-zinc-400">
              Don&apos;t have an account?{" "}
              <Link to="/register" className="text-white font-semibold hover:underline">
                Register
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}