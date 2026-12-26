
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  connectMatchSocket,
  type MatchEvent,
} from "../services/matchSocket";

import Scoreboard from "./Scoreboard";
import Commentary from "./Commentary";
import PredictionPanel from "./PredictionPanel";
import Leaderboard from "./Leaderboard";
import MatchMiniCard from "./MatchMiniCard";
import Navigation from "./Navigation";
import ChatPanel from "./ChatPanel";
import AskMatch from "./AskMatch";

import { mockMatches } from "../data/mockMatches";

interface Batter {
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  strike_rate: number;
}

interface Bowler {
  name: string;
  overs: string;
  runs_conceded: number;
  wickets: number;
}

interface MatchScore {
  match_id: number;
  match_title: string;
  venue: string;
  status: string;
  latest_seq: number;
  innings: {
    id: number;
    batting_team: string;
    bowling_team: string;
    runs: number;
    wickets: number;
    overs: string;
    run_rate: number;
  };
  top_batters: Batter[];
  last_bowler: Bowler | null;
}

interface ImpactBanner {
  id: string;
  type: "FOUR" | "SIX" | "WICKET";
}

import { API_BASE_URL } from "../services/apiConfig";
const MATCH_ID = 1;

function SectionCard({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`min-w-0 rounded-3xl border border-white/10 bg-card p-4 shadow-lg shadow-black/5 sm:p-5 lg:p-6 ${className}`}
    >
      <h2 className="mb-4 text-base font-bold text-white">
        {title}
      </h2>
      {children}
    </section>
  );
}

function InitialAvatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-accent/20 bg-accent/10 text-sm font-extrabold text-accent">
      {initials || "?"}
    </div>
  );
}

function PlayerCard({ batter }: { batter: Batter }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-white/10 bg-dashboard/80 p-3 transition duration-200 hover:border-accent/30 sm:p-4">
      <InitialAvatar name={batter.name} />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-white">
          {batter.name}
        </p>
        <p className="mt-1 text-xs text-muted">
          {batter.balls} balls · {batter.fours} fours · {batter.sixes} sixes
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p className="text-xl font-extrabold text-white">
          {batter.runs}
        </p>
        <p className="text-[11px] text-muted">
          SR {Number(batter.strike_rate).toFixed(1)}
        </p>
      </div>
    </div>
  );
}

function BowlerCard({ bowler }: { bowler: Bowler | null }) {
  if (!bowler) {
    return (
      <SectionCard title="Current bowler">
        <p className="py-4 text-center text-sm text-muted">
          Bowler information is not available yet.
        </p>
      </SectionCard>
    );
  }

  return (
    <SectionCard title="Current bowler">
      <div className="flex min-w-0 items-center gap-3">
        <InitialAvatar name={bowler.name} />

        <div className="min-w-0 flex-1">
          <p className="truncate font-bold text-white">
            {bowler.name}
          </p>
          <p className="mt-1 text-xs text-muted">
            {bowler.overs} overs
          </p>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-xl font-extrabold text-white">
            {bowler.wickets}/{bowler.runs_conceded}
          </p>
          <p className="text-xs text-muted">
            Wickets / Runs
          </p>
        </div>
      </div>
    </SectionCard>
  );
}

function LoadingSkeleton() {
  return (
    <main className="min-h-screen bg-dashboard px-4 py-6 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-8 flex items-center justify-between">
          <div className="space-y-3">
            <div className="h-8 w-48 animate-pulse rounded-lg bg-card" />
            <div className="h-4 w-64 animate-pulse rounded-lg bg-card" />
          </div>
          <div className="h-6 w-28 animate-pulse rounded-full bg-card" />
        </div>

        <div className="h-64 animate-pulse rounded-3xl bg-card" />

        <div className="mt-7 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
          <div className="space-y-6">
            <div className="h-48 animate-pulse rounded-3xl bg-card" />
            <div className="h-64 animate-pulse rounded-3xl bg-card" />
          </div>
          <div className="space-y-6">
            <div className="h-52 animate-pulse rounded-3xl bg-card" />
            <div className="h-64 animate-pulse rounded-3xl bg-card" />
          </div>
        </div>
      </div>
    </main>
  );
}

