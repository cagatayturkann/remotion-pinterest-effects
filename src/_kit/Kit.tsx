// Shotcraft kit: what turns a demo into a reusable shot. A card reads its canvas size, look, brand and fonts from
// here instead of hard-coding 1920×1080 and its own palette, so the same card renders horizontal (1920×1080) or
// vertical (1080×1920). Every card in this package uses the look "kisisel", which comes from src/theme.ts; the other
// looks below are kept only because some cards still name them.
// Usage: <ShotKit kanal="kisisel" dur={D}><Card {...props} /></ShotKit>; inside a card: const { W, H, v } = useKit().
import React, { createContext, useContext } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { loadFont as loadMontserrat } from '@remotion/google-fonts/Montserrat';
import { loadFont as loadGeist } from '@remotion/google-fonts/Geist';
import { loadFont as loadGeistMono } from '@remotion/google-fonts/GeistMono';
import { font, LOOK } from '../theme';
import { LOOKS, type Look, type LookName } from '../_fixtures/Look';

import { type BrandInfo, type Kanal, KANAL_BRAND, KANALLAR } from './brand';
export { type BrandInfo, type Kanal, KANAL_BRAND, KANALLAR };

const montserrat = loadMontserrat('normal', { weights: ['500', '600', '700', '800', '900'], subsets: ['latin', 'latin-ext'] }).fontFamily;

// One look per channel. A card asks for its demo look by name (useLook('paper')); outside "orijinal" every name
// resolves to the channel's look, so light demo looks turn dark on the dark channels and the other way round.
export const KANAL_LOOK: Record<Exclude<Kanal, 'orijinal'>, Omit<Look, 'name'>> = {
  // the look every card uses in this package: edit src/theme.ts
  kisisel: LOOK,
  pb: {
    dark: true, bg: ['#13233a', '#0E1A2B', '#0A121E'], light: '#3d5f8f',
    surface: '#132238', surface2: '#1C3150', line: 'rgba(243,239,230,0.12)',
    ink: '#F3EFE6', ink2: '#A9B3C2', ink3: '#6E7A8C', accent: '#FF7A3D', accent2: '#C9BC9C', onAccent: '#0A121E', shadow: '#02060c',
  },
  // a product's own look; ProductPromo fills it from the plan's theme (setUrun) before any card renders
  urun: {
    dark: true, bg: ['#171a21', '#111318', '#0b0c10'], light: '#7d8aa0',
    surface: '#1B1E25', surface2: '#232731', line: 'rgba(242,244,247,0.10)',
    ink: '#F2F4F7', ink2: '#A3A9B4', ink3: '#5D636E', accent: '#C8F04A', accent2: '#8C97AA', onAccent: '#141A05', shadow: '#000000',
  },
  // glass kit (src/glasskit/kit.tsx G): petrol ground with a teal pool below, 45 % glass surfaces (rgba: the colour helpers
  // read rgba too), cyan #00F9F8 accent, soft cyan #8FEAEA second accent; big numbers stay orange in the kit's own scenes
  glass: {
    dark: true, bg: ['#06151a', '#040D12', '#03363B'], light: '#0E4A50',
    surface: 'rgba(46,46,48,0.45)', surface2: 'rgba(255,255,255,0.06)', line: 'rgba(255,255,255,0.10)',
    ink: '#F3F3F1', ink2: '#A9B4B4', ink3: '#5E6A6C', accent: '#00F9F8', accent2: '#8FEAEA', onAccent: '#04131A', shadow: '#000000',
  },
  kb: {
    dark: false, bg: ['#f3f5f6', '#eef1f3', '#e1e6e9'], light: '#ffffff',
    surface: '#f6f3ec', surface2: '#e8ecef', line: 'rgba(21,23,26,0.12)',
    ink: '#15171a', ink2: '#5e646b', ink3: '#9aa0a6', accent: '#ff5a1f', accent2: '#c9cfd4', onAccent: '#ffffff', shadow: '#1a1d21',
  },
};


