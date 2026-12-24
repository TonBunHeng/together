// Eases in as well as out, so long scrolls do not start with a jerk
const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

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
        easing: options.easing ?? easeInOut
      });
      return;
    }
    if (typeof target === "number") {
      window.__lenis.scrollTo(target, {
        duration: options.duration ?? 1.8,
        easing: options.easing ?? easeInOut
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

const SCROLL_KEYS = { ArrowDown: 1, PageDown: 1, " ": 1, ArrowUp: -1, PageUp: -1 };

/**
 * Makes `el` (a full-screen picture) a stop of its own: one scroll brings it to
 * fill the screen, one more scroll moves past it. It never rests half-way.
 */
export function stopAt(lenis, el) {
  const GLIDE = 900; // ms
  const QUIET = 100; // ms without wheel events before the next one is a new scroll
  const MAX_INERTIA = 1200; // ms of trackpad inertia to ignore after a glide

  let glideEnd = 0;
  let isCoasting = false;
  let lastWheel = 0;
  let lastDelta = 0;

  const y = () => el.getBoundingClientRect().top + window.scrollY;
  const isGliding = () => performance.now() < glideEnd;

  /**
   * Where a scroll from `from` to `to` should stop instead, or null to scroll freely.
   * The stops are the end of the section above, `el` itself and the section below.
   */
  const findStop = (from, to) => {
    const at = y();
    const above = at - window.innerHeight;
    const below = at + el.offsetHeight;
    const margin = window.innerHeight * 0.04;
    if (to > from) {
      if (from < at - 2) return to > above + margin ? at : null;
      return from < below - 2 ? below : null;
    }
    if (from > at + 2) return to < below - margin ? at : null;
    return from > above + 2 ? above : null;
  };

  const glideTo = (stop) => {
    glideEnd = performance.now() + GLIDE;
    isCoasting = true;
    lenis.scrollTo(stop, {
      duration: GLIDE / 1000,
      lock: true,
      easing: (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
    });
  };

  // Wheel and trackpad
  lenis.options.virtualScroll = ({ deltaX, deltaY, event }) => {
    if (event.type !== "wheel" || event.ctrlKey || lenis.isStopped) return true;
    if (Math.abs(deltaX) > Math.abs(deltaY) || !deltaY) return true;

    const now = performance.now();
    const size = Math.abs(deltaY);
    const isNewScroll = now - lastWheel > QUIET || (size > 30 && size > lastDelta * 2);
    lastWheel = now;
    lastDelta = size;

    const block = () => {
      if (event.cancelable) event.preventDefault();
      return false;
    };
    if (isGliding()) return block();
    if (isCoasting && !isNewScroll && now < glideEnd + MAX_INERTIA) return block();
    isCoasting = false;

    const stop = findStop(lenis.targetScroll, lenis.targetScroll + deltaY);
    if (stop === null) return true;
    glideTo(stop);
    return block();
  };

  // Keyboard
  const handleKey = (e) => {
    const dir = SCROLL_KEYS[e.key] * (e.key === " " && e.shiftKey ? -1 : 1);
    if (!dir || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || lenis.isStopped) return;
    if (e.target.closest("input, textarea, select, dialog") || (e.key === " " && e.target.closest("button, a"))) return;
    const step = e.key.startsWith("Arrow") ? 40 : window.innerHeight * 0.9;
    const stop = isGliding() ? null : findStop(window.scrollY, window.scrollY + dir * step);
    if (stop === null && !isGliding()) return;
    e.preventDefault();
    if (stop !== null) glideTo(stop);
  };

  // Touch: a swipe that starts on the picture moves one stop. A swipe that starts
  // elsewhere scrolls natively until the picture comes into view.
  let touch = null;
  let isFlinging = false; // coasting after the finger lifts
  let flingDir = 0;

  const handleTouchStart = (e) => {
    isFlinging = false;
    if (e.touches.length !== 1 || lenis.isStopped) {
      touch = null;
      return;
    }
    const margin = window.innerHeight * 0.04;
    const top = el.getBoundingClientRect().top;
    touch = {
      y: e.touches[0].clientY,
      isOnStop: top < window.innerHeight - margin && top > margin - el.offsetHeight,
      isDone: false
    };
  };
  const handleTouchMove = (e) => {
    if (!touch || e.touches.length !== 1) return;
    if (!touch.isOnStop && !isGliding()) return;
    if (e.cancelable) e.preventDefault();
    const moved = touch.y - e.touches[0].clientY;
    if (touch.isDone || isGliding() || Math.abs(moved) < 24) return;
    touch.isDone = true;
    const stop = findStop(window.scrollY, window.scrollY + moved);
    if (stop !== null) glideTo(stop);
  };
  const catchPicture = (dir) => {
    const at = y();
    const top = at - window.scrollY;
    const margin = window.innerHeight * 0.04;
    if (dir > 0 ? top > window.innerHeight - margin : top < margin - el.offsetHeight) return;
    isFlinging = false;
    // Hiding overflow for a moment is what stops native momentum on phones
    const root = document.documentElement;
    root.style.overflow = "hidden";
    requestAnimationFrame(() => {
      root.style.overflow = "";
      glideTo(at);
    });
  };
  const handleTouchEnd = (e) => {
    if (!touch || e.touches.length) return;
    const moved = touch.y - e.changedTouches[0].clientY;
    const isOutside = !touch.isOnStop;
    touch = null;
    if (!isOutside || isGliding() || Math.abs(moved) < 8) return;
    flingDir = Math.sign(moved);
    // Only catch the picture when it lies ahead of this swipe
    const top = el.getBoundingClientRect().top;
    if (flingDir > 0 ? top < -2 : top > 2) return;
    isFlinging = true;
    catchPicture(flingDir);
  };
  const handleScroll = () => {
    if (isFlinging) catchPicture(flingDir);
  };

  window.addEventListener("keydown", handleKey);
  window.addEventListener("touchstart", handleTouchStart, { passive: true });
  window.addEventListener("touchmove", handleTouchMove, { passive: false });
  window.addEventListener("touchend", handleTouchEnd, { passive: true });
  window.addEventListener("scroll", handleScroll, { passive: true });

  return () => {
    lenis.options.virtualScroll = undefined;
    window.removeEventListener("keydown", handleKey);
    window.removeEventListener("touchstart", handleTouchStart);
    window.removeEventListener("touchmove", handleTouchMove);
    window.removeEventListener("touchend", handleTouchEnd);
    window.removeEventListener("scroll", handleScroll);
  };
}
