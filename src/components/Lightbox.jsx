import React, { useEffect, useLayoutEffect, useRef } from "react";
import { toKhmerNumber } from "../data/i18n";
import { prefersReducedMotion } from "../utils/motion";
import gsap from "gsap";

const CONTROLS = ".lb-btn, .lb-count";
const src = (photo, size) => `/img/gallery/${photo.id}-${size}.webp`;

/** Where the photo sits in the gallery, as an offset from its place in the viewer */
function offsetToThumb(img, index) {
  const thumb = document.querySelector(`[data-photo="${index}"]`)?.getBoundingClientRect();
  if (!thumb || thumb.bottom < 0 || thumb.top > window.innerHeight) return null;
  const box = img.getBoundingClientRect();
  return {
    x: thumb.left + thumb.width / 2 - (box.left + box.width / 2),
    y: thumb.top + thumb.height / 2 - (box.top + box.height / 2),
    scale: thumb.width / box.width
  };
}

export function Lightbox({ isOpen, activeIndex, photos, onClose, onPrev, onNext, lang }) {
  const dialogRef = useRef(null);
  const imgRef = useRef(null);
  const touchStartRef = useRef(null);
  const directionRef = useRef(0);
  const isClosingRef = useRef(false);

  const current = isOpen ? photos?.[activeIndex] : null;

  const close = () => {
    if (isClosingRef.current) return;
    if (prefersReducedMotion() || !imgRef.current) {
      onClose();
      return;
    }
    isClosingRef.current = true;
    const img = imgRef.current;
    gsap.killTweensOf(img);
    gsap.set(img, { x: 0, y: 0, scale: 1 });
    const thumb = offsetToThumb(img, activeIndex);
    gsap
      .timeline({ onComplete: onClose })
      .to(CONTROLS, { opacity: 0, duration: 0.2, overwrite: true }, 0)
      .to(img, { ...(thumb ?? { scale: 0.92, opacity: 0 }), duration: 0.5, ease: "power3.inOut" }, 0)
      .to(dialogRef.current, { "--lb-shade": 0, duration: 0.45, ease: "power1.inOut", overwrite: true }, 0.05);
  };

  // The old photo slides out as a copy, so the new one can come in at the same time
  const go = (direction) => {
    if (isClosingRef.current) return;
    const img = imgRef.current;
    if (img && !prefersReducedMotion()) {
      directionRef.current = direction;
      const box = img.getBoundingClientRect();
      const ghost = img.cloneNode();
      ghost.removeAttribute("id");
      Object.assign(ghost.style, {
        position: "absolute",
        placeSelf: "start",
        transform: "none",
        left: `${box.left}px`,
        top: `${box.top}px`,
        width: `${box.width}px`,
        height: `${box.height}px`
      });
      img.before(ghost);
      gsap.to(ghost, {
        x: -90 * direction,
        opacity: 0,
        duration: 0.4,
        ease: "power2.out",
        onComplete: () => ghost.remove()
      });
    }
    if (direction > 0) onNext();
    else onPrev();
  };

  // Keyboard handlers always need the latest photo
  const actionsRef = useRef({});
  useEffect(() => {
    actionsRef.current = { close, go };
  });

  useEffect(() => {
    if (!isOpen) return;
    document.body.classList.add("has-lightbox");
    const handleKeyDown = (e) => {
      if (e.key === "Escape") actionsRef.current.close();
      else if (e.key === "ArrowLeft") actionsRef.current.go(-1);
      else if (e.key === "ArrowRight") actionsRef.current.go(1);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.classList.remove("has-lightbox");
    };
  }, [isOpen]);

  // Opening: the photo grows out of its place in the gallery
  useLayoutEffect(() => {
    if (!isOpen) return;
    isClosingRef.current = false;
    directionRef.current = 0;
    if (prefersReducedMotion() || !imgRef.current) return;
    const ctx = gsap.context(() => {
      const index = Number(imgRef.current.dataset.index);
      const from = offsetToThumb(imgRef.current, index) ?? { scale: 0.92, opacity: 0 };
      gsap.fromTo(dialogRef.current, { "--lb-shade": 0 }, { "--lb-shade": 1, duration: 0.5, ease: "power1.out" });
      gsap.fromTo(imgRef.current, from, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.7, ease: "expo.out" });
      gsap.fromTo(CONTROLS, { opacity: 0 }, { opacity: 1, duration: 0.5, delay: 0.3 });
    }, dialogRef);
    return () => ctx.revert();
  }, [isOpen]);

  // Next or previous: the new photo slides in from the side it was called from
  useLayoutEffect(() => {
    const direction = directionRef.current;
    if (!isOpen || !direction || !imgRef.current) return;
    gsap.fromTo(
      imgRef.current,
      { x: 90 * direction, y: 0, scale: 1, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.55, ease: "power3.out", overwrite: true }
    );
  }, [isOpen, activeIndex]);

  // Fetch the neighbours early so that they are ready to slide in
  useEffect(() => {
    if (!isOpen || !photos?.length) return;
    [1, -1].forEach((step) => {
      new Image().src = src(photos[(activeIndex + step + photos.length) % photos.length], 1600);
    });
  }, [isOpen, activeIndex, photos]);

  if (!current) return null;

  const handleTouchStart = (e) => {
    touchStartRef.current = e.touches.length === 1 ? e.touches[0].clientX : null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartRef.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartRef.current;
    if (Math.abs(diff) > 50) go(diff > 0 ? -1 : 1);
    touchStartRef.current = null;
  };

  return (
    <dialog
      ref={dialogRef}
      className="lightbox lightbox--photos"
      id="lightbox"
      open
      onClick={(e) => {
        if (e.target.tagName === "DIALOG") close();
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="Photo viewer"
    >
      <img
        key={current.id}
        ref={imgRef}
        id="lb-img"
        data-index={activeIndex}
        src={src(current, 1600)}
        alt=""
        loading="eager"
        style={{
          // The size is known up front, and the small photo shows until the large one has loaded
          aspectRatio: `${current.w} / ${current.h}`,
          width: `min(94vw, ${((80 * current.w) / current.h).toFixed(3)}dvh, ${current.w}px)`,
          backgroundImage: `url(${src(current, 640)})`
        }}
      />
      <button
        className="lb-btn lb-close"
        id="lb-close"
        type="button"
        onClick={close}
        aria-label={lang === "km" ? "បិទ" : "Close"}
      >
        ✕
      </button>
      <button
        className="lb-btn lb-prev"
        id="lb-prev"
        type="button"
        onClick={() => go(-1)}
        aria-label={lang === "km" ? "មុន" : "Previous"}
      >
        ‹
      </button>
      <button
        className="lb-btn lb-next"
        id="lb-next"
        type="button"
        onClick={() => go(1)}
        aria-label={lang === "km" ? "បន្ទាប់" : "Next"}
      >
        ›
      </button>
      <div className="lb-count caps" id="lb-count">
        {lang === "km"
          ? `${toKhmerNumber(activeIndex + 1)} / ${toKhmerNumber(photos.length)}`
          : `${activeIndex + 1} / ${photos.length}`}
      </div>
    </dialog>
  );
}
