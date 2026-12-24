import React from "react";

/**
 * Ornaments redrawn from the printed card: the two crowned hearts,
 * the pointed-arch (ogee) frame, section edges and rose clusters.
 */

const HEART = "M0 92 C-72 42 -98 6 -98 -30 C-98 -66 -70 -88 -43 -88 C-21 -88 -6 -75 0 -56 C6 -75 21 -88 43 -88 C70 -88 98 -66 98 -30 C98 6 72 42 0 92 Z";
const OGEE = "M0 1 V.26 C0 .19 .03 .155 .12 .14 C.3 .11 .44 .075 .5 0 C.56 .075 .7 .11 .88 .14 C.97 .155 1 .19 1 .26 V1 Z";

export function OrnamentDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <clipPath id="clip-ogee" clipPathUnits="objectBoundingBox">
          <path d={OGEE} />
        </clipPath>
        <linearGradient id="g-heart" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0c33a" />
          <stop offset=".5" stopColor="#f9dc6e" />
          <stop offset="1" stopColor="#dca51f" />
        </linearGradient>
        <radialGradient id="g-heart-in" cx=".5" cy=".5" r=".6">
          <stop offset=".45" stopColor="#fffdf8" />
          <stop offset="1" stopColor="#efc3b8" />
        </radialGradient>
      </defs>
    </svg>
  );
}

function Heart({ x, tilt, letter, children }) {
  return (
    <g transform={`translate(${x} 178) rotate(${tilt})`}>
      {children}
      <path d={HEART} fill="none" stroke="#a5281f" strokeWidth="27" strokeLinejoin="round" />
      <path d={HEART} fill="url(#g-heart-in)" stroke="url(#g-heart)" strokeWidth="19" strokeLinejoin="round" />
      <path d={HEART} transform="scale(.9)" fill="none" stroke="#a5281f" strokeWidth="3" strokeLinejoin="round" />
      <text transform={`rotate(${-tilt})`} y="6" textAnchor="middle" dominantBaseline="middle" className="hearts__letter">
        {letter}
      </text>
    </g>
  );
}

export function Hearts({ wedding, className = "" }) {
  const { groom, bride } = wedding.couple;
  const gold = { fill: "url(#g-heart)", stroke: "#a5281f", strokeWidth: 4, strokeLinejoin: "round" };
  return (
    <svg className={`hearts ${className}`} viewBox="0 0 440 310" role="img" aria-label={`${groom.en} & ${bride.en}`}>
      <g {...gold}>
        <path d="M104 226 C70 210 48 222 40 244 L4 236 L22 262 L2 284 C34 292 70 290 104 270 Z" />
        <path d="M104 226 C78 218 62 236 74 262 C88 276 118 268 134 252 Z" />
        <path d="M336 226 C370 210 392 222 400 244 L436 236 L418 262 L438 284 C406 292 370 290 336 270 Z" />
        <path d="M336 226 C362 218 378 236 366 262 C352 276 322 268 306 252 Z" />
      </g>
      <Heart x={148} tilt={-13} letter={groom.initialKm}>
        <g transform="translate(-44 -92) rotate(-8)" {...gold}>
          <path d="M-34 0 L-42 -34 L-20 -18 L0 -48 L20 -18 L42 -34 L34 0 Z" />
          <circle cx="-42" cy="-36" r="5" /><circle cx="0" cy="-51" r="6" /><circle cx="42" cy="-36" r="5" />
        </g>
      </Heart>
      <Heart x={292} tilt={13} letter={bride.initialKm}>
        <g transform="translate(44 -92) rotate(8)" {...gold}>
          <path d="M-38 0 C-46 -20 -34 -32 -22 -24 C-20 -42 -8 -46 0 -56 C8 -46 20 -42 22 -24 C34 -32 46 -20 38 0 Z" />
          <circle cx="0" cy="-20" r="6" fill="#a5281f" stroke="none" />
          <circle cx="-19" cy="-11" r="4" fill="#a5281f" stroke="none" />
          <circle cx="19" cy="-11" r="4" fill="#a5281f" stroke="none" />
        </g>
      </Heart>
    </svg>
  );
}

export function HeartsLine() {
  return (
    <svg viewBox="0 0 440 310" fill="none" aria-hidden="true">
      <g stroke="url(#g-foil)" strokeWidth="6" strokeLinejoin="round">
        <path className="draw" pathLength="200" d={HEART} transform="translate(148 170) rotate(-13)" />
        <path className="draw" pathLength="200" d={HEART} transform="translate(292 170) rotate(13)" />
      </g>
    </svg>
  );
}

export function OgeeFrame({ children, className = "", ...rest }) {
  return (
    <div className={`ogee ${className}`} {...rest}>
      <div className="ogee__clip">{children}</div>
      <svg className="ogee__line" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
        <path d={OGEE} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

/** Ivory arch that dips into a crimson section from above and rises from below. */
export function SectionEdges() {
  const d = "M0 0 H1000 V8 C760 8 650 14 585 38 C545 53 515 62 500 84 C485 62 455 53 415 38 C350 14 240 8 0 8 Z";
  return ["top", "bottom"].map((side) => (
    <svg key={side} className={`edge edge--${side}`} viewBox="0 0 1000 90" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} vectorEffect="non-scaling-stroke" />
    </svg>
  ));
}

export function Roses({ className = "" }) {
  return (
    <div className={`roses ${className}`} aria-hidden="true">
      <img src="/img/deco/rose-l.webp" alt="" width="230" height="570" />
      <img src="/img/deco/rose-r.webp" alt="" width="218" height="560" />
    </div>
  );
}
