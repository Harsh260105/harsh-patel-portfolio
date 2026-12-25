import React from "react";
import { Link } from "react-router-dom";
import PageTransition from "../components/PageTransition";
import { ArrowRight } from "../components/Icons";

const NotFound = () => (
  <PageTransition>
    <section className="page">
      <p className="kicker text-cobalt">404</p>
      <h1 className="mega mt-4 text-[clamp(4rem,11vw,10.5rem)]">
        Nothing <span className="text-cobalt">here.</span>
      </h1>
      <p className="lede mt-6 max-w-md">This page doesn&apos;t exist or has moved.</p>
      <div className="mt-10 flex flex-wrap gap-4">
        <Link to="/" className="btn-lime">
          Go home <ArrowRight />
        </Link>
        <Link to="/projects" className="btn-cream">
          See projects
        </Link>
      </div>
    </section>
  </PageTransition>
);

export default NotFound;
