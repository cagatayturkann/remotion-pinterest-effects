// search-glow — original card (2026-11-02), not from video-shotcraft. Idea from a reference frame the
// found on Pinterest (a search engine's dark launch visual): a wordmark over a long search bar whose rim lights
// up in a multi-colour glow. Our version uses our own wordmark and channel colours: the rim draws in left to right,
// a query types into the bar, enter is pressed and the glow flares.
// Use it for "you searched for this", a site/product launch, a question as a hook.
//
// Timeline (30 fps, 120 f):
//   0–20    wordmark rises in
//   12–40   bar fades in, its coloured rim draws left to right with a glow under it
//   44–…    query types (≤ 2 f a character)
//   …+6     enter: bar dips, glow flares, the chip lights
//   …–120   hold
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { type Kanal, KANAL_LOOK, useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const SEARCH_GLOW_DURATION = 120;

// wordmark (empty = the channel's name), the typed query, the chip on the right
export type SearchGlowProps = { title: string; query: string; chip: string };
export const SEARCH_GLOW_DEFAULTS: SearchGlowProps = { title: '', query: 'nasıl çalışıyordu?', chip: 'Yapay Zekâ' };

const RIM: Record<Kanal, string[]> = {
  orijinal: ['#34A853', '#FBBC05', '#EA4335', '#4285F4'],
  kisisel: ['#00F9F8', '#3DD6FF', '#7C5CFF', '#00F9F8'],
  pb: ['#FF7A3D', '#F3C969', '#3D8BFF', '#6FD3FF'],
  kb: ['#ff5a1f', '#FFB21F', '#f6f3ec', '#ff5a1f'],
  get urun() { return [KANAL_LOOK.urun.accent, KANAL_LOOK.urun.accent2, '#ffffff', KANAL_LOOK.urun.accent]; },
  glass: ['#00F9F8', '#8FEAEA', '#ffffff', '#00F9F8'],
};

export const SearchGlow: React.FC<Partial<SearchGlowProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(SEARCH_GLOW_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const cols = RIM[kanal];
  const INK = own ? '#000000' : brand.ink;
  const PAPER = own ? '#F1F1F1' : brand.paper;
  const title = P.title || brand.name;

  const BW = v ? 940 : 1180, BH = v ? 112 : 96, R = BH / 2;
  const bx = (W - BW) / 2, by = H / 2 + (v ? 40 : 60);
  const TS = Math.min(v ? 170 : 200, ((v ? 980 : 1500) / Math.max(4, title.length)) * 1.7);

  const tIn = ramp(frame, 0, 20, EASE.out);
  const bIn = ramp(frame, 12, 14, EASE.out);
  const draw = ramp(frame, 14, 26, EASE.smooth);
  const cps = Math.min(2, 50 / Math.max(1, P.query.length));
  const typed = Math.max(0, Math.min(P.query.length, Math.floor((frame - 44) / cps)));
  const done = 44 + P.query.length * cps;
  const enter = ramp(frame, done + 6, 8, EASE.out);
  const flare = Math.sin(Math.PI * ramp(frame, done + 6, 22, EASE.linear));
  const dip = frame >= done + 6 && frame <= done + 11 ? 0.985 : 1;
  const caret = frame < done ? 1 : Math.floor(frame / 15) % 2 ? 0 : 1;
  const grad = `linear-gradient(90deg, ${cols.map((c, i) => `${c} ${(i / (cols.length - 1)) * 100}%`).join(', ')})`;
  const clip = `inset(-60px ${((1 - draw) * 100).toFixed(2)}% -60px -60px)`;
  const ico = alpha(PAPER, 0.85);
  const IS = BH * 0.4;

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      {/* wordmark */}
      <div style={{
        position: 'absolute', left: 0, width: W, top: by - TS * 1.25 - (v ? 60 : 50), textAlign: 'center', ...type(TS, 600), color: PAPER,
        letterSpacing: '-0.03em', opacity: tIn, transform: `translateY(${((1 - tIn) * 30).toFixed(2)}px)`, whiteSpace: 'nowrap',
      }}>{title}</div>

      <div style={{ position: 'absolute', left: bx, top: by, width: BW, height: BH, opacity: bIn, transform: `scale(${dip})` }}>
        {/* glow: blurred copy of the rim, wider over the top edge like the reference */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: -18, height: BH * 0.7, borderRadius: R, background: grad, filter: `blur(${28 + 20 * flare}px)`, opacity: 0.55 + 0.35 * flare, clipPath: clip }} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: R, background: grad, clipPath: clip, boxShadow: `0 0 ${18 + 30 * flare}px ${alpha(cols[0], 0.35)}` }} />
        {/* the part of the rim not drawn yet stays a faint line */}
        <div style={{ position: 'absolute', inset: 0, borderRadius: R, border: `2px solid ${alpha(PAPER, 0.12)}`, boxSizing: 'border-box' }} />
        <div style={{ position: 'absolute', inset: 3, borderRadius: R - 3, background: INK }} />

        {/* content */}
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: `0 ${BH * 0.32}px`, gap: BH * 0.24 }}>
          <svg width={IS} height={IS} viewBox="0 0 24 24" fill="none" stroke={ico} strokeWidth={2.4} strokeLinecap="round"><circle cx={10} cy={10} r={6.5} /><path d="m15 15 6 6" /></svg>
          <div style={{ flex: 1, ...type(BH * 0.38, 500), color: PAPER, whiteSpace: 'nowrap', overflow: 'hidden' }}>
            {P.query.slice(0, typed)}
            <span style={{ display: 'inline-block', width: 3, height: BH * 0.42, marginLeft: 2, verticalAlign: 'text-bottom', background: PAPER, opacity: frame >= 40 ? caret : 0 }} />
          </div>
          <svg width={IS} height={IS} viewBox="0 0 24 24" fill="none" stroke={ico} strokeWidth={2} strokeLinecap="round"><rect x={9} y={3} width={6} height={11} rx={3} /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg>
          <svg width={IS} height={IS} viewBox="0 0 24 24" fill="none" stroke={ico} strokeWidth={2} strokeLinecap="round"><path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" /><circle cx={12} cy={12} r={3.2} /></svg>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, height: BH * 0.62, padding: `0 ${BH * 0.2}px`, borderRadius: BH * 0.31,
            background: alpha(cols[0], 0.08 + 0.3 * enter), border: `1.5px solid ${alpha(enter > 0.5 ? cols[0] : PAPER, 0.25 + 0.5 * enter)}`,
            ...type(BH * 0.27, 600), color: PAPER, whiteSpace: 'nowrap',
          }}>
            <svg width={BH * 0.28} height={BH * 0.28} viewBox="0 0 24 24" fill="none" stroke={PAPER} strokeWidth={2.2} strokeLinecap="round"><circle cx={10} cy={10} r={6} /><path d="m14.5 14.5 5 5M10 7v6M7 10h6" /></svg>
            {P.chip}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
