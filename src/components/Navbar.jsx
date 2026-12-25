import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion, useScroll } from "framer-motion";
import { useReduced } from "../motion/core";

const links = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/projects", label: "Projects" },
];

/** Lime bar under the current page's link; slides to whatever is hovered or focused. */
const useSlidingBar = (pathname) => {
  const nav = useRef(null);
  const bar = useRef(null);
  const target = useRef(null);

  const moveTo = useCallback((link) => {
    if (!bar.current) return;
    target.current = link;
    if (!link) {
      bar.current.style.opacity = 0;
      return;
    }
    bar.current.style.opacity = 1;
    bar.current.style.transform = `translateX(${link.offsetLeft}px) scaleX(${link.offsetWidth / 100})`;
  }, []);
  const settle = useCallback(() => moveTo(nav.current?.querySelector('[aria-current="page"][data-link]')), [moveTo]);

  useLayoutEffect(settle, [settle, pathname]);
  useEffect(() => {
    const ro = new ResizeObserver(() => moveTo(target.current));
    ro.observe(nav.current);
    return () => ro.disconnect();
  }, [moveTo]);

  return { nav, bar, moveTo, settle };
};

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { scrollYProgress } = useScroll();
  const reduced = useReduced();
  const { nav, bar, moveTo, settle } = useSlidingBar(pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        scrolled || open ? "border-b-[3px] border-ink bg-paper/95 backdrop-blur" : "border-b-[3px] border-transparent"
      }`}
    >
      <div className="container-site flex h-[72px] items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Harsh Patel, home">
          <span className="grid h-9 w-9 -rotate-6 place-items-center rounded-lg border-[3px] border-ink bg-lime font-display text-lg leading-none shadow-hard-sm">
            H
          </span>
          <span className="font-display text-2xl uppercase leading-none tracking-wide">Harsh Patel</span>
        </Link>

        <nav
          ref={nav}
          aria-label="Primary"
          className="relative hidden items-center gap-8 md:flex"
          onMouseLeave={settle}
          onBlur={settle}
        >
          <span
            ref={bar}
            className="pointer-events-none absolute left-0 top-1/2 mt-[11px] h-[5px] w-[100px] origin-left bg-lime opacity-0 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.2,0.9,0.3,1.2)]"
            aria-hidden="true"
          />
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              data-link=""
              className="relative text-sm font-extrabold uppercase tracking-wide"
              onMouseEnter={(e) => moveTo(e.currentTarget)}
              onFocus={(e) => moveTo(e.currentTarget)}
            >
              {l.label}
            </NavLink>
          ))}
          <Link to="/contact" className="btn-lime !py-2">
            Get in touch
          </Link>
        </nav>

        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-xl border-[3px] border-ink bg-cream shadow-hard-sm md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" viewBox="0 0 24 24" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="page-in container-site flex flex-col gap-1 pb-6 md:hidden">
          {[...links, { to: "/contact", label: "Contact" }].map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                `font-display text-4xl uppercase leading-tight ${isActive ? "text-cobalt" : ""}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      )}
      {/* How far down the page you are, riding on the header's bottom edge */}
      {!reduced && (
        <motion.div
          className={`pointer-events-none absolute inset-x-0 top-full h-[8px] origin-left border-b-[3px] border-ink bg-lime transition-opacity duration-200 ${
            scrolled ? "opacity-100" : "opacity-0"
          }`}
          style={{ scaleX: scrollYProgress }}
          aria-hidden="true"
        />
      )}
    </header>
  );
};

export default Navbar;
