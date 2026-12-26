
import { useState, type FormEvent } from "react";
import { registerUser } from "../services/auth";

interface RegisterProps {
  onRegister: () => void;
  onShowLogin: () => void;
}

function Register({ onRegister, onShowLogin }: RegisterProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (name.trim().length > 100) {
      setError("Name cannot exceed 100 characters.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await registerUser(name, email, password);
      onRegister();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration failed. Please try again."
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
          onSubmit={handleRegister}
          className="rounded-2xl border border-white/10 bg-card p-6 shadow-xl sm:p-8"
        >
          <h2 className="text-2xl font-bold">Create your account</h2>

          <p className="mt-2 text-sm text-muted">
            Join Krikbuzz Live and follow every moment.
          </p>

          <div className="mt-7">
            <label htmlFor="name" className="block text-sm font-medium">
              Full Name
            </label>

            <input
              id="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
              maxLength={100}
              className={inputClass}
              placeholder="Enter your full name"
              required
            />
          </div>

          <div className="mt-5">
            <label htmlFor="register-email" className="block text-sm font-medium">
              Email Address
            </label>

            <input
              id="register-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className={inputClass}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="mt-5">
            <label htmlFor="register-password" className="block text-sm font-medium">
              Password
            </label>

            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              minLength={8}
              className={inputClass}
              placeholder="Minimum 8 characters"
              required
            />
          </div>

          <div className="mt-5">
            <label htmlFor="confirm-password" className="block text-sm font-medium">
              Confirm Password
            </label>

            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={loading}
              className={inputClass}
              placeholder="Re-enter your password"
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
            disabled={
              loading ||
              !name.trim() ||
              !email.trim() ||
              !password ||
              !confirmPassword
            }
            className="mt-6 w-full rounded-xl bg-accent p-3 font-bold text-dashboard transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>

          <p className="mt-6 text-center text-sm text-muted">
            Already have an account?{" "}
            <button
              type="button"
              onClick={onShowLogin}
              disabled={loading}
              className="font-semibold text-accent hover:underline"
            >
              Login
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

export default Register;
