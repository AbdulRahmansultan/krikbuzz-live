
export interface MatchMiniCardProps {
  matchTitle: string;
  team1: string;
  team2: string;
  status: "upcoming" | "finished";
  team1Score?: string;
  team2Score?: string;
  date?: string;
  venue?: string;
  result?: string;
}

function MatchMiniCard({
  matchTitle,
  team1,
  team2,
  status,
  team1Score,
  team2Score,
  date,
  venue,
  result,
}: MatchMiniCardProps) {
  const isUpcoming = status === "upcoming";

  return (
    <article
      className="
        rounded-card
        border border-white/10
        bg-card
        p-5
        transition-[transform,border-color]
        duration-200
        ease-out
        motion-safe:hover:-translate-y-1
        hover:border-accent/60
        motion-reduce:transform-none
      "
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <h3 className="font-bold text-white">
          {matchTitle}
        </h3>

        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            isUpcoming
              ? "bg-accent/10 text-accent"
              : "bg-white/10 text-muted"
          }`}
        >
          {isUpcoming ? "UPCOMING" : "FINISHED"}
        </span>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-white">
            {team1}
          </span>

          <span className="font-bold text-white">
            {team1Score || (isUpcoming ? "—" : "N/A")}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-semibold text-white">
            {team2}
          </span>

          <span className="font-bold text-white">
            {team2Score || (isUpcoming ? "—" : "N/A")}
          </span>
        </div>
      </div>

      <div className="mt-5 border-t border-white/10 pt-4">
        {isUpcoming ? (
          <p className="text-sm text-accent">
            {date || "Schedule to be announced"}
          </p>
        ) : (
          <p className="text-sm text-muted">
            {result || "Match completed"}
          </p>
        )}

        {venue && (
          <p className="mt-2 text-xs text-muted">
            {venue}
          </p>
        )}
      </div>
    </article>
  );
}

export default MatchMiniCard;
