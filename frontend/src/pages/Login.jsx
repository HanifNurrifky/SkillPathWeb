
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Login.css";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      await login(form.username, form.password);

      // Login berhasil, kembali ke halaman utama
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">

      {/* LEFT PANEL */}
      <section className="auth-brand-panel">

        <Link to="/" className="auth-brand">
          <span className="auth-brand-icon">S</span>
          <span>
            SkillPath<span>.</span>
          </span>
        </Link>

        <div className="auth-brand-content">

          <div className="auth-welcome-label">
            YOUR LEARNING JOURNEY
          </div>

          <h1>
            Every Skill You Learn
            <br />
            <span>Builds Your Future.</span>
          </h1>

          <p>
            Continue exploring your potential.
            Learn new things, develop your abilities,
            and take another step toward your goals.
          </p>

          {/* ILLUSTRATION */}
          <div className="auth-illustration">

            <div className="auth-illustration-glow"></div>

            <div className="auth-learning-card">

              <div className="auth-card-header">
                <div>
                  <span>YOUR NEXT CHAPTER</span>
                  <h3>Keep Learning!</h3>
                </div>

                <div className="auth-card-symbol">✦</div>
              </div>

              <div className="auth-card-highlight">
                <div className="auth-highlight-icon">↗</div>

                <div>
                  <strong>Personal Growth</strong>
                  <span>One step at a time</span>
                </div>
              </div>

              <div className="auth-card-bottom">
                <span>Knowledge opens new possibilities.</span>
                <span>✦</span>
              </div>

            </div>

            <div className="auth-floating-note">
              <span>✧</span>
              Keep Moving Forward
            </div>

          </div>
        </div>

        <div className="auth-brand-footer">
          © {new Date().getFullYear()} SkillPathWeb. All rights reserved.
        </div>

      </section>

      {/* RIGHT PANEL */}
      <section className="auth-form-panel">

        <div className="auth-form-container">

          {/* MOBILE BRAND */}
          <Link to="/" className="auth-mobile-brand">
            <span className="auth-brand-icon">S</span>
            <span>
              SkillPath<span>.</span>
            </span>
          </Link>

          {/* FORM HEADING */}
          <div className="auth-heading">

            <span className="auth-heading-label">
              WELCOME BACK
            </span>

            <h2>Sign In to Your Account</h2>

            <p>
              Enter your credentials to continue your learning journey.
            </p>

          </div>

          {/* LOGIN FORM */}
          <form onSubmit={handleSubmit} className="auth-form">

            {/* USERNAME */}
            <div className="auth-input-group">

              <label htmlFor="username">
                Username
              </label>

              <input
                type="text"
                id="username"
                name="username"
                placeholder="Enter your username"
                value={form.username}
                onChange={handleChange}
                autoComplete="username"
                required
              />

            </div>

            {/* PASSWORD */}
            <div className="auth-input-group">

              <label htmlFor="password">
                Password
              </label>

              <div className="password-input-wrapper">

                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>

              </div>

            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div className="auth-error">
                <span>!</span>
                {error}
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              className="auth-submit-btn"
              disabled={submitting}
            >
              {submitting ? "Signing In..." : "Sign In"}
              {!submitting && <span>→</span>}
            </button>

          </form>

          {/* REGISTER LINK */}
          <div className="auth-divider">
            <span>NEW TO SKILLPATHWEB?</span>
          </div>

          <div className="auth-register-prompt">
            Don't have an account?
            <Link to="/register"> Create Account</Link>
          </div>

          {/* BACK TO HOME */}
          <div className="auth-back-home">
            <Link to="/">← Back to Homepage</Link>
          </div>

        </div>

      </section>

    </div>
  );
}
