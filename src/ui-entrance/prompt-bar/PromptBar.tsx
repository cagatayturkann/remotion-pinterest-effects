// prompt-bar — original card (2026-11-02), not from video-shotcraft. Idea from a reference frame the
// found on Pinterest: an AI prompt box on a dusky gradient, its rim glowing in two colours, a prompt being typed,
// a row of controls under it (prompts chip, attach, mic switch, send). Here the rim light circles the box, the text
// types itself, the mic switch flips on, and the send button fires at the end.
// Use it for "I asked the AI…", product promos of an AI feature, a prompt shown on screen.
//
// Timeline (30 fps, 150 f):
//   0–22    box rises in, rim light starts circling
//   14–30   controls fade in; mic switch flips on at 22
//   30–…    prompt types (up to ~2 f a character, done by ~118)
//   …+8     send button presses, a light pulse runs round the rim
//   …–150   hold, caret blinks
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { type Kanal, KANAL_LOOK, useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const PROMPT_BAR_DURATION = 150;

// the typed prompt, the chip label, the mic label
export type PromptBarProps = { text: string; chip: string; mic: string; /** first rim colour (and its glow) instead of the channel's; '' = channel */ rim: string };
export const PROMPT_BAR_DEFAULTS: PromptBarProps = { text: 'Sitemi tanıtan 30 saniyelik bir video hazırla', chip: 'Komutlar', mic: 'Mikrofon', rim: '' };

// rim colours per channel: the brand accent and a second colour that sits well next to it
const RIM: Record<Kanal, [string, string]> = {
  orijinal: ['#8B5CF6', '#F59E0B'], kisisel: ['#7C5CFF', '#00F9F8'], pb: ['#3D8BFF', '#FF7A3D'], kb: ['#ff5a1f', '#FFB21F'],
  get urun(): [string, string] { return [KANAL_LOOK.urun.accent2, KANAL_LOOK.urun.accent]; },
  glass: ['#8FEAEA', '#00F9F8'],
};

export const PromptBar: React.FC<Partial<PromptBarProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(PROMPT_BAR_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const [R1, C2] = RIM[kanal];
  const C1 = P.rim || R1;
  const INK = own ? '#07061A' : brand.ink;
  const PAPER = own ? '#F4F2FF' : brand.paper;

  const BW = v ? 960 : 1140, R = v ? 64 : 56;
  const FS = v ? 54 : 50;
  const lines = Math.ceil((P.text.length * FS * 0.52) / (BW - 112)); // rough line count: the box grows past two lines
  const BH = (v ? 330 : 280) + Math.max(0, lines - 2) * FS * 1.25;
  const bx = (W - BW) / 2, by = (H - BH) / 2;

  const cps = Math.min(2, 86 / Math.max(1, P.text.length)); // frames per character
  const typed = Math.max(0, Math.min(P.text.length, Math.floor((frame - 30) / cps)));
  const done = 30 + P.text.length * cps;
  const send = ramp(frame, done + 8, 10, EASE.out);
  const sendPress = frame >= done + 8 && frame <= done + 14 ? 0.9 : 1;
  const pulse = ramp(frame, done + 10, 24, EASE.out);
  const caret = frame < done ? 1 : Math.floor(frame / 15) % 2 ? 0 : 1;
  const micOn = ramp(frame, 22, 8, EASE.snappy);

  const bIn = ramp(frame, 0, 22, EASE.snappy);
  const cIn = ramp(frame, 14, 16, EASE.out);
  const ang = frame * 2.4; // rim light angle
  const rim = `conic-gradient(from ${ang}deg, ${C1}, ${alpha(C1, 0.25)} 22%, ${alpha(C2, 0.3)} 45%, ${C2} 55%, ${alpha(C2, 0.25)} 75%, ${alpha(C1, 0.3)} 90%, ${C1})`;
  const ui = alpha(PAPER, 0.75);
  const S = v ? 1.12 : 1; // control row scale

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      {/* dusky gradient blobs */}
      <div style={{ position: 'absolute', left: W * 0.55, top: -H * 0.25, width: W * 0.8, height: H * 0.7, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(C1, 0.35)} 0%, transparent 65%)`, filter: 'blur(30px)' }} />
      <div style={{ position: 'absolute', left: -W * 0.35, top: H * 0.55, width: W * 0.8, height: H * 0.7, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(C1, 0.22)} 0%, transparent 65%)`, filter: 'blur(30px)' }} />

      <div style={{ position: 'absolute', left: bx, top: by, width: BW, height: BH, opacity: bIn, transform: `translateY(${((1 - bIn) * 40).toFixed(2)}px) scale(${(0.95 + 0.05 * bIn).toFixed(4)})` }}>
        {/* glow behind the rim, and the rim itself (gradient ring = gradient box under a slightly smaller dark box) */}
        <div style={{ position: 'absolute', inset: -6, borderRadius: R + 6, background: rim, filter: `blur(${22 + 18 * Math.sin(Math.PI * pulse)}px)`, opacity: 0.55 + 0.4 * Math.sin(Math.PI * pulse) }} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: R, background: rim }} />
        <div style={{ position: 'absolute', inset: 3.5, borderRadius: R - 3.5, background: `linear-gradient(180deg, ${alpha(INK, 0.93)} 0%, ${alpha(INK, 0.86)} 100%)`, boxShadow: `inset 0 1px 0 ${alpha(PAPER, 0.12)}` }} />

        {/* prompt text */}
        <div style={{ position: 'absolute', left: 56, right: 56, top: v ? 42 : 36, ...type(FS, 500), color: PAPER, lineHeight: 1.25, letterSpacing: '-0.01em' }}>
          {P.text.slice(0, typed)}
          <span style={{ display: 'inline-block', width: 3, height: FS * 1.05, marginLeft: 3, verticalAlign: 'text-bottom', background: PAPER, opacity: caret }} />
        </div>

        {/* control row */}
        <div style={{
          position: 'absolute', left: 36, right: 36, bottom: 30, height: 84 * S, display: 'flex', alignItems: 'center', gap: 22 * S, opacity: cIn,
          ...type(34 * S, 600), color: PAPER,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 * S, height: 76 * S, padding: `0 ${28 * S}px`, borderRadius: 40 * S, background: alpha(PAPER, 0.08) }}>
            <svg width={34 * S} height={34 * S} viewBox="0 0 24 24" fill="none" stroke={PAPER} strokeWidth={1.8}>
              <circle cx={12} cy={12} r={9.5} /><path d="M6 9h12L12 19Z" /><path d="M9 4.5 15 9M15 4.5 9 9" />
            </svg>
            {P.chip}
          </div>
          <div style={{ flex: 1 }} />
          <svg width={40 * S} height={40 * S} viewBox="0 0 24 24" fill="none" stroke={alpha(C1, 0.95)} strokeWidth={1.8} strokeLinecap="round">
            <path d="M15.5 7.5 8.6 14.4a2 2 0 0 0 2.8 2.8l7.1-7.1a4 4 0 0 0-5.6-5.6L5.8 11.6a6 6 0 0 0 8.5 8.5l5.2-5.2" />
          </svg>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 * S, height: 76 * S, padding: `0 ${18 * S}px 0 ${24 * S}px`, borderRadius: 40 * S, border: `2px solid ${alpha(PAPER, 0.18)}`, color: ui }}>
            <svg width={30 * S} height={30 * S} viewBox="0 0 24 24" fill="none" stroke={ui} strokeWidth={1.8} strokeLinecap="round">
              <rect x={9} y={3} width={6} height={11} rx={3} /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
            </svg>
            {P.mic}
            <div style={{ position: 'relative', width: 66 * S, height: 36 * S, borderRadius: 18 * S, background: micOn > 0.5 ? C1 : alpha(PAPER, 0.25), boxShadow: micOn > 0.5 ? `0 0 16px ${alpha(C1, 0.7)}` : 'none' }}>
              <div style={{ position: 'absolute', top: 4 * S, left: (4 + micOn * 30) * S, width: 28 * S, height: 28 * S, borderRadius: '50%', background: PAPER }} />
            </div>
          </div>
          <div style={{
            width: 76 * S, height: 76 * S, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: `2px solid ${alpha(C1, 0.6 + 0.4 * send)}`, background: alpha(C1, 0.12 + 0.75 * send),
            boxShadow: `0 0 ${10 + 30 * send}px ${alpha(C1, 0.3 + 0.5 * send)}`, transform: `scale(${sendPress})`,
          }}>
            <svg width={34 * S} height={34 * S} viewBox="0 0 24 24"><path d="M4 4.5 21 12 4 19.5l2.5-7.5Z" fill={send > 0.5 ? PAPER : C1} /></svg>
          </div>
        </div>
      </div>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, transparent 50%, ${alpha('#000000', 0.55)} 100%)` }} />
    </AbsoluteFill>
  );
};
