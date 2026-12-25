import React, { useEffect, useLayoutEffect } from "react";
import { Route, BrowserRouter as Router, Routes, useLocation } from "react-router-dom";

import { Home, About, Projects, Contact, NotFound } from "./pages";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import BackToTop from "./components/BackToTop";
import RouteWipe from "./motion/RouteWipe";

// Follows the location on show, not the one being navigated to, so the old page
// doesn't jump to the top before the wipe has covered it.
const ScrollToTop = ({ location }) => {
  const { pathname, hash } = location;
  useLayoutEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  useEffect(() => {
    if (!hash) return undefined;
    // Wait for the page to render, then bring the anchored element into view.
    const id = setTimeout(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
    }, 80);
    return () => clearTimeout(id);
  }, [pathname, hash]);
  return null;
};

const Pages = () => (
  <RouteWipe location={useLocation()}>
    {(location) => (
      <>
        <ScrollToTop location={location} />
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </>
    )}
  </RouteWipe>
);

const App = () => {
  return (
    <Router>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:border-[3px] focus:border-ink focus:bg-lime focus:px-4 focus:py-2 focus:font-bold"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="min-h-screen">
        <Pages />
      </main>
      <Footer />
      <BackToTop />
    </Router>
  );
};

export default App;
