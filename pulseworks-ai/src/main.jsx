import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import ReactDOM from "react-dom/client";
import api, { setAccessToken } from "./api";
import App from "./App";
import "./index.css";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    (async () => {
      try {
        const savedToken = sessionStorage.getItem("pw_token");
        if (savedToken) {
          const me = await api.get("/auth/me");
          setUser(me.data.user || me.data);
        } else {
          setUser(null);
        }
      } catch {
        setAccessToken("");
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    if (data.requiresApproval) return data;
    setAccessToken(data.accessToken);
    setUser(data.user);
    return data;
  };

  const finishApprovalLogin = (token, approvedUser) => {
    setAccessToken(token);
    setUser(approvedUser);
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {}
    setAccessToken("");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, finishApprovalLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);