import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { authenticatedFetch } from "../services/auth";

interface AskMatchProps {
  matchId: number;
}

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  text: string;
}

interface AskMatchResponse {
  success?: boolean;
  answer?: string;
  error?: string;
  detail?: string;
}

import { API_BASE_URL } from "../services/apiConfig";

function AskMatch({ matchId }: AskMatchProps) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const conversationRef = useRef<HTMLDivElement | null>(null);
  const requestInProgressRef = useRef(false);
  const requestIdRef = useRef(0);
  const messageIdRef = useRef(0);

  useEffect(() => {
    requestIdRef.current += 1;
    requestInProgressRef.current = false;

    setMessages([]);
    setQuestion("");
    setLoading(false);
    setError("");
  }, [matchId]);

  useEffect(() => {
    const container = conversationRef.current;

    if (!container) return;

    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || requestInProgressRef.current) {
      return;
    }

    requestInProgressRef.current = true;

    const currentRequestId = ++requestIdRef.current;

    const userMessage: ChatMessage = {
      id: ++messageIdRef.current,
      role: "user",
      text: trimmedQuestion,
    };

    setMessages((previous) => [
      ...previous,
      userMessage,
    ]);

    setQuestion("");
    setLoading(true);
    setError("");

    try {
      const response = await authenticatedFetch(
        `${API_BASE_URL}/api/ai/matches/${matchId}/ask/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question: trimmedQuestion,
          }),
        }
      );

      const data = (await response.json().catch(() => ({}))) as AskMatchResponse;

      if (currentRequestId !== requestIdRef.current) {
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error ||
            data.detail ||
            data.answer ||
            "Unable to get an answer. Please try again."
        );
      }

      if (!data.answer?.trim()) {
        throw new Error(
          "The AI assistant returned an empty response."
        );
      }

      const assistantMessage: ChatMessage = {
        id: ++messageIdRef.current,
        role: "assistant",
        text: data.answer,
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);
    } catch (err) {
      if (currentRequestId !== requestIdRef.current) {
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      if (currentRequestId === requestIdRef.current) {
        requestInProgressRef.current = false;
        setLoading(false);
      }
    }
  }

  const suggestions = [
    "Who is the top scorer?",
    "What is the current run rate?",
    "How many wickets have fallen?",
  ];

  function handleSuggestion(suggestion: string) {
    if (loading) return;

    setQuestion(suggestion);
    setError("");
  }

  const submitDisabled = loading || !question.trim();

  return (
    <section className="overflow-hidden rounded-[20px] border border-white/5 bg-card p-5">
      {/* Header */}
      <div className="mb-5">
        <div className="flex items-center gap-2">
          <span className="text-xl" aria-hidden="true">
            ✨
          </span>

          <h2 className="text-base font-bold text-white">
            Ask the Match
          </h2>
        </div>

        <p className="mt-2 text-xs leading-5 text-muted">
          Ask questions about the match and get answers
          powered by Gemini AI.
        </p>
      </div>

      {/* Suggested Questions */}
      {messages.length === 0 && (
        <div className="mb-5 space-y-2">
          <p className="text-xs font-semibold text-muted">
            TRY ASKING
          </p>

          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              disabled={loading}
              onClick={() => handleSuggestion(suggestion)}
              className="block w-full rounded-xl border border-white/5 bg-dashboard px-3 py-2.5 text-left text-xs text-muted transition hover:border-accent/40 hover:text-accent disabled:cursor-not-allowed disabled:opacity-50"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {/* Conversation */}
      <div
        ref={conversationRef}
        className="mb-4 max-h-[350px] space-y-3 overflow-y-auto"
        aria-label="Match assistant conversation"
        aria-live="polite"
        aria-relevant="additions"
      >
        {messages.map((item) => (
          <div
            key={item.id}
            className={`flex ${
              item.role === "user"
                ? "justify-end"
                : "justify-start"
            }`}
          >
            <div
              className={`max-w-[90%] break-words rounded-2xl px-4 py-3 text-sm leading-6 ${
                item.role === "user"
                  ? "bg-accent text-dashboard"
                  : "border border-white/5 bg-dashboard text-white"
              }`}
            >
              {item.role === "assistant" && (
                <p className="mb-1 text-[10px] font-bold tracking-wider text-accent">
                  GEMINI AI
                </p>
              )}

              <p className="whitespace-pre-wrap">
                {item.text}
              </p>
            </div>
          </div>
        ))}

        {loading && (
          <div
            className="flex justify-start"
            role="status"
            aria-label="Gemini is generating an answer"
          >
            <div className="rounded-xl border border-white/5 bg-dashboard px-4 py-3 text-sm text-muted">
              <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-accent" />
              Gemini is thinking...
            </div>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="mb-3 rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-xs text-red-400"
        >
          {error}
        </div>
      )}

      {/* Question Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-3"
      >
        <label
          htmlFor="match-question"
          className="sr-only"
        >
          Ask a question about the match
        </label>

        <textarea
          id="match-question"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask something about this match..."
          maxLength={500}
          rows={2}
          disabled={loading}
          className="w-full resize-none rounded-xl border border-white/10 bg-dashboard px-4 py-3 text-sm text-white outline-none placeholder:text-muted focus:border-accent disabled:opacity-50"
        />

        <div className="flex items-center justify-between">
          <span className="text-[10px] text-muted">
            {question.length}/500
          </span>

          <span className="text-[10px] text-muted">
            Match #{matchId}
          </span>
        </div>

        <button
          type="submit"
          disabled={submitDisabled}
          className={`w-full rounded-xl px-4 py-3 text-sm font-extrabold transition-colors ${
            submitDisabled
              ? "cursor-not-allowed bg-[#343a46] text-[#c0c6d1]"
              : "cursor-pointer bg-accent text-dashboard hover:brightness-110"
          }`}
        >
          {loading ? "Thinking..." : "Ask Gemini →"}
        </button>
      </form>

      {/* Footer */}
      <p className="mt-3 text-center text-[10px] text-muted">
        Answers are generated using stored match information.
      </p>
    </section>
  );
}

export default AskMatch;