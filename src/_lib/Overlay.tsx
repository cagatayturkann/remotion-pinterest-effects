// Shared base for our on-screen overlay cards (2026-11-05; ideas from Ömer Göçmen's overlay layer, MIT, no code taken):
// a card that sits ON TOP of footage instead of filling the frame. Every overlay card takes the same background props:
//   media      public/ path of an image or clip (.mp4/.mov/.webm play muted from mediaFrom seconds); '' = our drawn
//              screen (an app window with a sidebar, cards and a button), so the card renders without any file
//   mediaFrom  seconds into the clip
//   dim        0–1 darkening over the media so the overlay reads
//   skin       panel look: 'cam' (frosted glass), 'blok' (accent fill), 'cizgi' (dark with accent outline),
//              'kagit' (paper page with an accent rule) — colours always from the channel (KANAL_LOOK)
// The background gets a slow push for the whole card, so the frame never freezes (still-check gate).
// Region overlays (frame, spotlight, marker, arrow, cursor) take x / y / w / h in % of the canvas; the defaults point
// at the drawn screen's button (BACKDROP_SPOT), which sits at the same % in both orientations.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from 'remotion';
import { EASE, FONT, mix, ramp } from '../_fixtures/Polish';
import { alpha, type, type Look } from '../_fixtures/Look';
import { KANAL_LOOK, useKit, type Kit } from '../_kit/Kit';

export type Skin = 'cam' | 'blok' | 'cizgi' | 'kagit';
export type Pos = 'orta' | 'ust' | 'alt' | 'sol-ust' | 'sag-ust' | 'sol-alt' | 'sag-alt';
export type OverlayBg = { media: string; mediaFrom: number; dim: number; skin: Skin; /** background push over the card (0.05 = 5 %); 0 = still (the media is a finished edit) */ push?: number };
export const OVERLAY_BG: OverlayBg = { media: '', mediaFrom: 0, dim: 0.2, skin: 'cam' };

/** The drawn screen's button in % of the canvas: default target of the region overlays. */
export const BACKDROP_SPOT = { x: 62, y: 24, w: 24, h: 6 };

type K = Omit<Look, 'name'>;
export const useOv = (): Kit & { K: K } => {
  const kit = useKit();
  return { ...kit, K: KANAL_LOOK[kit.kanal === 'orijinal' ? 'kisisel' : kit.kanal] };
};

/** In/out envelope of an overlay: 0 → 1 over 10 frames, back to 0 over the last 8. */
export const life = (f: number, dur: number) => Math.min(ramp(f, 0, 10, EASE.snappy), 1 - ramp(f, dur - 8, 8, EASE.exit));

export const isClip = (src: string) => /\.(mp4|mov|webm|m4v)$/i.test(src);

/** The media (or drawn screen) full-bleed, with the push and the dim; children sit in the same pushed space. */
export const OverlayStage: React.FC<{ bg: OverlayBg; dur: number; f: number; children: React.ReactNode }> = ({ bg, dur, f, children }) => {
  const { K, kanal } = useOv();
  const push = mix(1, 1 + (bg.push ?? 0.05), ramp(f, 0, dur, EASE.linear));
  const fill: React.CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' };
  return (
    <AbsoluteFill lang={langOf(kanal)} style={{ overflow: 'hidden', background: K.bg[2], fontFamily: FONT.sans }}>
      <AbsoluteFill style={{ transform: `scale(${push.toFixed(4)})` }}>
        {bg.media
          ? isClip(bg.media)
            ? <OffthreadVideo src={staticFile(bg.media)} trimBefore={Math.round(bg.mediaFrom * 30)} muted style={fill} />
            : <Img src={staticFile(bg.media)} style={fill} />
          : <Backdrop />}
        {/* the drawn screen of a light channel stays light: a third of the dim */}
        <AbsoluteFill style={{ background: `rgba(0,0,0,${bg.media || K.dark ? bg.dim : bg.dim / 3})` }} />
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Our drawn stand-in for a screen recording: an app window in the channel colours, laid out in % of the canvas. */
export const Backdrop: React.FC = () => {
  const { K, v } = useOv();
  const bar = (w: number, op = 1): React.CSSProperties => ({ height: v ? 16 : 12, width: `${w}%`, borderRadius: 8, background: alpha(K.ink, 0.16 * op) });
  const b = BACKDROP_SPOT;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${K.bg[0]}, ${K.bg[2]})` }}>
      <div style={{ position: 'absolute', left: '6%', top: '10%', width: '88%', height: '80%', borderRadius: v ? 28 : 22, background: K.surface, border: `2px solid ${K.line}`, overflow: 'hidden', boxShadow: `0 30px 80px ${alpha(K.shadow, 0.45)}` }}>
        <div style={{ height: v ? 64 : 48, background: K.surface2, display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 24 }}>
          {['#ff5f57', '#febc2e', '#28c840'].map((c) => <i key={c} style={{ width: v ? 18 : 14, height: v ? 18 : 14, borderRadius: '50%', background: c, opacity: 0.8 }} />)}
        </div>
        {/* sidebar */}
        <div style={{ position: 'absolute', left: 0, top: v ? 64 : 48, bottom: 0, width: '22%', background: alpha(K.ink, 0.03), borderRight: `2px solid ${K.line}`, padding: '4% 3%', display: 'flex', flexDirection: 'column', gap: v ? 30 : 22 }}>
          {[70, 52, 80, 46, 64, 58].map((w, i) => <div key={i} style={bar(w, i === 1 ? 2.2 : 1)} />)}
        </div>
      </div>
      {/* main column, positioned on the canvas so the button lands on BACKDROP_SPOT */}
      <div style={{ position: 'absolute', left: '30%', top: '16%', ...bar(100, 2.4), width: '30%', height: v ? 34 : 26 }} />
      <div style={{ position: 'absolute', left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%`, borderRadius: v ? 18 : 14, background: alpha(K.accent, 0.85), display: 'flex', alignItems: 'center', justifyContent: 'center', ...type(v ? 34 : 26, 760), color: K.onAccent }}>Yayınla</div>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: `${30 + i * 19.5}%`, top: '36%', width: '17.5%', height: '26%', borderRadius: v ? 20 : 16, background: K.surface2, border: `2px solid ${K.line}`, padding: '1.6%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: v ? 20 : 14 }}>
          <div style={{ height: '45%', borderRadius: 10, background: alpha(i === 0 ? K.accent : K.ink, i === 0 ? 0.25 : 0.08) }} />
          <div style={bar(80, 1.4)} />
          <div style={bar(55)} />
        </div>
      ))}
      {[90, 76, 84, 60].map((w, i) => <div key={i} style={{ position: 'absolute', top: `${68 + i * 4.5}%`, ...bar(w * 0.585), left: '30%' }} />)}
    </AbsoluteFill>
  );
};

