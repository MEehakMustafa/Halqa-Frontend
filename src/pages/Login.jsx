import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { apiErrorMessage } from "../api/client";
import { useAuthStore } from "../store/authStore";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sessionExpired = searchParams.get("reason") === "expired";

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      navigate("/home");
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-[15px] text-left">
          <label htmlFor="email" className="fieldlabel">Email</label>
          <input
            id="email"
            type="email"
            className="field"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>
        <div className="mb-[15px] text-left">
          <label htmlFor="password" className="fieldlabel">Password</label>
          <input
            id="password"
            type="password"
            className="field"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        {(error || sessionExpired) && (
          <p className="mb-3 text-left text-[12.5px] text-soft">
            {error || "Your session ended — please sign in again."}
          </p>
        )}

        <button
          type="submit"
          className="btn-accent flex w-full items-center justify-center"
          disabled={loading || !email || !password}
        >
          {loading ? <LoadingSpinner size="sm" /> : "Sign in"}
        </button>

        {/* The prototype tints this link accent. Accent means prayed/earned/
            today, and a sign-up link is none of those — ink carries it. */}
        <p className="mt-[18px] text-[12.5px] text-mute">
          New here?{" "}
          <Link to="/register" className="text-ink underline underline-offset-2 hover:text-soft">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
