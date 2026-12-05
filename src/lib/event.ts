/**
 * GELLI 40 — single source of truth for Save-the-Date copy and assets.
 */
export const event = {
  title: "GELLI 40",
  logo: "/images/logo-gelli40.png",
  logoMark: "/images/logo-gelli40.png",

  introMessage: "A SPECIAL CELEBRATION AWAITS",
  tapLabel: "TAP TO OPEN",

  sectionLabel: "SAVE THE DATE",
  headline: "GELLI 40",
  supporting: "Forty years of grace",
  announcement: "SAVE THE DATE",

  date: "March 20th, 2027",
  time: null as string | null,
  venue: "Allen Park",
  location: "Michigan",

  closing: "An extraordinary celebration awaits.",

  music: {
    src: "/audio/its-like-that.m4a",
    title: "It's Like That",
    credit: "Music: It's Like That — Mariah Carey, Jermaine Dupri, Fatman Scoop",
    attributionUrl: "https://youtu.be/0aZnIrhNVtQ",
  },
} as const;

export type EventConfig = typeof event;
