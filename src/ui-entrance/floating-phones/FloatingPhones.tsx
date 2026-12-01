// floating-phones — original card (2026-11-02), not from video-shotcraft. Idea from a reference frame
// found on Pinterest: a big view count over a dark planet's rim, glass phones floating at different depths
// around it, each showing a video thumbnail and the same count. Here the count climbs, the phones float up into place
// and keep drifting and turning slowly; the count on every phone climbs with the big one.
// Use it for a result: views of a video, sign-ups, downloads; the reach of a post.
//
// Built with CSS 3D (each phone a few stacked layers for its glass edge), no WebGL.
// Timeline (30 fps, 150 f):
//   0–20    planet rim and flare fade in
//   6–40    phones float up into place, 5 f apart
//   10–96   the count climbs to `value`
//   …–150   phones drift and turn, count holds
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const FLOATING_PHONES_DURATION = 150;

// the number, the word under it, how many phones (2–6), optional thumbnail image on the phones (a file in public/)
export type FloatingPhonesProps = { value: number; label: string; phones: number; image: string };
export const FLOATING_PHONES_DEFAULTS: FloatingPhonesProps = { value: 270677, label: 'İzlenme', phones: 5, image: '' };

// x, y (share of the canvas), size, base yaw (deg); largest first so they stack front to back by size
const SPOTS_V = [[0.73, 0.76, 1.3, -16], [0.28, 0.52, 1.0, 24], [0.66, 0.42, 0.72, -22], [0.27, 0.82, 0.74, 20], [0.52, 0.62, 0.55, 8], [0.88, 0.58, 0.5, -30]];
const SPOTS_H = [[0.64, 0.7, 1.2, -16], [0.24, 0.6, 0.95, 22], [0.43, 0.56, 0.62, 10], [0.82, 0.5, 0.72, -24], [0.1, 0.86, 0.6, 26], [0.92, 0.86, 0.55, -30]];

export const FloatingPhones: React.FC<Partial<FloatingPhonesProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(FLOATING_PHONES_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const INK = own ? '#050506' : brand.ink;
  const PAPER = own ? '#E6E6E8' : brand.paper;
  const TINT = own ? '#BFC3C8' : brand.accent;
  const n = Math.max(2, Math.min(6, Math.round(P.phones)));
  const spots = (v ? SPOTS_V : SPOTS_H).slice(0, n);

  const count = Math.round(P.value * ramp(frame, 10, 86, EASE.out));
  const txt = String(count);
  const NS = Math.min(v ? 190 : 170, (W * (v ? 0.8 : 0.5)) / (Math.max(4, String(P.value).length) * 0.6));
  const bgIn = ramp(frame, 0, 20, EASE.out);
  const PW0 = v ? 300 : 220; // phone width at size 1

  const phone = (sp: number[], i: number) => {
    const [px, py, k, yaw] = sp;
    const w = PW0 * k, h = w * 1.42, r = w * 0.09;
    const fin = ramp(frame, 6 + i * 5, 34, EASE.snappy);
    const drift = -frame * 0.35 * k + Math.sin(frame / 34 + i * 1.7) * 14;
    const ry = yaw + Math.sin(frame / 40 + i) * 8;
    const rx = 6 + Math.sin(frame / 47 + i * 2.3) * 5;
    const edge = alpha(PAPER, 0.55);
    return (
      <div key={i} style={{
        position: 'absolute', left: W * px - w / 2, top: H * py - h / 2 + drift + (1 - fin) * 300, width: w, height: h, opacity: fin,
        transformStyle: 'preserve-3d', transform: `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`,
      }}>
        {/* glass edge: a few layers behind the face */}
        {Array.from({ length: 6 }, (_, j) => (
          <div key={j} style={{ position: 'absolute', inset: 0, borderRadius: r, transform: `translateZ(${-(j + 1) * 3 * k}px)`, background: alpha(PAPER, 0.18), border: `1.5px solid ${edge}` }} />
        ))}
        <div style={{
          position: 'absolute', inset: 0, borderRadius: r, overflow: 'hidden', border: `2px solid ${alpha(PAPER, 0.8)}`,
          background: `linear-gradient(160deg, ${alpha(PAPER, 0.16)} 0%, ${alpha(INK, 0.92)} 40%, ${alpha(INK, 0.96)} 100%)`,
          boxShadow: `0 0 ${18 * k}px ${alpha(PAPER, 0.35)}, inset 0 0 ${14 * k}px ${alpha(PAPER, 0.12)}`,
        }}>
          <div style={{
            position: 'absolute', left: '9%', right: '9%', top: '6%', height: '32%', borderRadius: r * 0.7, overflow: 'hidden',
            background: `linear-gradient(135deg, ${alpha(TINT, 0.75)} 0%, ${alpha(PAPER, 0.25)} 55%, ${alpha(TINT, 0.35)} 100%)`,
          }}>
            {P.image && <Img src={staticFile(P.image)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
          </div>
          <div style={{ position: 'absolute', left: '12%', top: '48%', ...type(w * 0.15, 600), color: alpha(PAPER, 0.92), fontVariantNumeric: 'tabular-nums', letterSpacing: 0 }}>{txt}</div>
          <div style={{ position: 'absolute', left: '12%', top: '62%', ...type(w * 0.085, 600), color: alpha(PAPER, 0.75) }}>{P.label}</div>
        </div>
      </div>
    );
  };

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      {/* planet rim */}
      <div style={{
        position: 'absolute', left: W / 2 - W * (v ? 0.85 : 0.6), top: H * (v ? 0.56 : 0.62), width: W * (v ? 1.7 : 1.2), height: W * (v ? 1.7 : 1.2), borderRadius: '50%',
        background: `radial-gradient(circle at 50% 0%, ${alpha(PAPER, 0.1)} 0%, ${alpha(PAPER, 0.03)} 30%, transparent 60%)`,
        boxShadow: `inset 0 3px 0 ${alpha(PAPER, 0.12)}, 0 -20px 80px ${alpha(PAPER, 0.06)}`, opacity: bgIn,
      }} />
      {/* lens flare */}
      <div style={{ position: 'absolute', left: W * 0.04, top: H * (v ? 0.38 : 0.36), width: 160, height: 160, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(PAPER, 0.35)} 0%, ${alpha(PAPER, 0.08)} 45%, transparent 70%)`, opacity: bgIn * (0.8 + 0.2 * Math.sin(frame / 9)) }} />

      <AbsoluteFill style={{ perspective: 1800 }}>
        {[...spots.map((s, i) => ({ s, i }))].reverse().map(({ s, i }) => phone(s, i))}
      </AbsoluteFill>

      {/* the big count */}
      <div style={{ position: 'absolute', left: (W - NS * 0.6 * txt.length) / 2, top: H * (v ? 0.17 : 0.1), opacity: ramp(frame, 4, 14, EASE.out) }}>
        <div style={{ ...type(NS, 700), color: alpha(PAPER, 0.85), fontVariantNumeric: 'tabular-nums', letterSpacing: 0, textShadow: `0 0 40px ${alpha(PAPER, 0.25)}`, whiteSpace: 'nowrap' }}>{txt}</div>
        <div style={{ ...type(NS * 0.34, 500), color: PAPER, marginTop: NS * 0.05, textShadow: `0 0 18px ${alpha(PAPER, 0.5)}` }}>{P.label}</div>
      </div>
    </AbsoluteFill>
  );
};
