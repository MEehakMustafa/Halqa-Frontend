import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout";
import ErrorMessage from "../components/common/ErrorMessage";
import LoadingSpinner from "../components/common/LoadingSpinner";
import PasswordStrength from "../components/auth/PasswordStrength";
import { apiErrorMessage } from "../api/client";
import { useAuthStore } from "../store/authStore";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", gender: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const register = useAuthStore((s) => s.register);
  const navigate = useNavigate();

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });
  const mismatch = form.confirm && form.password !== form.confirm;
  const canSubmit =
    form.name &&
    form.email &&
    form.gender &&
    form.password.length >= 8 &&
    form.password === form.confirm;

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        gender: form.gender,
      });
      navigate("/home");
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} className="space-y-[15px] text-left" noValidate>
        <div>
          <label htmlFor="name" className="fieldlabel">Name</label>
          <input
            id="name"
            type="text"
            className="field"
            placeholder="Your name"
            value={form.name}
            onChange={set("name")}
            autoComplete="name"
            required
          />
        </div>
        <div>
          <label htmlFor="email" className="fieldlabel">Email</label>
          <input
            id="email"
            type="email"
            className="field"
            placeholder="you@example.com"
            value={form.email}
            onChange={set("email")}
            autoComplete="email"
            required
          />
        </div>
        <div>
          <span className="fieldlabel">Gender</span>
          <div className="mt-1 flex gap-2" role="group" aria-label="Gender">
            {/** Mandatory at signup — used to gate gendered circles. */}
            {[
              { value: "male", label: "Male" },
              { value: "female", label: "Female" },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setForm({ ...form, gender: opt.value })}
                aria-pressed={form.gender === opt.value}
                className={`field flex-1 text-center ${
                  form.gender === opt.value
                    ? "border-ink text-ink"
                    : "text-mute"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] text-mute">Required to join circles.</p>
        </div>
        <div>
          <label htmlFor="password" className="fieldlabel">Password</label>
          <input
            id="password"
            type="password"
            className="field"
            placeholder="At least 8 characters"
            value={form.password}
            onChange={set("password")}
            autoComplete="new-password"
            required
          />
          <PasswordStrength password={form.password} />
        </div>
        <div>
          <label htmlFor="confirm" className="fieldlabel">Confirm password</label>
          <input
            id="confirm"
            type="password"
            className="field"
            placeholder="Repeat your password"
            value={form.confirm}
            onChange={set("confirm")}
            autoComplete="new-password"
            required
          />
          {mismatch && <p className="mt-1.5 text-[11px] text-soft">Passwords don't match</p>}
        </div>
        <ErrorMessage message={error} />
        <button type="submit" className="btn-accent flex w-full items-center justify-center" disabled={loading || !canSubmit}>
          {loading ? <LoadingSpinner size="sm" /> : "Create account"}
        </button>
        <p className="text-center text-[12.5px] text-mute">
          Already have an account?{" "}
          <Link to="/login" className="text-ink underline underline-offset-2 hover:text-soft">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
