
import { useEffect, useRef, useState } from "react";
import { submitPrediction } from "../services/prediction";

interface PredictionPanelProps {
  matchId: number;
  inningsId: number;
  currentOver: number;
}

type PredictionBucket = "0-5" | "6-10" | "11+";

function PredictionPanel({
  matchId,
  inningsId,
  currentOver,
}: PredictionPanelProps) {
  const [selectedBucket, setSelectedBucket] =
    useState<PredictionBucket | "">("");

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submittingRef = useRef(false);

  const targetOver = currentOver + 1;

  // Reset the panel when the innings or target over changes.
  useEffect(() => {
    setSelectedBucket("");
    setLoading(false);
    setSubmitted(false);
    setMessage("");
    setError("");
    submittingRef.current = false;
  }, [inningsId, targetOver]);

  const options: PredictionBucket[] = ["0-5", "6-10", "11+"];

  async function handleSubmit() {
    if (submittingRef.current || loading || submitted) {
      return;
    }

    if (!selectedBucket) {
      setError("Please select a run range.");
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await submitPrediction(matchId, {
        innings: inningsId,
        over_number: targetOver,
        bucket: selectedBucket,
      });

      setMessage(
        response.message || "Prediction submitted successfully!"
      );

      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Prediction failed."
      );
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <section
      aria-label="Next over prediction"
      className="rounded-card border border-white/5 bg-card p-5 text-white"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">
            Predict the Next Over
          </h2>

          <p className="mt-1 text-sm text-muted">
            Predict the runs scored in over {targetOver}.
          </p>
        </div>

        <span className="shrink-0 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
          PREDICT
        </span>
      </div>

      {/* Prediction Options */}
      <div className="mt-6 grid grid-cols-3 gap-3">
        {options.map((option) => {
          const isSelected = selectedBucket === option;

          return (
            <button
              key={option}
              type="button"
              aria-pressed={isSelected}
              disabled={loading || submitted}
              onClick={() => {
                setSelectedBucket(option);
                setError("");
                setMessage("");
              }}
              className={`rounded-xl border p-3 text-sm font-bold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
                isSelected
                  ? "border-accent bg-accent text-[#0b0d17]"
                  : "border-white/10 bg-[#0b0d17] text-muted hover:border-accent/60 hover:text-white"
              }`}
            >
              {option}

              <span className="mt-1 block text-xs font-medium">
                Runs
              </span>
            </button>
          );
        })}
      </div>

      {/* Submit Button */}
      <button
        type="button"
        onClick={handleSubmit}
        disabled={loading || submitted || !selectedBucket}
        className="mt-5 w-full rounded-xl bg-accent px-4 py-3 font-bold text-[#0b0d17] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {loading
          ? "Submitting..."
          : submitted
            ? "Prediction Submitted"
            : "Submit Prediction"}
      </button>

      {/* Success Message */}
      {message && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-accent/20 bg-accent/10 p-3 text-sm text-accent"
        >
          {message}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-400"
        >
          {error}
        </div>
      )}
    </section>
  );
}

export default PredictionPanel;
