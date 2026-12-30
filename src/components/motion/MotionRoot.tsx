"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/motion";
import { smoothScroll } from "@/lib/smoothScroll";

const BARS = [0.55, 0.8, 0.65, 1, 0.85, 0.7];
const PAGE = /^\/(?:projects\/[\w-]+\/?)?$/;

/**
 * Couche globale : scroll fluide (Lenis), barre de progression, ancres animées
 * et rideau « histogramme » entre les pages.
 */
export function MotionRoot() {
  const pathname = usePathname();
  const router = useRouter();
  const curtainRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const coveredRef = useRef(false);

  useGSAP(() => {
    const media = gsap.matchMedia();

    media.add(MOTION_OK, () => {
      const lenis = new Lenis({ lerp: 0.11 });
      const raf = (time: number) => lenis.raf(time * 1000);
      smoothScroll.set(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      gsap.fromTo(
        progressRef.current,
        { scaleX: 0 },
        { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } }
      );

      // Les accordéons et les polices changent la hauteur : on recale les déclencheurs.
      let height = document.body.scrollHeight;
      let timer: ReturnType<typeof setTimeout>;
      const observer = new ResizeObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          if (Math.abs(document.body.scrollHeight - height) < 2) return;
          ScrollTrigger.refresh();
          height = document.body.scrollHeight;
        }, 200);
      });
      observer.observe(document.body);

      return () => {
        clearTimeout(timer);
        observer.disconnect();
        gsap.ticker.remove(raf);
        lenis.destroy();
        smoothScroll.set(null);
      };
    });
  });

  useEffect(() => {
    let failsafe: ReturnType<typeof setTimeout>;

    const onClick = (event: MouseEvent) => {
      const lenis = smoothScroll.get();
      if (!lenis || event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
      if (!link || link.hasAttribute("download")) return;
      if (link.target && link.target !== "_self") return;

      const url = new URL(link.href);
      if (url.origin !== location.origin || url.hash === "#main-content") return;
      // Au clavier (detail === 0), la navigation reste instantanée.
      const fromKeyboard = event.detail === 0;

      if (url.pathname === location.pathname) {
        const section = url.hash
          ? document.getElementById(decodeURIComponent(url.hash.slice(1)))
          : null;
        if (url.hash && !section) return;

        event.preventDefault();
        if (location.hash !== url.hash) {
          window.history.pushState(null, "", url.pathname + url.hash);
        }
        lenis.scrollTo(section ?? 0, {
          immediate: fromKeyboard,
          duration: 1.3,
          easing: (t) => 1 - Math.pow(1 - t, 4),
        });
        if (section) {
          if (!section.hasAttribute("tabindex")) section.tabIndex = -1;
          section.focus({ preventScroll: true });
        }
        return;
      }

      if (!PAGE.test(url.pathname) || fromKeyboard || coveredRef.current) return;

      event.preventDefault();
      coveredRef.current = true;
      lenis.stop();
      gsap.fromTo(
        curtainRef.current!.children,
        { scaleY: 0, transformOrigin: "50% 100%" },
        {
          scaleY: 1,
          duration: (index) => 0.34 + BARS[index] * 0.2,
          ease: "power3.inOut",
          stagger: 0.03,
          onComplete: () => router.push(url.pathname + url.hash),
        }
      );
      // Si la page ne vient pas (réseau coupé), on rend la main.
      failsafe = setTimeout(() => {
        if (!coveredRef.current) return;
        coveredRef.current = false;
        lenis.start();
        gsap.set(curtainRef.current!.children, { scaleY: 0 });
      }, 6000);
    };

    // Précharge la page visée dès l'intention de clic : le rideau attend moins.
    const onIntent = (event: PointerEvent) => {
      const link = (event.target as Element).closest?.<HTMLAnchorElement>("a[href]");
      if (!link || link.origin !== location.origin) return;
      if (link.pathname !== location.pathname && PAGE.test(link.pathname)) {
        router.prefetch(link.pathname);
      }
    };

    window.addEventListener("click", onClick, true);
    window.addEventListener("pointerover", onIntent, { passive: true });
    return () => {
      clearTimeout(failsafe);
      window.removeEventListener("pointerover", onIntent);
      window.removeEventListener("click", onClick, true);
    };
  }, [router]);

  useEffect(() => {
    ScrollTrigger.refresh();
    if (!coveredRef.current) return;
    coveredRef.current = false;
    smoothScroll.resume();
    gsap.to(curtainRef.current!.children, {
      scaleY: 0,
      transformOrigin: "50% 0%",
      duration: (index) => 0.45 + BARS[index] * 0.25,
      ease: "expo.inOut",
      stagger: 0.035,
    });
  }, [pathname]);

  return (
    <>
      <span ref={progressRef} className="motion-progress" aria-hidden="true" />
      <div ref={curtainRef} className="motion-curtain" aria-hidden="true">
        {BARS.map((bar, index) => (
          <i key={`${bar}-${index}`} />
        ))}
      </div>
    </>
  );
}
