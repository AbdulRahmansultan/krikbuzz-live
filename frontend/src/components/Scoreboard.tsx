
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

  return (
    <div className="my-6 overflow-hidden rounded-2xl border border-gray-700 bg-[#222831] text-white shadow-xl">

      {/* Match Header */}
      <div className="flex items-center justify-between gap-3 border-b border-gray-700 p-5">
        <h2 className="text-lg font-bold sm:text-xl">
          {score.match_title}
        </h2>

        <span className="rounded-full bg-red-900 px-3 py-1 text-xs font-bold text-red-200">
          ● {score.status.toUpperCase()}
        </span>
      </div>

      {/* Main Score */}
      <div className="px-5 py-8 text-center">
        <p className="mb-2 text-sm font-semibold tracking-widest text-[#DFD0B8]">
          {innings.batting_team.toUpperCase()}
        </p>

        <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl">
          {innings.runs}/{innings.wickets}
        </h1>

        <p className="mt-3 text-sm text-gray-400">
          Overs: {innings.overs}
        </p>
      </div>

      {/* Match Details */}
      <div className="grid grid-cols-3 gap-3 border-t border-gray-700 bg-[#393E46] p-5 text-center">
        <div>
          <p className="text-xs text-gray-400">Run Rate</p>
          <p className="mt-2 text-lg font-bold text-[#DFD0B8]">
            {innings.run_rate}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-400">Batting</p>
          <p className="mt-2 text-sm font-bold text-white">
            {innings.batting_team}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-400">Bowling</p>
          <p className="mt-2 text-sm font-bold text-white">
            {innings.bowling_team}
          </p>
        </div>
      </div>
    </div>
  );
}

export default Scoreboard;
