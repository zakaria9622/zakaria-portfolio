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
  ScrollTrigger,
  tilt,
  useGSAP,
  wipe,
} from "@/lib/motion";

const all = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(selector));
const one = (selector: string, root: ParentNode = document) =>
  root.querySelector<HTMLElement>(selector);

function animateHero(desktop: boolean) {
  const enter = { ease: "expo.out", duration: 1.1 };

  wipe(one(".editorial-hero-masthead")!, "left", { scrollTrigger: undefined, duration: 1.1 });
  gsap.from(".editorial-byline", { ...enter, x: -24, autoAlpha: 0, delay: 0.35 });
  revealText(one("#home-hero-title"), { onScroll: false, by: "chars", delay: 0.3 });
  all(".editorial-hero-title-block p").forEach((line, index) =>
    revealText(line, { onScroll: false, delay: 0.75 + index * 0.1 })
  );
  revealText(one(".editorial-hero-support"), { onScroll: false, delay: 0.95 });
  gsap.from(".editorial-hero-actions > *", {
    ...enter,
    y: 28,
    autoAlpha: 0,
    stagger: 0.06,
    delay: 1.1,
    clearProps: "transform,opacity,visibility",
  });
  gsap.from(".editorial-capability-line span", {
    ...enter,
    autoAlpha: 0,
    x: -10,
    stagger: 0.05,
    delay: 1.35,
  });

  gsap.from(".profile-snapshot", {
    clipPath: "inset(0% 0% 0% 100%)",
    duration: 1.3,
    ease: "expo.inOut",
    delay: 0.15,
    clearProps: "clipPath",
  });
  gsap.from(".profile-snapshot-heading, .profile-snapshot-list > li", {
    ...enter,
    x: 40,
    autoAlpha: 0,
    stagger: 0.07,
    delay: 0.8,
  });

  if (!desktop) return;
  // Le hero reste en place et recule pendant que la page glisse par-dessus.
  const handoff = { trigger: ".editorial-hero", start: "bottom bottom", end: "bottom top" };
  ScrollTrigger.create({ ...handoff, pin: true, pinSpacing: false });
  // État de départ explicite : l'entrée du hero peut encore être en cours.
  gsap.fromTo(
    ".editorial-hero-copy > :not(canvas), .profile-snapshot",
    { yPercent: 0, opacity: 1 },
    {
      yPercent: -14,
      opacity: 0.12,
      ease: "none",
      immediateRender: false,
      scrollTrigger: { ...handoff, scrub: true },
    }
  );
}

function animateExperience() {
  all(".career-progression li").forEach((step, index) =>
    wipe(step, "left", {
      delay: index * 0.14,
      duration: 0.9,
      scrollTrigger: { trigger: ".career-progression", start: "top 84%", once: true },
    })
  );

  all(".career-chapter").forEach((chapter) => {
    revealText(one(".career-chapter-desktop-title h3", chapter), { by: "chars" });
    gsap.from(all(".career-chapter-annotation > *", chapter), {
      x: -30,
      autoAlpha: 0,
      duration: 0.9,
      ease: "expo.out",
      stagger: 0.08,
      scrollTrigger: { trigger: chapter, start: "top 80%", once: true },
    });
    revealGroup(all(".career-chapter-details li", chapter), chapter, { x: 40, y: 0, delay: 0.2 });
    gsap.fromTo(
      chapter,
      { "--chapter-progress": 0 },
      {
        "--chapter-progress": 1,
        ease: "none",
        scrollTrigger: { trigger: chapter, start: "top 65%", end: "bottom 65%", scrub: 0.4 },
      }
    );
  });

  wipe(one(".career-direction-note")!);
}

function animateCases(finePointer: boolean) {
  const cleanups: ((() => void) | undefined)[] = [];

  all(".editorial-case").forEach((card) => {
    wipe(one(".editorial-case-masthead", card)!);
    revealText(one("h3", card));
    all(".editorial-case-context", card).forEach((text) => revealGroup([text], text));

    const frame = one(".editorial-case-image-frame", card)!;
    const image = one(".editorial-case-image", frame)!;
    wipe(frame, "bottom", { duration: 1.4 });
    gsap.fromTo(
      image,
      { scale: 1.22, transition: "none" },
      {
        scale: 1,
        duration: 1.8,
        ease: "expo.out",
        delay: 0.25,
        clearProps: "transform,transition",
        scrollTrigger: { trigger: frame, start: "top 84%", once: true },
      }
    );
    if (finePointer) cleanups.push(tilt(frame));

    // Lignes de décision : l'analyse d'abord, la recommandation ensuite.
    revealGroup(
      all(".renewal-decision-line > div, .editorial-case-trace > div, .editorial-case-reading > div", card),
      one(".renewal-decision-line, .editorial-case-trace, .editorial-case-reading", card),
      { stagger: 0.18 }
    );
  });

  const gate = one(".renewal-trust-gate")!;
  revealGroup(all("li", gate), gate, { x: -24, y: 0 });

  // Les barres partent de zéro et s'arrêtent sur leur proportion réelle.
  all(".editorial-funnel-signal li > i > span, .rfm-concentration i").forEach((bar, index) =>
    gsap.from(bar, {
      scaleX: 0,
      duration: 1.7,
      delay: (index % 3) * 0.16,
      ease: "expo.out",
      scrollTrigger: { trigger: bar, start: "top 88%", once: true },
    })
  );
  all(".renewal-trust-gate strong, .editorial-funnel-signal strong, .rfm-concentration strong, .profit-diagnostic dd")
    .forEach((value) => cleanups.push(countUp(value)));

  return () => cleanups.forEach((cleanup) => cleanup?.());
}

