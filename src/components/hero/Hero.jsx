import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import MachineFallback from "./MachineFallback";
import StageBoundary from "./StageBoundary";
import useReducedMotion from "../../hooks/useReducedMotion";
import PauseButton from "../../motion/PauseButton";
import { useMotionOn } from "../../motion/core";
import { ArrowRight, Download, GitHub } from "../Icons";
import { experiences, socialLinks, certifications } from "../../constants";
import Resume from "../../../HARSH-PATEL-Resume.pdf";

// QueueMachine.jsx (the earlier model) is kept alongside for comparison.
const StackMachine = lazy(() => import("./StackMachine"));

const hasWebGL = () => {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
};

const useIsCompact = () => {
  const q = "(max-width: 767px)";
  const [compact, setCompact] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mql = window.matchMedia(q);
    const onChange = () => setCompact(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);
  return compact;
};

const ease = [0.2, 0.9, 0.3, 1.2];

const Hero = () => {
  const stage = useRef(null);
  const machine = useRef(null);
  const reduced = useReducedMotion();
  const motionOn = useMotionOn();
  const compact = useIsCompact();
  const [webgl] = useState(hasWebGL);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  // Chunk failed to load, scene crashed or GPU context lost: back to the drawing.
  const onFail = useCallback(() => {
    setReady(false);
    setFailed(true);
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver((es) => setInView(es[es.length - 1].isIntersecting)) /* the latest entry, a batch can hold several */;
    if (stage.current) io.observe(stage.current);
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const current = experiences[0];
  const github = socialLinks.find((s) => s.name === "GitHub");
  const aws = certifications.find((c) => c.issuer === "Amazon Web Services");
  const animated = webgl && !reduced && !failed;

  const pop = (delay) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 40, scale: 0.96 },
          animate: { opacity: 1, y: 0, scale: 1 },
          transition: { duration: 0.6, delay, ease },
        };

  return (
    <section className="relative overflow-hidden pt-[84px]" aria-labelledby="hero-title">
      <div className="dots pointer-events-none absolute inset-0 -z-10 opacity-60" aria-hidden="true" />

      <div className="container-site relative">
        {/* One line from tablet up, so FRONT / TO / BACK sit over UI / API / DATA */}
        <motion.h1
          id="hero-title"
          {...pop(0.05)}
          className="mega whitespace-nowrap pt-6 text-center text-[clamp(5.2rem,21vw,8rem)] md:pt-3 md:text-[min(16vw,12.9rem)]"
        >
          <span className="block md:inline">Front</span>{" "}
          <span className="block md:inline">
            to back<span className="text-cobalt">.</span>
          </span>
        </motion.h1>
      </div>

      <div ref={stage} className="relative z-10 mx-auto h-[265px] w-full max-w-[1500px] sm:h-[380px] lg:h-[min(56vh,34vw)]">
        {/* Tilted credential sticker */}
        {aws && (
          <motion.div {...pop(0.5)} className="absolute right-[max(2rem,calc(50%-36rem))] top-4 z-20 hidden xl:block">
            <a
              href={aws.link}
              target="_blank"
              rel="noopener noreferrer"
              className="block rotate-[6deg] rounded-xl border-[3px] border-ink bg-cream px-3 py-2 shadow-hard-sm transition-transform hover:rotate-2"
              aria-label={`${aws.name}: verify credential (opens in a new tab)`}
            >
              <span className="kicker block text-[10px] text-faint">Certified</span>
              <span className="block text-sm font-extrabold leading-tight">AWS Solutions<br />Architect – Associate</span>
            </a>
          </motion.div>
        )}
        <div
          className={`pointer-events-none absolute inset-0 flex items-end justify-center px-4 pb-3 transition-opacity duration-500 ${
            animated && ready ? "opacity-0" : "opacity-100"
          }`}
        >
          <MachineFallback className="h-full w-auto max-w-full" />
        </div>
        {animated && (
          <StageBoundary onFail={onFail}>
            <Suspense fallback={null}>
              <div className={`absolute inset-0 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}>
                <StackMachine
                  ref={machine}
                  active={inView && tabVisible && motionOn}
                  compact={compact}
                  onReady={() => setReady(true)}
                  onFail={onFail}
                />
              </div>
            </Suspense>
          </StageBoundary>
        )}
        {animated && (
          <div className="absolute bottom-1 right-3 z-20 flex items-center gap-2 lg:bottom-4 lg:right-[max(2rem,calc(50%-36rem))]">
          <PauseButton />
          {ready && (
          <button
            type="button"
            onClick={() => machine.current?.send()}
            className={`${motionOn ? "" : "invisible"} inline-flex items-center gap-2 rounded-lg border-[3px] border-ink bg-cream px-3 py-1.5 font-mono text-xs font-bold shadow-hard-sm transition-transform hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none`}
          >
            Send a request <ArrowRight />
          </button>
          )}
          </div>
        )}
      </div>

      <motion.div
        {...pop(0.25)}
        className="container-site relative z-20 flex flex-col items-center gap-5 pb-8 pt-2 lg:flex-row lg:justify-between"
      >
        <div className="max-w-md text-center lg:text-left">
          <p className="text-lg font-extrabold leading-snug">
            Harsh Patel. {current.title} at {current.company_name}.
          </p>
          <p className="mt-1 text-sm font-medium leading-relaxed text-muted">
            Full-stack web apps, from the interface to the database.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link to="/projects" className="btn-lime">
            See the work <ArrowRight />
          </Link>
          <a href={Resume} download="Harsh-Patel-Resume.pdf" className="btn-cream">
            <Download /> Resume
          </a>
          <a
            href={github.link}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ink"
            aria-label="GitHub profile (opens in a new tab)"
          >
            <GitHub /> GitHub
          </a>
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;
