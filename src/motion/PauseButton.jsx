import React from "react";
import { togglePaused, useMotionOn, useReduced } from "./core";

/** Stops every looping animation, the 3D hero included (and starts it again). */
const PauseButton = ({ className = "" }) => {
  const on = useMotionOn();
  if (useReduced()) return null;
  return (
    <button
      type="button"
      onClick={togglePaused}
      aria-label={on ? "Pause animations" : "Play animations"}
      className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 border-ink bg-cream text-ink transition-transform duration-150 hover:scale-110 active:scale-90 ${className}`}
    >
      <svg className="h-3 w-3" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
        {on ? <path d="M2 1h3v10H2zM7 1h3v10H7z" /> : <path d="M2 1l9 5-9 5z" />}
      </svg>
    </button>
  );
};

export default PauseButton;
