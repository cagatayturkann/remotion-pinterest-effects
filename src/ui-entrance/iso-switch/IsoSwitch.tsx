// iso-switch — original card (2026-11-02), not from video-shotcraft. Idea from a reference frame the
// found on Pinterest: a big pill switch seen from above at an angle, a thick knob on one half, light leaking out
// of its side, a dotted scale along the front edge with a word at each end. Here the knob slides across, the uncovered
// half lights up with its label, the scale's dots light up behind it, and the light flares when it lands.
// Use it for a mode change: "from putting it off to starting", off → on, before → after.
//
// Built with CSS 3D (one tilted plane, the knob a stack of layers), no WebGL.
// Timeline (30 fps, 120 f):
//   0–22    the switch rises in (knob on the left)
//   30–72   knob slides right; floor light, label and scale dots follow
//   70–90   flare
//   …–120   hold, light breathes
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { mixHex, useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const ISO_SWITCH_DURATION = 120;

// label printed on the floor the knob uncovers, label on the knob, the scale's start and end words
export type IsoSwitchProps = { on: string; off: string; from: string; to: string };
export const ISO_SWITCH_DEFAULTS: IsoSwitchProps = { on: 'AÇIK', off: 'KAPALI', from: 'ERTELE', to: 'BAŞLA' };

export const IsoSwitch: React.FC<Partial<IsoSwitchProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(ISO_SWITCH_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#A64DFF' : brand.accent;
  const INK = own ? '#141414' : brand.ink;
  const PAPER = own ? '#FFFFFF' : brand.paper;
  const SURF = mixHex(INK, '#FFFFFF', 0.06);
  const LIGHT = mixHex(ACC, '#FFFFFF', 0.45);

  const TW = v ? 900 : 860, TH = v ? 380 : 340, R = TH / 2;
  const KW = TW * 0.52, KH = TH - 24, KR = KH / 2;
  const LAYERS = 18, STEP = 3.4; // knob thickness = LAYERS × STEP px

  const rise = ramp(frame, 0, 22, EASE.snappy);
  const s = ramp(frame, 30, 42, EASE.smooth);
  const flare = Math.sin(Math.PI * ramp(frame, 68, 24, EASE.linear));
  const breathe = 0.5 + 0.5 * Math.sin(frame / 13);
  const glow = s * (0.75 + 0.15 * breathe) + 0.35 * flare;
  const kx = 12 + s * (TW - KW - 24);
  const LS = v ? 96 : 88; // label size
  const dots = 20;

  const plane: React.CSSProperties = { position: 'absolute', left: (W - TW) / 2, top: (H - TH) / 2 + (v ? 0 : 20), width: TW, height: TH, transformStyle: 'preserve-3d' };

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      {/* room light from the switch */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 55% 50%, ${alpha(ACC, 0.06 + 0.16 * glow)} 0%, transparent 55%)` }} />

      <AbsoluteFill style={{ perspective: 3200, perspectiveOrigin: '50% 40%', opacity: rise }}>
        <div style={{ ...plane, transform: `translateY(${((1 - rise) * 60).toFixed(2)}px) rotateX(56deg) rotateZ(-32deg)` }}>
          {/* floor glow under the track */}
          <div style={{ position: 'absolute', left: -120, top: -120, width: TW + 240, height: TH + 240, borderRadius: R + 120, background: `radial-gradient(ellipse at ${30 + 40 * s}% 50%, ${alpha(ACC, 0.35 * glow)} 0%, transparent 70%)` }} />

          {/* track */}
          <div style={{
            position: 'absolute', inset: 0, borderRadius: R, background: SURF,
            boxShadow: `0 0 0 3px ${alpha(ACC, 0.45 + 0.4 * glow)}, 0 0 ${30 + 40 * glow}px ${alpha(ACC, 0.25 + 0.35 * glow)}, inset 0 0 40px ${alpha('#000000', 0.5)}`,
          }} />
          {/* light on the uncovered floor */}
          <div style={{ position: 'absolute', left: 12, top: 12, width: Math.max(0, kx - 12), height: KH, borderRadius: KR, background: `linear-gradient(90deg, ${alpha(ACC, 0.05)} 0%, ${alpha(ACC, 0.22 * glow)} 70%, ${alpha(LIGHT, 0.55 * glow)} 100%)` }} />
          {/* floor label */}
          <div style={{
            position: 'absolute', left: 0, width: TW * 0.48, top: 0, height: TH, display: 'flex', alignItems: 'center', justifyContent: 'center',
            ...type(LS, 700), color: alpha(PAPER, 0.25 + 0.75 * s), letterSpacing: '0.02em', whiteSpace: 'nowrap',
            textShadow: `0 0 ${10 + 24 * glow}px ${alpha(ACC, 0.9 * s)}`,
          }}>{P.on}</div>

          {/* knob: stacked layers, the lower ones glow (light leaking from its sides) */}
          {Array.from({ length: LAYERS }, (_, i) => {
            const top = i === LAYERS - 1;
            const wall = mixHex(mixHex(INK, '#000000', 0.2), LIGHT, Math.min(1, glow * (0.35 + 0.65 * (1 - i / LAYERS))));
            return (
              <div key={i} style={{
                position: 'absolute', left: kx, top: 12, width: KW, height: KH, borderRadius: KR, transform: `translateZ(${(i + 1) * STEP}px)`,
                background: top ? `linear-gradient(135deg, ${mixHex(SURF, '#FFFFFF', 0.05)} 0%, ${mixHex(INK, '#000000', 0.15)} 100%)` : wall,
                boxShadow: top ? `inset 0 0 0 2px ${alpha(PAPER, 0.07)}` : 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {top && <div style={{ ...type(LS, 600), color: alpha(PAPER, 0.75), letterSpacing: '0.02em', whiteSpace: 'nowrap' }}>{P.off}</div>}
              </div>
            );
          })}

          {/* scale along the front edge */}
          {Array.from({ length: dots }, (_, i) => {
            const f = i / (dots - 1);
            const lit = Math.max(0, Math.min(1, (s - f) * 8 + 1));
            return <div key={i} style={{ position: 'absolute', left: f * TW - 6, top: TH + 54, width: 12, height: 12, borderRadius: '50%', background: lit > 0.5 ? PAPER : alpha(PAPER, 0.25), boxShadow: lit > 0.5 ? `0 0 12px ${alpha(ACC, 0.9)}` : 'none' }} />;
          })}
          <div style={{ position: 'absolute', right: TW + 30, top: TH + 30, ...type(LS * 0.48, 800), color: alpha(PAPER, 0.85), whiteSpace: 'nowrap', letterSpacing: '0.04em' }}>{P.from}</div>
          <div style={{ position: 'absolute', left: TW + 30, top: TH + 30, ...type(LS * 0.48, 800), color: s > 0.95 ? PAPER : alpha(PAPER, 0.5), whiteSpace: 'nowrap', letterSpacing: '0.04em', textShadow: s > 0.95 ? `0 0 16px ${alpha(ACC, 0.9)}` : 'none' }}>{P.to}</div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, transparent 50%, ${alpha('#000000', 0.6)} 100%)` }} />
    </AbsoluteFill>
  );
};
