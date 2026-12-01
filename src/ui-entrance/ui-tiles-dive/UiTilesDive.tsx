// ui-tiles-dive — original card (2026-11-02), not from video-shotcraft. Idea from a reference video the
// found on Pinterest: a phone's control-centre tiles seen at a steep angle with shallow focus, the camera gliding
// over them to the camera button, diving in, and the camera app's viewfinder opening on real footage. Here the tiles
// are our own drawings, the dive ends in a viewfinder (record timer, zoom chips, modes, shutter) over `clip`.
// Use it to open a travel clip, "I just hit record", a behind-the-scenes moment, an app/site promo.
//
// Built with CSS 3D (one tilted plane), no WebGL. The default clip is our own (Tower Bridge).
// Timeline (30 fps, 180 f):
//   0–80     glide over the tiles towards the camera button, focus follows it
//   70–80    camera button lights up
//   78–100   viewfinder opens from the button to full screen
//   100–180  clip plays under the viewfinder UI; focus square locks at 108; timer counts
import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { mixHex, useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const UI_TILES_DIVE_DURATION = 180;

// footage in the viewfinder (public/ path) and where it starts (s), the focus pill's word, camera modes (the 2nd is active)
export type UiTilesDiveProps = { clip: string; clipFrom: number; focus: string; modes: string[] };
export const UI_TILES_DIVE_DEFAULTS: UiTilesDiveProps = { clip: '', clipFrom: 0, focus: 'Odak', modes: ['FOTOĞRAF', 'VİDEO', 'PORTRE'] };

const U = 150, G = 22; // grid unit and gap (plane px)
type Tile = { c: number; r: number; w: number; h: number; k: string };
const TILES: Tile[] = [
  { c: 0, r: 0, w: 2, h: 2, k: 'conn' }, { c: 2, r: 0, w: 2, h: 2, k: 'music' },
  { c: 0, r: 2, w: 1, h: 1, k: 'lock' }, { c: 1, r: 2, w: 1, h: 1, k: 'mirror' }, { c: 2, r: 2, w: 2, h: 1, k: 'focus' },
  { c: 0, r: 3, w: 1, h: 2, k: 'bright' }, { c: 1, r: 3, w: 1, h: 2, k: 'vol' }, { c: 2, r: 3, w: 1, h: 1, k: 'torch' }, { c: 3, r: 3, w: 1, h: 1, k: 'timer' },
  { c: 2, r: 4, w: 1, h: 1, k: 'calc' }, { c: 3, r: 4, w: 1, h: 1, k: 'camera' },
  { c: 0, r: 5, w: 1, h: 1, k: 'rec' }, { c: 1, r: 5, w: 1, h: 1, k: 'wave' }, { c: 2, r: 5, w: 1, h: 1, k: 'qr' }, { c: 3, r: 5, w: 1, h: 1, k: 'home' },
];
const box = (t: Tile) => ({ x: t.c * (U + G), y: t.r * (U + G), w: t.w * U + (t.w - 1) * G, h: t.h * U + (t.h - 1) * G });

const Icon: React.FC<{ k: string; c: string; acc: string }> = ({ k, c, acc }) => {
  const s = { fill: 'none', stroke: c, strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (k) {
    case 'lock': return <svg viewBox="0 0 24 24" width="46%"><path {...s} d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5Z" /></svg>;
    case 'mirror': return <svg viewBox="0 0 24 24" width="46%"><path {...s} d="M4 6h7v12H4ZM13 6h7v12h-7Z" /></svg>;
    case 'torch': return <svg viewBox="0 0 24 24" width="46%"><path {...s} d="M8 2h8l-1 6H9ZM9 8h6v13H9Z" /></svg>;
    case 'timer': return <svg viewBox="0 0 24 24" width="46%"><circle {...s} cx={12} cy={13} r={8} /><path {...s} d="M12 13V9M10 2h4" /></svg>;
    case 'calc': return <svg viewBox="0 0 24 24" width="46%"><rect {...s} x={5} y={3} width={14} height={18} rx={2} /><path {...s} d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2" /></svg>;
    case 'camera': return <svg viewBox="0 0 24 24" width="50%"><path {...s} stroke={acc} d="M4 8h3l2-3h6l2 3h3v11H4Z" /><circle {...s} stroke={acc} cx={12} cy={13} r={3.5} /></svg>;
    case 'rec': return <svg viewBox="0 0 24 24" width="56%"><circle cx={12} cy={12} r={9} fill="#FF3B30" /><circle cx={12} cy={12} r={4} fill="#FFFFFF" /></svg>;
    case 'wave': return <svg viewBox="0 0 24 24" width="56%"><path {...s} d="M3 12h1M6 9v6M9 6v12M12 4v16M15 7v10M18 9v6M21 12h0" /></svg>;
    case 'qr': return <svg viewBox="0 0 24 24" width="46%"><path {...s} d="M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h2v2M18 18h2v2M14 18v2" /></svg>;
    case 'home': return <svg viewBox="0 0 24 24" width="46%"><path {...s} d="M4 11 12 4l8 7v9H4Z" /></svg>;
    default: return null;
  }
};

export const UiTilesDive: React.FC<Partial<UiTilesDiveProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(UI_TILES_DIVE_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#FFFFFF' : brand.accent;
  const INK = own ? '#050505' : brand.ink;
  const PAPER = own ? '#F2F2F2' : brand.paper;
  const TILE = mixHex(INK, '#FFFFFF', 0.12);

  // glide: focus point moves from the grid's upper middle to the camera tile; the plane comes closer
  const cam = box(TILES.find((t) => t.k === 'camera')!);
  const glide = ramp(frame, 0, 84, EASE.smooth);
  const fx = 2 * (U + G) + (cam.x + cam.w / 2 - 2 * (U + G)) * glide;
  const fy = 1.2 * (U + G) + (cam.y + cam.h / 2 - 1.2 * (U + G)) * glide;
  const z = -500 + 1250 * ramp(frame, 0, 96, EASE.swift);
  const camLit = ramp(frame, 66, 12, EASE.out);
  const open = ramp(frame, 80, 20, EASE.snappy);
  const planeOp = 1 - ramp(frame, 90, 10, EASE.out);
  const live = frame >= 80;

  // viewfinder
  const t = Math.max(0, frame - 100) / 30;
  const af = ramp(frame, 106, 10, EASE.snappy);
  const afOut = ramp(frame, 130, 10, EASE.out);
  const S = v ? 1.25 : 1;
  const vw = W * (0.14 + 0.86 * open), vh = H * (0.14 + 0.86 * open);

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      {planeOp > 0 && (
        <AbsoluteFill style={{ perspective: 1100, perspectiveOrigin: '50% 45%', opacity: planeOp }}>
          <div style={{ position: 'absolute', left: W / 2, top: H / 2, width: 0, height: 0, transformStyle: 'preserve-3d', transform: `translateZ(${z.toFixed(1)}px) rotateX(50deg) rotateZ(-24deg) translate(${(-fx).toFixed(1)}px, ${(-fy).toFixed(1)}px)` }}>
            {TILES.map((tl, i) => {
              const b = box(tl);
              const d = Math.hypot(b.x + b.w / 2 - fx, b.y + b.h / 2 - fy) / U;
              const isCam = tl.k === 'camera';
              const round = tl.k === 'focus' ? b.h / 2 : U * 0.26;
              return (
                <div key={i} style={{
                  position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: round, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: isCam ? mixHex(TILE, ACC, 0.25 * camLit) : tl.k === 'music' ? mixHex(TILE, PAPER, 0.75) : TILE,
                  boxShadow: `inset 0 1px 0 ${alpha('#FFFFFF', 0.12)}, 0 ${isCam ? 30 * camLit : 0}px 60px ${alpha(ACC, isCam ? 0.5 * camLit : 0)}`,
                  filter: `blur(${Math.min(10, Math.max(0, d - 0.9) * 3.2).toFixed(2)}px)`,
                }}>
                  {tl.k === 'conn' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: U * 0.16 }}>
                      {[ACC, '#2F7BFF', alpha(PAPER, 0.25), '#34C759'].map((c, j) => <div key={j} style={{ width: U * 0.5, height: U * 0.5, borderRadius: '50%', background: c }} />)}
                    </div>
                  )}
                  {tl.k === 'music' && (
                    <div style={{ width: '80%', color: INK }}>
                      <div style={{ ...type(26, 700) }}>Şimdi çalıyor</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 40, ...type(40, 800) }}><span>◀◀</span><span>❚❚</span><span>▶▶</span></div>
                    </div>
                  )}
                  {tl.k === 'focus' && <div style={{ display: 'flex', alignItems: 'center', gap: 18, ...type(40, 700), color: PAPER }}><span style={{ fontSize: 44 }}>☾</span>{P.focus}</div>}
                  {(tl.k === 'bright' || tl.k === 'vol') && (
                    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: tl.k === 'bright' ? '62%' : '40%', borderRadius: `0 0 ${round}px ${round}px`, background: alpha(PAPER, 0.85) }} />
                  )}
                  <Icon k={tl.k} c={alpha(PAPER, 0.9)} acc={isCam ? mixHex(PAPER, ACC, camLit) : PAPER} />
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      )}

      {/* viewfinder: opens from the centre, clip under the camera UI */}
      {live && (
        <div style={{ position: 'absolute', left: (W - vw) / 2, top: (H - vh) / 2, width: vw, height: vh, overflow: 'hidden', borderRadius: 60 * (1 - open), opacity: ramp(frame, 80, 6, EASE.out) }}>
          {P.clip
            ? <OffthreadVideo src={staticFile(P.clip)} trimBefore={Math.round(P.clipFrom * 30)} muted style={{ position: 'absolute', left: (vw - W) / 2, top: (vh - H) / 2, width: W, height: H, objectFit: 'cover' }} />
            : <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, #7FB3E8 0%, #E8C99B 70%, #3B4A5C 100%)` }} />}
          <div style={{ position: 'absolute', left: (vw - W) / 2, top: (vh - H) / 2, width: W, height: H, opacity: ramp(frame, 94, 10, EASE.out) }}>
            {/* top bar */}
            <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: (v ? 230 : 110), background: `linear-gradient(180deg, ${alpha('#000000', 0.6)}, transparent)` }} />
            <div style={{ position: 'absolute', left: '50%', top: v ? 150 : 34, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 12, padding: '8px 18px', borderRadius: 10, background: '#FF3B30', ...type(30 * S, 600), color: '#FFFFFF', fontVariantNumeric: 'tabular-nums' }}>
              00:00:{String(Math.floor(t)).padStart(2, '0')}
            </div>
            {/* thirds grid */}
            <div style={{ position: 'absolute', inset: 0, backgroundImage: `linear-gradient(90deg, transparent calc(33.3% - 1px), ${alpha('#FFFFFF', 0.25)} 33.3%, transparent calc(33.3% + 1px), transparent calc(66.6% - 1px), ${alpha('#FFFFFF', 0.25)} 66.6%, transparent calc(66.6% + 1px)), linear-gradient(180deg, transparent calc(33.3% - 1px), ${alpha('#FFFFFF', 0.25)} 33.3%, transparent calc(33.3% + 1px), transparent calc(66.6% - 1px), ${alpha('#FFFFFF', 0.25)} 66.6%, transparent calc(66.6% + 1px))` }} />
            {/* focus lock square */}
            <div style={{ position: 'absolute', left: W / 2 - 90, top: H * 0.45 - 90, width: 180, height: 180, border: `3px solid #FFD60A`, opacity: af * (1 - afOut), transform: `scale(${(1.6 - 0.6 * af).toFixed(4)})` }} />
            {/* bottom: zoom chips, modes, shutter */}
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: (v ? 520 : 260), background: `linear-gradient(0deg, ${alpha('#000000', 0.75)}, transparent)` }} />
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: v ? 470 : 200, display: 'flex', justifyContent: 'center', gap: 16 * S }}>
              {['.5', '1×', '2'].map((z2, i) => (
                <div key={i} style={{ width: 62 * S, height: 62 * S, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: alpha('#000000', 0.45), ...type(24 * S, 700), color: i === 1 ? '#FFD60A' : '#FFFFFF' }}>{z2}</div>
              ))}
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: v ? 390 : 140, display: 'flex', justifyContent: 'center', gap: 40 * S, ...type(24 * S, 700), letterSpacing: '0.08em' }}>
              {P.modes.slice(0, 5).map((m, i) => <span key={i} style={{ color: i === 1 ? '#FFD60A' : alpha('#FFFFFF', 0.8) }}>{m}</span>)}
            </div>
            <div style={{ position: 'absolute', left: W / 2 - 52 * S, bottom: v ? 250 : 24, width: 104 * S, height: 104 * S, borderRadius: '50%', border: `${6 * S}px solid #FFFFFF`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: 40 * S, height: 40 * S, borderRadius: 8 * S, background: '#FF3B30' }} />
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
