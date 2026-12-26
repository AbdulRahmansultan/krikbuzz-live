
interface ScoreboardProps {
  score: {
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
  };
}

function Scoreboard({ score }: ScoreboardProps) {
  const innings = score.innings;

  const runRate = Number(innings.run_rate);

  const formattedRunRate = Number.isFinite(runRate)
    ? runRate.toFixed(2)
    : "0.00";

  const status = score.status.toLowerCase();

  const isLive = status === "live";

  return (
    <section
      aria-label="Live cricket scoreboard"
      className="overflow-hidden rounded-[20px] border border-white/10 bg-card text-white"
    >
      {/* Match Header */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 p-5">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">
            Cricket Match
          </p>

          <h2 className="mt-2 break-words text-lg font-bold sm:text-xl">
            {score.match_title}
          </h2>
        </div>

        <span
          className={`flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-xs font-bold ${
            isLive
              ? "bg-live/10 text-live"
              : "bg-white/10 text-muted"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isLive ? "animate-pulse bg-live" : "bg-muted"
            }`}
          />

          {score.status.toUpperCase()}
        </span>
      </div>

      {/* Main Score */}
      <div className="px-5 py-10 text-center">
        <p className="mb-3 text-sm font-semibold tracking-widest text-muted">
          {innings.batting_team.toUpperCase()}
        </p>

        <h1
          aria-live="polite"
          className="text-6xl font-extrabold tracking-tight sm:text-7xl"
        >
          {innings.runs}
          <span className="text-muted">/</span>
          <span className="text-accent">{innings.wickets}</span>
        </h1>

        <p className="mt-4 text-sm text-muted">
          Overs{" "}
          <span className="font-semibold text-white">
            {innings.overs}
          </span>
        </p>
      </div>

      {/* Match Details */}
      <div className="grid grid-cols-3 gap-2 border-t border-white/10 bg-dashboard/70 p-5 text-center">
        <div>
          <p className="text-xs text-muted">RUN RATE</p>

          <p className="mt-2 text-xl font-bold text-accent">
            {formattedRunRate}
          </p>
        </div>

        <div className="min-w-0">
          <p className="text-xs text-muted">BATTING</p>

          <p className="mt-2 break-words text-sm font-bold text-white">
            {innings.batting_team}
          </p>
        </div>

        <div className="min-w-0">
          <p className="text-xs text-muted">BOWLING</p>

          <p className="mt-2 break-words text-sm font-bold text-white">
            {innings.bowling_team}
          </p>
        </div>
      </div>
    </section>
  );
}

export default Scoreboard;
