import React from "react";
import { Link } from "react-router-dom";
import Reveal from "./Reveal";
import { ProjectWindow } from "./Windows";
import { ArrowRight, ArrowUpRight, GitHub } from "./Icons";
import { parseTech, slug } from "../utils/project";
import { projectCopy } from "../content/projectCopy";

const Status = ({ status }) =>
  status ? (
    <span className="inline-flex -rotate-2 items-center gap-1.5 rounded-full border-[3px] border-ink bg-tangerine px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wide">
      <span className="h-2 w-2 animate-blink rounded-full bg-ink" aria-hidden="true" />
      {status}
    </span>
  ) : null;

export const CodeLink = ({ project }) =>
  project.link ? (
    <a
      href={project.link}
      target="_blank"
      rel="noopener noreferrer"
      className="btn-ink"
      aria-label={`View code for ${project.name} on GitHub (opens in a new tab)`}
    >
      <GitHub /> View code <ArrowUpRight className="h-3.5 w-3.5" />
    </a>
  ) : (
    <span className="inline-flex items-center gap-2 rounded-full border-[3px] border-dashed border-ink/40 px-4 py-2 text-xs font-extrabold uppercase tracking-wide text-faint">
      Code coming soon
    </span>
  );

/**
 * One alternating "feature row": a framed product window on one side,
 * a punchy headline and the project's facts on the other.
 * `detailed` adds bullets and tech chips (Projects page).
 */
const FeatureRow = ({ project, index, detailed = false }) => {
  const [summary, ...points] = project.description;
  const { punch, accent } = projectCopy(project);
  const flip = index % 2 === 1;

  return (
    <article id={slug(project.name)} className="grid scroll-mt-3 items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <Reveal className={`framed relative isolate ${flip ? "lg:order-2" : ""}`} style={{ "--swing": flip ? "2.5deg" : "-2.5deg" }}>
        <span
          className={`plate absolute -inset-3 -z-10 rounded-[28px] border-[3px] border-ink ${accent} ${flip ? "rotate-2" : "-rotate-2"}`}
          aria-hidden="true"
        />
        <ProjectWindow project={project} className="face" />
      </Reveal>

      <div className={flip ? "lg:order-1" : ""}>
        <div className="flex flex-wrap items-center gap-3">
          <span className="kicker text-cobalt">
            {String(index + 1).padStart(2, "0")} · {project.category}
          </span>
          <Status status={project.status} />
        </div>
        <h3 className="mega mt-3 text-[clamp(2.8rem,5.5vw,4.75rem)]">
          {punch}
        </h3>
        <p className="mt-4 text-xl font-extrabold">{project.name}</p>
        <p className="lede mt-2">{summary}</p>

        {detailed && (
          <>
            <ul className="mt-5 space-y-2.5">
              {points.map((p) => (
                <li key={p} className="flex gap-3 text-[15px] font-medium leading-relaxed text-ink/80">
                  <span className="mt-[7px] h-3 w-3 shrink-0 rotate-45 border-2 border-ink bg-lime" aria-hidden="true" />
                  {p}
                </li>
              ))}
            </ul>
            <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Tech stack">
              {parseTech(project.techStack).map((t) => (
                <li key={t.label} className={`chip ${t.planned ? "border-dashed !bg-transparent text-muted" : ""}`}>
                  {t.planned ? `planned: ${t.label}` : t.label}
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-4">
          {detailed ? (
            <CodeLink project={project} />
          ) : (
            <Link to={`/projects#${slug(project.name)}`} className="btn-cream">
              Read more <ArrowRight />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
};

export default FeatureRow;
