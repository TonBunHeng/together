import React, { useEffect, useRef } from "react";
import { initPondWater } from "../utils/canvasEffects";
import { playSfx } from "../utils/audio";
import { FloatingHeart } from "../utils/svgs";
import { pictures } from "../data/pictures";
import { prefersReducedMotion } from "../utils/motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function Pond({ wedding, t, lang }) {
  const canvasRef = useRef(null);
  const stickyRef = useRef(null);

  const groomShort = lang === "km"
    ? wedding.couple.groom.km.split(" ").pop()
    : (wedding.couple.groom.shortEn || wedding.couple.groom.en.split(" ").pop());
  const brideShort = lang === "km"
    ? wedding.couple.bride.km.split(" ").pop()
    : (wedding.couple.bride.shortEn || wedding.couple.bride.en.split(" ").pop());

  useEffect(() => {
    let pondInstance = null;

    const handleTap = (clientX, clientY) => {
      playSfx("drop");

      if (stickyRef.current) {
        const rect = stickyRef.current.getBoundingClientRect();
        const lotus = document.createElement("div");
        lotus.className = "wish-float";
        lotus.innerHTML = FloatingHeart();
        lotus.style.left = `${clientX - rect.left}px`;
        lotus.style.top = `${clientY - rect.top}px`;
        stickyRef.current.appendChild(lotus);

        gsap.fromTo(
          lotus,
          { scale: 0.3, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(2)" }
        );

        gsap.to(lotus, {
          y: -120 - Math.random() * 60,
          x: (Math.random() - 0.5) * 80,
          opacity: 0,
          duration: 5,
          ease: "sine.out",
          delay: 0.4,
          onComplete: () => lotus.remove()
        });
      }
    };

    if (canvasRef.current) {
      pondInstance = initPondWater(canvasRef.current, { onTap: handleTap });
    }

    return () => {
      if (pondInstance) pondInstance.destroy();
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      // The picture settles into place as it fills the screen
      gsap.fromTo(
        "#pond-img",
        { scale: 1.14 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: "#pond", start: "top bottom", end: "top top", scrub: true }
        }
      );
      gsap.from(".pond__text > *, .pond__hint", {
        y: 26,
        opacity: 0,
        duration: 1.2,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: { trigger: "#pond", start: "top 35%", once: true }
      });
    }, stickyRef.current.parentElement);
    return () => ctx.revert();
  }, []);

  return (
    <section className="pond" id="pond">
      <div ref={stickyRef} className="pond__sticky" id="pond-sticky">
        <picture>
          <source media="(min-aspect-ratio: 1/1)" srcSet={pictures.wish.wide} sizes="100vw" />
          <img
            className="pond__fallback"
            src={pictures.wish.tall}
            srcSet={pictures.wish.srcSetTall}
            sizes="100vw"
            alt={pictures.wish.alt}
            loading="lazy"
            id="pond-img"
          />
        </picture>
        <canvas ref={canvasRef} className="pond__canvas" id="pond-canvas"></canvas>
        <div className="pond__shade"></div>
        <div className="pond__text">
          <div className="kicker">{t.pondKicker}</div>
          <div className="display foil">
            <span>{groomShort}</span>{" "}
            <span style={{ fontFamily: "var(--f-script)" }}>&amp;</span>{" "}
            <span>{brideShort}</span>
          </div>
        </div>
        <div className="pond__hint">{t.pondLine}</div>
      </div>
    </section>
  );
}
