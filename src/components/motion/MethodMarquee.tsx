"use client";

import ScrollVelocity from "@/components/motion/react-bits/ScrollVelocity";

/** Bandeau défilant : il accélère, s'incline et change de sens avec le scroll. */
export function MethodMarquee() {
  return (
    <div className="motion-marquee" aria-hidden="true">
      <ScrollVelocity
        texts={["Besoin métier → KPI → Data Quality → Analyse → Décision →"]}
        velocity={55}
        numCopies={4}
        skewWithVelocity={7}
        velocityMapping={{ input: [0, 1000], output: [0, 3] }}
        scrollerClassName="motion-marquee-track"
        draggable
      />
    </div>
  );
}
