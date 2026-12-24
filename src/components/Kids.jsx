import React, { useEffect, useRef, useState } from "react";
import { FloatingHeart } from "../utils/svgs";
import { pictures } from "../data/pictures";
import { prefersReducedMotion } from "../utils/motion";
import gsap from "gsap";

const WAVE_SECONDS = 5;
const GREET_SECONDS = 3.5;

/** Closed eyelids, given as [x, y] of each eye: skin over the eye, with a smiling lash line */
function Blink({ eyes, className = "" }) {
  return (
    <svg className={`kids__blink ${className}`} viewBox="0 0 1270 1239">
      {eyes.map(([x, y]) => (
        <g key={x}>
          <ellipse cx={x} cy={y} rx="47" ry="45" />
          <path d={`M${x - 31} ${y + 6} Q${x} ${y + 34} ${x + 31} ${y + 6}`} />
        </g>
      ))}
    </svg>
  );
}

/**
 * The little couple on top of the wish box. They sway and wave with their feet on the box,
 * and now and then fade into a greeting with their hands together. When a wish is `sent`
 * they throw hearts and hold the greeting until the guest writes another one.
 * Tapping them throws hearts too.
 *
 * Every moving part is its own HTML element, not part of one SVG, so the browser can
 * move it without repainting.
 */
export function Kids({ sent }) {
  const rootRef = useRef(null);
  const [isGreetTurn, setIsGreetTurn] = useState(false);
  const isGreeting = sent || isGreetTurn;

  const throwHearts = (count) => {
    if (prefersReducedMotion()) return;
    for (let i = 0; i < count; i++) {
      const heart = document.createElement("i");
      heart.className = "kids__heart";
      heart.innerHTML = FloatingHeart();
      rootRef.current.appendChild(heart);
      const delay = i * 0.06;
      gsap.fromTo(
        heart,
        { x: 0, y: 0, scale: 0.2, opacity: 1 },
        {
          x: gsap.utils.random(-170, 170),
          y: gsap.utils.random(-170, -40),
          rotation: gsap.utils.random(-50, 50),
          scale: gsap.utils.random(0.5, 1.35),
          duration: gsap.utils.random(1.2, 2),
          delay,
          ease: "power3.out",
          onComplete: () => heart.remove()
        }
      );
      gsap.to(heart, { opacity: 0, duration: 0.5, delay: delay + 0.9 });
    }
  };

  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (sent) {
      throwHearts(20);
      return;
    }

    // Take turns between waving and greeting, until a wish is sent
    let next = null;
    const take = (greeting) => {
      setIsGreetTurn(greeting);
      if (greeting) throwHearts(4);
      next = gsap.delayedCall(greeting ? GREET_SECONDS : WAVE_SECONDS, take, [!greeting]);
    };
    take(false);
    return () => next.kill();
  }, [sent]);

  return (
    <div ref={rootRef} className={`kids ${isGreeting ? "is-greeting" : ""}`} aria-hidden="true">
      <div className="kids__couple" onClick={() => throwHearts(12)}>
        <div className="kids__sway">
          <div className="kids__breathe">
            <div className="kids__pose kids__pose--wave">
              <img src={pictures.kids.wave} alt="" />
              <img className="kids__arm--boy" src={pictures.kids.waveArmBoy} alt="" />
              <img className="kids__arm--girl" src={pictures.kids.waveArmGirl} alt="" />
              <Blink eyes={[[277, 366], [481, 365]]} />
              <Blink eyes={[[809, 383], [1022, 382]]} className="kids__blink--girl" />
            </div>
            <div className="kids__pose kids__pose--greet">
              <img src={pictures.kids.greet} alt="" />
              <Blink eyes={[[275, 357], [479, 357]]} />
              <Blink eyes={[[802, 378], [1017, 378]]} className="kids__blink--girl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
