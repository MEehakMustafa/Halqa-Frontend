import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout";
import ErrorMessage from "../components/common/ErrorMessage";
import LoadingSpinner from "../components/common/LoadingSpinner";
import PasswordStrength from "../components/auth/PasswordStrength";
import { apiErrorMessage } from "../api/client";
import { useAuthStore } from "../store/authStore";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const register = useAuthStore((s) => s.register);
  const navigate = useNavigate();

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });
  const mismatch = form.confirm && form.password !== form.confirm;
  const canSubmit =
    form.name && form.email && form.password.length >= 8 && form.password === form.confirm;

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      navigate("/home");
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label htmlFor="name" className="label">Name</label>
          <input
            id="name"
            type="text"
            className="input"
            placeholder="Your name"
            value={form.name}
            onChange={set("name")}
            autoComplete="name"
            required
          />
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input
            id="email"
            type="email"
            className="input"
            placeholder="you@example.com"
            value={form.email}
            onChange={set("email")}
            autoComplete="email"
            required
          />
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input
            id="password"
            type="password"
            className="input"
            placeholder="At least 8 characters"
            value={form.password}
            onChange={set("password")}
            autoComplete="new-password"
            required
          />
          <PasswordStrength password={form.password} />
        </div>
        <div>
          <label htmlFor="confirm" className="label">Confirm password</label>
          <input
            id="confirm"
            type="password"
            className="input"
            placeholder="Repeat your password"
            value={form.confirm}
            onChange={set("confirm")}
            autoComplete="new-password"
            required
          />
          {mismatch && <p className="mt-1.5 text-xs text-error">Passwords don't match</p>}
        </div>
        <ErrorMessage message={error} />
        <button type="submit" className="btn-primary" disabled={loading || !canSubmit}>
          {loading ? <LoadingSpinner size="sm" /> : "Create account"}
        </button>
        <p className="text-center text-sm text-text-secondary">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-primary hover:text-primary-hover">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
