
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    // Frontend demo navigation only.
    // Real authentication needs backend integration.
    navigate("/dashboard");
  };

  return (
    <div className="login-page">
      <section className="login-visual">
        <h1 className="login-logo">
          Pulse<span>Works.</span>
        </h1>

        <div className="visual-content">
          <span className="visual-tag">YOUR SPACE. YOUR PACE.</span>

          <h2>
            Make room for
            <br />
            great things.
          </h2>

          <p>
            Bring your tasks, projects and ideas
            together in one beautiful workspace.
          </p>

          <div className="login-decoration">
            <div className="decoration-circle circle-one"></div>
            <div className="decoration-circle circle-two"></div>
            <div className="decoration-circle circle-three"></div>
          </div>
        </div>

        <p className="visual-footer">
          A little progress every day adds up.
        </p>
      </section>

      <section className="login-form-section">
        <div className="login-form">
          <span className="eyebrow">WELCOME BACK</span>

          <h2>Sign in to PulseWorks</h2>

          <p className="muted">
            Enter your details to access your workspace.
          </p>

          <form onSubmit={handleLogin}>
            <div className="pw-field">
              <label>Email address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="pw-field">
              <label>Password</label>

              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="show-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="remember-row">
              <label>
                <input type="checkbox" />
                Remember me
              </label>

              <a href="/forgot-password">Forgot password?</a>
            </div>

            <button className="primary-btn login-btn" type="submit">
              Sign In →
            </button>
          </form>

          <p className="login-bottom">
            New to PulseWorks?
            <Link to="/register"> Create an account</Link>
          </p>
        </div>
      </section>
    </div>
  );
}

export default Login;
