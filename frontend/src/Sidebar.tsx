// The panel on the left: who you are, example questions for your role, "New chat" and "Log out".
// On a phone it becomes a bar at the top, and the examples only show in an empty chat.

import { Me } from "./api";
import { examplesFor, nameFromEmail, roleName } from "./roles";

type Props = {
  me: Me;
  busy: boolean; // an answer is on its way
  onAsk: (question: string) => void;
  onNewChat: () => void;
  onLogOut: () => void;
};

export default function Sidebar({ me, busy, onAsk, onNewChat, onLogOut }: Props) {
  return (
    <aside className="sidebar">
      <div className="brand">Gatekeeper HR</div>

      <button className="new-chat" onClick={onNewChat} disabled={busy}>
        New chat
      </button>

      <nav className="sidebar-examples" aria-label="Example questions">
        <h2>Try asking</h2>
        {examplesFor(me.role).map((question) => (
          <button key={question} onClick={() => onAsk(question)} disabled={busy}>
            {question}
          </button>
        ))}
      </nav>

      <div className="account">
        <div className="account-text">
          <strong>{nameFromEmail(me)}</strong>
          <span title={me.email}>{roleName(me.role)} access</span>
        </div>
        <button onClick={onLogOut}>Log out</button>
      </div>
    </aside>
  );
}
