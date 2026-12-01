// glass-folder — original card (2026-11-02), not from video-shotcraft. Idea from a reference video the
// found on Pinterest (a "3D glass folder" animation): a tinted glass folder glowing in the dark, cards and photos
// sticking up out of it, a small label on the front pane. Here the folder floats in, the cards rise out of it one by
// one into a fan, and the frosted front pane blurs whatever is behind it. Pass `images` (public/ paths) for your own.
// Use it for "my projects", a portfolio, a collection of trips / videos / documents.
//
// Timeline (30 fps, 150 f):
//   0–24     folder floats up, back pane and front pane
//   20–80    cards rise out one by one and fan out
//   …–150    hold, folder bobs, glow breathes
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { mixHex, useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const GLASS_FOLDER_DURATION = 150;

// label on the front pane, card titles (2–4), optional card images (public/ paths, same order)
export type GlassFolderProps = { label: string; titles: string[]; images: string[] };
export const GLASS_FOLDER_DEFAULTS: GlassFolderProps = { label: 'Projeler', titles: ['Rotalar', 'Koşu', 'Kod'], images: [] };

export const GlassFolder: React.FC<Partial<GlassFolderProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(GLASS_FOLDER_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#21C26B' : brand.accent;
  const INK = own ? '#030806' : brand.ink;
  const PAPER = own ? '#EFFFF5' : brand.paper;
  const n = Math.max(1, Math.min(4, P.titles.length));
  const rgb = parseInt(ACC.slice(1, 7), 16);
  const bright = 0.299 * (rgb >> 16) + 0.587 * ((rgb >> 8) & 255) + 0.114 * (rgb & 255) > 170; // text on a bright accent turns dark

  const FW = v ? 700 : 600, FH = FW * 0.78;
  const fx = W / 2 - FW / 2, fy = H / 2 - FH / 2 + (v ? 60 : 50);
  const rise = ramp(frame, 0, 24, EASE.snappy);
  const bob = Math.sin(frame / 30) * 8;
  const breathe = 0.5 + 0.5 * Math.sin(frame / 14);
  const CWd = FW * 0.4, CHt = CWd * 1.25;

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: W / 2 - FW, top: fy - FH * 0.3, width: FW * 2, height: FW * 2, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(ACC, 0.16 + 0.05 * breathe)} 0%, transparent 60%)` }} />
      <div style={{ position: 'absolute', left: fx, top: fy, width: FW, height: FH, opacity: rise, transform: `translateY(${((1 - rise) * 120 + bob).toFixed(2)}px) perspective(1600px) rotateX(8deg)` }}>
        {/* back pane with tab */}
        <svg width={FW} height={FH} viewBox={`0 0 ${FW} ${FH}`} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <path d={`M24 ${FH * 0.08} Q24 0 48 0 L${FW * 0.34} 0 Q${FW * 0.38} 0 ${FW * 0.4} ${FH * 0.05} L${FW * 0.43} ${FH * 0.1} L${FW - 24} ${FH * 0.1} Q${FW} ${FH * 0.1} ${FW} ${FH * 0.16} L${FW} ${FH - 24} Q${FW} ${FH} ${FW - 24} ${FH} L24 ${FH} Q0 ${FH} 0 ${FH - 24} L0 ${FH * 0.08} Z`}
            fill={alpha(mixHex(ACC, INK, 0.55), 0.85)} stroke={alpha(ACC, 0.7)} strokeWidth={2.5} />
        </svg>
        {/* cards rising out */}
        {Array.from({ length: n }, (_, i) => {
          const a = ramp(frame, 20 + i * 12, 26, EASE.overshoot);
          const k = n === 1 ? 0 : i / (n - 1) - 0.5;
          const img = P.images[i];
          return (
            <div key={i} style={{
              position: 'absolute', left: FW / 2 - CWd / 2 + k * FW * 0.42 * a, top: FH * 0.42 - CHt * 0.95 * a, width: CWd, height: CHt, borderRadius: 18, overflow: 'hidden',
              transform: `rotate(${(k * 18 * a).toFixed(2)}deg)`, boxShadow: `0 20px 40px ${alpha('#000000', 0.5)}, 0 0 0 2px ${alpha(PAPER, 0.25)}`,
              background: `linear-gradient(150deg, ${mixHex(ACC, '#FFFFFF', 0.25 + 0.15 * i)} 0%, ${mixHex(ACC, INK, 0.45 + 0.1 * i)} 100%)`,
            }}>
              {img ? <Img src={staticFile(img)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <svg width="100%" height="60%" viewBox="0 0 100 60" preserveAspectRatio="none"><path d={['M0 50 L30 22 L50 38 L72 14 L100 40 L100 60 L0 60Z', 'M0 40 Q25 20 50 40 T100 36 L100 60 L0 60Z', 'M10 20 h30 v6 h-30Z M10 32 h50 v6 h-50Z M10 44 h40 v6 h-40Z'][i % 3]} fill={alpha(INK, 0.45)} /></svg>}
              <div style={{ position: 'absolute', left: 18, bottom: 16, ...type(CWd * 0.13, 800), color: PAPER, textShadow: `0 2px 8px ${alpha('#000000', 0.5)}` }}>{P.titles[i]}</div>
            </div>
          );
        })}
        {/* frosted front pane */}
        <div style={{
          position: 'absolute', left: -FW * 0.02, top: FH * 0.36, width: FW * 1.04, height: FH * 0.64, borderRadius: 28, overflow: 'hidden',
          background: `linear-gradient(160deg, ${alpha(ACC, 0.32)} 0%, ${alpha(mixHex(ACC, INK, 0.5), 0.55)} 100%)`, backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
          boxShadow: `inset 0 2px 0 ${alpha('#FFFFFF', 0.35)}, inset 0 0 0 2px ${alpha(ACC, 0.6)}, 0 0 ${40 + 20 * breathe}px ${alpha(ACC, 0.35)}`,
        }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '45%', background: `linear-gradient(180deg, ${alpha('#FFFFFF', 0.16)}, transparent)` }} />
          <div style={{ position: 'absolute', left: FW * 0.06, bottom: FH * 0.08, display: 'flex', alignItems: 'center', gap: 14, ...type(FW * 0.06, 800), color: bright ? INK : PAPER }}>
            <div style={{ width: FW * 0.07, height: FW * 0.07, borderRadius: '50%', background: bright ? INK : ACC, boxShadow: `0 0 16px ${alpha(ACC, 0.8)}` }} />
            {P.label}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
