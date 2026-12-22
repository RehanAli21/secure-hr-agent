// The card with the Confirm and Cancel buttons, for a big change the agent proposed (a new salary...).
//
// The agent can only PROPOSE big changes. Nothing happens until a person clicks Confirm here.
// The text on the card is the CRUD API's own summary, built from the real records, not the AI's words.
//
// The yellow is used for this card and nothing else on the page: yellow means "waiting for YOU".

import { useEffect, useState } from "react";

import { ApiError, PendingAction, cancelAction, confirmAction } from "./api";

type Props = {
  action: PendingAction;
  onSessionLost: () => void;
};

// waiting = the buttons are shown, busy = a click is being sent, then one of the three results
type Status = "waiting" | "busy" | "done" | "cancelled" | "failed";

const TITLES: Record<Status, string> = {
  waiting: "This needs your decision",
  busy: "This needs your decision",
  done: "Change made",
  cancelled: "Cancelled",
  failed: "Not done",
};

// 125 -> "2:05"
function minutesAndSeconds(seconds: number): string {
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

export default function ConfirmCard({ action, onSessionLost }: Props) {
  const [status, setStatus] = useState<Status>("waiting");
  const [error, setError] = useState("");
  const [now, setNow] = useState(Date.now());

  // Count down once a second, until the user decides.
  useEffect(() => {
    if (status !== "waiting") {
      return;
    }
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [status]);

  // The countdown is only to inform people. The CRUD API has its own clock and has the last word.
  const secondsLeft = Math.max(0, Math.round((new Date(action.expires_at).getTime() - now) / 1000));
  const expired = status === "waiting" && secondsLeft === 0;

  async function handleClick(confirm: boolean) {
    setStatus("busy");
    try {
      if (confirm) {
        await confirmAction(action.id);
        setStatus("done");
      } else {
        await cancelAction(action.id);
        setStatus("cancelled");
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onSessionLost();
        return;
      }
      // For example: it expired, or the record changed since the preview (409). The user asks again.
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("failed");
    }
  }

  return (
    <section className={"confirm-card " + (expired ? "expired" : status)} aria-live="polite">
      <h3>{expired ? "This expired" : TITLES[status]}</h3>
      <p className="confirm-summary">{action.summary}</p>

      {expired && <p>Nothing was changed. Ask again to get a new card.</p>}

      {!expired && (status === "waiting" || status === "busy") && (
        <>
          <p>Nothing has changed yet. Only this button makes the change, typing "yes" does not.</p>
          <div className="confirm-buttons">
            <button className="primary" onClick={() => handleClick(true)} disabled={status === "busy"}>
              Confirm change
            </button>
            <button className="secondary" onClick={() => handleClick(false)} disabled={status === "busy"}>
              Cancel
            </button>
            {/* aria-live="off": a screen reader should not read out every second. */}
            <span className="countdown" aria-live="off">
              {minutesAndSeconds(secondsLeft)} left
            </span>
          </div>
        </>
      )}

      {status === "done" && <p>The record is updated.</p>}
      {status === "cancelled" && <p>Nothing was changed.</p>}
      {status === "failed" && <p>{error}</p>}
    </section>
  );
}
