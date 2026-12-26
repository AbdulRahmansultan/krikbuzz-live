
import { useEffect, useRef, useState } from "react";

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

interface LiveHeroProps {
  matchName: string;
  city: string;

  team1Name: string;
  team1Score: string;
  team1Overs: string;

  team2Name: string;
  team2Score: string;
  team2Overs: string;

  topBatters: Batter[];
  lastBowler: Bowler | null;
}

// Animated score component
interface AnimatedScoreProps {
  value: string;
  className?: string;
}

function AnimatedScore({
  value,
  className = "",
}: AnimatedScoreProps) {
  const [animate, setAnimate] = useState(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    setAnimate(true);

    const timeout = window.setTimeout(() => {
      setAnimate(false);
    }, 600);

    return () => window.clearTimeout(timeout);
  }, [value]);

  return (
    <p
      className={`${className} ${
        animate ? "animate-[score-change_600ms_ease-out]" : ""
      }`}
    >
      {value}
    </p>
  );
}

function LiveHero({
  matchName,
  city,
  team1Name,
  team1Score,
  team1Overs,
  team2Name,
  team2Score,
  team2Overs,
  topBatters,
  lastBowler,
}: LiveHeroProps) {
  const batter1 = topBatters?.[0];
  const batter2 = topBatters?.[1];

  return (
    <section className="w-full overflow-hidden rounded-[20px] border border-white/10 bg-[#171a2b] text-white">

      {/* Match Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-8">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">

            {/* LIVE BADGE WITH PULSING RED DOT */}
            <span className="inline-flex items-center gap-2 rounded-full bg-[#ff8f8f]/10 px-3 py-1.5 text-xs font-extrabold tracking-wider text-[#ff8f8f]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ff8f8f] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ff8f8f]" />
              </span>
              LIVE
            </span>

            <span className="text-sm font-bold sm:text-base">
              {matchName}
            </span>
          </div>

          <p className="mt-2 text-xs text-[#a8b3c5]">
            Real-time match centre
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-[#a8b3c5]">
          <span>📍</span>
          {city}
        </div>
      </div>

      {/* Team Scores */}
      <div className="grid grid-cols-2 gap-4 px-5 py-9 sm:px-8 sm:py-12">

        {/* Batting Team */}
        <div className="min-w-0 text-left">
          <p className="mb-3 truncate text-xs font-bold uppercase tracking-widest text-[#a8b3c5] sm:text-sm">
            {team1Name}
          </p>

          <AnimatedScore
            value={team1Score}
            className="break-words text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl"
          />

          <p className="mt-3 text-xs text-[#a8b3c5] sm:text-sm">
            Overs:{" "}
            <span className="font-semibold text-white">
              {team1Overs}
            </span>
          </p>
        </div>

        {/* Bowling Team */}
        <div className="min-w-0 text-right">
          <p className="mb-3 truncate text-xs font-bold uppercase tracking-widest text-[#a8b3c5] sm:text-sm">
            {team2Name}
          </p>

          <AnimatedScore
            value={team2Score}
            className="break-words text-4xl font-extrabold tracking-tight text-[#c6f432] sm:text-6xl lg:text-7xl"
          />

          <p className="mt-3 text-xs text-[#a8b3c5] sm:text-sm">
            Overs:{" "}
            <span className="font-semibold text-white">
              {team2Overs}
            </span>
          </p>
        </div>
      </div>

      {/* Player Statistics */}
      <div className="grid grid-cols-1 gap-6 border-t border-white/10 bg-[#111423] px-5 py-6 sm:grid-cols-3 sm:px-8">

        {/* Top Batter 1 */}
        <div className="min-w-0">
          <p className="mb-2 text-[11px] font-bold tracking-widest text-[#a8b3c5]">
            TOP BATTER 1
          </p>

          <p className="truncate font-bold text-white">
            {batter1?.name ?? "Not available"}
          </p>

          <p className="mt-1 text-sm font-semibold text-[#c6f432]">
            {batter1
              ? `${batter1.runs} (${batter1.balls}) · SR ${batter1.strike_rate}`
              : "—"}
          </p>

          {batter1 && (
            <p className="mt-1 text-xs text-[#a8b3c5]">
              4s: {batter1.fours} · 6s: {batter1.sixes}
            </p>
          )}
        </div>

        {/* Top Batter 2 */}
        <div className="min-w-0">
          <p className="mb-2 text-[11px] font-bold tracking-widest text-[#a8b3c5]">
            TOP BATTER 2
          </p>

          <p className="truncate font-bold text-white">
            {batter2?.name ?? "Not available"}
          </p>

          <p className="mt-1 text-sm font-semibold text-[#c6f432]">
            {batter2
              ? `${batter2.runs} (${batter2.balls}) · SR ${batter2.strike_rate}`
              : "—"}
          </p>

          {batter2 && (
            <p className="mt-1 text-xs text-[#a8b3c5]">
              4s: {batter2.fours} · 6s: {batter2.sixes}
            </p>
          )}
        </div>

        {/* Latest Bowler */}
        <div className="min-w-0">
          <p className="mb-2 text-[11px] font-bold tracking-widest text-[#a8b3c5]">
            LATEST BOWLER
          </p>

          <p className="truncate font-bold text-white">
            {lastBowler?.name ?? "Not available"}
          </p>

          <p className="mt-1 text-sm text-[#a8b3c5]">
            {lastBowler
              ? `${lastBowler.wickets}/${lastBowler.runs_conceded} (${lastBowler.overs})`
              : "—"}
          </p>
        </div>

      </div>
    </section>
  );
}

export default LiveHero;
