import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Divider } from "../utils/svgs";
import { OgeeFrame, Roses } from "./Ornaments";
import { pictures } from "../data/pictures";
import { toggleMusic, getIsMusicPlaying } from "../utils/audio";
import { revealHeading } from "../utils/motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Full video with sound. The wedding song pauses while it is open. */
function FilmPlayer({ film, t, lang, musicUrl, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const resumeMusic = getIsMusicPlaying();
    if (resumeMusic) toggleMusic(false, musicUrl);
    window.__lenis?.stop();
    document.body.classList.add("has-lightbox");
    if (!dialog.open) dialog.showModal();

    return () => {
      document.body.classList.remove("has-lightbox");
      window.__lenis?.start();
      if (resumeMusic) toggleMusic(true, musicUrl);
    };
  }, [musicUrl]);

  // Rendered on <body>: inside the section it would lose its fixed position,
  // and opening it would scroll the page to the top
  return createPortal(
    <dialog
      ref={dialogRef}
      className="lightbox film-player"
      aria-label={film[lang]}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <video src={pictures.film.full(film.id)} poster={pictures.film.poster(film.id)} controls autoPlay playsInline />
      <button className="lb-btn lb-close" type="button" onClick={onClose} aria-label={t.close}>
        ✕
      </button>
    </dialog>,
    document.body
  );
}

export function Film({ wedding, t, lang }) {
  const filmRef = useRef(null);
  const [active, setActive] = useState(null);

  // Short muted loops only load and play while they are on screen
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const videos = filmRef.current.querySelectorAll("video");
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) target.play().catch(() => {});
          else target.pause();
        }),
      { threshold: 0.25 }
    );
    videos.forEach((v) => {
      v.muted = true;
      observer.observe(v);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      revealHeading(filmRef.current);
      gsap.from(".film__item", {
        y: 60,
        opacity: 0,
        duration: 1.2,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: { trigger: ".film__row", start: "top 82%", once: true }
      });
    }, filmRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={filmRef} className="chapter film is-light" id="film">
      <Roses />
      <div className="chapter__head">
        <span className="kicker">{t.filmKicker}</span>
        <h2 className="display">{t.filmTitle}</h2>
        <Divider />
      </div>
      <div className="film__row">
        {wedding.films.map((film) => (
          <button key={film.id} type="button" className="film__item" onClick={() => setActive(film)}>
            <OgeeFrame>
              <video src={pictures.film.loop(film.id)} poster={pictures.film.poster(film.id)} muted loop playsInline preload="none" tabIndex={-1} />
            </OgeeFrame>
            <span className="film__name">{film[lang]}</span>
            <span className="film__hint">{t.filmPlay}</span>
          </button>
        ))}
      </div>
      {active && (
        <FilmPlayer film={active} t={t} lang={lang} musicUrl={wedding.music} onClose={() => setActive(null)} />
      )}
    </section>
  );
}
