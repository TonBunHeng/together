import React, { useEffect, useRef, useState } from "react";
import { Kids } from "./Kids";
import { Divider, SOCIAL_ICONS } from "../utils/svgs";
import { revealHeading } from "../utils/motion";
import { readWish, WISH_LIMITS } from "../utils/wish";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Guests write a blessing here; api/wish.js passes it on to the couple's Telegram. */
export function Wishes({ t }) {
  const sectionRef = useRef(null);
  const doneRef = useRef(null);
  // idle | sending | sent | failed | name | message (the field to correct)
  const [status, setStatus] = useState("idle");
  const [sent, setSent] = useState(null); // { name, message } of this guest's own wish
  const isSent = status === "sent";

  useEffect(() => {
    const ctx = gsap.context(() => {
      revealHeading(sectionRef.current);
      gsap.from(".wishbox", {
        y: 40,
        opacity: 0,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: { trigger: ".wishbox", start: "top 88%", once: true }
      });
      // The little couple rise from behind the box
      gsap.from(".kids", {
        yPercent: 100,
        duration: 1,
        delay: 0.7,
        ease: "power3.out",
        scrollTrigger: { trigger: ".wishbox", start: "top 88%", once: true }
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (isSent) doneRef.current.focus({ preventScroll: true });
  }, [isSent]);

  // The thank-you stays on one line: a long name makes the text smaller
  useEffect(() => {
    if (!isSent) return;
    const line = doneRef.current.querySelector("strong");
    const fit = () => {
      line.style.fontSize = "";
      const ratio = line.clientWidth / line.scrollWidth;
      if (ratio < 1) line.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(line).fontSize) * ratio * 10) / 10}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [isSent, t]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const input = Object.fromEntries(new FormData(form));

    const { wish, invalid } = readWish(input);
    if (invalid) {
      setStatus(invalid);
      form.elements[invalid].focus();
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/wish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      form.elements.message.value = "";
      setSent(wish);
      setStatus("sent");
    } catch (err) {
      // The text stays in the box so the guest can try again
      console.error("Failed to send the wish:", err);
      setStatus("failed");
    }
  };

  const statusText = {
    failed: t.wishFailed,
    name: t.wishNeedName,
    message: t.wishNeedMessage
  }[status];

  const field = (name) => ({
    id: `wish-${name}`,
    name,
    className: "input",
    "aria-invalid": status === name,
    "aria-describedby": "wish-status"
  });

  return (
    <section ref={sectionRef} className="chapter wishes-chapter is-light" id="wishes">
      <div className="chapter__head">
        <h2 className="display">{t.wishTitle}</h2>
        <Divider />
      </div>

      <Kids sent={isSent} />
      <div className="wishbox paper">
        <form className={isSent ? "is-sent" : ""} inert={isSent} onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="wish-name">{t.name}</label>
            <input {...field("name")} type="text" maxLength={WISH_LIMITS.name} autoComplete="name" required />
          </div>
          <div className="field">
            <label htmlFor="wish-message">{t.message}</label>
            <textarea
              {...field("message")}
              rows={5}
              maxLength={WISH_LIMITS.message}
              placeholder={t.wishPlaceholder}
              data-lenis-prevent
              required
            />
          </div>
          <input className="wishbox__trap" name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />

          <button className="btn wishbox__send" type="submit" disabled={status === "sending"}>
            <i dangerouslySetInnerHTML={{ __html: SOCIAL_ICONS.telegram }} />
            {status === "sending" ? t.sending : t.send}
          </button>
          <p className="wishbox__status" id="wish-status" role="status">
            {statusText}
          </p>
        </form>

        {/* Covers the form, which keeps its size so the page doesn't jump */}
        {isSent && (
          <div ref={doneRef} className="wishbox__done" tabIndex={-1} role="status">
            <strong>{t.wishThanks.replace("{name}", () => sent.name)}</strong>
            <blockquote>{sent.message}</blockquote>
            <button className="wishbox__again" type="button" onClick={() => setStatus("idle")}>
              {t.wishAgain}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
