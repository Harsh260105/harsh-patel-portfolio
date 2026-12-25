import React from "react";

/** Page wrapper. The transition itself is motion/RouteWipe, around the routes. */
const PageTransition = ({ children }) => <div className="isolate">{children}</div>;

export default PageTransition;
