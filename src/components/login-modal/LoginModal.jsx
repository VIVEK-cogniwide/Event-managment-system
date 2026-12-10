import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MdHub } from "react-icons/md";
import { useAuth } from "../../auth/AuthContext";
import "../auth/Auth.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(email, password);
      navigate(location.state?.from || "/upcoming", { replace: true });
    } catch (loginError) {
      setError(loginError.response?.data?.message || "We couldn't sign you in. Please check your details and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-shell" aria-labelledby="login-title">
        <aside className="auth-story">
          <div className="auth-brand"><MdHub aria-hidden="true" /> Event Hub</div>
          <span className="auth-eyebrow">MAKE EVERY MOMENT COUNT</span>
          <h1>Bring your next big idea to life.</h1>
          <p>Sign in to discover events, connect with your community, and keep your plans in one place.</p>
          <div className="auth-story-note">
            <span className="auth-story-dot" />
            Your next memorable event starts here.
          </div>
        </aside>

        <div className="auth-panel">
          <span className="auth-kicker">WELCOME BACK</span>
          <h2 id="login-title">Sign in to Event Hub</h2>
          <p className="auth-subtitle">Use your account details to continue.</p>

          {location.state?.notice && <p className="auth-success" role="status">{location.state.notice}</p>}
          {user && (
            <p className="auth-success" role="status">
              You're signed in as {user.email}.
            </p>
          )}
          {error && <p className="auth-error" role="alert">{error}</p>}

          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />

            <div className="auth-label-row">
              <label htmlFor="login-password">Password</label>
            </div>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
            />

            <button className="auth-submit" type="submit" disabled={submitting}>
              {submitting ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="auth-switch">
            New to Event Hub? <Link to="/starts">Create an account</Link>
          </p>
        </div>
      </section>
    </main>
  );
};

export default Login;
