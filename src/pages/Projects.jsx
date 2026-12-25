import React from "react";
import { projects } from "../constants";
import CTA from "../components/CTA";
import Marquee from "../components/Marquee";
import FeatureRow from "../components/FeatureRow";
import PageTransition from "../components/PageTransition.jsx";

const Projects = () => {
  const built = projects.filter((p) => !p.status);
  const building = projects.filter((p) => p.status);

  return (
    <PageTransition>
      <section className="page !pb-0">
        <p className="kicker text-cobalt">Projects · {projects.length}</p>
        <h1 className="mega mt-4 text-[clamp(4.2rem,13vw,12rem)]">
          Stuff I&apos;ve <span className="relative inline-block">
            <span className="swipe absolute inset-x-[-0.08em] bottom-[0.06em] top-[0.18em] -z-10 origin-left -rotate-1 bg-lime" aria-hidden="true" />
            built.
          </span>
        </h1>
        <p className="lede mt-6 max-w-2xl">
          Finished projects first, then the ones I&apos;m still building. Code links go to GitHub;
          anything marked &ldquo;coming soon&rdquo; isn&apos;t public yet.
        </p>
      </section>

      <div className="container-site mt-20 flex flex-col gap-28 sm:mt-28 sm:gap-36">
        <h2 className="sr-only">Finished projects</h2>
        {built.map((p, i) => (
          <FeatureRow key={p.name} project={p} index={i} detailed />
        ))}
      </div>

      {building.length > 0 && (
        <>
          <div className="section -mx-4 -rotate-[1.5deg] border-y-[3px] border-ink bg-cobalt py-3 text-cream">
            <Marquee words={["In progress.", "Still building."]} className="[&_.mega]:!text-cream [&_span]:[-webkit-text-stroke-color:#FFFDF6]" />
          </div>
          <div className="container-site mt-20 flex flex-col gap-28 sm:mt-28 sm:gap-36">
            <h2 className="sr-only">In progress</h2>
            {building.map((p, i) => (
              <FeatureRow key={p.name} project={p} index={i + built.length} detailed />
            ))}
          </div>
        </>
      )}

      <div className="container-site pb-24">
        <CTA />
      </div>
    </PageTransition>
  );
};

export default Projects;
