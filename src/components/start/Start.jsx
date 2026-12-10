import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MdHub } from "react-icons/md";
import { useAuth } from "../../auth/AuthContext";
import "../auth/Auth.css";

const Start = () => {
  const [data, setData] = useState({
    firstname: "",
    lastname: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (event) => {
    setData((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await register(data);
      navigate("/loginmodal", {
        replace: true,
        state: { notice: "Your account is ready. Sign in to enroll in events." },
      });
    } catch (registrationError) {
      setError(registrationError.response?.data?.message || "We couldn't create your account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-shell auth-shell-register" aria-labelledby="register-title">
        <aside className="auth-story">
          <div className="auth-brand"><MdHub aria-hidden="true" /> Event Hub</div>
          <span className="auth-eyebrow">YOUR COMMUNITY, IN ONE PLACE</span>
          <h1>Make room for good things.</h1>
          <p>Create your account to find events worth showing up for and keep your plans close.</p>
          <div className="auth-story-note">
            <span className="auth-story-dot" />
            It only takes a moment to get started.
          </div>
        </aside>

        <div className="auth-panel">
          <span className="auth-kicker">GET STARTED</span>
          <h2 id="register-title">Create your account</h2>
          <p className="auth-subtitle">A few details and you're ready to explore.</p>
          {error && <p className="auth-error" role="alert">{error}</p>}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-name-fields">
              <div>
                <label htmlFor="register-firstname">First name</label>
                <input
                  id="register-firstname"
                  name="firstname"
                  type="text"
                  autoComplete="given-name"
                  value={data.firstname}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label htmlFor="register-lastname">Last name</label>
                <input
                  id="register-lastname"
                  name="lastname"
                  type="text"
                  autoComplete="family-name"
                  value={data.lastname}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <label htmlFor="register-email">Email address</label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              value={data.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />

            <label htmlFor="register-password">Password</label>
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={data.password}
              onChange={handleChange}
              placeholder="At least 8 characters"
              required
            />

            <button className="auth-submit" type="submit" disabled={submitting}>
              {submitting ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/loginmodal">Sign in</Link>
          </p>
        </div>
      </section>
    </main>
  );
};

export default Start;
