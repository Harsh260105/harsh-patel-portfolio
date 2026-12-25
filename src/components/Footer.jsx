import React from "react";
import { Link } from "react-router-dom";
import { socialLinks } from "../constants";
import { SocialIcon } from "./Icons";

const Footer = () => {
  // Instagram stays in the data but isn't promoted.
  const links = socialLinks.filter((s) => s.name === "GitHub" || s.name === "LinkedIn");

  return (
    <footer className="mt-10 border-t-[3px] border-ink bg-ink text-cream">
      <div className="container-site py-14">
        <p className="mega !text-cream text-[clamp(3.5rem,13vw,12rem)]">
          Harsh <span className="text-lime">Patel</span>
        </p>
        <div className="mt-10 flex flex-col gap-6 border-t-2 border-cream/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-xs text-cream/60">
            © {new Date().getFullYear()} · Built with React and Three.js
          </p>
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-bold uppercase tracking-wide">
            <Link to="/about" className="hover:text-lime">About</Link>
            <Link to="/projects" className="hover:text-lime">Projects</Link>
            <Link to="/contact" className="hover:text-lime">Contact</Link>
            {links.map((s) => (
              <a key={s.name} href={s.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-lime">
                <SocialIcon name={s.name} className="h-4 w-4" />
                {s.name}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
