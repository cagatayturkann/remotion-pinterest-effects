// sentence-select — original card (2026-11-04), not from video-shotcraft. Idea from a reference frame
// found on Pinterest: a three-line bold headline on a light ground with a faint dashed grid behind it; a design
// tool's arrow cursor drags a dashed marquee around the last line, the selection gets corner handles, and the cursor
// pulls the bottom-right handle so the line grows. Our version: no foreign logo, channel ink/paper and accent.
// Use it for a hook question, "the one sentence that matters", picking a word out of a claim.
//
// Timeline (30 fps, 150 f):
//   0–24     ground and dashed grid fade in
//   8/18/28  the three lines rise in one after another (16 f each)
//   46–64    cursor flies in to the selection's top-left corner
//   64–67    press
//   67–86    drag: the dashed marquee grows to the bottom-right corner
//   86–100   handles pop, the last line takes its gradient
//   100–122  cursor pulls the corner handle: the line scales up, a size badge counts
//   …–150    hold, badge fades
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, mix, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { type Kanal, mixHex, useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const SENTENCE_SELECT_DURATION = 150;

// small first line, big middle line, the big last line that gets selected and enlarged
export type SentenceSelectProps = { top: string; middle: string; bottom: string };
export const SENTENCE_SELECT_DEFAULTS: SentenceSelectProps = { top: 'Bir videonun en pahalı', middle: 'Anı', bottom: 'İlk saniye?' };

const GROW = 1.14; // final scale of the selected line

// gradient end of the selected line and the size badge colours, per channel (all on a light ground)
const TONE: Record<Kanal, { end: (ink: string, paper: string, accent: string) => string; badge: (ink: string, accent: string) => string; badgeInk: (ink: string, paper: string) => string }> = {
  orijinal: { end: (ink, paper) => mixHex(ink, paper, 0.5), badge: (ink) => ink, badgeInk: (_ink, paper) => paper },
  kisisel: { end: (ink, _paper, accent) => mixHex(accent, ink, 0.45), badge: (_ink, accent) => accent, badgeInk: (ink) => ink },
  pb: { end: (_ink, _paper, accent) => accent, badge: (_ink, accent) => accent, badgeInk: (ink) => ink },
  kb: { end: (_ink, _paper, accent) => accent, badge: (_ink, accent) => accent, badgeInk: () => '#ffffff' },
  urun: { end: (_ink, _paper, accent) => accent, badge: (_ink, accent) => accent, badgeInk: (ink) => ink },
  glass: { end: (_ink, _paper, accent) => accent, badge: (_ink, accent) => accent, badgeInk: () => '#04131A' },
};

const CURSOR = 'M0 0 L0 26 L7 19.5 L12 30 L16.5 28 L11.5 17.5 L20.5 17.5 Z';

export const SentenceSelect: React.FC<Partial<SentenceSelectProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(SENTENCE_SELECT_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal, safe } = useKit();
  const own = kanal === 'orijinal';
  const INK = own ? '#161616' : brand.ink;
  const PAPER = own ? '#F4F4F2' : brand.paper;
  const tone = TONE[kanal];
  const END = tone.end(INK, PAPER, brand.accent);

  // size from the longest line (bold sans ≈ 0.62 em a character), the last line leaves room for its padding and growth
  const avail = v ? 960 : 1400;
  const cw = 0.46; // measured: bold sans averages ~0.42 em a character
  const S = Math.min(
    v ? 230 : 200,
    avail / (GROW * (Math.max(3, P.bottom.length) * cw + 0.3)),
    avail / (Math.max(3, P.middle.length) * cw),
    avail / (Math.max(6, P.top.length) * cw * 0.42),
  );
  const TS = Math.max(v ? 40 : 36, S * 0.42);
  const padX = S * 0.14, padY = S * 0.07;
  const cx = W / 2, cy = (safe.t + H - safe.b) / 2;

  // entrances
  const gIn = ramp(frame, 0, 24, EASE.out);
  const lineIn = (start: number) => ramp(frame, start, 16, EASE.out);
  const enterStyle = (t: number): React.CSSProperties => ({
    opacity: t, transform: `translateY(${((1 - t) * S * 0.35).toFixed(2)}px)`, filter: t < 1 ? `blur(${((1 - t) * 10).toFixed(2)}px)` : undefined,
  });
  const l1 = lineIn(8), l2 = lineIn(18), l3 = lineIn(28);

  // cursor + selection
  const fly = ramp(frame, 46, 18, EASE.swift);
  const press = frame >= 64 && frame < 67 ? 0.88 : frame >= 100 && frame < 103 ? 0.9 : 1;
  const drag = ramp(frame, 67, 19, EASE.smooth);
  const pop = ramp(frame, 86, 12, EASE.overshoot);
  const tint = ramp(frame, 86, 14, EASE.out);
  const grow = ramp(frame, 100, 22, EASE.smooth);
  const s = mix(1, GROW, grow);
  const badge = ramp(frame, 98, 8, EASE.out) * (1 - ramp(frame, 128, 10, EASE.out));
  const leave = ramp(frame, 130, 14, EASE.exit);

  // cursor tip in selection-box fractions: from off-screen bottom-right on an arc to (0,0), then dragged to (1,1)
  const fx0 = v ? 1.5 : 1.3, fy0 = v ? 3.2 : 2.6;
  const cxF = frame < 67 ? mix(fx0, 0, fly) + Math.sin(Math.PI * fly) * 0.18 : mix(0, 1, drag);
  const cyF = frame < 67 ? mix(fy0, 0, fly) - Math.sin(Math.PI * fly) * 0.5 : mix(0, 1, drag);
  const cursorOn = frame >= 46 ? 1 - leave : 0;
  const CS = v ? 62 : 56;

  const endCol = mixHex(INK, END, tint);
  const chars = Array.from(P.bottom);
  const HS = Math.max(14, S * 0.11);
  const handle = (pos: React.CSSProperties) => (
    <div style={{
      position: 'absolute', ...pos, width: HS, height: HS, margin: -HS / 2, borderRadius: '50%', background: INK,
      transform: `scale(${(pop / s).toFixed(3)})`, boxShadow: `0 0 0 ${(3 / s).toFixed(2)}px ${PAPER}`,
    }} />
  );

  // dashed grid around the headline, fading towards its edges
  const cell = S * 0.95;
  const cols = 7, rows = v ? 9 : 6;
  const gx0 = cx - (cols / 2) * cell, gy0 = cy - (rows / 2) * cell;
  const gridScale = mix(1.05, 1, gIn);

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% ${((cy / H) * 100).toFixed(1)}%, ${PAPER} 35%, ${mixHex(PAPER, INK, 0.08)} 100%)`, overflow: 'hidden' }}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: gIn, transform: `scale(${gridScale})`, transformOrigin: `${cx}px ${cy}px` }}>
        <defs>
          <radialGradient id="ss-fade" cx={cx} cy={cy} r={Math.max(cols, rows) * cell * 0.55} gradientUnits="userSpaceOnUse">
            <stop offset="0.45" stopColor="#fff" stopOpacity={1} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </radialGradient>
          <mask id="ss-mask"><rect width={W} height={H} fill="url(#ss-fade)" /></mask>
        </defs>
        <g mask="url(#ss-mask)" stroke={alpha(INK, 0.2)} strokeWidth={2} strokeDasharray="10 10">
          {Array.from({ length: cols + 1 }, (_, i) => <line key={`c${i}`} x1={gx0 + i * cell} y1={gy0} x2={gx0 + i * cell} y2={gy0 + rows * cell} />)}
          {Array.from({ length: rows + 1 }, (_, i) => <line key={`r${i}`} x1={gx0} y1={gy0 + i * cell} x2={gx0 + cols * cell} y2={gy0 + i * cell} />)}
        </g>
      </svg>

      <div style={{ position: 'absolute', left: 0, right: 0, top: safe.t, bottom: safe.b, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: v ? 'center' : 'flex-start', color: INK }}>
          <div style={{ ...type(TS, 700), lineHeight: 1.15, whiteSpace: 'nowrap', marginBottom: S * 0.04, ...enterStyle(l1) }}>{P.top}</div>
          <div style={{ ...type(S, 800), lineHeight: 1.08, whiteSpace: 'nowrap', ...enterStyle(l2) }}>{P.middle}</div>

          {/* the selected line: text, marquee, handles, badge and cursor share one box so they follow its real size */}
          <div style={{ ...enterStyle(l3), marginTop: padY }}>
            <div style={{ position: 'relative', transform: `scale(${s.toFixed(4)})`, transformOrigin: v ? `50% ${-padY}px` : `${-padX}px ${-padY}px` }}>
              {/* gradient as per-letter colour: background-clip:text drops the glyphs in some rendered frames (a solid block remained) */}
              <div style={{ ...type(S, 800), lineHeight: 1.08, whiteSpace: 'nowrap' }}>
                {chars.map((ch, i) => <span key={i} style={{ color: mixHex(INK, endCol, Math.min(1, Math.max(0, ((i + 0.5) / chars.length - 0.25) / 0.75))) }}>{ch}</span>)}
              </div>

              <div style={{ position: 'absolute', left: -padX, top: -padY, right: -padX, bottom: -padY }}>
                {frame >= 67 && (
                  <div style={{
                    position: 'absolute', left: 0, top: 0, width: `${(drag * 100).toFixed(2)}%`, height: `${(drag * 100).toFixed(2)}%`,
                    border: `${(2.5 / s).toFixed(2)}px dashed ${alpha(INK, 0.85)}`, boxSizing: 'border-box',
                    background: alpha(INK, 0.035 * (1 - tint)),
                  }} />
                )}
                {pop > 0 && (
                  <>
                    {handle({ left: 0, top: 0 })}
                    {handle({ left: '100%', top: 0 })}
                    {handle({ left: 0, top: '100%' })}
                    {handle({ left: '100%', top: '100%' })}
                  </>
                )}
                {badge > 0 && (
                  <div style={{
                    position: 'absolute', right: 0, top: '100%', marginTop: 18 / s, transform: `scale(${(1 / s).toFixed(4)})`, transformOrigin: '100% 0',
                    opacity: badge, padding: `${TS * 0.16}px ${TS * 0.34}px`, borderRadius: TS * 0.3,
                    background: tone.badge(INK, brand.accent), color: tone.badgeInk(INK, PAPER), ...type(Math.max(26, TS * 0.62), 700), lineHeight: 1, whiteSpace: 'nowrap',
                  }}>%{Math.round(s * 100)}</div>
                )}
                {cursorOn > 0 && (
                  <svg width={CS} height={CS * 1.5} viewBox="0 0 24 36" style={{
                    position: 'absolute', left: `${(cxF * 100).toFixed(2)}%`, top: `${(cyF * 100).toFixed(2)}%`, overflow: 'visible',
                    transform: `scale(${(press / s).toFixed(4)})`, transformOrigin: '0 0', opacity: cursorOn,
                    filter: `drop-shadow(0 4px 6px ${alpha(INK, 0.25)})`,
                  }}>
                    <path d={CURSOR} fill={INK} stroke={PAPER} strokeWidth={1.6} strokeLinejoin="round" />
                  </svg>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
