
import { useState } from "react";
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
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const targetOver = currentOver + 1;

  async function handleSubmit() {
    if (!selectedBucket) {
      setError("Please select a run range.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await submitPrediction(matchId, {
        innings: inningsId,
        over_number: targetOver,
        bucket: selectedBucket,
      });

      setMessage(response.message || "Prediction submitted successfully!");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Prediction failed."
      );
    } finally {
      setLoading(false);
    }
  }

  const options: PredictionBucket[] = ["0-5", "6-10", "11+"];

  return (
    <section className="rounded-2xl border border-gray-700 bg-[#222831] p-5 text-white">
      <h2 className="text-xl font-bold">Predict the Next Over</h2>

      <p className="mt-2 text-sm text-gray-400">
        Predict the runs for over {targetOver}.
      </p>

      <div className="mt-5 grid grid-cols-3 gap-3">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setSelectedBucket(option)}
            className={`rounded-xl border p-3 text-sm font-semibold transition ${
              selectedBucket === option
                ? "border-[#DFD0B8] bg-[#DFD0B8] text-[#222831]"
                : "border-gray-600 bg-[#393E46] hover:border-[#DFD0B8]"
            }`}
          >
            {option} Runs
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        disabled={loading || !selectedBucket}
        className="mt-5 w-full rounded-lg bg-[#DFD0B8] p-3 font-bold text-[#222831] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Submitting..." : "Submit Prediction"}
      </button>

      {message && (
        <p className="mt-4 text-sm text-green-400">{message}</p>
      )}

      {error && (
        <p className="mt-4 text-sm text-red-400">{error}</p>
      )}
    </section>
  );
}

export default PredictionPanel;