function animateLowerPage(desktop: boolean) {
  // Méthode : le trait bleu descend l'escalier, marche après marche, jusqu'à la décision.
  all(".decision-method-sequence > li").forEach((step) => {
    const isDecision = step.classList.contains("is-decision");
    if (isDecision) wipe(step, "left", { duration: 1.4 });
    else {
      gsap.from(step, {
        x: desktop ? -90 : -30,
        autoAlpha: 0,
        duration: 1.1,
        ease: "expo.out",
        scrollTrigger: { trigger: step, start: "top 86%", once: true },
      });
    }
    gsap.fromTo(
      step,
      { "--step-progress": 0 },
      {
        "--step-progress": 1,
        ease: "none",
        scrollTrigger: { trigger: step, start: "top 68%", end: "bottom 68%", scrub: 0.4 },
      }
    );
    const arrow = one(".decision-method-arrow", step);
    if (arrow) {
      gsap.from(arrow, {
        yPercent: -60,
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: step, start: "center 68%", end: "bottom 68%", scrub: 0.4 },
      });
    }
  });

  all(".capability-proof-index > li").forEach((row) => {
    wipe(row, "left", { duration: 1.3 });
    revealGroup(all(".capability-proof-capabilities ul > li, .capability-proof-evidence li", row), row, {
      delay: 0.35,
      y: 18,
      stagger: 0.05,
    });
  });
  revealGroup(all(".capability-languages li"), one(".capability-languages"));

  // Formation : trois paliers qui montent, le dernier prend la couleur.
  all(".academic-progression-list > li").forEach((stage, index) =>
    wipe(stage, "bottom", {
      delay: index * 0.18,
      scrollTrigger: {
        trigger: desktop ? ".academic-progression-list" : stage,
        start: "top 80%",
        once: true,
      },
    })
  );

  gsap.from(".editorial-contact-email", {
    y: 80,
    rotate: 2.5,
    autoAlpha: 0,
    duration: 1.2,
    ease: "expo.out",
    scrollTrigger: { trigger: ".editorial-contact-body", start: "top 78%", once: true },
  });
}

/** Rubrique active dans le menu principal. */
function trackActiveSection() {
  const links = all<HTMLAnchorElement>(".editorial-desktop-nav > a[href*='#']");
  links.forEach((link) => {
    const section = document.getElementById(link.hash.slice(1));
    if (!section) return;
    ScrollTrigger.create({
      trigger: section,
      start: "top 45%",
      end: "bottom 45%",
      onToggle: ({ isActive }) => {
        if (isActive) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      },
    });
  });
  return () => links.forEach((link) => link.removeAttribute("aria-current"));
}

export function HomeMotion() {
  useGSAP(() => {
    const stopTracking = trackActiveSection();
    const media = gsap.matchMedia();

    media.add({ motion: MOTION_OK, desktop: DESKTOP, fine: FINE_POINTER }, (context) => {
      const { motion, desktop, fine } = context.conditions!;
      if (!motion) return;

      animateHero(desktop);

      revealText(one("#capability-band-title"));
      revealGroup(all(".capability-band-intro > p"), one(".capability-band-intro > p"));
      gsap.from(".capability-band-grid > li", {
        autoAlpha: 0,
        y: 50,
        duration: 0.9,
        ease: "expo.out",
        stagger: { each: 0.06, grid: "auto", from: "start" },
        clearProps: "transform,opacity,visibility",
        scrollTrigger: { trigger: ".capability-band-grid", start: "top 84%", once: true },
      });

      ["#experience-heading", "#decision-method-title", "#capability-proof-title"].forEach((title) =>
        revealText(one(title))
      );
      ["#case-studies-heading", "#academic-progression-title", "#editorial-contact-title"].forEach(
        (title) => revealText(one(title), { by: "chars" })
      );
      all(".editorial-experience-heading p, .editorial-cases-heading p, .capability-proof-heading p")
        .forEach((text) => revealGroup([text], text));

      animateExperience();
      const cleanCases = animateCases(fine);
      animateLowerPage(desktop);
      animateFooter();
      return cleanCases;
    });

    markMotionReady();
    return stopTracking;
  });

  return null;
}
