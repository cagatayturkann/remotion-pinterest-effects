// poster-light — original card (2026-11-02), not from video-shotcraft. Idea from a reference frame the
// found on Pinterest (a motion template ad): a collage of coloured paper cards, a ticket and a barcode card piled
// on a dark table, hard window-blind light falling across them in slanted stripes. Here the cards drop onto the table
// one by one, the striped light drifts slowly over the pile. Pass `image` (public/ path) for a photo card in the pile.
// Use it for an archive / document moment, an event or launch date, a title card with texture.
//
// Timeline (30 fps, 150 f):
//   0–16     the room light comes up
//   8–60     cards drop in, 9 f apart, settling with a small turn
//   …–150    blind stripes drift across the pile, light breathes
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { mixHex, useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const POSTER_LIGHT_DURATION = 150;

// big title on the main poster, date, the ticket word, a small note line, optional photo card (public/ path)
export type PosterLightProps = { title: string; date: string; tag: string; note: string; image: string };
export const POSTER_LIGHT_DEFAULTS: PosterLightProps = { title: 'MERHABA!', date: '02.11.2026', tag: 'ARŞİV', note: 'Bugün · İstanbul', image: '' };

export const PosterLight: React.FC<Partial<PosterLightProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(POSTER_LIGHT_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#E8542B' : brand.accent;
  const INK = own ? '#0B0D0F' : brand.ink;
  const PAPER = own ? '#F1ECE4' : brand.paper;
  const DARK = mixHex(ACC, '#000000', 0.55);

  // the pile is laid out on a 1000×1000 box, scaled to the canvas
  const K = Math.min(W / (v ? 1050 : 1250), H / 1080);
  const ox = (W - 1000 * K) / 2, oy = (H - 1000 * K) / 2;
  const room = ramp(frame, 0, 16, EASE.out);
  const drift = (frame / 150) * 160;

  const card = (i: number, x: number, y: number, w: number, h: number, rot: number, body: React.ReactNode, bg: string) => {
    const a = ramp(frame, 8 + i * 9, 18, EASE.snappy);
    return (
      <div key={i} style={{
        position: 'absolute', left: x, top: y, width: w, height: h, background: bg, overflow: 'hidden', borderRadius: 4,
        boxShadow: `0 ${18 * a}px ${40 * a}px ${alpha('#000000', 0.55)}, 0 1px 0 ${alpha('#FFFFFF', 0.1)} inset`,
        opacity: a, transform: `translate(${((1 - a) * 40).toFixed(2)}px, ${((1 - a) * -120).toFixed(2)}px) rotate(${(rot + (1 - a) * 14).toFixed(2)}deg) scale(${(1.08 - 0.08 * a).toFixed(4)})`,
      }}>{body}</div>
    );
  };
  const bars = Array.from({ length: 22 }, (_, i) => [3, 1, 2, 1, 4, 1, 2][i % 7]);

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 45% 45%, ${alpha(mixHex(ACC, '#FFFFFF', 0.4), 0.18 * room)} 0%, transparent 60%)` }} />
      <div style={{ position: 'absolute', left: ox, top: oy, width: 1000, height: 1000, transformOrigin: '0 0', transform: `scale(${K.toFixed(4)})` }}>
        {/* emblem card */}
        {card(0, 120, 130, 290, 210, -5, (
          <svg width="100%" height="100%" viewBox="0 0 290 210"><circle cx={70} cy={70} r={34} fill="none" stroke={alpha(PAPER, 0.85)} strokeWidth={5} /><path d="M52 70h36M70 52v36" stroke={alpha(PAPER, 0.85)} strokeWidth={5} /><rect x={30} y={150} width={180} height={10} fill={alpha(PAPER, 0.5)} /></svg>
        ), ACC)}
        {/* main poster */}
        {card(1, 330, 230, 420, 540, -2, (
          <div style={{ position: 'absolute', inset: 0, padding: 30, boxSizing: 'border-box', color: PAPER }}>
            <div style={{ ...type(22, 700), letterSpacing: '0.2em', opacity: 0.85 }}>{P.date}</div>
            <div style={{ position: 'absolute', left: 30, right: 30, top: 90, bottom: 140, border: `2px solid ${alpha(PAPER, 0.5)}`, backgroundImage: `repeating-linear-gradient(0deg, ${alpha(PAPER, 0.12)} 0 2px, transparent 2px 26px)` }} />
            <div style={{ position: 'absolute', left: 30, right: 30, bottom: 40, ...type(64, 900), lineHeight: 0.95, letterSpacing: '-0.02em' }}>{P.title}</div>
          </div>
        ), ACC)}
        {/* ticket */}
        {card(2, 60, 470, 330, 140, -7, (
          <div style={{ position: 'absolute', inset: 0, padding: '18px 24px', boxSizing: 'border-box', color: INK }}>
            <div style={{ ...type(18, 700), letterSpacing: '0.16em', opacity: 0.7 }}>{P.date} · {P.note}</div>
            <div style={{ ...type(58, 900), letterSpacing: '0.02em', marginTop: 8 }}>{P.tag}</div>
            <div style={{ position: 'absolute', right: 70, top: 0, bottom: 0, borderLeft: `3px dashed ${alpha(INK, 0.35)}` }} />
          </div>
        ), PAPER)}
        {/* barcode card */}
        {card(3, 690, 360, 230, 330, 4, (
          <div style={{ position: 'absolute', inset: 0, padding: 24, boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', gap: 3, height: 150, alignItems: 'stretch' }}>{bars.map((b, i) => <div key={i} style={{ width: b * 2.2, background: alpha(PAPER, 0.85) }} />)}</div>
            <div style={{ ...type(18, 600), color: alpha(PAPER, 0.7), letterSpacing: '0.2em', marginTop: 20 }}>NO. 0211</div>
            <div style={{ height: 8, width: '80%', background: alpha(PAPER, 0.3), marginTop: 22 }} /><div style={{ height: 8, width: '55%', background: alpha(PAPER, 0.2), marginTop: 12 }} />
          </div>
        ), '#16181B')}
        {/* photo / small card */}
        {card(4, 520, 760, 260, 180, 3, P.image
          ? <Img src={staticFile(P.image)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, ${DARK} 0%, ${ACC} 100%)` }}><div style={{ position: 'absolute', left: 20, bottom: 18, ...type(22, 800), color: PAPER, letterSpacing: '0.1em' }}>{P.note}</div></div>,
        DARK)}
      </div>

      {/* window-blind light: warm stripes over the pile, shadow between them, only inside the window's patch */}
      <AbsoluteFill style={{
        mixBlendMode: 'overlay', opacity: room,
        backgroundImage: `repeating-linear-gradient(115deg, ${alpha('#FFE8C8', 0.75)} 0 ${46}px, ${alpha('#000000', 0.55)} ${54}px ${92}px, ${alpha('#FFE8C8', 0.75)} ${100}px)`,
        backgroundPosition: `${drift.toFixed(1)}px 0`,
        WebkitMaskImage: 'radial-gradient(ellipse 55% 45% at 50% 48%, black 30%, transparent 75%)', maskImage: 'radial-gradient(ellipse 55% 45% at 50% 48%, black 30%, transparent 75%)',
      }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 48%, transparent 35%, ${alpha('#000000', 0.8)} 85%)` }} />
    </AbsoluteFill>
  );
};
