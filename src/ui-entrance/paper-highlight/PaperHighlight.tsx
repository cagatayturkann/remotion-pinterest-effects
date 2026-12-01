// paper-highlight — original card (2026-11-02), not from video-shotcraft. Idea from a reference video
// found on Pinterest: a paragraph printed on crumpled paper, a highlighter swiping one word, the camera
// diving into that word, then the word alone on a dark screen. Here the paper texture is drawn in code (turbulence +
// light), the marked word sits dead centre so the dive needs no measuring, and the cut to dark keeps the word.
// Use it for one key word from a document, a definition, a quote, an archive line.
//
// Timeline (30 fps, 150 f):
//   0–16     paper and text fade in
//   22–42    highlighter swipes the word
//   44–100   camera dives into the word, the rest blurs
//   98–112   cut to dark, the word stays
//   …–150    hold
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const PAPER_HIGHLIGHT_DURATION = 150;

// the paragraph as lines; put the marked word in {braces} in one line
export type PaperHighlightProps = { lines: string[] };
export const PAPER_HIGHLIGHT_DEFAULTS: PaperHighlightProps = {
  lines: ['Kişisel öğrenmenin rolü', 'İyi bir öğretmen, öğrencisine', 'kendi yolunu çizmeyi ve', 'bir şey {üretmeyi} öğretir;', 'gerisi sabır ve tekrardır.'],
};

export const PaperHighlight: React.FC<Partial<PaperHighlightProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(PAPER_HIGHLIGHT_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const MARK = own ? '#F3E25A' : brand.accent;
  const PAPERC = own ? '#ECEAE4' : '#ECE9E1';
  const TEXT = '#2B2B2B';
  const DARK = own ? '#141414' : brand.ink;
  const LIGHT = own ? '#EDEDED' : brand.paper;

  const fi = Math.max(0, P.lines.findIndex((l) => /\{.+\}/.test(l)));
  const m = (P.lines[fi] ?? '').match(/^(.*?)\{(.+?)\}(.*)$/) ?? ['', P.lines[fi] ?? '', '', ''];
  const [, before, word, after] = m;
  const FS = v ? 64 : 58, LH = FS * 1.45;

  const fIn = ramp(frame, 0, 16, EASE.out);
  const swipe = ramp(frame, 22, 20, EASE.swift);
  const dive = ramp(frame, 44, 56, EASE.smooth);
  const zoom = 1 + 2.6 * dive;
  const dark = ramp(frame, 98, 14, EASE.out);
  const plain = (l: string) => l.replace(/[{}]/g, '');

  return (
    <AbsoluteFill style={{ background: DARK, overflow: 'hidden' }}>
      <AbsoluteFill style={{ opacity: fIn * (1 - dark), transformOrigin: '50% 50%', transform: `scale(${(zoom * 1.07).toFixed(4)}) rotate(${(-2 + 2 * dive).toFixed(2)}deg)` }}>
        {/* crumpled paper: turbulence lit from the top left */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <filter id="ph-crumple" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves={4} seed={7} result="n" />
            <feDiffuseLighting in="n" surfaceScale={5} lightingColor={PAPERC} result="l"><feDistantLight azimuth={225} elevation={52} /></feDiffuseLighting>
          </filter>
          <rect width={W} height={H} filter="url(#ph-crumple)" />
        </svg>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, transparent 40%, ${alpha('#000000', 0.25)} 100%)` }} />
        {/* lines above, the marked line in the middle, lines below */}
        <div style={{ position: 'absolute', left: 0, width: W, bottom: H / 2 + LH / 2, textAlign: 'center', ...type(FS, 500), lineHeight: `${LH}px`, color: TEXT, filter: `blur(${(dive * 3).toFixed(2)}px)` }}>
          {P.lines.slice(0, fi).map((l, i) => <div key={i} style={{ fontWeight: i === 0 ? 800 : 500 }}>{plain(l)}</div>)}
        </div>
        <div style={{ position: 'absolute', left: 0, width: W, top: H / 2 - LH / 2, height: LH, display: 'flex', alignItems: 'center', ...type(FS, 500), color: TEXT, whiteSpace: 'pre' }}>
          <div style={{ flex: 1, textAlign: 'right', filter: `blur(${(dive * 3).toFixed(2)}px)` }}>{before}</div>
          <div style={{ position: 'relative', padding: '0 6px' }}>
            <div style={{ position: 'absolute', left: 0, top: '12%', height: '76%', width: `${(swipe * 100).toFixed(2)}%`, background: alpha(MARK, 0.85), borderRadius: 4, mixBlendMode: 'multiply' }} />
            <span style={{ position: 'relative', fontWeight: 700 }}>{word}</span>
          </div>
          <div style={{ flex: 1, textAlign: 'left', filter: `blur(${(dive * 3).toFixed(2)}px)` }}>{after}</div>
        </div>
        <div style={{ position: 'absolute', left: 0, width: W, top: H / 2 + LH / 2, textAlign: 'center', ...type(FS, 500), lineHeight: `${LH}px`, color: TEXT, filter: `blur(${(dive * 3).toFixed(2)}px)` }}>
          {P.lines.slice(fi + 1).map((l, i) => <div key={i}>{plain(l)}</div>)}
        </div>
      </AbsoluteFill>
      {/* the word alone on dark */}
      <div style={{ position: 'absolute', left: 0, width: W, top: H / 2 - FS * 1.6, textAlign: 'center', ...type(FS * 2.6, 800), color: LIGHT, opacity: dark, letterSpacing: '-0.02em', transform: `scale(${(1.08 - 0.08 * dark).toFixed(4)})` }}>
        {word}
        <div style={{ height: FS * 0.12, width: `${(dark * 60).toFixed(1)}%`, margin: '6px auto 0', background: MARK, borderRadius: 4 }} />
      </div>
    </AbsoluteFill>
  );
};