// Font stacks the cards read through CSS variables (Polish FONT, Look SERIF, Brand font fall back to the demo fonts).
const KANAL_FONTS: Record<Exclude<Kanal, 'orijinal'>, { sans: string; display: string; serif: string; mono: string }> = {
  kisisel: { sans: font.text, display: font.display, serif: font.display, mono: font.mono },
  pb: { sans: font.text, display: font.display, serif: font.display, mono: font.mono },
  kb: { sans: `${montserrat}, sans-serif`, display: `${montserrat}, sans-serif`, serif: `${montserrat}, sans-serif`, mono: font.mono },
  urun: { sans: font.text, display: font.display, serif: font.display, mono: font.mono },
  glass: { sans: 'var(--gk-sans)', display: 'var(--gk-sans)', serif: 'var(--gk-sans)', mono: 'var(--gk-mono)' },
};

// Geist loads only when a glass card renders (one call per render process)
let geist: { sans: string; mono: string } | null = null;
const glassFonts = () => (geist ??= {
  sans: `${loadGeist('normal', { weights: ['400', '500', '600', '700'], subsets: ['latin', 'latin-ext'] }).fontFamily}, sans-serif`,
  mono: `${loadGeistMono('normal', { weights: ['500'], subsets: ['latin', 'latin-ext'] }).fontFamily}, monospace`,
});

/** The channel's font stacks (for code that sets font-family itself, e.g. the vendored cinetic scenes). */
export const kanalFonts = (kanal: Kanal) => KANAL_FONTS[kanal === 'orijinal' ? 'kisisel' : kanal];

/** Sets the 'urun' (product) look, fonts and brand. Called by a product film before its cards render; one render
 *  process renders one film, so the module state is the same for every frame of it. */
export const setUrun = (u: { look?: Partial<Omit<Look, 'name'>>; fonts?: Partial<(typeof KANAL_FONTS)['urun']>; brand?: Partial<BrandInfo> }) => {
  Object.assign(KANAL_LOOK.urun, u.look);
  Object.assign(KANAL_FONTS.urun, u.fonts);
  Object.assign(KANAL_BRAND.urun, u.brand);
};

type KitCtx = { kanal?: Kanal; W?: number; H?: number; dur?: number };
const Ctx = createContext<KitCtx>({});

/** Sets the channel (and optionally the canvas size and the card's own duration) for every card inside. */
export const ShotKit: React.FC<KitCtx & { children: React.ReactNode }> = ({ kanal = 'orijinal', W, H, dur, children }) => {
  const f = kanal === 'orijinal' ? null : KANAL_FONTS[kanal];
  const g = kanal === 'glass' ? glassFonts() : null;
  const vars = f ? ({ '--sc-sans': f.sans, '--sc-display': f.display, '--sc-serif': f.serif, '--sc-mono': f.mono, ...(g ? { '--gk-sans': g.sans, '--gk-mono': g.mono } : {}) } as React.CSSProperties) : {};
  return (
    <Ctx.Provider value={{ kanal, W, H, dur }}>
      <AbsoluteFill style={vars}>{children}</AbsoluteFill>
    </Ctx.Provider>
  );
};

export type Kit = {
  kanal: Kanal;
  W: number;
  H: number;
  v: boolean; // vertical canvas
  dur?: number;
  /** area clear of platform UI: vertical = Reels/Shorts (top bar, caption + buttons), horizontal = a plain margin */
  safe: { t: number; b: number; l: number; r: number };
  /** pick a value by orientation */
  o: <T>(horizontal: T, vertical: T) => T;
};

export const useKit = (): Kit => {
  const { width, height } = useVideoConfig();
  const c = useContext(Ctx);
  const W = c.W ?? width, H = c.H ?? height;
  const v = H > W;
  const safe = v ? { t: 250, b: 420, l: 72, r: 150 } : { t: 64, b: 64, l: 96, r: 96 };
  return { kanal: c.kanal ?? 'orijinal', W, H, v, dur: c.dur, safe, o: (h, vv) => (v ? vv : h) };
};

