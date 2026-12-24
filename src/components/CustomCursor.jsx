import React, { useEffect, useRef } from "react";
import gsap from "gsap";

export function CustomCursor({ lang }) {
  const cursorRef = useRef(null);
  const glowRef = useRef(null);
  const pointRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFinePointer || prefersReducedMotion) return;

    const cursor = cursorRef.current;
    const glow = glowRef.current;
    const point = pointRef.current;
    const labelEl = labelRef.current;
    if (!cursor || !glow || !point) return;

    // The dot keeps up with the pointer while the glow trails behind it
    const setX = gsap.quickTo(point, "x", { duration: 0.18, ease: "power3" });
    const setY = gsap.quickTo(point, "y", { duration: 0.18, ease: "power3" });
    const setGlowX = gsap.quickTo(glow, "x", { duration: 0.7, ease: "power3" });
    const setGlowY = gsap.quickTo(glow, "y", { duration: 0.7, ease: "power3" });

    let hasMoved = false;
    const handlePointerMove = ({ clientX: x, clientY: y }) => {
      if (!hasMoved) {
        // Appear at the pointer instead of flying in from the corner
        hasMoved = true;
        setX(x, x);
        setY(y, y);
        setGlowX(x, x);
        setGlowY(y, y);
        gsap.to(cursor, { opacity: 1, duration: 0.4 });
        return;
      }
      setX(x);
      setY(y);
      setGlowX(x);
      setGlowY(y);
    };

    const handlePointerOver = (e) => {
      const target = e.target;
      const isInteractive = !!target.closest("a, button, label, .pond__canvas, #env, [role='button']");
      cursor.classList.toggle("is-hover", isInteractive);

      let text = "";
      if (target.closest(".gate:not(.is-opening) #env")) {
        text = lang === "km" ? "ចុចបើក" : "Open";
      } else if (target.closest(".pond__canvas")) {
        text = lang === "km" ? "ផ្ញើបេះដូង" : "Send a heart";
      }
      cursor.classList.toggle("has-label", !!text);
      if (labelEl) labelEl.textContent = text;
    };

    window.addEventListener("pointermove", handlePointerMove);
    document.addEventListener("pointerover", handlePointerOver);

    // Magnetic buttons effect
    const buttons = document.querySelectorAll(".btn");
    const cleanupButtons = [];

    buttons.forEach((btn) => {
      const onMove = (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.3;
        gsap.to(btn, { x, y, duration: 0.4, ease: "power3.out" });
      };

      const onLeave = () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.5)" });
      };

      btn.addEventListener("pointermove", onMove);
      btn.addEventListener("pointerleave", onLeave);
      cleanupButtons.push(() => {
        btn.removeEventListener("pointermove", onMove);
        btn.removeEventListener("pointerleave", onLeave);
      });
    });

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerover", handlePointerOver);
      cleanupButtons.forEach((c) => c());
    };
  }, [lang]);

  return (
    <div
      ref={cursorRef}
      className="cursor"
      aria-hidden="true"
    >
      <div ref={glowRef} className="cursor__glow"></div>
      <div ref={pointRef} className="cursor__point">
        <div className="cursor__dot"></div>
        <div ref={labelRef} className="cursor__label"></div>
      </div>
    </div>
  );
}
