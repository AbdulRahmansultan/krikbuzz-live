
import type { MatchEvent } from "../services/matchSocket";

interface CommentaryProps {
  events: MatchEvent[];
}

function Commentary({ events }: CommentaryProps) {
  return (
    <section className="mt-6 rounded-2xl border border-gray-700 bg-[#222831] p-5 text-white">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold">Ball Commentary</h2>
        <span className="text-xs text-gray-400">
          {events.length} updates
        </span>
      </div>

      {events.length === 0 ? (
        <p className="py-8 text-center text-gray-400">
          Waiting for match events...
        </p>
      ) : (
        <div className="space-y-3">
          {events.map((event, index) => (
            <div
              key={`${event.seq}-${index}`}
              className="rounded-xl border border-gray-700 bg-[#393E46] p-4"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#DFD0B8]">
                  Ball #{event.seq}
                </span>
                <span className="text-xs text-gray-400">
                  {event.type === "ball_replay" ? "Replay" : "Live"}
                </span>
              </div>

              <p className="text-sm text-gray-200">
                {event.commentary ?? "Ball update received"}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default Commentary;
