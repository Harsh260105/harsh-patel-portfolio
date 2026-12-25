import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "./Icons";

const CTA = () => (
  <div className="section">
    <div className="relative overflow-hidden rounded-[28px] border-[3px] border-ink bg-cobalt px-6 py-14 text-cream shadow-hard-lg sm:px-14 sm:py-20">
      <span
        className="absolute -right-10 -top-10 h-44 w-44 rotate-12 rounded-[36px] border-[3px] border-ink bg-tangerine"
        aria-hidden="true"
      />
      <span
        className="absolute -bottom-14 right-40 hidden h-32 w-32 rounded-full border-[3px] border-ink bg-lime md:block"
        aria-hidden="true"
      />
      <p className="kicker relative text-lime">Contact</p>
      <h2 className="mega relative mt-4 max-w-4xl text-[clamp(3rem,8vw,7rem)] !text-cream">
        Like what you see? Let&apos;s talk.
      </h2>
      <Link to="/contact" className="btn-lime relative mt-10">
        Get in touch <ArrowRight />
      </Link>
    </div>
  </div>
);

export default CTA;
