import React, { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Crest } from "../utils/svgs";
import { SectionEdges } from "./Ornaments";
import { formatDate } from "../data/i18n";
import { smoothScrollTo } from "../utils/scroll";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// The live map is only downloaded once a guest asks for it
const LiveRoute = lazy(() =>
  import("./LiveRoute").catch(() => ({
    default: ({ t }) => <div className="live live--wait">{t.trackUnavailable}</div>
  }))
);

// Redrawn from the map printed on the card
const ROADS = ["M0 340 H520", "M285 60 V520", "M0 147 H285"];
const ROUTE = "M508 340 H285 V147 H52";

const LABELS = [
  { km: "មន្ទីរពេទ្យបង្អែក", en: "Krolanh Referral", x: 218, y: 226, s: 16 },
  { km: "ស្រុកក្រឡាញ់", en: "Hospital", x: 218, y: 248, s: 16 },
  { km: "រង្វង់មូលក្រឡាញ់", en: "Krolanh Roundabout", x: 158, y: 292, s: 17 },
  { km: "សាលា", en: "Krolanh", x: 392, y: 440, s: 17 },
  { km: "អនុវិទ្យាល័យក្រឡាញ់", en: "Secondary School", x: 392, y: 464, s: 17 },
  { km: "៤០០ ម៉ែត្រ", en: "400 m", x: 168, y: 112, s: 17 },
  { km: "សៀមរាប", en: "Siem Reap", x: 552, y: 340, s: 19, r: 90 }
];

const Building = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} fill="var(--paper-ink)">
    <path d="M-30 14V-6H-14L0 -18L14 -6H30V14H5V2H-5V14Z" />
  </g>
);

