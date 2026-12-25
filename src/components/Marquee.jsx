import React, { useEffect, useRef } from "react";
import { useMotionOn } from "../motion/core";
import PauseButton from "../motion/PauseButton";

const COPIES = 4;

/**
 * Giant sideways-scrolling headline. Words alternate solid / outlined.
 * It drifts on its own, speeds up and leans with scroll speed, and runs
 * backwards while the page is scrolled up. Position is written straight to the
 * element, and the loop only runs while the strip is on screen.
 */
const Marquee = ({ words, className = "", slow = false }) => {
  const box = useRef(null);
  const track = useRef(null);
  const on = useMotionOn();

  useEffect(() => {
    const el = track.current;
    if (!on) return undefined;

    const drift = slow ? 45 : 90; // px per second at rest
    let raf = 0;
    let last = 0;
    let x = 0;
    let dir = 1;
    let speed = 0; // smoothed scroll speed, px per second
    let scrollY = window.scrollY;
    let loop = el.scrollWidth / COPIES;

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (dt > 0) {
        const raw = Math.max(-4000, Math.min(4000, (window.scrollY - scrollY) / dt));
        scrollY = window.scrollY;
        speed += (raw - speed) * Math.min(1, dt * 6);
        if (Math.abs(speed) > 60) dir = speed > 0 ? 1 : -1;
        x = (x + (dir * drift + speed * 0.35) * dt) % loop;
        if (x < 0) x += loop;
        el.style.transform = `translate3d(${-x}px,0,0) skewX(${Math.max(-9, Math.min(9, -speed / 220))}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };

    const seen = new IntersectionObserver((es) => {
      const e = es[es.length - 1];
      cancelAnimationFrame(raf);
      if (!e.isIntersecting) return;
      last = performance.now();
      scrollY = window.scrollY;
      raf = requestAnimationFrame(tick);
    });
    seen.observe(box.current);

    // Web fonts and viewport changes alter the width of one copy.
    const resized = new ResizeObserver(() => {
      loop = el.scrollWidth / COPIES;
    });
    resized.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      seen.disconnect();
      resized.disconnect();
      el.style.transform = "";
    };
  }, [on, slow]);

  return (
    <div ref={box} className="relative">
      <div className={`overflow-hidden ${className}`}>
        <div ref={track} className="flex w-max" aria-hidden="true">
          {Array.from({ length: COPIES }, (_, c) => (
            <div key={c} className="flex shrink-0 items-center">
              {words.map((w, i) => (
                <span
                  key={i}
                  className={`mega whitespace-nowrap px-[0.25em] text-[clamp(4rem,11vw,10rem)] ${
                    i % 2 ? "text-transparent [-webkit-text-stroke:3px_#121212]" : ""
                  }`}
                >
                  {w}
                </span>
              ))}
            </div>
          ))}
        </div>
        <p className="sr-only">{words.join(" ")}</p>
      </div>
      <PauseButton className="absolute bottom-1 right-6 sm:right-8" />
    </div>
  );
};

export default Marquee;
