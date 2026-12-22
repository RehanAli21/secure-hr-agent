// Shown while the agent works. The AI runs on your own computer, so an answer can take a minute:
// counting the seconds shows that the page is not stuck.

import { useEffect, useState } from "react";

export default function Waiting() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((previous) => previous + 1), 1000);
    return () => clearInterval(timer); // stop counting when the answer arrives
  }, []);

  return (
    <div className="working" role="status">
      <span className="working-bar" />
      {/* Screen readers hear this once, not every second: the number is hidden from them. */}
      Working on your answer
      <span aria-hidden="true">{seconds} s</span>
      {seconds >= 20 && <span className="working-note">Longer questions can take a minute or more.</span>}
    </div>
  );
}