/** The card's demo look in "orijinal", otherwise the channel's look (keeps the requested name). */
export const lookFor = (kanal: Kanal, name: LookName): Look => (kanal === 'orijinal' ? LOOKS[name] : { name, ...KANAL_LOOK[kanal] });
export const useLook = (name: LookName): Look => lookFor(useKit().kanal, name);
export const useBrand = (): BrandInfo => KANAL_BRAND[useKit().kanal];

/**
 * Virtual canvas for cards drawn around a centre: the card lays out on a canvas `h` wide (horizontal) or `v` wide
 * (vertical), with the height following the real aspect, and the result is scaled to the real canvas. A card whose
 * content needs ~1300 px of width uses v={1300} and positions things from W/2, H/2 (useKit inside sees the virtual
 * size), so the same code fills 1920×1080 and 1080×1920 without cropping.
 */
export const Reframe: React.FC<{ h?: number; v?: number; children: React.ReactNode }> = ({ h = 1920, v: vw = 1080, children }) => {
  const c = useContext(Ctx);
  const { W, H, v } = useKit();
  const target = v ? vw : h;
  if (Math.abs(target - W) < 0.5) return <>{children}</>;
  const k = W / target;
  return (
    <Ctx.Provider value={{ ...c, W: target, H: H / k }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: target, height: H / k, transform: `scale(${k})`, transformOrigin: '0 0', overflow: 'hidden' }}>
        {children}
      </div>
    </Ctx.Provider>
  );
};

/**
 * Fit a 1920×1080 design into any canvas: the design box [x0..x1]×[y0..y1] (the part that must stay visible) is
 * scaled to fit and centred; children keep their 1920×1080 coordinates (useKit inside reports 1920×1080). Use it for
 * scenes laid out on fixed coordinates (charts, diagrams); full-bleed backgrounds go outside, on the real canvas.
 * Passes children through untouched on a 1920×1080 canvas.
 */
export const Fit: React.FC<{ x0?: number; x1?: number; y0?: number; y1?: number; children: React.ReactNode }> = ({ x0 = 0, x1 = 1920, y0 = 0, y1 = 1080, children }) => {
  const c = useContext(Ctx);
  const { W, H } = useKit();
  if (W === 1920 && H === 1080) return <>{children}</>;
  const k = Math.min(W / (x1 - x0), H / (y1 - y0));
  const tx = (W - (x1 - x0) * k) / 2 - x0 * k;
  const ty = (H - (y1 - y0) * k) / 2 - y0 * k;
  return (
    <Ctx.Provider value={{ ...c, W: 1920, H: 1080 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${tx}px, ${ty}px) scale(${k})`, transformOrigin: '0 0' }}>
        {children}
      </div>
    </Ctx.Provider>
  );
};

/** Mix two #rrggbb colours (t = 0 → a, 1 → b), returns #rrggbb. */
const toInt = (c: string) => {
  const m = c.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/); // rgba surfaces (glass look) mix by their colour, alpha dropped
  return m ? (Number(m[1]) << 16) | (Number(m[2]) << 8) | Number(m[3]) : parseInt(c.replace('#', '').slice(0, 6), 16);
};
export const mixHex = (a: string, b: string, t: number) => {
  const pa = toInt(a), pb = toInt(b);
  const ch = (s: number) => Math.round((((pa >> s) & 255) * (1 - t)) + (((pb >> s) & 255) * t));
  return '#' + [16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('');
};

/** Hue (0–360) of a #rrggbb colour: for cards that derive a palette from one hue. */
export const hueOf = (hex: string) => {
  const n = parseInt(hex.replace('#', '').slice(0, 6), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (d === 0) return 0;
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
};

/** Text props: the card's defaults with the caller's values on top (undefined keeps the default). */
export const withDefaults = <T extends object>(defaults: T, p: Partial<T> | undefined): T => {
  const out = { ...defaults };
  if (p) for (const k of Object.keys(p) as (keyof T)[]) if (p[k] !== undefined) out[k] = p[k] as T[keyof T];
  return out;
};
