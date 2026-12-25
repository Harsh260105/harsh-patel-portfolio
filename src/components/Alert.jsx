import React from "react";

const Alert = ({ type, text }) => {
  const ok = type !== "danger";
  return (
    <div
      role={ok ? "status" : "alert"}
      className={`flex items-center gap-3 rounded-xl border-[3px] border-ink px-4 py-3 text-sm font-semibold shadow-hard-sm ${
        ok ? "bg-lime" : "bg-tangerine"
      }`}
    >
      <span className="kicker shrink-0">{ok ? "Sent" : "Failed"}</span>
      {text}
    </div>
  );
};

export default Alert;
