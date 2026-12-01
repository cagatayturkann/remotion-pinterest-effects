// Phone3D — a CSS 3D phone body for the cards (2026-11-02): a front face with bezel, island and a
// screen slot, a few layers behind it for the edge (so it has thickness when it turns), and an optional back plate
// with a camera bump (shown when the phone faces away). The parent sets the transform; this only builds the body.
// Used by app-phone-pitch and phone-spin-words.
import React from 'react';
import { alpha } from '../_fixtures/Look';

export type Phone3DProps = {
  w: number; h: number;
  rim: string; // edge / glow colour
  body?: string; // frame colour
  glow?: number; // 0–1 rim light
  back?: boolean; // draw the back plate (for full turns)
  transform?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode; // screen content, laid out in a w×h box minus the bezel
};

export const Phone3D: React.FC<Phone3DProps> = ({ w, h, rim, body = '#0B0C0E', glow = 0.6, back = false, transform, style, children }) => {
  const r = w * 0.13, bz = w * 0.035, T = w * 0.07; // corner radius, bezel, thickness
  const layers = 8;
  return (
    <div style={{ position: 'absolute', width: w, height: h, transformStyle: 'preserve-3d', transform, ...style }}>
      {/* edge: layers between the back and the front */}
      {Array.from({ length: layers }, (_, i) => (
        <div key={i} style={{
          position: 'absolute', inset: 0, borderRadius: r, transform: `translateZ(${(-T / 2 + (T * (i + 0.5)) / layers).toFixed(2)}px)`,
          background: i === 0 || i === layers - 1 ? body : alpha(rim, 0.25 + 0.5 * glow), border: `1.5px solid ${alpha(rim, 0.5 + 0.4 * glow)}`, boxSizing: 'border-box',
        }} />
      ))}
      {back && (
        <div style={{
          position: 'absolute', inset: 0, borderRadius: r, transform: `rotateY(180deg) translateZ(${(T / 2 + 0.5).toFixed(2)}px)`, backfaceVisibility: 'hidden',
          background: `linear-gradient(150deg, ${alpha('#FFFFFF', 0.12)} 0%, ${body} 45%, ${body} 100%)`, border: `2px solid ${alpha(rim, 0.6)}`, boxSizing: 'border-box',
        }}>
          <div style={{ position: 'absolute', left: w * 0.07, top: w * 0.07, width: w * 0.36, height: w * 0.36, borderRadius: w * 0.09, background: alpha('#000000', 0.5), border: `1.5px solid ${alpha('#FFFFFF', 0.15)}` }}>
            {[[0.27, 0.27], [0.73, 0.27], [0.27, 0.73]].map(([x, y], i) => (
              <div key={i} style={{ position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, width: w * 0.12, height: w * 0.12, marginLeft: -w * 0.06, marginTop: -w * 0.06, borderRadius: '50%', background: '#050505', boxShadow: `inset 0 0 0 ${w * 0.012}px ${alpha('#FFFFFF', 0.2)}` }} />
            ))}
          </div>
        </div>
      )}
      {/* front */}
      <div style={{
        position: 'absolute', inset: 0, borderRadius: r, transform: `translateZ(${(T / 2 + 0.5).toFixed(2)}px)`, backfaceVisibility: 'hidden',
        background: body, boxShadow: `0 0 ${10 + 40 * glow}px ${alpha(rim, 0.25 + 0.45 * glow)}, inset 0 0 0 2px ${alpha(rim, 0.5 + 0.5 * glow)}`,
      }}>
        <div style={{ position: 'absolute', inset: bz, borderRadius: r - bz, overflow: 'hidden', background: '#000000' }}>
          {children}
          <div style={{ position: 'absolute', left: '50%', top: w * 0.03, width: w * 0.28, height: w * 0.075, marginLeft: -w * 0.14, borderRadius: w * 0.04, background: '#000000' }} />
          {/* glass sheen */}
          <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(115deg, ${alpha('#FFFFFF', 0.08)} 0%, transparent 35%, transparent 70%, ${alpha('#FFFFFF', 0.04)} 100%)` }} />
        </div>
      </div>
    </div>
  );
};
