
import { useEffect, useMemo, useRef, useState } from "react";
import type { MatchEvent } from "../services/matchSocket";

interface CommentaryProps {
  events: MatchEvent[];
}

function Commentary({ events }: CommentaryProps) {
  const previousNewestSeq = useRef<number | undefined>(undefined);

  const [animatedSeq, setAnimatedSeq] = useState<number | null>(null);

  // Build a sequence-indexed collection of deliveries.
  const ballEvents = useMemo(() => {
    const deliveries = new Map<number, MatchEvent>();

    const aiCommentary = new Map<number, string>();

    events.forEach((event) => {
      if (event.seq === undefined) return;

      if (
        event.type === "ai_commentary" &&
        event.ai_commentary
      ) {
        aiCommentary.set(event.seq, event.ai_commentary);
      }

      if (
        event.type === "ball" ||
        event.type === "ball_replay"
      ) {
        const existing = deliveries.get(event.seq);

        deliveries.set(event.seq, {
          ...existing,
          ...event,
          ai_commentary:
            event.ai_commentary ||
            existing?.ai_commentary ||
            aiCommentary.get(event.seq),
        });
      }
    });

    return Array.from(deliveries.entries())
      .map(([seq, event]) => ({
        ...event,
        seq,
        ai_commentary:
          aiCommentary.get(seq) || event.ai_commentary,
      }))
      .sort((a, b) => a.seq - b.seq);
  }, [events]);

  // Animate only newly received live deliveries.
  useEffect(() => {
    const newestLiveBall = events
      .filter(
        (event) =>
          event.type === "ball" &&
          event.seq !== undefined
      )
      .reduce<number | undefined>(
        (newest, event) =>
          newest === undefined
            ? event.seq
            : Math.max(newest, event.seq!),
        undefined
      );

    if (
      newestLiveBall !== undefined &&
      newestLiveBall !== previousNewestSeq.current
    ) {
      previousNewestSeq.current = newestLiveBall;
      setAnimatedSeq(newestLiveBall);
    }
  }, [events]);

  return (
    <section aria-label="Ball-by-ball commentary">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">
            Ball-by-Ball Commentary
          </h2>

          <p className="mt-1 text-sm text-muted">
            Live match updates powered by Gemini AI
          </p>
        </div>

        <span className="shrink-0 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
          {ballEvents.length} BALLS
        </span>
      </div>

      {ballEvents.length === 0 ? (
        <p className="rounded-xl bg-dashboard p-5 text-sm text-muted">
          Waiting for ball-by-ball updates...
        </p>
      ) : (
        <div className="max-h-[520px] space-y-3 overflow-y-auto pr-2">
          {ballEvents.map((ball) => {
            const isNewLiveBall =
              ball.type === "ball" &&
              ball.seq === animatedSeq;

            const aiCommentary = ball.ai_commentary;

            return (
              <article
                key={ball.seq}
                className={`rounded-xl border border-white/5 bg-dashboard p-4 ${
                  isNewLiveBall
                    ? "motion-safe:animate-[commentary-enter_300ms_ease-out_both] motion-reduce:animate-none"
                    : ""
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="min-w-[65px]">
                    <span className="font-bold text-accent">
                      {ball.overs !== undefined
                        ? ball.overs
                        : ball.over_number !== undefined
                          ? `Over ${ball.over_number}`
                          : `#${ball.seq}`}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-6 text-white">
                      {ball.commentary || "Ball recorded."}
                    </p>

                    {aiCommentary ? (
                      <div className="mt-3 rounded-lg border border-accent/20 bg-accent/5 p-3">
                        <div className="mb-2 flex items-center gap-2">
                          <span className="text-xs font-bold text-accent">
                            ✨ GEMINI AI COMMENTARY
                          </span>
                        </div>

                        <p className="text-sm leading-6 text-gray-200">
                          {aiCommentary}
                        </p>
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-muted">
                        AI commentary pending...
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default Commentary;
