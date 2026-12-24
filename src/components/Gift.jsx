import React, { useEffect, useRef } from "react";
import { Divider } from "../utils/svgs";
import { Roses } from "./Ornaments";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function Gift({ wedding, t, lang }) {
  const giftRef = useRef(null);

  useEffect(() => {
    if (!wedding.gift.enabled) return;

    const ctx = gsap.context(() => {
      gsap.from(".gift .kicker, .gift .divider, .gift__note, .gift__card", {
        y: 28,
        opacity: 0,
        duration: 1.1,
        stagger: 0.12,
        ease: "power2.out",
        scrollTrigger: {
          trigger: giftRef.current,
          start: "top 82%",
          once: true
        }
      });
    }, giftRef);

    return () => ctx.revert();
  }, [wedding.gift.enabled]);

  if (!wedding.gift.enabled) return null;

  return (
    <section ref={giftRef} className="chapter gift is-light" id="gift">
      <Roses />
      <span className="kicker" style={{ color: "var(--foil)", display: "block" }}>
        {t.giftKicker}
      </span>
      <Divider />
      <p className="gift__note">{t.giftNote}</p>

      <div className="gift__cards" id="gift-cards">
        {wedding.gift.accounts.map((acc, idx) => (
          <figure key={idx} className="gift__card paper">
            <div className="caps" style={{ color: "var(--foil)" }}>
              {acc.bank}
            </div>
            <img
              className="gift__img"
              src={acc.qr}
              alt={`${acc.bank} QR · ${acc.name}`}
              fetchPriority="low"
              // Its height is unknown until loaded; re-measure the sections below
              onLoad={() => ScrollTrigger.refresh()}
            />
            <figcaption>{acc.side[lang]}</figcaption>
            <a className="share share--save" href={acc.qr} download>
              <i>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3.5v11.5M7.2 10.4l4.8 4.8 4.8-4.8M4.5 20h15" />
                </svg>
              </i>
              <span>
                <small>{t.saveQrSmall}</small>
                <b>{t.saveQr}</b>
              </span>
            </a>
          </figure>
        ))}
      </div>
    </section>
  );
}
