
import { useState } from "react";
import { loginUser } from "../services/auth";

interface LoginProps {
  onLogin: () => void;
}

function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await loginUser(email, password);
      onLogin();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Login failed"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#181C23] px-4 text-white">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md rounded-2xl border border-gray-700 bg-[#222831] p-8 shadow-xl"
      >
        <h1 className="text-3xl font-extrabold">
          Krikbuzz <span className="text-[#DFD0B8]">Live</span>
        </h1>

        <p className="mt-2 text-sm text-gray-400">
          Sign in to access your cricket match centre.
        </p>

        <label className="mt-8 block text-sm font-medium">
          Email Address
        </label>

        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-2 w-full rounded-lg border border-gray-600 bg-[#393E46] p-3 outline-none focus:border-[#DFD0B8]"
          placeholder="Enter your registered email"
          required
        />

        <label className="mt-5 block text-sm font-medium">
          Password
        </label>

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-2 w-full rounded-lg border border-gray-600 bg-[#393E46] p-3 outline-none focus:border-[#DFD0B8]"
          placeholder="Enter password"
          required
        />

        {error && (
          <p className="mt-4 text-sm text-red-400">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-[#DFD0B8] p-3 font-bold text-[#222831] transition hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Login"}
        </button>
      </form>
    </main>
  );
}

export default Login;
