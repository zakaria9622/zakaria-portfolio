"use client";

import {
  animateFooter,
  countUp,
  DESKTOP,
  FINE_POINTER,
  gsap,
  markMotionReady,
  MOTION_OK,
  revealGroup,
  revealText,
  SplitText,
  tilt,
  useGSAP,
  wipe,
} from "@/lib/motion";

const all = (selector: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<HTMLElement>(selector));
const one = (selector: string, root: ParentNode = document) =>
  root.querySelector<HTMLElement>(selector);

/** Listes dont les entrées arrivent l'une après l'autre. */
const LISTS = [
  ".project-decision-chain",
  ".project-method-grid ol",
  ".project-quality-record ul",
  ".project-tool-register ul",
  ".project-kpi-register",
  ".project-signature ol",
  ".renewal-control-record",
  ".profit-ledger",
  ".project-recommendations ol",
  ".project-transparency-record",
  ".project-limitations ul",
  ".project-artifact-register",
];

function animateHero(desktop: boolean) {
  const enter = { ease: "expo.out", duration: 1.1, autoAlpha: 0 };

  wipe(one(".project-hero-masthead")!, "left", { scrollTrigger: undefined, duration: 1.1 });
  gsap.from(".project-hero-title .project-marker", { ...enter, x: -24, delay: 0.3 });
  revealText(one(".project-hero-title h1"), { onScroll: false, by: "chars", delay: 0.35 });
  gsap.from(".project-hero-title > p", { ...enter, y: 24, delay: 0.85 });
  gsap.from(".project-hero-brief > *", { ...enter, x: 50, stagger: 0.09, delay: 0.6 });
  gsap.from(".project-hero-record dl > div", { ...enter, y: 40, stagger: 0.08, delay: 0.95 });

  if (!desktop) return;
  gsap.to(".project-hero-title h1", {
    yPercent: 22,
    ease: "none",
    scrollTrigger: { trigger: ".project-hero", start: "top top", end: "bottom top", scrub: true },
  });
}

export function ProjectMotion() {
  useGSAP(() => {
    const media = gsap.matchMedia();

    media.add({ motion: MOTION_OK, desktop: DESKTOP, fine: FINE_POINTER }, (context) => {
      const { motion, desktop, fine } = context.conditions!;
      if (!motion) return;
      const cleanups: ((() => void) | undefined)[] = [];

      animateHero(desktop);

      all(".project-section-heading").forEach((heading) => {
        revealText(one("h2", heading));
        revealGroup(all("div > p", heading).filter((text) => !text.closest(".project-marker")), heading, {
          delay: 0.25,
        });
      });
      LISTS.flatMap((selector) => all(selector)).forEach((list) =>
        revealGroup(Array.from(list.children), list)
      );

      all(".project-signature i > span").forEach((bar) =>
        gsap.from(bar, {
          scaleX: 0,
          transformOrigin: "0% 50%",
          duration: 1.8,
          ease: "expo.out",
          scrollTrigger: { trigger: bar, start: "top 88%", once: true },
        })
      );
      all(".project-hero-record dd, .project-kpi-register dd, .project-signature strong").forEach(
        (value) => cleanups.push(countUp(value))
      );

      all(".project-exhibit-image").forEach((frame) => {
        wipe(frame, "bottom", { duration: 1.4 });
        gsap.from(one("img", frame), {
          scale: 1.2,
          duration: 1.8,
          delay: 0.25,
          ease: "expo.out",
          clearProps: "transform",
          scrollTrigger: { trigger: frame, start: "top 84%", once: true },
        });
        if (fine) cleanups.push(tilt(frame, 2));
      });

      // Constat principal : les mots s'encrent au rythme de la lecture.
      const finding = one(".project-finding blockquote");
      if (finding) {
        SplitText.create(finding, {
          type: "words",
          aria: "none",
          onSplit: ({ words }) =>
            gsap.from(words, {
              opacity: 0.16,
              ease: "none",
              stagger: 0.1,
              scrollTrigger: { trigger: finding, start: "top 82%", end: "bottom 50%", scrub: 0.4 },
            }),
        });
      }

      revealText(one(".project-next-case strong"), { start: "top 94%" });
      animateFooter();
      return () => cleanups.forEach((cleanup) => cleanup?.());
    });

    markMotionReady();
  });

  return null;
}