export function Venue({ wedding, t, lang }) {
  const dateObj = formatDate(wedding.date, lang);
  const venueRef = useRef(null);
  const mapRef = useRef(null);
  const [isTracking, setIsTracking] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".venue__crest", {
        scale: 0.4,
        opacity: 0,
        duration: 1.2,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".venue__crest",
          start: "top 85%",
          once: true
        }
      });

      gsap.from(".venue__name, .venue__meta, .venue__when, .venue__card, .venue__map, .venue__actions", {
        y: 30,
        opacity: 0,
        duration: 1.2,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".venue__name",
          start: "top 88%",
          once: true
        }
      });
    }, venueRef);

    return () => ctx.revert();
  }, []);

  const handleTrack = () => {
    setIsTracking(!isTracking);
    // The map sits above the button: bring it to the middle of the screen
    if (!isTracking) {
      const room = (window.innerHeight - mapRef.current.offsetHeight) / 2;
      smoothScrollTo(mapRef.current, { offset: -Math.max(70, room), duration: 1.2, block: "center" });
    }
  };

  const handleAddToCalendar = () => {
    const start = new Date(wedding.date);
    const end = new Date(start.getTime() + 5 * 60 * 60 * 1000);

    const formatCalDate = (d) =>
      d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

    const title = `${wedding.couple.groom.en} & ${wedding.couple.bride.en} — Wedding`;
    const location = `${wedding.venue.name.en}, ${wedding.venue.address.en}`;

    const isMobile = /android|iphone|ipad/i.test(navigator.userAgent);
    if (isMobile) {
      window.open(
        `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${formatCalDate(start)}/${formatCalDate(end)}&location=${encodeURIComponent(location)}&details=${encodeURIComponent(wedding.venue.mapsUrl)}`,
        "_blank"
      );
      return;
    }

    const icsData = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Sambath ChanThorng Wedding//EN",
      "BEGIN:VEVENT",
      `UID:${formatCalDate(start)}-st-wedding`,
      `DTSTAMP:${formatCalDate(new Date())}`,
      `DTSTART:${formatCalDate(start)}`,
      `DTEND:${formatCalDate(end)}`,
      `SUMMARY:${title}`,
      `LOCATION:${location}`,
      `DESCRIPTION:${wedding.venue.mapsUrl}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([icsData], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wedding-invitation.ics";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section ref={venueRef} className="chapter venue" id="venue">
      <SectionEdges />
      <span className="kicker" style={{ color: "var(--foil)", display: "block" }}>
        {t.venueKicker}
      </span>

      <div id="angkor">
        <Crest className="venue__crest" />
        <svg className="venue__pin" viewBox="0 0 40 52" fill="none" aria-hidden="true">
          <path d="M20 50 C20 50 4 31 4 19 A16 16 0 0 1 36 19 C36 31 20 50 20 50 Z" stroke="url(#g-foil)" strokeWidth="1.4" />
          <path d="M20 9 C24 14 24 22 20 27 C16 22 16 14 20 9 Z" fill="url(#g-foil)" />
        </svg>
      </div>

      <div className="venue__name foil">{wedding.venue.name[lang]}</div>
      <div className="venue__meta">{wedding.venue.address[lang]}</div>
      {wedding.venue.note[lang] && <div className="venue__meta">{wedding.venue.note[lang]}</div>}

      <div className="venue__when">
        <div className="caps" style={{ color: "var(--foil-hi)" }}>{dateObj.weekday}</div>
        <div>{dateObj.date}</div>
        <div>{dateObj.time}</div>
        {wedding.dateIsPlaceholder && <div className="tbc">{t.dateTbc}</div>}
      </div>

      {/* Stylized vector map card */}
      <figure className="paper venue__card" id="venue-card">
        <figcaption className="caps">{t.mapKicker}</figcaption>
        <div id="line-map">
          <svg className="linemap" viewBox="0 0 580 540" role="img" aria-label="Map to the wedding house">
            <g fill="none" stroke="var(--paper-line)" strokeWidth="50">
              {ROADS.map((d) => <path key={d} d={d} />)}
            </g>
            <g fill="none" stroke="var(--paper)" strokeWidth="45">
              {ROADS.map((d) => <path key={d} d={d} />)}
            </g>
            <circle cx="285" cy="340" r="40" fill="var(--paper)" stroke="var(--paper-line)" strokeWidth="2.5" />
            <circle cx="285" cy="340" r="17" fill="var(--paper-line)" />
            <path className="lm-route" d={ROUTE} fill="none" stroke="var(--paper-ink)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="522" cy="340" r="10" fill="var(--paper-ink)" />
            <Building x={218} y={194} />
            <Building x={392} y={408} />
            <g className="lm-compass" transform="translate(470 110)" fill="var(--paper-line)">
              <circle r="30" fill="none" stroke="var(--paper-line)" strokeWidth="2.5" />
              <path d="M0 -26L6 -6L26 0L6 6L0 26L-6 6L-26 0L-6 -6Z" />
              <text y="-46" textAnchor="middle" dominantBaseline="central">{lang === "km" ? "ជើង" : "N"}</text>
            </g>
            <g className="lm-labels" fill="var(--paper-ink)">
              {LABELS.map((item) => (
                <text
                  key={item.en}
                  className={lang === "km" ? "lm-t" : "lm-t lm-t--latin"}
                  fontSize={item.s}
                  textAnchor="middle"
                  dominantBaseline="central"
                  transform={`translate(${item.x} ${item.y}) rotate(${item.r || 0})`}
                >
                  {item[lang]}
                </text>
              ))}
            </g>
            <g className="lm-house" transform="translate(62 212)">
              <circle className="lm-pulse" cy="-4" r="34" fill="none" stroke="var(--paper-line)" strokeWidth="3" />
              <path d="M-24 -2L0 -26L24 -2V20H-24Z" fill="var(--paper-ink)" />
              <path d="M-7 20V6H7V20Z" fill="var(--paper)" />
              <text y="46" textAnchor="middle" fill="var(--paper-ink)" className="lm-label">{t.houseLabel}</text>
            </g>
          </svg>
        </div>
      </figure>

      {/* Host contact numbers */}
      {wedding.contacts.length > 0 && (
        <div className="venue__contacts">
          <div className="caps">{t.contactTitle}</div>
          <div className="venue__tels" id="venue-tels">
            {wedding.contacts.map((c, i) => (
              <a key={i} className="btn tel" href={`tel:${c.tel}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z" />
                </svg>
                <span>{c.label}</span>
              </a>
            ))}
          </div>
        </div>
      )}

      <div ref={mapRef} className="venue__map">
        {isTracking && (
          <Suspense fallback={<div className="live live--wait">{t.trackFinding}</div>}>
            <LiveRoute venue={wedding.venue} t={t} lang={lang} />
          </Suspense>
        )}
        <iframe
          hidden={isTracking}
          id="venue-map"
          title="Google Map"
          src={`https://maps.google.com/maps?q=${wedding.venue.lat},${wedding.venue.lng}&z=15&hl=${lang}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        ></iframe>
      </div>

      <div className="venue__actions">
        <button className="share share--route" id="track-btn" type="button" onClick={handleTrack} aria-pressed={isTracking}>
          <i>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="6.5" />
              <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            </svg>
          </i>
          <span>
            <small>{isTracking ? t.trackStopSmall : t.trackRouteSmall}</small>
            <b>{isTracking ? t.trackStop : t.trackRoute}</b>
          </span>
        </button>
        <a className="share share--maps" id="map-link" href={wedding.venue.mapsUrl} target="_blank" rel="noopener noreferrer">
          <i>
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M12 22.5S4.5 14.6 4.5 9a7.5 7.5 0 0 1 15 0c0 5.6-7.5 13.5-7.5 13.5ZM12 11.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6Z" />
            </svg>
          </i>
          <span>
            <small>{t.openMapSmall}</small>
            <b>{t.openMap}</b>
          </span>
        </a>
        <button className="share share--calendar" id="ics-btn" type="button" onClick={handleAddToCalendar}>
          <i>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
              <path d="M8 2.8v4M16 2.8v4M3.5 10.2h17M12 12.8v5M9.5 15.3h5" />
            </svg>
          </i>
          <span>
            <small>{t.addCalendarSmall}</small>
            <b>{t.addCalendar}</b>
          </span>
        </button>
      </div>
    </section>
  );
}
