import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { VelNavMark } from "../../components/Icons";
import ThemeToggle from "../../components/ThemeToggle";

export default function AdminLoginPage() {
  const { user, login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const destination = location.state?.from?.pathname || "/admin/dashboard";

  if (user) {
    return <Navigate to={destination} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your administrator email and password.");
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      addToast("Welcome back to Velavan Websites Admin.", "success");
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message || "Invalid credentials or server unavailable.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-theme-wrap">
        <ThemeToggle />
      </div>
      <div className="admin-login-card">
        <div className="admin-login-brand">
          <VelNavMark />
          <div>
            <h1>Velavan Websites</h1>
            <p>Administrator Sign In</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="admin-field">
            <label htmlFor="adminEmail">Email Address</label>
            <input
              id="adminEmail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@velavanwebsites.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="admin-field">
            <label htmlFor="adminPassword">Password</label>
            <input
              id="adminPassword"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <div className="admin-alert admin-alert-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="admin-btn admin-btn-primary admin-btn-full"
            disabled={submitting}
          >
            {submitting ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="admin-login-footer">
          <Link to="/">&larr; Back to Public Website</Link>
        </div>
      </div>
    </div>
  );
}
