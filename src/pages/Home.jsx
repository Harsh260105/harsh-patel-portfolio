import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";

import Hero from "../components/hero/Hero";
import Marquee from "../components/Marquee";
import FeatureRow from "../components/FeatureRow";
import CTA from "../components/CTA";
import Reveal from "../components/Reveal";
import { Window } from "../components/Windows";
import { ArrowRight } from "../components/Icons";
import { useEnter, useMotionOn } from "../motion/core";
import { experiences, projects, skills, certifications } from "../constants";

const COMMAND = "whoami --json";

// Types the command, then prints the answer line by line. Everything is in the
// markup from the start; only its opacity is animated.
const typeOut = (root) => {
  const command = root.querySelector("[data-command]");
  const caret = root.querySelector("[data-caret]");
  const typed = 90 * COMMAND.length;
  command.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], {
    duration: typed,
    delay: 300,
    easing: `steps(${COMMAND.length})`,
    fill: "backwards",
  });
  caret.animate([{ opacity: 1, translate: `-${COMMAND.length}ch 0` }, { opacity: 1, translate: "0 0" }], {
    duration: typed,
    delay: 300,
    easing: `steps(${COMMAND.length})`,
    fill: "both",
  }).onfinish = (e) => setTimeout(() => e.target.cancel(), 250);
  root.querySelectorAll("[data-line]").forEach((l, i) =>
    l.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 300 + typed + 300 + i * 90 })
  );
};

const WhoAmI = () => {
  const root = useRef(null);
  useEnter(root, typeOut, "lines", "[data-line]:nth-of-type(7)");
  const current = experiences[0];
  const frontend = skills.filter((s) => s.type === "Frontend").map((s) => s.name);
  const backend = skills.filter((s) => s.type === "Backend").map((s) => s.name);
  const aws = certifications.find((c) => c.issuer === "Amazon Web Services");
  const json = [
    ["name", "Harsh Patel"],
    ["role", current.title],
    ["company", current.company_name],
    ["frontend", frontend],
    ["backend", backend],
    ["certified", aws?.name],
  ].filter(([, v]) => v);

  return (
    <Window title="~ — zsh" dark>
      <div ref={root} className="h-full overflow-hidden p-5 font-mono text-[12px] leading-6 sm:text-[13px]">
        <p className="text-cream">
          <span className="text-lime">$</span> <span data-command="" className="inline-block">{COMMAND}</span>
          <span data-caret="" className="ml-0.5 inline-block h-4 w-2 bg-lime align-middle opacity-0" aria-hidden="true" />
        </p>
        <p data-line="" className="text-cream/60">{"{"}</p>
        {json.map(([k, v], i) => (
          <p key={k} data-line="" className="pl-5 text-cream/90">
            <span className="text-[#8ea2ff]">&quot;{k}&quot;</span>
            <span className="text-cream/60">: </span>
            {Array.isArray(v) ? (
              <span className="text-lime">[{v.map((x) => `"${x}"`).join(", ")}]</span>
            ) : (
              <span className="text-lime">&quot;{v}&quot;</span>
            )}
            {i < json.length - 1 && <span className="text-cream/60">,</span>}
          </p>
        ))}
        <p data-line="" className="text-cream/60">{"}"}</p>
        <span data-line="" className="mt-1 inline-block h-4 w-2 animate-blink bg-lime align-middle" />
      </div>
    </Window>
  );
};

/**
 * On tall desktop screens the cards are sticky and pile up (.stack-card);
 * each one shrinks a little as the next slides over it. Elsewhere they are
 * ordinary cards in a list.
 */
