import { useEffect, useRef } from "react";

// Keep cards readable by default; animate only as each enters the viewport.
export function useCardReveal(enabled = true) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!enabled || !window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-card-revealed");
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12 });
    root.current?.querySelectorAll(".gtt-motion-card").forEach(card => observer.observe(card));
    return () => observer.disconnect();
  }, [enabled]);
  return root;
}
