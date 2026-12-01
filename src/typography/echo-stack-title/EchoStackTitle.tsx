// echo-stack-title — original card (2026-11-04), not from video-shotcraft. Idea from a reference frame
// found on Pinterest (one heavy white word on near-black with a red and a cyan copy a few
// pixels off). Our version: two coloured copies slide in from opposite sides and land just off the word (the colour
// shift stays as a residual), then echoes of the word stack downwards in the two colours and die out, the word lifts
// away and the next one comes in. Words are props; the last one holds.
// Use it for a hook of 2–5 short words, a chapter keyword, a rhythmic title over music.
//
// Timeline (30 fps, 220 f; S = (220 − 30) / words ≈ 47 f per word):
//   0–14      copies slide in (blurred while moving), the word fades/scales in, copies settle at the residual offset
//   0.4S–…    echoes drop below one after another (2 f apart), then fade out
//   S−6…S+4   the word lifts and fades, copies spread; the next word enters at S
//   last word holds to the end, clean
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, FONT, mix, ramp } from '../../_fixtures/Polish';
import { alpha } from '../../_fixtures/Look';
import { type Kanal, KANAL_LOOK, useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const ECHO_STACK_TITLE_DURATION = 220;

// words shown one after another (2–5 short words read best); caps = upper-case them (Turkish rules: i → İ)
export type EchoStackTitleProps = { words: string[]; caps: boolean };
export const ECHO_STACK_TITLE_DEFAULTS: EchoStackTitleProps = { words: ['HAREKET', 'RENK', 'RİTİM', 'YANKI'], caps: true };

// the two shift colours: [above/left, below/right]
const SHIFT: Record<Kanal, [string, string]> = {
  orijinal: ['#FF3B30', '#4FD8FF'],
  kisisel: ['#00F9F8', '#7C5CFF'],
  pb: ['#FF7A3D', '#3D8BFF'],
  kb: ['#ff5a1f', '#3DD6FF'],
  get urun(): [string, string] { return [KANAL_LOOK.urun.accent, KANAL_LOOK.urun.accent2]; },
  glass: ['#00F9F8', '#8FEAEA'],
};

const HOLD = 30; // frames the last word keeps after its slot
const ECHOES = 5;

export const EchoStackTitle: React.FC<Partial<EchoStackTitleProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(ECHO_STACK_TITLE_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const [CA, CB] = SHIFT[kanal];
  // always a dark ground (the reference look), the channel's dark brand colour
  const BG = own ? '#1B1B1B' : brand.ink;
  const INK = own ? '#FFFFFF' : brand.paper;

  const words = (P.words.length ? P.words : ECHO_STACK_TITLE_DEFAULTS.words).map((w) => (P.caps ? w.toLocaleUpperCase('tr-TR') : w));
  const N = words.length;
  const S = Math.floor((ECHO_STACK_TITLE_DURATION - HOLD) / N);
  const cy = H * (v ? 0.44 : 0.4);

  return (
    <AbsoluteFill style={{ background: BG, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 55% at 50% ${(cy / H) * 100}%, ${alpha(INK, 0.05)} 0%, ${alpha(INK, 0)} 70%)` }} />
      {words.map((word, i) => {
        const t = frame - i * S;
        const last = i === N - 1;
        if (t < 0 || (!last && t > S + 4)) return null;

        // the size fits the width; wide heavy caps run ~0.78 em a letter
        const TS = Math.min(v ? 210 : 250, ((v ? 940 : 1640) / Math.max(3, word.length)) / 0.78);
        const rest = TS * 0.045; // residual colour shift once settled
        const enter = ramp(t, 0, 14, EASE.snappy);
        const exit = last ? 0 : ramp(t, S - 6, 10, EASE.exit);
        const d = mix(TS * 1.1, rest, enter) + exit * TS * 0.35;
        const moving = 1 - ramp(t, 4, 10, EASE.out);
        const wordOp = ramp(t, 0, 7, EASE.out) * (1 - exit);
        const lift = -exit * TS * 0.3;
        const scale = mix(1.06, 1, enter);

        const glyph = (color: string, dx: number, dy: number, op: number, blur = 0, key?: string) => (
          <div key={key} style={{
            position: 'absolute', left: 0, width: W, top: cy - TS * 0.5, textAlign: 'center', whiteSpace: 'nowrap',
            fontFamily: FONT.display, fontSize: TS, fontWeight: 900, lineHeight: 1, letterSpacing: '0.02em', color,
            opacity: op, transform: `translate(${dx.toFixed(2)}px, ${(dy + lift).toFixed(2)}px) scale(${scale.toFixed(4)})`,
            filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
          }}>{word}</div>
        );

        // echoes: drop one by one below the word, alternate the two colours, then die out
        const E0 = Math.round(S * 0.4);
        const gap = TS * 0.42;
        const echoes = Array.from({ length: ECHOES }, (_, k) => {
          const n = k + 1;
          const drop = ramp(t, E0 + k * 2, 12, EASE.out);
          const fade = ramp(t, E0 + 12 + k * 2, last ? 22 : Math.max(8, S - E0 - 16), EASE.swift);
          const op = (0.75 * (1 - k / (ECHOES + 1))) * ramp(t, E0 + k * 2, 4, EASE.linear) * (1 - fade) * (1 - exit);
          if (op < 0.01) return null;
          const c = k % 2 ? CB : CA;
          const sx = (k % 2 ? 1 : -1) * rest * 0.6;
          return glyph(c, sx, n * gap * drop, op, 0, `e${k}`);
        });

        return (
          <React.Fragment key={i}>
            {echoes.reverse()}
            {/* shift copies: A from the left, landing above-left; B from the right, landing below-right */}
            {glyph(CA, -d * 0.6 * (1 + 4 * (1 - enter)), -d * 0.9 * enter, 0.95 * ramp(t, 0, 5, EASE.linear) * (1 - exit), moving * 10)}
            {glyph(CB, d * 0.6 * (1 + 4 * (1 - enter)), d * 0.9 * enter, 0.95 * ramp(t, 0, 5, EASE.linear) * (1 - exit), moving * 10)}
            {glyph(INK, 0, 0, wordOp, (1 - enter) * 4)}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
