import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
// Certains blocs sont optionnels selon le projet affiché.
gsap.config({ nullTargetWarn: false });

export { gsap, ScrollTrigger, SplitText, useGSAP };

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const DESKTOP = "(min-width: 861px)";
export const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/** Les éléments du hero sont masqués en CSS tant que ce statut vaut "pending". */
export function markMotionReady() {
  document.documentElement.dataset.motion = "on";
}

type RevealOptions = {
  /** Délai d'entrée. Sans déclencheur de scroll, l'animation part au chargement. */
  delay?: number;
  onScroll?: boolean;
  by?: "lines" | "chars";
  start?: string;
};

/** Titre révélé ligne par ligne (ou lettre par lettre) derrière un masque. */
export function revealText(
  target: Element | null,
  { delay = 0, onScroll = true, by = "lines", start = "top 86%" }: RevealOptions = {}
) {
  if (!target) return;
  const byChars = by === "chars";

  SplitText.create(target, {
    type: byChars ? "lines,words,chars" : "lines",
    mask: "lines",
    linesClass: "motion-line",
    autoSplit: true,
    // Découpé en lettres, le titre garde son texte complet via aria-label.
    aria: byChars ? "auto" : "none",
    onSplit: (split) =>
      gsap.from(byChars ? split.chars : split.lines, {
        yPercent: 115,
        rotate: byChars ? 6 : 0,
        duration: byChars ? 0.9 : 1.15,
        ease: "expo.out",
        stagger: byChars ? 0.022 : 0.09,
        delay,
        scrollTrigger: onScroll ? { trigger: target, start, once: true } : undefined,
      }),
  });
}

/** Entrée groupée : les éléments montent l'un après l'autre. */
export function revealGroup(
  targets: Element[],
  trigger: Element | null,
  vars: gsap.TweenVars = {}
) {
  if (!targets.length) return;
  gsap.from(targets, {
    y: 36,
    autoAlpha: 0,
    duration: 0.9,
    ease: "expo.out",
    stagger: 0.07,
    clearProps: "transform,opacity,visibility",
    scrollTrigger: { trigger: trigger ?? targets[0], start: "top 82%", once: true },
    ...vars,
  });
}

/** Volet : l'élément se découvre depuis un bord. */
export function wipe(
  target: Element,
  from: "left" | "bottom" = "left",
  vars: gsap.TweenVars = {}
) {
  gsap.fromTo(
    target,
    { clipPath: from === "left" ? "inset(0% 100% 0% 0%)" : "inset(100% 0% 0% 0%)" },
    {
      clipPath: "inset(0% 0% 0% 0%)",
      duration: 1.2,
      ease: "expo.inOut",
      clearProps: "clipPath",
      scrollTrigger: { trigger: target, start: "top 84%", once: true },
      ...vars,
    }
  );
}

const NUMBER = /\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g;

/**
 * Compte jusqu'à la valeur affichée en gardant son format français
 * (« 3 022 130 », « 11,14 % », « 27,9 % des clients »).
 * Le texte d'origine est toujours rétabli à l'identique.
 */
export function countUp(element: Element, trigger: Element = element) {
  const label = element.textContent ?? "";
  if (element.childElementCount || !NUMBER.test(label)) return;
  NUMBER.lastIndex = 0;

  const render = (progress: number) =>
    label.replace(NUMBER, (token) => {
      const decimals = token.split(",")[1]?.length ?? 0;
      const separator = token.match(/[ \u00a0\u202f]/)?.[0] ?? "";
      const value = Number(token.replace(/[ \u00a0\u202f]/g, "").replace(",", "."));
      const [integer, fraction] = (value * progress).toFixed(decimals).split(".");
      const grouped = integer.replace(/\B(?=(\d{3})+$)/g, separator);
      return fraction ? `${grouped},${fraction}` : grouped;
    });

  const state = { progress: 0 };
  gsap.to(state, {
    progress: 1,
    duration: 1.8,
    ease: "expo.out",
    scrollTrigger: { trigger, start: "top 86%", once: true },
    onStart: () => {
      element.textContent = render(0);
    },
    onUpdate: () => {
      element.textContent = render(state.progress);
    },
    onComplete: () => {
      element.textContent = label;
    },
  });

  return () => {
    element.textContent = label;
  };
}

/** Inclinaison 3D d'un visuel sous le curseur. Renvoie la fonction de nettoyage. */
export function tilt(element: HTMLElement, max = 3.5) {
  gsap.set(element, { transformPerspective: 1100 });
  const rotateX = gsap.quickTo(element, "rotationX", { duration: 0.7, ease: "power3.out" });
  const rotateY = gsap.quickTo(element, "rotationY", { duration: 0.7, ease: "power3.out" });

  const move = (event: PointerEvent) => {
    const box = element.getBoundingClientRect();
    rotateY(((event.clientX - box.left) / box.width - 0.5) * 2 * max);
    rotateX(((event.clientY - box.top) / box.height - 0.5) * -2 * max);
  };
  const leave = () => {
    rotateX(0);
    rotateY(0);
  };

  element.addEventListener("pointermove", move);
  element.addEventListener("pointerleave", leave);
  return () => {
    element.removeEventListener("pointermove", move);
    element.removeEventListener("pointerleave", leave);
  };
}

/** Nom géant du pied de page, commun à toutes les pages. */
export function animateFooter() {
  revealText(document.querySelector(".editorial-footer-heading p"), { start: "top 96%" });
}
