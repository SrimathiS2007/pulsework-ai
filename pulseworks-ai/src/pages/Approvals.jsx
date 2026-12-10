import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import Layout from "../components/Layout";
import api from "../api";

export default function Approvals() {
  const [requests, setRequests] = useState([]);
  const [members, setMembers] = useState([]);
  const [teams, setTeams] = useState({});
  const [message, setMessage] = useState("");

  const loadMembers = () => {
    api
      .get("/admin/users")
      .then((r) => setMembers(r.data.filter((u) => u.role !== "manager")))
      .catch(() => {});
  };

  useEffect(() => {
    api.get("/admin/pending-logins").then((r) => setRequests(r.data)).catch(() => {});
    loadMembers();

    const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5001", { withCredentials: true });
    socket.on("signin-request", (req) => {
      setRequests((prev) => [req, ...prev.filter((x) => x.id !== req.id)]);
    });

    return () => socket.disconnect();
  }, []);

  const approve = async (id) => {
    const team = teams[id] || "Full Stack";
    const { data } = await api.post(`/admin/approve/${id}`, { team });
    setMessage(data.message);
    setRequests((prev) => prev.filter((r) => r.id !== id));
    loadMembers();
  };

  const decline = async (id) => {
    const { data } = await api.post(`/admin/decline/${id}`);
    setMessage(data.message);
    setRequests((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <Layout
      title="Sign-in Approvals"
      subtitle="Approve incoming member sessions, assign a team, or decline access."
    >
      <div className="space-y-5">
        {message && (
          <div className="rounded-2xl bg-[#2A1B17] text-[#F7F1E8] px-4 py-3 text-sm flex justify-between">
            <span>{message}</span>
            <button onClick={() => setMessage("")}>✕</button>
          </div>
        )}

        <div className="bg-[#FAF6F0] border border-[#2A1B17]/10 rounded-3xl p-6 md:p-8 shadow-sm">
          <h2 className="font-serif text-xl font-bold text-[#2A1B17]">
            Pending Sign-in Requests ({requests.length})
          </h2>
          <p className="text-xs text-[#6E5A50] mt-1 mb-6">
            Incoming member requests also pop up live in the bottom-right corner on every page.
          </p>

          {requests.length === 0 ? (
            <p className="text-sm text-[#6E5A50] py-10 text-center">
              No pending sign-in requests right now.
            </p>
          ) : (
            <div className="space-y-3">
              {requests.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#F3ECE1] border border-[#2A1B17]/10"
                >
                  <div>
                    <p className="font-bold text-sm text-[#2A1B17]">{r.user?.name}</p>
                    <p className="text-xs text-[#6E5A50]">{r.user?.email}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={teams[r.id] || "Full Stack"}
                      onChange={(e) => setTeams({ ...teams, [r.id]: e.target.value })}
                      className="bg-[#FAF6F0] border border-[#2A1B17]/20 rounded-full px-3.5 py-2 text-xs text-[#2A1B17]"
                    >
                      <option>Full Stack</option>
                      <option>Frontend</option>
                      <option>Backend</option>
                      <option>Security</option>
                    </select>
                    <button
                      onClick={() => approve(r.id)}
                      className="bg-[#2A1B17] text-[#F7F1E8] px-4 py-2 rounded-full text-xs font-bold hover:bg-[#9D5C43] transition"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => decline(r.id)}
                      className="border border-[#2A1B17]/25 text-[#6E5A50] px-4 py-2 rounded-full text-xs font-semibold hover:bg-[#E7DDD0]"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#FAF6F0] border border-[#2A1B17]/10 rounded-3xl p-6 md:p-8 shadow-sm">
          <h2 className="font-serif text-xl font-bold text-[#2A1B17]">
            Team Members ({members.length})
          </h2>
          <p className="text-xs text-[#6E5A50] mt-1 mb-6">
            Each member's team, saved when the manager approves her.
          </p>

          {members.length === 0 ? (
            <p className="text-sm text-[#6E5A50] py-6 text-center">No members yet.</p>
          ) : (
            <div className="space-y-3">
              {members.map((m) => (
                <div
                  key={m._id}
                  className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#F3ECE1] border border-[#2A1B17]/10"
                >
                  <div>
                    <p className="font-bold text-sm text-[#2A1B17]">{m.name}</p>
                    <p className="text-xs text-[#6E5A50]">{m.email}</p>
                  </div>
                  <span className="bg-[#2A1B17] text-[#F7F1E8] px-3.5 py-1.5 rounded-full text-xs font-semibold">
                    {m.team || "Not assigned"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}