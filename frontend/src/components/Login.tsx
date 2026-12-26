
import { useState, type FormEvent } from "react";
import { loginUser } from "../services/auth";

interface LoginProps {
  onLogin: () => void;
  onShowRegister: () => void;
}

function Login({ onLogin, onShowRegister }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await loginUser(email, password);
      onLogin();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-white/10 bg-dashboard p-3 text-white outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:opacity-50";

  return (
    <main className="flex min-h-screen items-center justify-center bg-dashboard px-4 py-8 text-white">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Krikbuzz <span className="text-accent">Live</span>
          </h1>

          <p className="mt-2 text-sm text-muted">
            Your cricket match centre
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          className="rounded-2xl border border-white/10 bg-card p-6 shadow-xl sm:p-8"
        >
          <h2 className="text-2xl font-bold">Welcome back</h2>

          <p className="mt-2 text-sm text-muted">
            Sign in to access your live cricket dashboard.
          </p>

          <div className="mt-7">
            <label htmlFor="email" className="block text-sm font-medium">
              Email Address
            </label>

            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className={inputClass}
              placeholder="Enter your registered email"
              required
            />
          </div>

          <div className="mt-5">
            <label htmlFor="password" className="block text-sm font-medium">
              Password
            </label>

            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              className={inputClass}
              placeholder="Enter your password"
              required
            />
          </div>

          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !email.trim() || !password}
            className="mt-6 w-full rounded-xl bg-accent p-3 font-bold text-dashboard transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Login"}
          </button>

          <p className="mt-6 text-center text-sm text-muted">
            Don't have an account?{" "}
            <button
              type="button"
              onClick={onShowRegister}
              disabled={loading}
              className="font-semibold text-accent hover:underline"
            >
              Create Account
            </button>
          </p>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          © 2026 Krikbuzz Live
        </p>
      </div>
    </main>
  );
}

export default Login;
