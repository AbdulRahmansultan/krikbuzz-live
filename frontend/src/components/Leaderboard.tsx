
import { useEffect, useState } from "react";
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

  useEffect(() => {
    let active = true;

    async function fetchData() {
      try {
        const result = await getLeaderboard(matchId);

        if (active) {
          setData(result);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load leaderboard."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    setLoading(true);
    fetchData();

    const interval = window.setInterval(fetchData, 15000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [matchId]);

  if (loading && !data) {
    return (
      <div className="rounded-2xl border border-gray-700 bg-[#222831] p-8 text-center text-gray-400">
        Loading leaderboard...
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="rounded-2xl border border-red-900 bg-[#222831] p-6">
        <p className="font-semibold text-red-400">
          Leaderboard unavailable
        </p>
        <p className="mt-2 text-sm text-gray-400">{error}</p>
      </div>
    );
  }

  if (!data || data.total_players === 0) {
    return (
      <div className="rounded-2xl border border-gray-700 bg-[#222831] p-8 text-center">
        <h2 className="text-xl font-bold">Prediction Leaderboard</h2>
        <p className="mt-3 text-sm text-gray-400">
          No scored predictions yet. Complete an over to get started!
        </p>
      </div>
    );
  }

  const currentUser: LeaderboardPlayer | null = data.current_user;

  const rankStyle = (rank: number) => {
    if (rank === 1) return "text-yellow-400";
    if (rank === 2) return "text-gray-300";
    if (rank === 3) return "text-orange-400";
    return "text-gray-400";
  };

  return (
    <section className="rounded-2xl border border-gray-700 bg-[#222831] p-5 sm:p-7">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">
            Prediction Leaderboard
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            {data.match_title}
          </p>
        </div>

        <span className="rounded-full border border-gray-600 px-3 py-1 text-xs text-gray-300">
          {data.total_players} players
        </span>
      </div>

      {/* Top three players */}
      {data.leaderboard.length > 0 && (
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {data.leaderboard.slice(0, 3).map((player) => (
            <div
              key={player.user_id}
              className="rounded-xl border border-gray-700 bg-[#181C23] p-4 text-center"
            >
              <p className={`text-2xl font-extrabold ${rankStyle(player.rank)}`}>
                #{player.rank}
              </p>
              <p className="mt-2 truncate font-bold">
                {player.name || player.username}
              </p>
              <p className="mt-1 text-sm text-gray-400">
                {player.total_points} points
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Full leaderboard */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead>
            <tr className="border-b border-gray-700 text-gray-400">
              <th className="px-3 py-3">Rank</th>
              <th className="px-3 py-3">Player</th>
              <th className="px-3 py-3 text-center">Correct</th>
              <th className="px-3 py-3 text-center">Scored</th>
              <th className="px-3 py-3 text-right">Points</th>
            </tr>
          </thead>

          <tbody>
            {data.leaderboard.map((player) => (
              <tr
                key={player.user_id}
                className={`border-b border-gray-800 ${
                  player.user_id === currentUser?.user_id
                    ? "bg-[#393E46]"
                    : ""
                }`}
              >
                <td className={`px-3 py-4 font-bold ${rankStyle(player.rank)}`}>
                  #{player.rank}
                </td>

                <td className="px-3 py-4 font-semibold">
                  {player.name || player.username}
                  {player.user_id === currentUser?.user_id && (
                    <span className="ml-2 text-xs text-[#DFD0B8]">
                      You
                    </span>
                  )}
                </td>

                <td className="px-3 py-4 text-center">
                  {player.correct_predictions}
                </td>

                <td className="px-3 py-4 text-center">
                  {player.scored_predictions}
                </td>

                <td className="px-3 py-4 text-right font-bold text-[#DFD0B8]">
                  {player.total_points}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Logged-in user's ranking */}
      {currentUser && currentUser.rank > 10 && (
        <div className="mt-6 rounded-xl border border-[#948979] bg-[#181C23] p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
            Your position
          </p>

          <div className="mt-2 flex items-center justify-between gap-3">
            <div>
              <p className="font-bold">
                #{currentUser.rank} · {currentUser.name || currentUser.username}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                {currentUser.correct_predictions} correct predictions
              </p>
            </div>

            <p className="text-lg font-extrabold text-[#DFD0B8]">
              {currentUser.total_points} pts
            </p>
          </div>
        </div>
      )}

      {error && (
        <p className="mt-4 text-xs text-yellow-400">
          Refresh failed: {error}. Showing the last loaded results.
        </p>
      )}

      <p className="mt-4 text-center text-xs text-gray-500">
        Updates automatically every 15 seconds
      </p>
    </section>
  );
}

export default Leaderboard;
