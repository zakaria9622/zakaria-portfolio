"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/motion";

const INK = "20, 21, 18";
const BLUE = "31, 79, 216";
const AMBER = "132, 70, 15";
const COUNT = 84;
const REACH = 150;

/** Générateur à graine fixe : le nuage est identique à chaque visite. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

const trend = (x: number) => 0.86 - 0.66 * x - 0.08 * Math.sin(x * Math.PI * 1.6);

function buildPoints() {
  const random = seeded(2026);
  return Array.from({ length: COUNT }, (_, index) => {
    const x = (index + random()) / COUNT;
    const outlier = index % 13 === 6;
    const spread = (random() + random() + random()) / 1.5 - 1;
    const gap = outlier
      ? (random() > 0.5 ? 1 : -1) * (0.24 + random() * 0.14)
      : spread * 0.2;
    return { x, gap, outlier, size: 1.3 + random() * 1.3, phase: random() * Math.PI * 2, heat: 0 };
  });
}

/**
 * Nuage de points et droite de tendance. Chaque segment est l'écart d'un point à la
 * tendance : il s'éclaire sous le curseur, puis se résorbe quand on quitte le hero.
 */
export function DeviationField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useGSAP(() => {
    const canvas = canvasRef.current!;
    const context = canvas.getContext("2d");
    const host = canvas.parentElement;
    if (!context || !host) return;

    const points = buildPoints();
    const state = { intro: 1, settle: 0 };
    const pointer = { x: -9999, y: -9999 };
    let width = 0;
    let height = 0;

    // Le nuage s'efface sous les textes pour ne jamais gêner la lecture.
    const quiet = document.createElement("canvas");
    const maskText = () => {
      const mask = quiet.getContext("2d");
      if (!mask) return;
      quiet.width = Math.max(1, Math.round(width));
      quiet.height = Math.max(1, Math.round(height));
      mask.shadowColor = "#000";
      mask.shadowBlur = 26;
      host.querySelectorAll<HTMLElement>("h1, p, .editorial-hero-actions").forEach((text) => {
        let top = text.offsetTop;
        let left = text.offsetLeft;
        let parent = text.offsetParent as HTMLElement | null;
        while (parent && parent !== host) {
          top += parent.offsetTop;
          left += parent.offsetLeft;
          parent = parent.offsetParent as HTMLElement | null;
        }
        mask.fillRect(left, top, text.offsetWidth, text.offsetHeight);
      });
    };

    const draw = (time: number) => {
      context.clearRect(0, 0, width, height);

      context.beginPath();
      const steps = 60;
      const drawn = Math.min(1, state.intro * 1.25);
      for (let step = 0; step <= steps * drawn; step++) {
        const x = step / steps;
        context.lineTo(x * width, trend(x) * height);
      }
      context.strokeStyle = `rgba(${BLUE}, ${0.34 + state.settle * 0.5})`;
      context.lineWidth = 1.25;
      context.stroke();

      for (const point of points) {
        const appear = Math.max(0, Math.min(1, state.intro * 1.7 - point.x * 0.7));
        if (!appear) continue;
        const pop = 1 - Math.pow(1 - appear, 3);
        const drift = Math.sin(time * 0.7 + point.phase) * 0.006;
        const x = point.x * width;
        const base = trend(point.x) * height;
        const y = base + (point.gap + drift) * pop * (1 - state.settle) * height;

        const near = Math.max(0, 1 - Math.hypot(pointer.x - x, pointer.y - y) / REACH);
        point.heat += (near - point.heat) * 0.12;

        const color = point.heat > 0.05 ? BLUE : point.outlier ? AMBER : INK;
        context.beginPath();
        context.moveTo(x, base);
        context.lineTo(x, y);
        context.strokeStyle = `rgba(${color}, ${(point.outlier ? 0.26 : 0.1) * pop + point.heat * 0.6})`;
        context.lineWidth = 1;
        context.stroke();

        context.beginPath();
        context.arc(x, y, (point.size + (point.outlier ? 1.1 : 0) + point.heat * 2.6) * pop, 0, 7);
        context.fillStyle = `rgba(${color}, ${(point.outlier ? 0.62 : 0.3) + point.heat * 0.5})`;
        context.fill();
      }

      context.globalCompositeOperation = "destination-out";
      context.globalAlpha = 0.8 * (1 - state.settle);
      context.drawImage(quiet, 0, 0, width, height);
      context.globalAlpha = 1;
      context.globalCompositeOperation = "source-over";
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = host.clientWidth;
      height = host.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      maskText();
      draw(0);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    const media = gsap.matchMedia();
    media.add(MOTION_OK, () => {
      state.intro = 0;
      gsap.to(state, { intro: 1, duration: 2.4, ease: "power2.out", delay: 0.35 });
      gsap.to(state, {
        settle: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".editorial-hero",
          start: () => (window.innerWidth > 860 ? "bottom bottom" : "top top"),
          end: () => `+=${window.innerHeight * 0.7}`,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      const tick = (time: number) => draw(time);
      const visibility = ScrollTrigger.create({
        trigger: ".editorial-hero",
        start: "top bottom",
        end: () => `bottom+=${window.innerHeight} top`,
        onToggle: ({ isActive }) =>
          isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick),
      });
      if (visibility.isActive || window.scrollY < window.innerHeight) gsap.ticker.add(tick);

      const move = (event: PointerEvent) => {
        if (event.pointerType === "touch") return;
        const box = canvas.getBoundingClientRect();
        pointer.x = event.clientX - box.left;
        pointer.y = event.clientY - box.top;
      };
      window.addEventListener("pointermove", move, { passive: true });

      return () => {
        gsap.ticker.remove(tick);
        window.removeEventListener("pointermove", move);
        state.intro = 1;
        state.settle = 0;
        draw(0);
      };
    });

    return () => resizeObserver.disconnect();
  });

  return <canvas ref={canvasRef} className="deviation-field" aria-hidden="true" />;
}
