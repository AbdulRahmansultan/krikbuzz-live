
import { useState } from "react";

import Login from "./components/Login";
import Register from "./components/Register";
import LiveMatch from "./components/LiveMatch";

type AuthPage = "login" | "register";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => Boolean(localStorage.getItem("token"))
  );

  const [authPage, setAuthPage] = useState<AuthPage>("login");

  function handleAuthentication() {
    setIsAuthenticated(true);
  }

  if (isAuthenticated) {
    return <LiveMatch />;
  }

  return (
    <div className="min-h-screen bg-dashboard text-white">
      {/* Website Header */}
      <header className="border-b border-white/10 bg-card">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <h1 className="text-2xl font-extrabold tracking-tight">
            Krikbuzz <span className="text-accent">Live</span>
          </h1>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setAuthPage("login")}
              className={`rounded-xl px-5 py-2 text-sm font-semibold transition ${
                authPage === "login"
                  ? "bg-accent text-dashboard"
                  : "border border-white/10 hover:border-accent"
              }`}
            >
              Sign In
            </button>

            <button
              onClick={() => setAuthPage("register")}
              className={`rounded-xl px-5 py-2 text-sm font-semibold transition ${
                authPage === "register"
                  ? "bg-accent text-dashboard"
                  : "border border-white/10 hover:border-accent"
              }`}
            >
              Sign Up
            </button>
          </div>
        </nav>
      </header>

      {/* Main Authentication Section */}
      <main className="flex min-h-[calc(100vh-73px)] flex-col items-center justify-center px-4 py-10">
        <div className="mb-8 max-w-xl text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-accent">
            Welcome to Krikbuzz Live
          </p>

          <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Every Ball.
            <span className="block text-accent">Every Moment.</span>
          </h2>

          <p className="mt-4 text-sm leading-6 text-muted sm:text-base">
            Follow live cricket scores, match commentary, predictions,
            leaderboards and AI-powered insights.
          </p>
        </div>

        {authPage === "login" ? (
          <Login
            onLogin={handleAuthentication}
            onShowRegister={() => setAuthPage("register")}
          />
        ) : (
          <Register
            onRegister={handleAuthentication}
            onShowLogin={() => setAuthPage("login")}
          />
        )}
      </main>
    </div>
  );
}

export default App;
