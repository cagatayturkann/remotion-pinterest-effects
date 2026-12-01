// kinetic-shapes — original card (2026-11-02), not from video-shotcraft. Idea from a reference video the
// found on Pinterest (a 2D motion explainer): short phrases on a dusky gradient, the key word bold, outline rings
// drifting around, and for the last phrase a soft heart swelling up behind the words. Here each phrase comes in with a
// blur, its last word bold in the accent colour, and a shape answers it (rings, a burst of rings, a heart, a star).
// Use it for a three-beat explainer, a value statement, "why it matters".
//
// Timeline (30 fps, 180 f):
//   0–…     phrases one after another (`beat` frames each, the last one holds)
//           each: blur in, shape grows behind it, blur out
//   always  outline rings drift slowly
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { mixHex, useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const KINETIC_SHAPES_DURATION = 180;

// phrases (2–5; the last word of each is bold), and the shape behind each: ring | rings | heart | star
export type KineticShapesProps = { lines: string[]; shapes: string[] };
export const KINETIC_SHAPES_DEFAULTS: KineticShapesProps = {
  lines: ['Senin içeriğin', 'İçerik pazarlaması', 'Gerçekten önemli'], shapes: ['ring', 'rings', 'heart'],
};

const HEART = 'M50 88 C20 66 4 48 4 30 C4 16 15 6 28 6 C38 6 46 12 50 20 C54 12 62 6 72 6 C85 6 96 16 96 30 C96 48 80 66 50 88Z';
const STAR = 'M50 4 L61 38 L96 38 L68 59 L79 94 L50 72 L21 94 L32 59 L4 38 L39 38Z';

export const KineticShapes: React.FC<Partial<KineticShapesProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(KINETIC_SHAPES_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#B48CFF' : brand.accent;
  const INK = own ? '#0E0820' : brand.ink;
  const PAPER = own ? '#F1ECFF' : brand.paper;
  const DEEP = mixHex(INK, ACC, 0.18);
  const lines = P.lines.slice(0, 5);
  const n = Math.max(1, lines.length);
  const beat = Math.floor(170 / n);
  const FS = v ? 96 : 100;

  // drifting outline rings (fixed seeds)
  const drift = [[0.22, 0.2, 46], [0.78, 0.3, 30], [0.15, 0.72, 34], [0.85, 0.78, 52], [0.5, 0.12, 22], [0.62, 0.86, 26]];

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${DEEP} 0%, ${INK} 70%)`, overflow: 'hidden' }}>
      {drift.map(([x, y, r], i) => (
        <div key={i} style={{
          position: 'absolute', left: W * x - r + Math.sin(frame / 40 + i) * 30, top: H * y - r + Math.cos(frame / 47 + i * 2) * 24, width: r * 2, height: r * 2,
          borderRadius: '50%', border: `3px solid ${alpha(PAPER, 0.28)}`, boxShadow: `0 0 18px ${alpha(ACC, 0.25)}`, opacity: ramp(frame, i * 4, 20, EASE.out),
        }} />
      ))}
      {lines.map((l, i) => {
        const t0 = 4 + i * beat, last = i === n - 1;
        const a = ramp(frame, t0, 14, EASE.out);
        const out = last ? 0 : ramp(frame, t0 + beat - 10, 10, EASE.exit);
        const op = a * (1 - out);
        if (op <= 0) return null;
        const shape = P.shapes[i] ?? 'ring';
        const grow = ramp(frame, t0 + 4, 24, EASE.overshoot);
        const S = (v ? 560 : 520) * grow;
        const words = l.split(' ');
        const head = words.slice(0, -1).join(' '), tail = words[words.length - 1];
        return (
          <React.Fragment key={i}>
            {(shape === 'heart' || shape === 'star') && (
              <svg width={S} height={S} viewBox="0 0 100 100" style={{ position: 'absolute', left: W / 2 - S / 2, top: H / 2 - S * 0.5, opacity: op * 0.8, filter: `drop-shadow(0 0 40px ${alpha(ACC, 0.6)})` }}>
                <path d={shape === 'heart' ? HEART : STAR} fill={alpha(ACC, 0.45)} />
              </svg>
            )}
            {shape === 'ring' && <div style={{ position: 'absolute', left: W / 2 - S * 0.45, top: H / 2 - S * 0.45, width: S * 0.9, height: S * 0.9, borderRadius: '50%', border: `4px solid ${alpha(ACC, 0.55)}`, opacity: op * (1 - 0.5 * grow) }} />}
            {shape === 'rings' && [0.5, 0.75, 1].map((k, j) => (
              <div key={j} style={{ position: 'absolute', left: W / 2 - S * k * 0.5, top: H / 2 - S * k * 0.5, width: S * k, height: S * k, borderRadius: '50%', border: `3px solid ${alpha(ACC, 0.5 - j * 0.12)}`, opacity: op * ramp(frame, t0 + 4 + j * 4, 14, EASE.out) }} />
            ))}
            <div style={{
              position: 'absolute', left: W * 0.06, width: W * 0.88, top: H / 2 - FS * 0.62, textAlign: 'center', ...type(FS, 400), color: PAPER, opacity: op,
              filter: `blur(${((1 - a + out) * 10).toFixed(2)}px)`, transform: `scale(${(0.94 + 0.06 * a + 0.04 * out).toFixed(4)})`, textWrap: 'balance',
            }}>
              {head && <span>{head} </span>}<span style={{ fontWeight: 800, color: ACC, textShadow: `0 0 24px ${alpha(ACC, 0.5)}` }}>{tail}</span>
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