const StackCard = ({ project, index, last }) => {
  const on = useMotionOn();
  // Markers in normal flow: a sticky card can't report where it belongs.
  const slot = useRef(null);
  const nextSlot = useRef(null);
  const { scrollYProgress } = useScroll({
    target: nextSlot,
    offset: ["start end", "start 0.15"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.95]);

  // Tabbing back into a card that is covered brings that card back on top.
  const uncover = (e) => {
    if (last || !e.target.matches(":focus-visible")) return;
    const card = e.currentTarget;
    if (getComputedStyle(card).position !== "sticky") return;
    if (nextSlot.current.getBoundingClientRect().top < e.target.getBoundingClientRect().bottom + 24) {
      window.scrollTo(0, window.scrollY + slot.current.getBoundingClientRect().top - 110);
    }
  };

  return (
    <>
      <div ref={slot} aria-hidden="true" />
      <motion.div
        className={`stack-card lg:-mx-5 lg:rounded-[28px] lg:border-[3px] lg:border-ink lg:bg-paper lg:px-10 lg:py-14 lg:shadow-hard-lg xl:-mx-12 xl:px-[45px] ${
          last ? "" : "stack-gap mb-28 sm:mb-36 lg:mb-20"
        }`}
        style={{ "--i": index, scale: on && !last ? scale : 1 }}
        onFocus={uncover}
      >
        <FeatureRow project={project} index={index} />
      </motion.div>
      <div ref={nextSlot} aria-hidden="true" />
    </>
  );
};

const Stack = ({ items }) => (
  <div className="relative lg:pb-[10vh]">
    {items.map((p, i) => (
      <StackCard key={p.name} project={p} index={i} last={i === items.length - 1} />
    ))}
  </div>
);

const featured = projects.slice(0, 3);

const Home = () => {
  const stack = skills.filter((s) => s.type !== "Languages" || ["C#", "Python", "TypeScript"].includes(s.name));

  return (
    <>
      <Hero />

      {/* Kinetic marquee */}
      <section className="-mx-4 mt-16 -rotate-[1.5deg] border-y-[3px] border-ink bg-lime py-3 sm:mt-24" aria-label="Motto">
        <Marquee words={["Click it.", "Send it.", "Store it.", "Show it."]} />
      </section>

      {/* Stack wall: the honest version of a logo wall */}
      <section className="container-site section text-center" aria-labelledby="stack-title">
        <h2 id="stack-title" className="mega text-[clamp(3rem,7vw,6.5rem)]">
          The part where I <br className="hidden sm:block" />
          name-drop my stack
        </h2>
        <p className="lede mx-auto mt-5 max-w-xl">
          No customer logos here. Just the tools I actually build with.
        </p>
        <ul className="mx-auto mt-14 flex max-w-5xl flex-wrap items-center justify-center gap-x-10 gap-y-7">
          {stack.map((s) => (
            <li key={s.name} className="group flex items-center gap-2.5">
              <img
                src={s.imageUrl}
                alt=""
                loading="lazy"
                className="h-8 w-8 object-contain grayscale transition duration-200 group-hover:grayscale-0 sm:h-9 sm:w-9"
              />
              <span className="text-xl font-extrabold tracking-tight text-ink/80 group-hover:text-ink sm:text-2xl">
                {s.name}
              </span>
            </li>
          ))}
        </ul>
        <Link to="/about" className="btn-cream mt-12">
          Full skill list <ArrowRight />
        </Link>
      </section>

      {/* Featured work */}
      <section className="section" aria-labelledby="work-title">
        <Marquee words={["Build it.", "Ship it.", "Fix it."]} slow className="opacity-95" />
        <div className="container-site mt-16 sm:mt-24">
          <h2 id="work-title" className="sr-only">Selected work</h2>
          <Stack items={featured} />
          <div className="mt-28 text-center sm:mt-36 lg:mt-12">
            <Link to="/projects" className="btn-lime">
              All projects <ArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* Get-to-know-me code block */}
      <section className="container-site section" aria-labelledby="whoami-title">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <h2 id="whoami-title" className="mega text-[clamp(3rem,7vw,6.5rem)]">
              Get to know me in <span className="text-cobalt">one command.</span>
            </h2>
            <div>
              <p className="lede mt-6 max-w-md">
                No setup, no config. Currently a {experiences[0].title} at {experiences[0].company_name}, working
                across .NET, Java and React.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/about" className="btn-ink">
                  Read the long version <ArrowRight />
                </Link>
              </div>
            </div>
          </div>
          <Reveal delay={0.1} className="framed relative isolate">
            <span className="plate absolute -inset-3 -z-10 rotate-2 rounded-[28px] border-[3px] border-ink bg-tangerine" aria-hidden="true" />
            <div className="face">
              <WhoAmI />
            </div>
          </Reveal>
        </div>
      </section>

      <div className="container-site pb-24">
        <CTA />
      </div>
    </>
  );
};

export default Home;
