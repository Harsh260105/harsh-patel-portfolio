import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";

/*
  Shared motion vocabulary. SNAP overshoots a touch and is for the product
  screens and what moves inside them. Headlines and text don't move.
  Entrances and scenes use the Web Animations API on top of a finished static
  layout, so with no animation running every page is simply complete.
*/
export const SNAP = "cubic-bezier(0.2, 0.9, 0.3, 1.2)";

/* ---------- on/off: OS preference plus a visitor-controlled pause ---------- */

const KEY = "motion-paused";
const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const listeners = new Set();

const readPaused = () => {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};
let paused = readPaused();

const sync = () => {
  document.documentElement.toggleAttribute("data-motion-paused", paused);
  listeners.forEach((l) => l());
};
sync();
reduceQuery.addEventListener("change", sync);

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const togglePaused = () => {
  paused = !paused;
  try {
    localStorage.setItem(KEY, paused ? "1" : "0");
  } catch {
    /* private mode: the choice just isn't remembered */
  }
  sync();
};

export const motionOn = () => !reduceQuery.matches && !paused;
export const useMotionOn = () => useSyncExternalStore(subscribe, motionOn);
export const useReduced = () => useSyncExternalStore(subscribe, () => reduceQuery.matches);

/* ---------- entrances ---------- */

// The root extends far above the viewport, so anything the visitor has already
// jumped past (hash link, End key) counts as entered and is never left hidden.
const callbacks = new WeakMap();
const io =
  "IntersectionObserver" in window
    ? new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            io.unobserve(e.target);
            callbacks.get(e.target)?.();
          }),
        { rootMargin: "100000px 0px -8% 0px" }
      )
    : null;

/**
 * Hides `ref` before first paint (see [data-armed] in motion.css) and calls
 * `play(el)` once when it enters. The hidden state is removed before playing.
 * `arm` picks what is hidden: "self" or "lines". With `trigger` (a selector)
 * it waits for that descendant to enter instead.
 */
export const useEnter = (ref, play, arm = "self", trigger = null) => {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el?.animate || !io || !motionOn()) return undefined;
    const watched = (trigger && el.querySelector(trigger)) || el;
    el.dataset.armed = arm;
    callbacks.set(watched, () => {
      delete el.dataset.armed;
      if (motionOn()) play(el);
    });
    io.observe(watched);
    return () => {
      io.unobserve(watched);
      delete el.dataset.armed;
    };
    // Entrances play once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};

/* ---------- looping scenes ---------- */

// frames: [ms, properties, easing to the next frame]
const toKeyframes = (frames, duration) => {
  const list = [...frames];
  if (list[0][0] > 0) list.unshift([0, list[0][1]]);
  const last = list[list.length - 1];
  if (last[0] < duration) list.push([duration, last[1]]);
  return list.map(([t, props, easing = "linear"]) => ({ offset: t / duration, easing, ...props }));
};

/**
 * Runs a looping timeline inside `ref` while it is on screen.
 * `build({ q, at })` returns [element, frames] tracks; `at(a, b)` is the offset
 * that moves a's centre onto b's. Off screen it pauses; switched off (reduced
 * motion or the pause button) it is cancelled, which leaves the full drawing.
 */
export const useScene = (ref, build, duration) => {
  const on = useMotionOn();
  useEffect(() => {
    const root = ref.current;
    if (!root?.animate || !on || !io) return undefined;

    let anims = [];
    let visible = false;
    let width = 0;

    const start = () => {
      anims.forEach((a) => a.cancel());
      width = root.offsetWidth;
      const k = width / (root.getBoundingClientRect().width || width);
      const centre = (el) => {
        const r = el.getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height / 2];
      };
      const at = (a, b) => {
        const [ax, ay] = centre(a);
        const [bx, by] = centre(b);
        return [(bx - ax) * k, (by - ay) * k];
      };
      anims = build({ q: (name) => root.querySelector(`[data-t="${name}"]`), at })
        .filter(([el]) => el)
        .map(([el, frames]) => el.animate(toKeyframes(frames, duration), { duration, iterations: Infinity }));
    };

    const seen = new IntersectionObserver(
      (es) => {
        const e = es[es.length - 1];
        visible = e.isIntersecting;
        if (visible && !anims.length) start();
        else anims.forEach((a) => (visible ? a.play() : a.pause()));
      },
      { threshold: 0.12 }
    );
    seen.observe(root);

    const resized = new ResizeObserver(() => {
      if (!anims.length || root.offsetWidth === width) return;
      start();
      if (!visible) anims.forEach((a) => a.pause());
    });
    resized.observe(root);

    return () => {
      seen.disconnect();
      resized.disconnect();
      anims.forEach((a) => a.cancel());
    };
  }, [ref, on, build, duration]);
};
