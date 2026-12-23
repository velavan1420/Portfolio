import { useEffect } from "react";
import gsap from "gsap";

/**
 * Lightweight scroll reveal using IntersectionObserver + GSAP.
 * Unobserves each element immediately after revealing to minimize CPU/GPU overhead
 * on low-power hardware (Intel N300 / 8GB RAM).
 */
export function useScrollReveal() {
  useEffect(() => {
    const revealItems = Array.from(document.querySelectorAll(".reveal"));
    if (revealItems.length === 0) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target;
            target.classList.add("is-visible");
            gsap.fromTo(
              target,
              { opacity: 0, y: 18 },
              {
                opacity: 1,
                y: 0,
                duration: 0.55,
                ease: "power2.out",
                clearProps: "transform"
              }
            );
            obs.unobserve(target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -30px 0px"
      }
    );

    revealItems.forEach((item) => observer.observe(item));

    return () => observer.disconnect();
  }, []);
}
