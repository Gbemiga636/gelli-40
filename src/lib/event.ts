/**
 * GELLI 40 — single source of truth for invitation copy and assets.
 * Fill in date / time / venue / location when confirmed. Leave as null until then.
 */
export const event = {
  title: "GELLI 40",
  logo: "/images/logo-gelli40.png",
  logoMark: "/images/logo-mark.png",

  introMessage: "A SPECIAL CELEBRATION AWAITS",
  tapLabel: "TAP TO OPEN",

  sectionLabel: "YOU ARE INVITED TO CELEBRATE",
  headline: "GELLI 40",
  supporting:
    "FORTY YEARS OF GRACE. A LIFETIME OF BEAUTIFUL MEMORIES.",
  announcement: "SAVE THE DATE",

  /** Set when confirmed — keep null to hide the row on the invitation. */
  date: null as string | null,
  time: null as string | null,
  venue: null as string | null,
  location: null as string | null,

  closing:
    "An extraordinary celebration awaits. We look forward to sharing this beautiful milestone with you.",

  music: {
    src: "/audio/celestial.m4a",
    title: "Celestial",
    credit: "Music: Celestial by Scott Buckley (CC BY 4.0)",
    attributionUrl: "https://www.scottbuckley.com.au/library/celestial/",
  },
} as const;

export type EventConfig = typeof event;
