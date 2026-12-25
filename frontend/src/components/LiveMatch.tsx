
import { useEffect, useState } from "react";
import {
  connectMatchSocket,
  type MatchEvent,
} from "../services/matchSocket";

import Scoreboard from "./Scoreboard";
import Commentary from "./Commentary";
import PredictionPanel from "./PredictionPanel";
import Leaderboard from "./Leaderboard"

interface MatchScore {
  match_id: number;
  match_title: string;
  status: string;
  innings: {
    id: number;
    batting_team: string;
    bowling_team: string;
    runs: number;
    wickets: number;
    overs: string;
    run_rate: number;
  };
}

function LiveMatch() {
  const [score, setScore] = useState<MatchScore | null>(null);
  const [connected, setConnected] = useState(false);
  const [events, setEvents] = useState<MatchEvent[]>([]);

  // Fetch initial match score.
  useEffect(() => {
    async function fetchScore() {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/api/matches/1/score/"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch match score");
        }

        const data: MatchScore = await response.json();
        setScore(data);
      } catch (error) {
        console.error("Score API error:", error);
      }
    }

    fetchScore();
  }, []);

  // Connect to live match WebSocket.
  useEffect(() => {
    const socket = connectMatchSocket(1, 112, (event) => {
      if (event.type === "connection") {
        setConnected(true);
      }

      if (event.type === "ball" || event.type === "ball_replay") {
        setEvents((previousEvents) => [event, ...previousEvents]);
      }

      if (event.type === "ball") {
        setScore((previousScore) => {
          if (!previousScore) return previousScore;

          return {
            ...previousScore,
            innings: {
              ...previousScore.innings,
              runs: event.runs ?? previousScore.innings.runs,
              wickets: event.wickets ?? previousScore.innings.wickets,
              overs:
                event.overs !== undefined
                  ? String(event.overs)
                  : previousScore.innings.overs,
            },
          };
        });
      }
    });

    socket.onclose = () => {
      setConnected(false);
    };

    return () => {
      socket.close();
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#181C23] px-4 py-6 text-white sm:px-8">
      {/* Dashboard Header */}
      <header className="mx-auto mb-8 flex max-w-6xl flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Krikbuzz <span className="text-[#DFD0B8]">Live</span>
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Real-time cricket match centre
          </p>
        </div>

        <div
          className={`flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${
            connected
              ? "border-green-700 bg-green-950 text-green-400"
              : "border-red-800 bg-red-950 text-red-400"
          }`}
        >
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              connected ? "animate-pulse bg-green-400" : "bg-red-400"
            }`}
          />

          {connected ? "Live Connected" : "Disconnected"}
        </div>
      </header>

      {/* Main Dashboard */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Scoreboard */}
        <section className="lg:col-span-2">
          {score ? (
            <Scoreboard score={score} />
          ) : (
            <div className="rounded-2xl border border-gray-700 bg-[#222831] p-10 text-center">
              <p className="animate-pulse text-gray-400">
                Loading match scoreboard...
              </p>
            </div>
          )}
        </section>

        {/* Match Information */}
        <aside className="rounded-2xl border border-gray-700 bg-[#222831] p-5">
          <h2 className="mb-5 text-lg font-bold">Match Information</h2>

          {score ? (
            <div className="space-y-5">
              <div>
                <p className="text-xs text-gray-400">Match</p>
                <p className="mt-1 font-semibold">{score.match_title}</p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Batting Team</p>
                <p className="mt-1 font-semibold">
                  {score.innings.batting_team}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Bowling Team</p>
                <p className="mt-1 font-semibold">
                  {score.innings.bowling_team}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Current Run Rate</p>
                <p className="mt-1 text-2xl font-bold text-[#DFD0B8]">
                  {score.innings.run_rate}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-400">
              Loading match information...
            </p>
          )}
        </aside>

        {/* Ball Commentary */}
        <section className="lg:col-span-3">
          <Commentary events={events} />
        </section>

        {/* Prediction Panel */}
        <section className="lg:col-span-3">
          {score && (
            <PredictionPanel
              matchId={score.match_id}
              inningsId={score.innings.id}
              currentOver={Math.floor(Number(score.innings.overs)) + 1}
            />
          )}
        </section>

        {/* Prediction Leaderboard */}
        <section className="lg:col-span-3">
          {score && <Leaderboard matchId={score.match_id} />}
        </section>
      </div>

      {/* Footer */}
      <footer className="mx-auto mt-10 max-w-6xl border-t border-gray-800 pt-5 text-center text-xs text-gray-500">
        Krikbuzz Live · Real-time Cricket Experience
      </footer>
    </main>
  );
}

export default LiveMatch;
