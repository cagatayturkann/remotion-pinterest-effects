// photo-column — original card (2026-11-02), not from video-shotcraft. Idea from a reference video the
// found on Pinterest (a year-in-review opener): a long column of photos and clips stretching diagonally into the
// dark, sliding towards the camera like a memory lane; then a short line, then a name and the year, spaced out.
// Here the column streams past, fades, the line comes in, and the end card closes it. Pass `images` (public/ paths)
// for your own photos; empty = tiles drawn in code (skies, hills, sea) with month labels.
// Use it for a year / trip / series recap opener, "everything so far".
//
// Built with CSS 3D (one tilted plane), no WebGL.
// Timeline (30 fps, 180 f):
//   0–20     column fades in, already moving
//   0–110    tiles slide towards the camera, the near ones brighten
//   100–118  column fades out
//   104–140  the line
//   138–170  name and year, letters spread out
//   …–180    hold
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { mixHex, useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const PHOTO_COLUMN_DURATION = 180;

// photos (public/ paths; repeated to fill the column), the line, end-card name (empty = the channel's) and year,
// labels for the drawn tiles when there are no photos
export type PhotoColumnProps = { images: string[]; line: string; name: string; year: string; labels: string[] };
export const PHOTO_COLUMN_DEFAULTS: PhotoColumnProps = {
  images: [], line: 'Ne yıldı ama, değil mi?', name: '', year: '2026',
  labels: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
};

const SKIES = [['#F2994A', '#6A3D9A'], ['#56CCF2', '#2F80ED'], ['#F7D794', '#E15F41'], ['#A8E6CF', '#3D84A8'], ['#FDCB6E', '#E17055'], ['#74B9FF', '#0984E3']];

const DrawnTile: React.FC<{ i: number; label: string; PAPER: string }> = ({ i, label, PAPER }) => {
  const [a, b] = SKIES[i % SKIES.length];
  const kind = i % 3;
  return (
    <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${a} 0%, ${b} 100%)` }}>
      <svg width="100%" height="100%" viewBox="0 0 100 70" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0 }}>
        {kind === 0 && <path d="M0 52 L22 30 L36 42 L58 18 L80 40 L100 28 L100 70 L0 70Z" fill="rgba(10,14,20,0.55)" />}
        {kind === 1 && <><rect x={0} y={46} width={100} height={24} fill="rgba(10,30,60,0.5)" /><circle cx={70} cy={30} r={8} fill="rgba(255,255,255,0.75)" /></>}
        {kind === 2 && <path d="M0 70 V48 h8 v-10 h6 v14 h7 v-22 h9 v18 h6 v-8 h10 v16 h7 v-26 h8 v20 h9 v-12 h10 v18 h20 V70Z" fill="rgba(10,14,20,0.6)" />}
      </svg>
      <div style={{ position: 'absolute', left: '7%', bottom: '8%', ...type(22, 700), color: alpha(PAPER, 0.95), textShadow: '0 1px 6px rgba(0,0,0,0.5)' }}>{label}</div>
    </div>
  );
};

export const PhotoColumn: React.FC<Partial<PhotoColumnProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(PHOTO_COLUMN_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#C0392B' : brand.accent;
  const INK = own ? '#050505' : brand.ink;
  const PAPER = own ? '#EDEDED' : brand.paper;
  const name = P.name || brand.name;

  const TW = v ? 460 : 400, TH = TW * 0.7, GAP = TH * 1.18;
  const scroll = frame * (GAP / 9); // a tile every 9 frames
  const colIn = ramp(frame, 0, 20, EASE.out);
  const colOut = ramp(frame, 100, 18, EASE.out);
  const lineA = ramp(frame, 104, 14, EASE.out) * (1 - ramp(frame, 132, 8, EASE.out));
  const endA = ramp(frame, 138, 20, EASE.out);
  const spread = 0.1 + 0.5 * ramp(frame, 138, 40, EASE.out);

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      <AbsoluteFill style={{ perspective: 1300, perspectiveOrigin: '50% 30%', opacity: colIn * (1 - colOut) }}>
        <div style={{ position: 'absolute', left: W / 2 - TW / 2, top: H * (v ? 0.6 : 0.62), width: TW, height: 0, transformStyle: 'preserve-3d', transform: `rotateX(64deg) rotateZ(${v ? -18 : -28}deg)` }}>
          {Array.from({ length: 16 }, (_, k) => Math.floor(scroll / GAP) - 3 + k).map((j) => {
            // tile j sits at y = scroll − j·GAP on the plane; positive y comes towards the camera
            const y = scroll - j * GAP;
            const near = Math.max(0, Math.min(1, 1 + y / (GAP * 8)));
            const fadeNear = 1 - Math.max(0, Math.min(1, (y - GAP * 1.5) / (GAP * 1.5)));
            const m = (x: number) => ((j % x) + x) % x;
            const img = P.images.length ? P.images[m(P.images.length)] : '';
            return (
              <div key={j} style={{
                position: 'absolute', left: 0, top: y, width: TW, height: TH, borderRadius: 10, overflow: 'hidden', opacity: near * fadeNear,
                boxShadow: `0 0 0 2px ${alpha(PAPER, 0.15)}, 0 20px 50px ${alpha('#000000', 0.6)}`, filter: `brightness(${(0.35 + 0.75 * near).toFixed(3)})`,
              }}>
                {img ? <Img src={staticFile(img)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <DrawnTile i={m(12)} label={P.labels.length ? P.labels[m(P.labels.length)] : ''} PAPER={PAPER} />}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, transparent 30%, ${alpha('#000000', 0.75)} 100%)` }} />

      <div style={{
        position: 'absolute', left: W * 0.06, width: W * 0.88, top: H / 2 - (v ? 60 : 50), textAlign: 'center', ...type(v ? 64 : 72, 800), color: ACC,
        letterSpacing: '0.12em', opacity: lineA, textWrap: 'balance', filter: `blur(${((1 - lineA) * 6).toFixed(2)}px)`,
      }}>{P.line}</div>
      <div style={{ position: 'absolute', left: 0, width: W, top: H / 2 - (v ? 90 : 80), textAlign: 'center', opacity: endA }}>
        <div style={{ ...type(Math.min(v ? 72 : 80, (W * 0.88) / (name.length * (0.6 + spread))), 800), color: mixHex(PAPER, INK, 0.25), letterSpacing: `${spread.toFixed(3)}em`, whiteSpace: 'nowrap' }}>{name}</div>
        <div style={{ ...type(v ? 60 : 64, 400, { serif: true }), color: alpha(PAPER, 0.7), letterSpacing: '0.2em', marginTop: 18 }}>{P.year}</div>
      </div>
    </AbsoluteFill>
  );
};