function LiveMatch() {
  const [score, setScore] = useState<MatchScore | null>(null);
  const [scoreError, setScoreError] = useState("");
  const [connected, setConnected] = useState(false);
  const [events, setEvents] = useState<MatchEvent[]>([]);
  const [impact, setImpact] = useState<ImpactBanner | null>(null);

  const scoreRef = useRef<MatchScore | null>(null);
  const lastSeqRef = useRef(0);

  const shownBallIds = useRef<Set<string>>(new Set());
  const processedBallIds = useRef<Set<string>>(new Set());

  const bannerTimeout = useRef<number | null>(null);

  // Start dashboard at the top after refresh.
  useEffect(() => {
    window.history.scrollRestoration = "manual";

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });

    const frameId = window.requestAnimationFrame(() => {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  // Fetch score and manage WebSocket connection.
  useEffect(() => {
    let active = true;
    let socket: WebSocket | null = null;

    let reconnectTimer: number | null = null;
    let reconnectAttempts = 0;

    let hasConnectedOnce = false;
    let connecting = false;

    const MAX_RECONNECT_DELAY = 10000;

    async function fetchScore(): Promise<boolean> {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/matches/${MATCH_ID}/score/`
        );

        if (!response.ok) {
          throw new Error(`Score API returned ${response.status}`);
        }

        const data: MatchScore = await response.json();

        if (!active) return false;

        // IMPORTANT:
        // Do not update lastSeqRef here on initial load.
        // The WebSocket must replay existing balls from sequence 0.
        if (data.latest_seq >= lastSeqRef.current) {
          scoreRef.current = data;
          setScore(data);
        }

        setScoreError("");
        return true;
      } catch (error) {
        console.error("Score API error:", error);

        if (active) {
          setScoreError(
            error instanceof Error
              ? error.message
              : "Unable to load match score."
          );
        }

        return false;
      }
    }

    function addBallEvent(event: MatchEvent) {
      setEvents((previousEvents) => {
        if (event.seq === undefined) {
          return [event, ...previousEvents];
        }

        const existingIndex = previousEvents.findIndex(
          (item) =>
            (item.type === "ball" ||
              item.type === "ball_replay") &&
            item.seq === event.seq
        );

        if (existingIndex !== -1) {
          const updatedEvents = [...previousEvents];

          updatedEvents[existingIndex] = {
            ...updatedEvents[existingIndex],
            ...event,
          };

          return updatedEvents;
        }

        return [event, ...previousEvents];
      });
    }

    function addAICommentary(event: MatchEvent) {
      setEvents((previousEvents) => {
        const existingIndex = previousEvents.findIndex(
          (item) =>
            item.type === "ai_commentary" &&
            item.seq === event.seq
        );

        if (existingIndex !== -1) {
          const updatedEvents = [...previousEvents];
          updatedEvents[existingIndex] = event;
          return updatedEvents;
        }

        return [event, ...previousEvents];
      });
    }

    function updateLiveScore(event: MatchEvent) {
      const previousScore = scoreRef.current;

      if (!previousScore) return;

      const oldRuns = previousScore.innings.runs;
      const oldWickets = previousScore.innings.wickets;

      const newRuns = event.runs ?? oldRuns;
      const newWickets = event.wickets ?? oldWickets;

      const runsAdded = newRuns - oldRuns;
      const wicketAdded = newWickets > oldWickets;

      const updatedScore: MatchScore = {
        ...previousScore,
        innings: {
          ...previousScore.innings,
          runs: newRuns,
          wickets: newWickets,
          overs:
            event.overs !== undefined
              ? String(event.overs)
              : previousScore.innings.overs,
        },
      };

      scoreRef.current = updatedScore;
      setScore(updatedScore);

      if (event.seq === undefined) return;

      const ballId = String(event.seq);

      if (processedBallIds.current.has(ballId)) return;

      processedBallIds.current.add(ballId);

      let bannerType: ImpactBanner["type"] | null = null;

      if (wicketAdded) {
        bannerType = "WICKET";
      } else if (runsAdded === 6) {
        bannerType = "SIX";
      } else if (runsAdded === 4) {
        bannerType = "FOUR";
      }

      if (
        bannerType &&
        !shownBallIds.current.has(ballId)
      ) {
        shownBallIds.current.add(ballId);

        setImpact({
          id: ballId,
          type: bannerType,
        });

        if (bannerTimeout.current !== null) {
          window.clearTimeout(bannerTimeout.current);
        }

        bannerTimeout.current = window.setTimeout(() => {
          setImpact((current) =>
            current?.id === ballId ? null : current
          );
        }, 2000);
      }
    }

    function scheduleReconnect() {
      if (!active || reconnectTimer !== null) return;

      const delay = Math.min(
        1000 * Math.pow(2, reconnectAttempts),
        MAX_RECONNECT_DELAY
      );

      reconnectAttempts += 1;

      console.log(
        `Reconnecting to match in ${delay / 1000} seconds...`
      );

      reconnectTimer = window.setTimeout(() => {
        reconnectTimer = null;
        connectSocket();
      }, delay);
    }

    function connectSocket() {
      if (!active || connecting) return;

      connecting = true;

      console.log(
        "Connecting from sequence:",
        lastSeqRef.current
      );

      let currentSocket: WebSocket;

      try {
        currentSocket = connectMatchSocket(
          MATCH_ID,
          lastSeqRef.current,
          (event: MatchEvent) => {
            if (!active || socket !== currentSocket) return;

            if (event.type === "connection") {
              connecting = false;
              setConnected(true);
              reconnectAttempts = 0;

              // On reconnect, refresh the score after replay completes.
              if (hasConnectedOnce) {
                void fetchScore();
              }

              hasConnectedOnce = true;
              return;
            }

            if (
              event.type === "ball" ||
              event.type === "ball_replay"
            ) {
              addBallEvent(event);

              if (event.seq !== undefined) {
                lastSeqRef.current = Math.max(
                  lastSeqRef.current,
                  event.seq
                );
              }

              // Replay should populate commentary, not trigger score animations.
              if (event.type === "ball_replay") {
                return;
              }

              updateLiveScore(event);
              return;
            }

            if (event.type === "ai_commentary") {
              addAICommentary(event);
            }
          }
        );

        socket = currentSocket;

        currentSocket.onclose = () => {
          if (!active || socket !== currentSocket) return;

          connecting = false;
          setConnected(false);

          scheduleReconnect();
        };

        currentSocket.onerror = () => {
          if (!active || socket !== currentSocket) return;

          console.error("Match WebSocket connection error.");
          setConnected(false);
        };
      } catch (error) {
        connecting = false;

        console.error(
          "Unable to create match WebSocket:",
          error
        );

        scheduleReconnect();
      }
    }

    async function initialize() {
      const success = await fetchScore();

      if (!active) return;

      if (success) {
        connectSocket();
      } else {
        scheduleReconnect();
      }
    }

    void initialize();

    return () => {
      active = false;
      connecting = false;

      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer);
      }

      if (socket) {
        socket.close();
      }

      if (bannerTimeout.current !== null) {
        window.clearTimeout(bannerTimeout.current);
      }
    };
  }, []);

  // Loading and error state.
  if (!score) {
    if (scoreError) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-dashboard px-4 text-white">
          <div className="w-full max-w-md rounded-3xl border border-red-400/20 bg-card p-6 text-center">
            <h2 className="text-lg font-bold">
              Unable to load match
            </h2>

            <p className="mt-3 text-sm text-muted">
              {scoreError}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-dashboard transition hover:brightness-110"
            >
              Try again
            </button>
          </div>
        </main>
      );
    }

    return <LoadingSkeleton />;
  }

  const cardAnimation =
    "animate-[dashboard-enter_500ms_ease-out_both] motion-reduce:animate-none";

  const completedOvers =
    Number(String(score.innings.overs).split(".")[0]) || 0;

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-dashboard px-3 py-5 font-sans text-white sm:px-5 lg:px-6 lg:py-8">
      <div className="mx-auto w-full max-w-[1200px]">

        {/* HEADER */}
        <header className="mb-7 flex flex-col gap-4 border-b border-white/5 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
              krikbuzz/<span className="text-accent">live</span>
            </h1>

            <p className="mt-1 text-sm text-muted">
              Your real-time cricket match centre
            </p>
          </div>

          <div className="flex items-center gap-3 self-start rounded-full border border-white/10 bg-card px-4 py-2.5 sm:self-auto">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                connected
                  ? "animate-pulse bg-accent"
                  : "bg-red-400"
              }`}
            />

            <span className="text-xs font-semibold text-white">
              {connected
                ? "Connected · Live"
                : "Connecting to server"}
            </span>
          </div>
        </header>

        {/* NAVIGATION */}
        <div className="mb-7 min-w-0">
          <Navigation />
        </div>

        {/* LIVE MATCH SCORE */}
        <section
          id="dashboard-section"
          className={`scroll-mt-6 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-card to-[#111525] p-5 shadow-xl shadow-black/10 sm:p-7 lg:p-8 ${cardAnimation}`}
        >
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.2em] text-muted">
                LIVE MATCH
              </p>

              <h2 className="mt-2 text-xl font-extrabold text-white sm:text-2xl">
                {score.match_title}
              </h2>

              <p className="mt-1 text-sm text-muted">
                {score.venue || "Cricket Stadium"}
              </p>
            </div>

            <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-red-400/20 bg-red-400/10 px-4 py-2 text-xs font-bold text-[#ff8f8f]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#ff8f8f]" />
              {score.status?.toUpperCase() || "LIVE"}
            </span>
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 sm:gap-8">
            <div className="min-w-0">
              <span className="text-[10px] font-bold tracking-widest text-accent sm:text-xs">
                BATTING
              </span>

              <p className="mt-2 truncate text-sm font-bold text-white sm:text-lg">
                {score.innings.batting_team}
              </p>

              <p className="mt-3 text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
                {score.innings.runs}
                <span className="text-muted">
                  /{score.innings.wickets}
                </span>
              </p>

              <p className="mt-2 text-sm text-muted">
                {score.innings.overs} overs
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-dashboard text-[10px] font-extrabold text-muted sm:h-12 sm:w-12 sm:text-xs">
              VS
            </div>

            <div className="min-w-0 text-right">
              <span className="text-[10px] font-bold tracking-widest text-muted sm:text-xs">
                BOWLING
              </span>

              <p className="mt-2 truncate text-sm font-bold text-white sm:text-lg">
                {score.innings.bowling_team}
              </p>

              <p className="mt-3 text-3xl font-black text-muted sm:text-4xl">
                —
              </p>

              <p className="mt-2 text-sm text-muted">
                Current innings
              </p>
            </div>
          </div>

          {/* MATCH STATISTICS */}
          <div className="mt-8 grid grid-cols-3 gap-2 border-t border-white/10 pt-6 sm:gap-5">
            <div className="rounded-2xl bg-dashboard/60 p-3 sm:p-4">
              <p className="text-[10px] text-muted sm:text-xs">
                Run rate
              </p>

              <p className="mt-2 text-xl font-black text-accent sm:text-3xl">
                {Number(score.innings.run_rate || 0).toFixed(2)}
              </p>
            </div>

            <div className="rounded-2xl bg-dashboard/60 p-3 sm:p-4">
              <p className="text-[10px] text-muted sm:text-xs">
                Overs
              </p>

              <p className="mt-2 text-xl font-black text-white sm:text-3xl">
                {score.innings.overs}
              </p>
            </div>

            <div className="rounded-2xl bg-dashboard/60 p-3 sm:p-4">
              <p className="text-[10px] text-muted sm:text-xs">
                Wickets
              </p>

              <p className="mt-2 text-xl font-black text-white sm:text-3xl">
                {score.innings.wickets}
              </p>
            </div>
          </div>

          {/* IMPACT BANNER */}
          {impact && (
            <div
              key={impact.id}
              className={`mt-6 flex items-center justify-center gap-3 rounded-2xl border px-4 py-4 text-center font-extrabold tracking-widest animate-[impact-banner_2000ms_ease-out_forwards] motion-reduce:animate-none ${
                impact.type === "WICKET"
                  ? "border-red-400/30 bg-red-500/10 text-red-400"
                  : "border-accent/30 bg-accent/10 text-accent"
              }`}
            >
              <span className="text-2xl">🏏</span>
              <span className="text-xl">{impact.type}!</span>
            </div>
          )}
        </section>

        {/* MAIN CONTENT GRID */}
        <div className="mt-8 grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)] lg:gap-7">

          {/* LEFT MAIN COLUMN */}
          <div className="min-w-0 space-y-6 lg:space-y-7">

            {/* BATTERS */}
            <div className={cardAnimation}>
              <SectionCard title="At the crease">
                {score.top_batters?.length ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {score.top_batters.map((batter) => (
                      <PlayerCard
                        key={batter.name}
                        batter={batter}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="py-5 text-center text-sm text-muted">
                    Batter information is not available yet.
                  </p>
                )}
              </SectionCard>
            </div>

            {/* BOWLER */}
            <div className={cardAnimation}>
              <BowlerCard bowler={score.last_bowler} />
            </div>

            {/* SCOREBOARD */}
            <div className={cardAnimation}>
              <SectionCard title="Match scorecard">
                <div className="min-w-0 overflow-x-auto">
                  <Scoreboard score={score} />
                </div>
              </SectionCard>
            </div>

            {/* COMMENTARY */}
            <section
              className={`scroll-mt-6 min-w-0 rounded-3xl border border-white/10 bg-card p-5 shadow-lg shadow-black/5 sm:p-6 ${cardAnimation}`}
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
                <div>
                  <h2 className="text-lg font-extrabold text-white">
                    Ball-by-ball commentary
                  </h2>

                  <p className="mt-1 text-xs text-muted">
                    Live updates with Gemini AI commentary
                  </p>
                </div>

                <span className="rounded-full bg-accent/10 px-3 py-1.5 text-xs font-bold text-accent">
                  LIVE
                </span>
              </div>

              <div className="max-h-[620px] overflow-y-auto overscroll-contain pr-2">
                {events.length > 0 ? (
                  <Commentary events={events} />
                ) : (
                  <div className="flex min-h-[180px] flex-col items-center justify-center text-center">
                    <span className="mb-3 text-4xl">🏏</span>

                    <h3 className="font-bold text-white">
                      Waiting for commentary
                    </h3>

                    <p className="mt-2 max-w-[260px] text-sm leading-6 text-muted">
                      Ball-by-ball updates and Gemini AI commentary will appear here automatically.
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* OTHER MATCHES */}
            <section
              id="matches-section"
              className={`scroll-mt-6 min-w-0 ${cardAnimation}`}
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-white">
                    Other matches
                  </h2>

                  <p className="mt-1 text-xs text-muted">
                    More cricket action
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {mockMatches.map((match) => (
                  <MatchMiniCard
                    key={match.matchTitle}
                    {...match}
                  />
                ))}
              </div>
            </section>

            {/* MATCH CHAT */}
            <section
              id="chat-section"
              className={`scroll-mt-6 min-w-0 ${cardAnimation}`}
            >
              <ChatPanel matchId={score.match_id} />
            </section>
          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="min-w-0 space-y-6 lg:sticky lg:top-6 lg:self-start lg:space-y-7">

            {/* RUN RATE */}
            <SectionCard title="Run rate">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs text-muted">
                    Current run rate
                  </p>

                  <p className="mt-2 text-4xl font-black text-accent">
                    {Number(score.innings.run_rate || 0).toFixed(2)}
                  </p>
                </div>

                <span className="rounded-full bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent">
                  LIVE
                </span>
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="text-xs leading-6 text-muted">
                  Calculated from the current innings score and legal deliveries.
                </p>
              </div>
            </SectionCard>

            {/* PREDICTIONS */}
            <section
              id="predictions-section"
              className={`scroll-mt-6 min-w-0 rounded-3xl border border-white/10 bg-card p-5 shadow-lg shadow-black/5 ${cardAnimation}`}
            >
              <div className="mb-5">
                <h2 className="text-base font-extrabold text-white">
                  Over prediction
                </h2>

                <p className="mt-1 text-xs text-muted">
                  Predict the next over's total runs.
                </p>
              </div>

              <PredictionPanel
                matchId={score.match_id}
                inningsId={score.innings.id}
                currentOver={completedOvers}
              />
            </section>

            {/* LEADERBOARD */}
            <section
              id="leaderboard-section"
              className={`scroll-mt-6 min-w-0 rounded-3xl border border-white/10 bg-card p-5 shadow-lg shadow-black/5 ${cardAnimation}`}
            >
              <div className="mb-5">
                <h2 className="text-base font-extrabold text-white">
                  Leaderboard
                </h2>

                <p className="mt-1 text-xs text-muted">
                  Top match predictors
                </p>
              </div>

              <Leaderboard matchId={score.match_id} />
            </section>

            {/* ASK GEMINI */}
            <section
              id="ask-match-section"
              className={`scroll-mt-6 min-w-0 ${cardAnimation}`}
            >
              <AskMatch matchId={score.match_id} />
            </section>
          </aside>
        </div>

        {/* FOOTER */}
        <footer className="mt-12 border-t border-white/5 py-8 text-center">
          <p className="text-sm font-bold text-white">
            krikbuzz/<span className="text-accent">live</span>
          </p>

          <p className="mt-2 text-xs text-muted">
            Cricket, updated ball by ball.
          </p>
        </footer>
      </div>
    </main>
  );
}

export default LiveMatch;
