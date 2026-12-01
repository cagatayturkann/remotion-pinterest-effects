// YOUR THEME — the only file you need to edit to make every effect match your brand.
// Colours, fonts and the name/handle some cards show. Every card reads from here.
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadManrope } from "@remotion/google-fonts/Manrope";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

// Fonts: any Google Font works (https://www.remotion.dev/docs/google-fonts).
// latin-ext carries Turkish / Central European glyphs (ç ğ ı İ ö ş ü).
const display = loadManrope("normal", { weights: ["700", "800"], subsets: ["latin", "latin-ext"] });
const text = loadInter("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin", "latin-ext"] });
const mono = loadMono("normal", { weights: ["500", "700"], subsets: ["latin", "latin-ext"] });

export const font = {
  display: `${display.fontFamily}, ${text.fontFamily}, sans-serif`,
  text: `${text.fontFamily}, sans-serif`,
  mono: `${mono.fontFamily}, ui-monospace, monospace`,
};

// Colours. `accent` is the one to change first.
export const LOOK = {
  dark: true, // set false for a light palette (then use light bg / dark ink)
  bg: ["#171a21", "#111318", "#0b0c10"] as [string, string, string], // background gradient, top → bottom
  light: "#7d8aa0", // soft glow behind the scene
  surface: "#1B1E25", // cards, panels
  surface2: "#232731",
  line: "rgba(242,244,247,0.10)", // borders
  ink: "#F2F4F7", // main text
  ink2: "#A3A9B4", // secondary text
  ink3: "#5D636E", // muted text
  accent: "#00F9F8", // highlight colour
  accent2: "#8C97AA",
  onAccent: "#040D12", // text on top of the accent colour
  shadow: "#000000",
};

// Name / handle shown by cards that sign the frame (e.g. a profile row).
export const BRAND = {
  name: "yourhandle", // wordmark text
  short: "Your Name", // a person or channel name
  url: "yoursite.com",
  motto: "",
  accent: LOOK.accent,
  ink: "#111318", // dark brand colour
  paper: "#F2F4F7", // light brand colour
  slate: "#A3A9B4",
};
