// glow-prompt-card — original card (2026-11-04), not from video-shotcraft. Idea from a reference frame the
// found on Pinterest: a dark rounded card whose rim carries a rotating multi-colour light, one
// word typing in the middle with its newest letters glowing, a mouse pointer gliding in, two small fields under it.
// Our version: the rim colours, glow colour and texts follow the channel; the fields carry labels.
// Use it for a prompt/brief moment ("şunu yazdım"), a tool or style reveal, a one-word hook.
//
// Timeline (30 fps, 150 f):
//   0–18    card scales in, the rim light comes up (6–30) and keeps rotating
//   34–…    the word types (≤ 3 f a character); each new letter flickers once, glows, then cools to white
//   …       a text caret follows the last letter, blinks once typing is done
//   done-10 the mouse pointer glides in under the word's end
//   done+18 click: pointer dips, a ring ripples, the rim flares
//   done+20 the two fields rise in one after the other
//   …–150   hold
import React from 'react';
import { AbsoluteFill, random, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { type Kanal, KANAL_LOOK, useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const GLOW_PROMPT_CARD_DURATION = 150;

// the typed word, the left field's label (link icon), the right field's label (dropdown)
export type GlowPromptCardProps = { word: string; link: string; menu: string };
export const GLOW_PROMPT_CARD_DEFAULTS: GlowPromptCardProps = { word: 'Estetik', link: 'Bağlantı ekle', menu: 'Stil seç' };

// rim colours around the card, then the colour of the freshly typed letters
const RIM: Record<Kanal, string[]> = {
  orijinal: ['#2F6BFF', '#8A4DFF', '#FF4FD8', '#FF8A3D', '#E8FF6A', '#3DE0FF'],
  kisisel: ['#3DD6FF', '#7C5CFF', '#00F9F8', '#3DD6FF'],
  pb: ['#3D8BFF', '#6FD3FF', '#F3C969', '#FF7A3D'],
  kb: ['#ff5a1f', '#FFB21F', '#f6f3ec', '#ff5a1f'],
  get urun() { return [KANAL_LOOK.urun.accent2, KANAL_LOOK.urun.accent, '#ffffff', KANAL_LOOK.urun.accent2]; },
  glass: ['#8FEAEA', '#00F9F8', '#ffffff', '#8FEAEA'],
};
const GLOW: Record<Kanal, string> = { orijinal: '#5FF4FF', kisisel: '#00F9F8', pb: '#FF9A5C', kb: '#FF8A4C', get urun() { return KANAL_LOOK.urun.accent; }, glass: '#00F9F8' };

export const GlowPromptCard: React.FC<Partial<GlowPromptCardProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(GLOW_PROMPT_CARD_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const light = kanal === 'kb';
  const cols = RIM[kanal];
  const GL = GLOW[kanal];
  const INK = own ? '#050507' : brand.ink;
  const PAPER = own ? '#F1F1F1' : brand.paper;
  const BG = light ? '#e9edf0' : INK;
  const word = [...P.word];

  // card geometry (reference ≈ 2.2:1)
  const CW = v ? 940 : 1200, CH = v ? 430 : 540, R = CH * 0.12;
  const cx = (W - CW) / 2, cy = (H - CH) / 2;
  const FS = Math.min(CH * 0.19, (CW * 0.7) / Math.max(4, word.length * 0.56));

  // timing
  const cIn = ramp(frame, 0, 18, EASE.out);
  const rimIn = ramp(frame, 6, 24, EASE.smooth);
  const T0 = 34;
  const cps = Math.min(3, 40 / Math.max(1, word.length));
  const typed = Math.max(0, Math.min(word.length, Math.floor((frame - T0) / cps) + 1));
  const done = T0 + (word.length - 1) * cps;
  const click = done + 18;
  const flare = Math.sin(Math.PI * ramp(frame, click, 24, EASE.linear));
  const ptr = ramp(frame, done - 10, 26, EASE.snappy);
  const dip = frame >= click && frame < click + 5 ? 0.86 : 1;
  const ripple = ramp(frame, click, 16, EASE.out);
  const caret = frame < T0 ? 0 : frame <= done + 2 ? 1 : Math.floor(frame / 15) % 2 ? 0 : 1;

  // rotating rim: a conic sweep whose last quarter fades out so the light travels around the card
  const ang = 150 + frame * 2.6 + 40 * ramp(frame, click, 30, EASE.out);
  const stops = cols.map((c, i) => `${c} ${((i / (cols.length - 1)) * 72).toFixed(1)}%`).join(', ');
  const conic = `conic-gradient(from ${ang.toFixed(1)}deg at 50% 50%, ${stops}, ${alpha(cols[cols.length - 1], 0.15)} 86%, ${alpha(cols[0], 0.15)} 94%, ${cols[0]} 100%)`;
  const halo = (light ? 0.35 : 0.6) * rimIn * (1 + 0.5 * flare);

  const fieldH = CH * 0.12, fieldW = CW * 0.24, pad = CW * 0.075;
  const field = (i: number) => ramp(frame, click + 2 + i * 6, 14, EASE.out);
  const ico = alpha(PAPER, 0.7);

  return (
    <AbsoluteFill style={{ background: BG, overflow: 'hidden' }}>
      {/* soft coloured wash above the card, like the reference's purple sky */}
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 70% 40% at 50% ${v ? 30 : 18}%, ${alpha(cols[1], light ? 0.12 : 0.22 * rimIn)}, transparent 70%)` }} />

      <div style={{ position: 'absolute', left: cx, top: cy, width: CW, height: CH, opacity: cIn, transform: `scale(${(0.94 + 0.06 * cIn).toFixed(4)})` }}>
        {/* far halo and near glow: blurred copies of the rim */}
        <div style={{ position: 'absolute', inset: -CH * 0.22, borderRadius: R * 2.2, background: conic, filter: `blur(${CH * 0.22}px)`, opacity: halo }} />
        <div style={{ position: 'absolute', inset: -4, borderRadius: R + 4, background: conic, filter: `blur(${14 + 16 * flare}px)`, opacity: rimIn * (0.75 + 0.25 * flare) }} />
        {/* faint base line, then the sharp rim */}
        <div style={{ position: 'absolute', inset: 0, borderRadius: R, border: `2px solid ${alpha(PAPER, 0.1)}`, boxSizing: 'border-box' }} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: R, background: conic, opacity: rimIn }} />
        <div style={{ position: 'absolute', inset: 2.5, borderRadius: R - 2.5, background: INK }} />

        {/* the word */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: CH * 0.42 - FS * 0.6, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <span style={{ position: 'relative', display: 'inline-block', ...type(FS, 500), color: PAPER, letterSpacing: '-0.01em' }}>
            {word.slice(0, typed).map((ch, i) => {
              const age = frame - (T0 + i * cps);
              const g = 1 - ramp(age, 0, 16, EASE.out);
              // the first two frames of a letter show a scrambled glyph from the word itself
              const shown = age < 2 && ch.trim() ? word[Math.floor(random(`gpc-${i}-${age}`) * word.length)] : ch;
              return (
                <span key={i} style={{
                  color: g > 0.05 ? GL : PAPER,
                  opacity: g > 0.05 ? 0.75 + 0.25 * g : 1,
                  textShadow: g > 0.05 ? `0 0 ${(6 + 18 * g).toFixed(1)}px ${alpha(GL, 0.9 * g)}, 0 0 ${(24 * g).toFixed(1)}px ${alpha(GL, 0.6 * g)}` : 'none',
                  display: 'inline-block', transform: `translateY(${(-FS * 0.08 * g * g).toFixed(2)}px)`, whiteSpace: 'pre',
                }}>{shown}</span>
              );
            })}
            <span style={{ display: 'inline-block', width: Math.max(2, FS * 0.05), height: FS * 0.95, marginLeft: FS * 0.06, verticalAlign: 'middle', background: GL, boxShadow: `0 0 12px ${alpha(GL, 0.8)}`, opacity: caret }} />

            {/* mouse pointer, resting under the word's end */}
            <div style={{
              position: 'absolute', left: '100%', top: FS * 0.95, width: FS * 0.5, height: FS * 0.5,
              opacity: ptr, transform: `translate(${((1 - ptr) * CW * 0.22).toFixed(1)}px, ${((1 - ptr) * CH * 0.35).toFixed(1)}px) scale(${dip})`, transformOrigin: '10% 8%',
            }}>
              <div style={{ position: 'absolute', left: '8%', top: '6%', width: FS * 0.6, height: FS * 0.6, marginLeft: -FS * 0.3, marginTop: -FS * 0.3, borderRadius: '50%', border: `2px solid ${alpha(GL, 0.8 * (1 - ripple))}`, transform: `scale(${(0.2 + ripple).toFixed(3)})`, opacity: frame >= click ? 1 : 0 }} />
              <svg width="100%" height="100%" viewBox="0 0 24 24"><path d="M3 2.5 19.5 12l-7 1.6-3.6 6.6z" fill={INK} stroke={PAPER} strokeWidth={1.4} strokeLinejoin="round" /></svg>
            </div>
          </span>
        </div>

        {/* two fields bottom-left */}
        {[{ label: P.link, i: 0 }, { label: P.menu, i: 1 }].map(({ label, i }) => {
          const t = field(i);
          return (
            <div key={i} style={{
              position: 'absolute', left: pad + i * (fieldW + CW * 0.018), bottom: CH * 0.13, width: fieldW, height: fieldH, borderRadius: fieldH / 2,
              border: `1.5px solid ${alpha(PAPER, 0.18 + 0.22 * t)}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: `0 ${fieldH * 0.4}px`, gap: fieldH * 0.2, opacity: t, transform: `translateY(${((1 - t) * 18).toFixed(2)}px)`,
            }}>
              <span style={{ ...type(fieldH * 0.36, 500), color: alpha(PAPER, 0.72), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</span>
              {i === 0
                ? <svg width={fieldH * 0.42} height={fieldH * 0.42} viewBox="0 0 24 24" fill="none" stroke={ico} strokeWidth={2} strokeLinecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>
                : <svg width={fieldH * 0.32} height={fieldH * 0.32} viewBox="0 0 24 24" fill={ico}><path d="M5 8h14l-7 9z" /></svg>}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