/** Panel look for a skin, in the channel's colours. s scales radius and padding. */
export const panelStyle = (skin: Skin, K: K, s = 1): React.CSSProperties => {
  const pad = `${18 * s}px ${30 * s}px`;
  switch (skin) {
    case 'blok':
      return { background: K.accent, color: K.onAccent, borderRadius: 8 * s, padding: pad, boxShadow: `0 ${18 * s}px ${50 * s}px ${alpha(K.shadow, 0.4)}` };
    case 'cizgi':
      return { background: alpha(K.dark ? K.bg[2] : '#ffffff', 0.92), color: K.ink, border: `${3 * s}px solid ${K.accent}`, borderRadius: 10 * s, padding: pad };
    case 'kagit':
      return { background: K.dark ? K.ink : '#ffffff', color: K.dark ? K.bg[2] : K.ink, borderTop: `${6 * s}px solid ${K.accent}`, borderRadius: 4 * s, padding: pad, boxShadow: `0 ${18 * s}px ${50 * s}px ${alpha(K.shadow, 0.35)}` };
    default:
      return {
        background: alpha(K.dark ? K.surface : '#ffffff', K.dark ? 0.55 : 0.7), backdropFilter: `blur(${18 * s}px)`, color: K.ink,
        border: `${1.5 * s}px solid ${alpha(K.dark ? '#ffffff' : K.ink, 0.22)}`, borderRadius: 22 * s, padding: pad, boxShadow: `0 ${18 * s}px ${50 * s}px ${alpha(K.shadow, 0.3)}`,
      };
  }
};

/** Accent colour readable on the skin (the blok panel is the accent itself). */
export const skinAccent = (skin: Skin, K: K) => (skin === 'blok' ? K.onAccent : skin === 'kagit' && K.dark ? K.bg[2] : K.accent);

/** Places children at a named spot inside the safe area; p = life envelope (fade + rise). */
export const Placed: React.FC<{ pos: Pos; p: number; children: React.ReactNode; maxW?: number }> = ({ pos, p, children, maxW }) => {
  const { safe, W } = useOv();
  const s: React.CSSProperties = { position: 'absolute', display: 'flex', opacity: p, transform: `translateY(${(1 - p) * 26}px)` };
  const row = (top?: number, bottom?: number): React.CSSProperties => ({ ...s, left: safe.l, right: safe.r, top, bottom, justifyContent: 'center' });
  const box = maxW ?? W - safe.l - safe.r;
  const st: React.CSSProperties =
    pos === 'orta' ? { ...s, inset: 0, alignItems: 'center', justifyContent: 'center' }
      : pos === 'ust' ? row(safe.t)
        : pos === 'alt' ? row(undefined, safe.b)
          : pos === 'sol-ust' ? { ...s, left: safe.l, top: safe.t }
            : pos === 'sag-ust' ? { ...s, right: safe.r, top: safe.t }
              : pos === 'sol-alt' ? { ...s, left: safe.l, bottom: safe.b }
                : { ...s, right: safe.r, bottom: safe.b };
  return <div style={st}><div style={{ maxWidth: box }}>{children}</div></div>;
};

/** A region in % of the canvas, as pixel left/top/width/height. */
export const regionPx = (r: { x: number; y: number; w: number; h: number }, W: number, H: number) => ({
  left: (r.x / 100) * W, top: (r.y / 100) * H, width: (r.w / 100) * W, height: (r.h / 100) * H,
});

/** Turkish number formatting with a fixed number of decimals. */
// on-screen language of a look: 'pb' is English, the rest Turkish (uppercase İ/ı and decimal commas follow it)
export const langOf = (kanal?: string) => (kanal === 'pb' ? 'en' : 'tr');
export const trNum = (n: number, dec = 0, kanal?: string) => n.toLocaleString(kanal === 'pb' ? 'en-US' : 'tr-TR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
