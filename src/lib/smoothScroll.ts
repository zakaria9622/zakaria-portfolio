import type Lenis from "lenis";

let instance: Lenis | null = null;

/** Accès à Lenis hors de React (null si l'utilisateur préfère moins d'animations). */
export const smoothScroll = {
  get: () => instance,
  set: (lenis: Lenis | null) => {
    instance = lenis;
  },
  pause: () => instance?.stop(),
  resume: () => instance?.start(),
};
