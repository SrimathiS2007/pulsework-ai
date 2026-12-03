
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleRegister = (e) => {
    e.preventDefault();
    alert("Registration demo completed!");
    navigate("/");
  };

  return (
    <div className="login-page">
      <section className="login-visual">
        <h1 className="login-logo">
          Pulse<span>Works.</span>
        </h1>

        <div className="visual-content">
          <span className="visual-tag">YOUR SPACE. YOUR PACE.</span>
          <h2>Start something<br />wonderful.</h2>
          <p>
            Organize your work, manage your projects
            and make every day productive.
          </p>
        </div>

        <p className="visual-footer">
          A little progress every day adds up.
        </p>
      </section>

      <section className="login-form-section">
        <div className="login-form">
          <span className="eyebrow">GET STARTED</span>
          <h2>Create your account</h2>
          <p className="muted">
            Join PulseWorks and organize your workspace.
          </p>

          <form onSubmit={handleRegister}>
            <div className="pw-field">
              <label>Full name</label>
              <input type="text" placeholder="Your name" required />
            </div>

            <div className="pw-field">
              <label>Email address</label>
              <input type="email" placeholder="you@example.com" required />
            </div>

            <div className="pw-field">
              <label>Password</label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  minLength="6"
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

            <button className="primary-btn login-btn" type="submit">
              Create Account →
            </button>
          </form>

          <p className="login-bottom">
            Already have an account?
            <Link to="/"> Sign in</Link>
          </p>
        </div>
      </section>
    </div>
  );
}

export default Register;
