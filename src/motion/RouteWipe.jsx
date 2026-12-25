import React, { useEffect, useRef, useState } from "react";
import { motionOn } from "./core";

const colour = { "/": "#C6F24E", "/about": "#3654FF", "/projects": "#FF6B2C", "/contact": "#C6F24E" };
const COVER = 280;
const HOLD = 90;
const LEAVE = 380;

/**
 * Sweeps a slanted colour panel over the page when the route changes and swaps
 * the page underneath it. `children(location)` renders the location on show.
 * The swap runs on a timer, not on the animation, so it can't get stuck.
 */
const RouteWipe = ({ location, children }) => {
  const [shown, setShown] = useState(location);
  const shownPath = useRef(location.pathname);
  const panel = useRef(null);

  useEffect(() => {
    const show = () => {
      shownPath.current = location.pathname;
      setShown(location);
    };
    if (location.pathname === shownPath.current || !motionOn() || !panel.current?.animate) {
      show();
      return undefined;
    }
    const total = COVER + HOLD + LEAVE;
    panel.current.style.background = colour[location.pathname] || colour["/"];
    const anim = panel.current.animate(
      [
        { transform: "translateX(-115%) skewX(-8deg)", easing: "cubic-bezier(0.5, 0, 0.2, 1)" },
        { transform: "translateX(0) skewX(-8deg)", offset: COVER / total },
        { transform: "translateX(0) skewX(-8deg)", offset: (COVER + HOLD) / total, easing: "cubic-bezier(0.6, 0, 0.2, 1)" },
        { transform: "translateX(115%) skewX(-8deg)" },
      ],
      { duration: total }
    );
    const id = setTimeout(show, COVER + 20);
    return () => {
      clearTimeout(id);
      anim.cancel();
    };
  }, [location]);

  return (
    <>
      {children(shown)}
      <div className="pointer-events-none fixed inset-0 z-[45] overflow-hidden" aria-hidden="true">
        <div ref={panel} className="absolute -inset-x-[20vh] inset-y-0 -translate-x-[115%] border-x-[14px] border-ink" />
      </div>
    </>
  );
};

export default RouteWipe;
