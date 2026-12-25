import React, { useState } from "react";
import { experiences, projects, skills } from "../constants";
import { parseTech } from "../utils/project";

/*
  The skill list, wired to where each skill was used. Links are read from the
  project tech stacks (not the planned parts) and the experience bullets, so
  they can't drift from the facts in src/constants.
*/

// Skills whose name isn't written the same way everywhere.
const pattern = {
  "React.js": /\bReact(\.js| \d+)?(?=$|[,\s])(?! Query)/,
  "C#": /ASP\.NET/,
  SQL: /SQL Server|PostgreSQL/,
};
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const matcher = (name) => pattern[name] || new RegExp(`(^|[^\\w])${escape(name)}(?=$|[^\\w#+])`);

const places = [
  ...projects.map((p) => ({
    name: p.name,
    text: parseTech(p.techStack).filter((t) => !t.planned).map((t) => t.label).join(", "),
  })),
  ...[...new Set(experiences.map((e) => e.company_name))].map((name) => ({
    name,
    text: experiences.filter((e) => e.company_name === name).flatMap((e) => e.points).join(" "),
  })),
];

const usedIn = Object.fromEntries(
  skills.map((s) => [s.name, places.filter((p) => matcher(s.name).test(p.text)).map((p) => p.name)])
);
const together = (a, b) => usedIn[a].some((place) => usedIn[b].includes(place));

const groups = Object.entries(
  skills.reduce((acc, s) => {
    (acc[s.type] ||= []).push(s);
    return acc;
  }, {})
);

const chip = "inline-flex items-center gap-2 rounded-lg border-2 border-ink px-2.5 py-1 text-sm font-bold transition duration-200";

const Toolbox = ({ swatch }) => {
  const [hovered, setHovered] = useState(null);
  const [pinned, setPinned] = useState(null); // by click, tap or keyboard
  const active = hovered || pinned;

  const look = (name) => {
    if (!active) return "bg-paper";
    if (name === active) return "-translate-y-0.5 bg-lime shadow-hard-sm";
    return together(active, name) ? "bg-lime/40" : "bg-paper opacity-30";
  };

  return (
    <div className="mt-10 flex flex-col gap-6 md:grid md:grid-cols-2 lg:grid-cols-3" onMouseLeave={() => setHovered(null)}>
      {groups.map(([type, list], i) => (
        <div key={type} className="sticker p-5">
          <h3 className={`inline-block -rotate-2 rounded-md border-[3px] border-ink px-2 py-0.5 font-display text-xl uppercase ${swatch[i % swatch.length]}`}>
            {type}
          </h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {list.map((s) => {
              const face = (
                <>
                  <img src={s.imageUrl} alt="" className="h-4 w-4 object-contain" loading="lazy" />
                  {s.name}
                </>
              );
              return (
                <li key={s.name}>
                  {usedIn[s.name].length ? (
                    <button
                      type="button"
                      className={`${chip} ${look(s.name)}`}
                      aria-pressed={pinned === s.name}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(s.name)}
                      onClick={() => setPinned((p) => (p === s.name ? null : s.name))}
                    >
                      {face}
                    </button>
                  ) : (
                    <span className={`${chip} ${look(s.name)}`}>{face}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      {/* Sixth cell of the grid. On phones it follows along at the bottom of
          the screen while a tool is selected, next to the back-to-top button. */}
      <div
        className={`rounded-2xl border-[3px] border-ink bg-ink p-5 text-cream md:static md:mr-0 md:min-h-[13rem] ${
          active ? "sticky bottom-4 z-10 mr-16" : ""
        }`}
        aria-live="polite"
      >
        <p className="kicker text-lime">{active ? "Used in" : "Where I used it"}</p>
        <p className="mt-2 font-display text-3xl uppercase leading-none">{active || "Pick a tool."}</p>
        <p className="mt-3 text-sm font-medium leading-relaxed text-cream/80">
          {active ? usedIn[active].join(" · ") : "The tools I used alongside it stay lit."}
        </p>
      </div>
    </div>
  );
};

export default Toolbox;
