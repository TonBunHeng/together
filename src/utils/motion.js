import gsap from "gsap";

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Reveals a section heading: kicker and title rise, the divider opens from its centre.
 * Call it inside a gsap.context() scoped to the section.
 */
export function revealHeading(section) {
  const head = section?.querySelector(".chapter__head");
  if (!head) return;
  const tl = gsap.timeline({ scrollTrigger: { trigger: head, start: "top 84%", once: true } });
  tl.from(head.querySelectorAll(".kicker, .display"), {
    y: 34,
    opacity: 0,
    duration: 1.1,
    stagger: 0.12,
    ease: "power3.out"
  });
  const divider = head.querySelector(".divider");
  if (divider) {
    tl.from(divider, { scaleX: 0, opacity: 0, transformOrigin: "50% 50%", duration: 1.2, ease: "power3.out" }, 0.25);
  }
}

/** Pauses the endless CSS animations of every section that is off screen. */
export function pauseOffscreen(sections) {
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ target, isIntersecting }) => target.classList.toggle("is-offscreen", !isIntersecting)),
    { rootMargin: "15% 0px" }
  );
  sections.forEach((section) => observer.observe(section));
  return () => {
    observer.disconnect();
    sections.forEach((section) => section.classList.remove("is-offscreen"));
  };
}
