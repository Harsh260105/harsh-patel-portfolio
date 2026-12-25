import React, { useRef } from "react";
import { SNAP, useEnter } from "../motion/core";

/**
 * Pops a product screen up once when it scrolls into view. For screens only:
 * headlines and text stay still, so the page has one thing arriving at a time.
 */
const Reveal = ({ children, delay = 0, ...rest }) => {
  const ref = useRef(null);
  useEnter(ref, (el) =>
    el.animate(
      [
        { opacity: 0, translate: "0 36px", scale: 0.97 },
        { opacity: 1, offset: 0.45 },
        { opacity: 1, translate: "0 0", scale: 1 },
      ],
      { duration: 480, delay: delay * 1000, easing: SNAP, fill: "backwards" }
    )
  );
  return (
    <div ref={ref} {...rest}>
      {children}
    </div>
  );
};

export default Reveal;
