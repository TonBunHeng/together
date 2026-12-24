/**
 * Every picture and video used on the page, grouped by section.
 * To swap one, replace the file in /public and keep its name.
 */

const set = (base, widths) => widths.map((w) => `${base}-${w}.webp ${w}w`).join(", ");

export const pictures = {
  hero: {
    main: "/img/hero/hero-1280.webp",
    srcSet: set("/img/hero/hero", [640, 1280, 2000]),
    alt: "Hean Sambath and Ton ChanThorng at Angkor Wat"
  },
  words: {
    main: "/img/words/words-1280.webp",
    srcSet: set("/img/words/words", [640, 1280]),
    alt: "The couple in traditional pink silk"
  },
  couple: {
    main: "/img/couple/couple-1280.webp",
    srcSet: set("/img/couple/couple", [640, 1280]),
    alt: "The couple in green and gold beside the water"
  },
  // Full-screen picture guests tap to send hearts
  wish: {
    wide: set("/img/wish/wish", [1280, 2400]),
    tall: "/img/wish/wish-m-1280.webp",
    srcSetTall: set("/img/wish/wish-m", [640, 1280]),
    alt: "The couple reaching out to welcome you"
  },
  finale: {
    main: "/img/finale/finale-640.webp",
    srcSet: set("/img/finale/finale", [640, 1280]),
    alt: "The groom lifting the bride with her bouquet"
  },
  film: {
    poster: (id) => `/img/film/${id}.webp`,
    loop: (id) => `/video/${id}-loop.mp4`,
    full: (id) => `/video/${id}.mp4`
  },
  // The little couple on the wish box. The waving arms are separate so they can move
  kids: {
    wave: "/img/kids/wave.webp",
    waveArmBoy: "/img/kids/wave-arm-boy.webp",
    waveArmGirl: "/img/kids/wave-arm-girl.webp",
    greet: "/img/kids/greet.webp"
  },
  gallery: {
    folder: "/img/gallery",
    configUrl: "/img/gallery/gallery.json"
  }
};
