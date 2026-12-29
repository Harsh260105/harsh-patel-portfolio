import React from "react";

import { experiences, certifications, education, socialLinks } from "../constants";
import CTA from "../components/CTA";
import Toolbox from "../components/Toolbox";
import PageTransition from "../components/PageTransition.jsx";
import { ArrowUpRight, Check, Download, SocialIcon } from "../components/Icons";
import Resume from "../../HARSH-PATEL-Resume.pdf";

const swatch = ["bg-lime", "bg-cobalt text-cream", "bg-tangerine", "bg-cream", "bg-lime"];

// Consecutive roles at the same company are shown as one block.
const groupByCompany = (list) =>
  list.reduce((acc, exp) => {
    const last = acc[acc.length - 1];
    if (last && last.company_name === exp.company_name) last.roles.push(exp);
    else acc.push({ company_name: exp.company_name, icon: exp.icon, iconBg: exp.iconBg, roles: [exp] });
    return acc;
  }, []);

const SectionTitle = ({ children, id }) => (
  <h2 id={id} className="mega text-[clamp(3rem,7vw,6rem)]">
    {children}
  </h2>
);

// "Jan 2026 - Jul 2026" -> "2026": the year the first role at a company began.
const startYear = (roles) => roles[roles.length - 1].date.match(/\d{4}/)[0];

const About = () => {
  const profiles = socialLinks.filter((s) => s.name === "GitHub" || s.name === "LinkedIn");
  const companies = groupByCompany(experiences);

  return (
    <PageTransition>
      <section className="page">
        {/* Intro */}
        <p className="kicker text-cobalt">About</p>
        <h1 className="mega mt-4 text-[clamp(3.8rem,11vw,10.5rem)]">
          Full&#8209;stack.
          <br />
          <span className="text-cobalt">UI</span> to database.
        </h1>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-start">
          <div className="lede space-y-4 !text-ink/80">
            <p>
              I&apos;m a Junior Software Engineer at Roima Intelligence India, contributing to TilliT, a
              cloud-native MES platform for manufacturers. I started there as an intern in January 2026,
              building applications with ASP.NET Core, Spring Boot and React. I studied Computer Engineering at CHARUSAT (B.Tech 2022–2026, CGPA 9.13).
            </p>
            <p>
              I work across the stack: React and Next.js interfaces, REST APIs in ASP.NET Core, Spring Boot
              and Node.js, and the SQL and NoSQL databases behind them. Recent projects include a recruitment
              platform in .NET and React and a distributed job queue on RabbitMQ with a live dashboard. Device telemetry
              in Go and a gateway for LLM providers are in progress.
            </p>
          </div>

          <div className="sticker rotate-1 p-6">
            <dl className="space-y-3 text-sm">
              {[
                ["Role", experiences[0].title],
                ["Company", experiences[0].company_name],
                ["Certified", "AWS Solutions Architect – Associate"],
                ["Degree", `B.Tech, CGPA ${education.cgpa}`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b-2 border-dashed border-ink/15 pb-2">
                  <dt className="kicker text-faint">{k}</dt>
                  <dd className="text-right font-bold">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={Resume} download="Harsh-Patel-Resume.pdf" className="btn-lime !px-4 !py-2">
                <Download /> Resume
              </a>
              {profiles.map((s) => (
                <a key={s.name} href={s.link} target="_blank" rel="noopener noreferrer" className="btn-cream !px-4 !py-2">
                  <SocialIcon name={s.name} /> {s.name}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Experience */}
        <section className="section" aria-labelledby="exp-title">
          <SectionTitle id="exp-title">Where I&apos;ve worked</SectionTitle>
          <ol className="mt-12 flex flex-col gap-10">
            {companies.map((co, ci) => (
              <li key={co.company_name} className="lg:grid lg:grid-cols-[8.5rem_1fr] lg:gap-8">
                {/* Dates are on each role below; this is the at-a-glance version. */}
                <p className="hidden pt-3 font-display text-6xl leading-none lg:block" aria-hidden="true">
                  {startYear(co.roles)}
                </p>
                <div className="sticker overflow-hidden !bg-cream">
                  <div className={`flex items-center gap-4 border-b-[3px] border-ink px-6 py-4 ${swatch[ci % swatch.length]}`}>
                    <span
                      className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border-[3px] border-ink"
                      style={{ background: co.iconBg }}
                    >
                      <img src={co.icon} alt="" className="h-8 w-8 object-contain" />
                    </span>
                    <h3 className="font-display text-3xl uppercase leading-none sm:text-4xl">{co.company_name}</h3>
                  </div>
                  <ol className="divide-y-2 divide-dashed divide-ink/20">
                    {co.roles.map((exp) => (
                      <li key={`${exp.title}-${exp.company_name}`} className="grid gap-4 px-6 py-6 md:grid-cols-[16rem_1fr]">
                        <div>
                          <p className="text-lg font-extrabold leading-tight">{exp.title}</p>
                          <p className="mt-1 font-mono text-xs font-bold text-faint">{exp.date}</p>
                        </div>
                        <ul className="space-y-2">
                          {exp.points.map((pt) => (
                            <li key={pt} className="flex gap-3 text-[15px] font-medium leading-relaxed text-ink/80">
                              <span className="mt-[7px] h-2.5 w-2.5 shrink-0 rotate-45 border-2 border-ink bg-lime" aria-hidden="true" />
                              {pt}
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ol>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Skills */}
        <section className="section" aria-labelledby="skills-title">
          <SectionTitle id="skills-title">The toolbox</SectionTitle>
          <Toolbox swatch={swatch} />
        </section>

        {/* Certifications & education */}
        <section className="section" aria-labelledby="cred-title">
          <SectionTitle id="cred-title">Paperwork</SectionTitle>
          <p className="lede mt-4">Certifications and education, with links to verify where they exist.</p>
          <ul className="mt-12 grid gap-6 sm:grid-cols-2">
            {certifications.map((c, i) => (
              <li key={c.name} className={`sticker flex flex-col p-6 ${i % 2 ? "rotate-[0.6deg]" : "-rotate-[0.6deg]"}`}>
                <p className="kicker text-faint">{c.issuer}</p>
                <h3 className="mt-2 text-lg font-extrabold leading-snug">{c.name}</h3>
                <div className="mt-auto pt-5">
                  {c.link ? (
                    <a href={c.link} target="_blank" rel="noopener noreferrer" className="link-ink text-sm" aria-label={`Verify ${c.name} (opens in a new tab)`}>
                      <Check /> Verify <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span className="kicker text-faint">Certificate</span>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-col gap-6 rounded-2xl border-[3px] border-ink bg-ink p-6 text-cream shadow-[6px_6px_0_0_#C6F24E] sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <p className="kicker text-lime">Education</p>
              <h3 className="mt-2 font-display text-3xl uppercase leading-none">{education.degree}</h3>
              <p className="mt-2 text-sm font-medium text-cream/70">{education.school}</p>
            </div>
            <div className="flex gap-8 sm:text-right">
              <div>
                <p className="kicker text-cream/50">Years</p>
                <p className="mt-1 font-display text-3xl">{education.years.replace(" - ", "–")}</p>
              </div>
              <div>
                <p className="kicker text-cream/50">CGPA</p>
                <p className="mt-1 font-display text-3xl text-lime">{education.cgpa}</p>
              </div>
            </div>
          </div>
        </section>

        <CTA />
      </section>
    </PageTransition>
  );
};

export default About;
