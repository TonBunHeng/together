/**
 * Smoothly scrolls to a target element or vertical pixel offset.
 * Integrates with Lenis smooth-scroller if active (desktop),
 * or falls back to native smooth scrolling (mobile / touch).
 */
export function smoothScrollTo(target, options = {}) {
  const el = typeof target === "string" ? document.querySelector(target) : target;

  if (typeof window !== "undefined" && window.__lenis) {
    if (el) {
      window.__lenis.scrollTo(el, {
        offset: options.offset ?? 0,
        duration: options.duration ?? 1.8,
        easing: options.easing ?? ((t) => 1 - Math.pow(1 - t, 4))
      });
      return;
    }
    if (typeof target === "number") {
      window.__lenis.scrollTo(target, {
        duration: options.duration ?? 1.8,
        easing: options.easing ?? ((t) => 1 - Math.pow(1 - t, 4))
      });
      return;
    }
  }

  // Native smooth scrolling fallback
  if (el) {
    el.scrollIntoView({
      behavior: "smooth",
      block: options.block || "start"
    });
  } else if (typeof target === "number") {
    window.scrollTo({
      top: target,
      behavior: "smooth"
    });
  }
}

/**
 * When scrolling comes to rest near `el`, glides it to fill the screen.
 * It settles once per visit, so scrolling away is never pulled back.
 */
export function settleOn(lenis, el, { zone = 0.35, wait = 120 } = {}) {
  let armed = true;
  let touching = false;
  let timer = 0;

  const settle = () => {
    if (!armed || touching || lenis.isStopped) return;
    const top = el.getBoundingClientRect().top;
    if (Math.abs(top) > window.innerHeight * zone) return;
    armed = false;
    if (Math.abs(top) < 1) return;
    lenis.scrollTo(el, {
      duration: 0.9,
      easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
    });
  };

  const queue = () => {
    clearTimeout(timer);
    timer = setTimeout(settle, wait);
  };

  const handleScroll = () => {
    if (Math.abs(el.getBoundingClientRect().top) > window.innerHeight * zone) armed = true;
    queue();
  };
  const handleTouch = (e) => {
    touching = e.touches.length > 0;
    if (!touching) queue();
  };

  const touchEvents = ["touchstart", "touchend", "touchcancel"];
  const offScroll = lenis.on("scroll", handleScroll);
  touchEvents.forEach((type) => window.addEventListener(type, handleTouch, { passive: true }));

  return () => {
    clearTimeout(timer);
    offScroll();
    touchEvents.forEach((type) => window.removeEventListener(type, handleTouch));
  };
}
