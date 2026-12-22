// Shows the agent's answer with its simple formatting: **bold**, lists and paragraphs.
//
// The AI writes these marks by itself. Without this file, people would see the raw stars.
// We build normal React elements and never insert HTML, so text from a record or from the AI
// can't put a script on the page: React shows it as plain text.

import { ReactNode } from "react";

type Props = {
  text: string;
};

// "Hello **Sara**" -> Hello <strong>Sara</strong>
function withBold(line: string): ReactNode[] {
  // Splitting on "**" puts the bold parts at the odd places: ["Hello ", "Sara", ""]
  const parts = line.split("**");
  if (parts.length % 2 === 0) {
    return [line]; // a "**" without a partner: leave the line as it is
  }
  return parts.map((part, index) => (index % 2 === 1 ? <strong key={index}>{part}</strong> : part));
}

export default function FormattedText({ text }: Props) {
  const blocks: ReactNode[] = [];
  let bullets: string[] = [];

  // Put the bullets we collected so far on the page as one list.
  function finishList() {
    if (bullets.length > 0) {
      const items = bullets.map((bullet, index) => <li key={index}>{withBold(bullet)}</li>);
      blocks.push(<ul key={blocks.length}>{items}</ul>);
      bullets = [];
    }
  }

  for (const line of text.split("\n")) {
    const bullet = line.match(/^\s*[-*•]\s+(.*)$/); // "- one", "* one" or "• one"
    if (bullet) {
      bullets.push(bullet[1]);
      continue;
    }
    if (line.trim() === "") {
      continue; // paragraphs already have space between them (and lists may have gaps)
    }
    finishList();
    const heading = line.match(/^#+\s+(.*)$/); // "## Title"
    blocks.push(<p key={blocks.length}>{heading ? <strong>{heading[1]}</strong> : withBold(line)}</p>);
  }
  finishList();

  return <div className="formatted">{blocks}</div>;
}
