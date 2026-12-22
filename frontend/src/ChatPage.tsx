// The chat: a list of messages, and a box to type the next one.
//
// The messages shown here are only for the screen. What the AGENT remembers lives on the server
// (agent/app/memory.py): "New chat" clears both.

import { KeyboardEvent, useEffect, useRef, useState } from "react";

import ChartCard from "./ChartCard";
import ConfirmCard from "./ConfirmCard";
import FormattedText from "./FormattedText";
import Sidebar from "./Sidebar";
import Waiting from "./Waiting";
import { ApiError, Chart, Me, PendingAction, sendMessage, startNewChat } from "./api";
import { examplesFor, nameFromEmail } from "./roles";
import { describeTools } from "./toolNames";

// One message on the screen.
type Message = {
  from: "you" | "assistant" | "error";
  text: string;
  tools?: string[]; // the tools the agent used for this answer
  action?: PendingAction; // a big change waiting for Confirm (shown as a card under the answer)
  chart?: Chart; // numbers to draw under the answer
  question?: string; // for an error: what you asked, so you can try it again
};

type Props = {
  me: Me;
  onLogOut: () => void;
  onSessionLost: () => void; // the session is gone (for example: the agent service restarted)
};

export default function ChatPage({ me, onLogOut, onSessionLost }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [waiting, setWaiting] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  // Scroll down to the newest message whenever the list changes.
  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, waiting]);

  // When an answer arrives, put the cursor back in the box, ready for the next question.
  useEffect(() => {
    if (!waiting) {
      box.current?.focus();
    }
  }, [waiting]);

  function addMessage(message: Message) {
    // Use the "previous list" form, because two messages can be added right after each other.
    setMessages((previous) => [...previous, message]);
  }

  // Ask one question: typed in the box, or clicked in the examples.
  async function ask(question: string) {
    const text = question.trim();
    if (text === "" || waiting) {
      return;
    }

    addMessage({ from: "you", text: text });
    setWaiting(true);
    try {
      const answer = await sendMessage(text);
      addMessage({
        from: "assistant",
        text: answer.reply,
        tools: answer.tool_calls,
        action: answer.pending_action ?? undefined,
        chart: answer.chart ?? undefined,
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onSessionLost();
        return;
      }
      const reason = err instanceof Error ? err.message : "Something went wrong.";
      addMessage({ from: "error", text: reason, question: text });
    } finally {
      setWaiting(false);
    }
  }

  function handleSend() {
    if (waiting) {
      return; // keep what you typed until the answer is here
    }
    ask(draft);
    setDraft("");
  }

  // Enter sends, Shift+Enter starts a new line.
  // isComposing: Enter also picks a word in Japanese or Chinese keyboards, that must not send.
  function handleKey(event: KeyboardEvent) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      handleSend();
    }
  }

  // After an error: put the question back in the box. We don't send it again by ourselves,
  // because the first try may already have changed something (a leave request, for example).
  function editAgain(question: string) {
    setDraft(question);
    box.current?.focus();
  }

  async function handleNewChat() {
    try {
      await startNewChat();
      setMessages([]);
      box.current?.focus();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onSessionLost();
        return;
      }
      addMessage({ from: "error", text: "Could not start a new chat. Please try again." });
    }
  }

  return (
    <div className="chat-page">
      <Sidebar me={me} busy={waiting} onAsk={ask} onNewChat={handleNewChat} onLogOut={onLogOut} />

      <main className="chat">
        <div className="messages">
          <div className="column">
            {messages.length === 0 && (
              <div className="welcome">
                <h1>Hello, {nameFromEmail(me).split(" ")[0]}. What do you need?</h1>
                <p>Ask in your own words. You only see and change what your role allows.</p>
                <div className="welcome-examples">
                  {examplesFor(me.role).slice(0, 3).map((question) => (
                    <button key={question} onClick={() => ask(question)} disabled={waiting}>
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <article key={index} className={"message " + message.from}>
                {message.from === "assistant" ? <FormattedText text={message.text} /> : message.text}

                {message.chart && <ChartCard chart={message.chart} />}
                {message.action && <ConfirmCard action={message.action} onSessionLost={onSessionLost} />}

                {message.tools && message.tools.length > 0 && (
                  <div className="tools">Used: {describeTools(message.tools)}</div>
                )}
                {message.question && (
                  <button className="secondary" onClick={() => editAgain(message.question!)}>
                    Edit and ask again
                  </button>
                )}
              </article>
            ))}

            {waiting && <Waiting />}
            <div ref={bottom} />
          </div>
        </div>

        <form
          className="composer column"
          onSubmit={(event) => {
            event.preventDefault(); // stop the browser from reloading the page
            handleSend();
          }}
        >
          <textarea
            ref={box}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask about leave, pay, people or policies"
            aria-label="Your question"
            maxLength={2000}
            rows={2}
            autoFocus
          />
          <button type="submit" className="primary" disabled={waiting || draft.trim() === ""}>
            Send
          </button>
        </form>
      </main>
    </div>
  );
}
