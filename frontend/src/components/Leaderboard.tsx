
import { useCallback, useEffect, useRef, useState } from "react";

import {
  getLeaderboard,
  type LeaderboardResponse,
  type LeaderboardPlayer,
} from "../services/prediction";

interface LeaderboardProps {
  matchId: number;
}

function Leaderboard({ matchId }: LeaderboardProps) {
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchingRef = useRef(false);

  const fetchData = useCallback(async () => {
    if (fetchingRef.current) return;

    fetchingRef.current = true;

    try {
      const result = await getLeaderboard(matchId);

      setData(result);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load leaderboard."
      );
    } finally {
      fetchingRef.current = false;
      setLoading(false);
    }
  }, [matchId]);

  useEffect(() => {
    setData(null);
    setError("");
    setLoading(true);

    void fetchData();

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchData();
      }
    }, 15000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void fetchData();
      }
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      window.clearInterval(interval);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [matchId, fetchData]);

  const rankStyle = (rank: number) => {
    if (rank === 1) return "text-accent";
    if (rank === 2) return "text-gray-300";
    if (rank === 3) return "text-orange-400";
    return "text-muted";
  };

  if (loading && !data) {
    return (
      <div className="w-full rounded-card border border-white/5 bg-card p-8 text-center text-muted">
        <div className="mb-3 text-2xl">🏆</div>
        Loading leaderboard...
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="w-full rounded-card border border-red-400/20 bg-card p-6">
        <p className="font-semibold text-red-400">
          Leaderboard unavailable
        </p>

        <p className="mt-2 text-sm text-muted">
          {error}
        </p>

        <button
          type="button"
          onClick={() => {
            setLoading(true);
            void fetchData();
          }}
          disabled={loading}
          className="mt-4 rounded-lg bg-accent px-4 py-2 text-sm font-bold text-black disabled:opacity-50"
        >
          {loading ? "Retrying..." : "Retry"}
        </button>
      </div>
    );
  }

  if (!data || data.total_players === 0) {
    return (
      <div className="w-full rounded-card border border-white/5 bg-card p-6 text-center sm:p-8">
        <div className="mb-3 text-3xl">🏆</div>

        <h2 className="text-lg font-bold">
          Prediction Leaderboard
        </h2>

        <p className="mt-3 text-sm text-muted">
          No scored predictions yet. Complete an over to get started!
        </p>
      </div>
    );
  }

  const currentUser: LeaderboardPlayer | null = data.current_user;

  return (
    <section className="w-full min-w-0 overflow-hidden rounded-card border border-white/5 bg-card p-4 text-white sm:p-5 lg:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-bold sm:text-xl">
            Prediction Leaderboard
          </h2>

          <p className="mt-1 text-xs text-muted sm:text-sm">
            {data.match_title}
          </p>
        </div>

        <span className="shrink-0 rounded-full bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent">
          {data.total_players} Players
        </span>
      </div>

      {/* Top Three Players */}
      {data.leaderboard.length > 0 && (
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.leaderboard.slice(0, 3).map((player) => (
            <div
              key={player.user_id}
              className={`min-w-0 rounded-xl border p-4 text-center transition ${
                player.rank === 1
                  ? "border-accent/30 bg-accent/5"
                  : "border-white/5 bg-dashboard"
              }`}
            >
              <div
                className={`text-2xl font-extrabold ${rankStyle(player.rank)}`}
              >
                #{player.rank}
              </div>

              <p className="mt-2 truncate text-sm font-bold">
                {player.name || player.username}
              </p>

              <p className="mt-1 text-xs text-muted">
                {player.total_points} points
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Leaderboard Table */}
      <div className="min-w-0 overflow-hidden rounded-xl border border-white/5">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-sm">
            <thead className="bg-dashboard">
              <tr className="border-b border-white/10 text-xs text-muted">
                <th className="whitespace-nowrap px-4 py-3 font-semibold">
                  Rank
                </th>

                <th className="px-4 py-3 font-semibold">
                  Player
                </th>

                <th className="whitespace-nowrap px-4 py-3 text-center font-semibold">
                  Correct
                </th>

                <th className="whitespace-nowrap px-4 py-3 text-center font-semibold">
                  Scored
                </th>

                <th className="whitespace-nowrap px-4 py-3 text-right font-semibold">
                  Points
                </th>
              </tr>
            </thead>

            <tbody>
              {data.leaderboard.map((player) => {
                const isCurrentUser =
                  player.user_id === currentUser?.user_id;

                return (
                  <tr
                    key={player.user_id}
                    className={`border-b border-white/5 last:border-0 ${
                      isCurrentUser
                        ? "bg-accent/10"
                        : "hover:bg-white/[0.03]"
                    }`}
                  >
                    <td
                      className={`whitespace-nowrap px-4 py-4 font-bold ${rankStyle(player.rank)}`}
                    >
                      #{player.rank}
                    </td>

                    <td className="px-4 py-4 font-semibold">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="max-w-[160px] truncate">
                          {player.name || player.username}
                        </span>

                        {isCurrentUser && (
                          <span className="shrink-0 rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-bold text-accent">
                            YOU
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-center text-muted">
                      {player.correct_predictions}
                    </td>

                    <td className="px-4 py-4 text-center text-muted">
                      {player.scored_predictions}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-right font-bold text-accent">
                      {player.total_points}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Current User Position */}
      {currentUser && currentUser.rank > 10 && (
        <div className="mt-5 rounded-xl border border-accent/20 bg-accent/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Your Position
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="break-words font-bold">
                #{currentUser.rank} ·{" "}
                {currentUser.name || currentUser.username}
              </p>

              <p className="mt-1 text-xs text-muted">
                {currentUser.correct_predictions} exact predictions
              </p>
            </div>

            <p className="shrink-0 text-lg font-extrabold text-accent">
              {currentUser.total_points} pts
            </p>
          </div>
        </div>
      )}

      {/* Refresh Error */}
      {error && (
        <p role="status" className="mt-4 text-xs text-yellow-400">
          Refresh failed: {error}. Showing the last loaded results.
        </p>
      )}

      <p className="mt-5 text-center text-xs text-muted">
        <span className="mr-1 text-accent">●</span>
        Updates every 15 seconds and when you return to this tab.
      </p>
    </section>
  );
}

export default Leaderboard;
