// product-promo — original card (2026-11-02), not from video-shotcraft. Idea from a reference video the
// found on Pinterest (an e-book ad): a book cover standing in 3D, a list of what's inside with ticks, a round
// price badge, and social-media bubbles (likes, comments, a sale) floating up around it. Here the book turns in, the
// ticks land one by one, the price badge pops, and the bubbles rise. Pass `cover` (public/ path) for your own cover.
// Use it for a digital product, a course, a guide, a preset pack, a template.
//
// Timeline (30 fps, 180 f):
//   0–28     book turns in, title on the cover
//   30–90    title / subtitle, then the list with ticks, 12 f apart
//   96–112   price badge pops, note under it
//   40–180   bubbles float up from the bottom
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { mixHex, useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const PRODUCT_PROMO_DURATION = 180;

// product title and subtitle (also printed on the drawn cover), list items (2–5), price, a note, optional cover image
export type ProductPromoProps = { title: string; subtitle: string; bullets: string[]; price: string; note: string; cover: string };
export const PRODUCT_PROMO_DEFAULTS: ProductPromoProps = {
  title: 'Instagram Büyüme Rehberi', subtitle: 'Adım adım, sade bir plan', bullets: ['30 günlük içerik planı', '40 kanca kalıbı', 'Haftalık ölçüm tablosu'],
  price: '₺99', note: 'Sınırlı süre', cover: '',
};

// floating bubbles: icon kind + text (icons are drawn, no emoji font needed)
const BUBBLES = [['heart', '128'], ['comment', '24'], ['sale', '+1 satış'], ['heart', '256'], ['bell', 'yeni'], ['sale', '+1 satış']];
const BubbleIcon: React.FC<{ k: string; c: string; s: number }> = ({ k, c, s }) => (
  <svg width={s} height={s} viewBox="0 0 24 24">
    {k === 'heart' && <path d="M12 21C6 16.5 2.5 13 2.5 8.8 2.5 6 4.7 4 7.3 4c1.9 0 3.6 1 4.7 2.6C13.1 5 14.8 4 16.7 4c2.6 0 4.8 2 4.8 4.8 0 4.2-3.5 7.7-9.5 12.2Z" fill={c} />}
    {k === 'comment' && <path d="M4 5h16v11H9l-5 4Z" fill="none" stroke={c} strokeWidth={2.4} strokeLinejoin="round" />}
    {k === 'sale' && <path d="M3 12 12 3h8v8l-9 9Z M16 7.5a1.2 1.2 0 1 0 0 .01" fill="none" stroke={c} strokeWidth={2.2} strokeLinejoin="round" />}
    {k === 'bell' && <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4Z M10 20a2 2 0 0 0 4 0" fill="none" stroke={c} strokeWidth={2.2} strokeLinejoin="round" />}
  </svg>
);

export const ProductPromo: React.FC<Partial<ProductPromoProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(PRODUCT_PROMO_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#E53935' : brand.accent;
  const GOLD = own ? '#FFC93C' : mixHex(brand.accent, '#FFD54A', 0.6);
  const INK = own ? '#08090C' : brand.ink;
  const PAPER = own ? '#F5F5F7' : brand.paper;
  const rgb = parseInt(ACC.slice(1, 7), 16);
  const bright = 0.299 * (rgb >> 16) + 0.587 * ((rgb >> 8) & 255) + 0.114 * (rgb & 255) > 170; // text on a bright accent turns dark

  const BW = v ? 440 : 400, BH = BW * 1.38, T = BW * 0.09; // book
  const bx = v ? W / 2 : W * 0.3, by = v ? H * 0.31 : H / 2;
  const turn = ramp(frame, 0, 28, EASE.snappy);
  const ry = -70 + 48 * turn + Math.sin(frame / 40) * 4;
  const lx = v ? W * 0.1 : W * 0.53, ly = v ? H * 0.56 : H * 0.24, LWd = v ? W * 0.8 : W * 0.4;
  const pop = ramp(frame, 96, 16, EASE.overshoot);

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${v ? '50% 30%' : '30% 50%'}, ${mixHex(INK, ACC, 0.18)} 0%, ${INK} 65%)`, overflow: 'hidden' }}>
      {/* book */}
      <AbsoluteFill style={{ perspective: 2000 }}>
        <div style={{ position: 'absolute', left: bx - BW / 2, top: by - BH / 2, width: BW, height: BH, transformStyle: 'preserve-3d', transform: `rotateY(${ry.toFixed(2)}deg) rotateX(4deg)`, opacity: turn }}>
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} style={{ position: 'absolute', inset: 0, borderRadius: 6, transform: `translateZ(${(-(T * (i + 1)) / 6).toFixed(2)}px)`, background: i === 5 ? mixHex(ACC, '#000000', 0.5) : '#ECE8DF', boxShadow: `inset -2px 0 0 ${alpha('#000000', 0.15)}` }} />
          ))}
          <div style={{ position: 'absolute', inset: 0, borderRadius: 6, overflow: 'hidden', background: `linear-gradient(160deg, ${mixHex(ACC, '#FFFFFF', 0.1)} 0%, ${mixHex(ACC, '#000000', 0.45)} 100%)`, boxShadow: `0 30px 60px ${alpha('#000000', 0.6)}` }}>
            {P.cover ? <Img src={staticFile(P.cover)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
              <div style={{ position: 'absolute', inset: 0, padding: BW * 0.1, boxSizing: 'border-box', color: bright ? INK : PAPER }}>
                <div style={{ ...type(BW * 0.05, 700), letterSpacing: '0.2em', opacity: 0.8 }}>REHBER</div>
                <div style={{ ...type(BW * 0.12, 900), lineHeight: 1.02, marginTop: BW * 0.06, textWrap: 'balance' }}>{P.title}</div>
                <div style={{ position: 'absolute', left: BW * 0.1, right: BW * 0.1, bottom: BW * 0.1, ...type(BW * 0.05, 600), opacity: 0.85 }}>{P.subtitle}</div>
                <div style={{ position: 'absolute', right: -BW * 0.12, top: BH * 0.4, width: BW * 0.6, height: BW * 0.6, borderRadius: '50%', border: `${BW * 0.03}px solid ${alpha(PAPER, 0.25)}` }} />
              </div>
            )}
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: BW * 0.05, background: `linear-gradient(90deg, ${alpha('#000000', 0.35)}, transparent)` }} />
          </div>
        </div>
      </AbsoluteFill>

      {/* title + list */}
      <div style={{ position: 'absolute', left: lx, top: ly, width: LWd, textAlign: v ? 'center' : 'left' }}>
        <div style={{ ...type(v ? 62 : 58, 900), color: PAPER, lineHeight: 1.05, opacity: ramp(frame, 30, 14, EASE.out), textWrap: 'balance' }}>{P.title}</div>
        <div style={{ ...type(v ? 34 : 30, 500), color: alpha(PAPER, 0.7), marginTop: 14, opacity: ramp(frame, 36, 14, EASE.out) }}>{P.subtitle}</div>
        <div style={{ marginTop: v ? 40 : 34, display: 'inline-flex', flexDirection: 'column', gap: v ? 22 : 18, textAlign: 'left' }}>
          {P.bullets.slice(0, 5).map((b, i) => {
            const a = ramp(frame, 50 + i * 12, 14, EASE.snappy);
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, opacity: a, transform: `translateX(${((1 - a) * 30).toFixed(2)}px)`, ...type(v ? 38 : 34, 600), color: PAPER }}>
                <div style={{ width: v ? 44 : 38, height: v ? 44 : 38, borderRadius: '50%', background: ACC, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transform: `scale(${(0.6 + 0.4 * a).toFixed(3)})` }}>
                  <svg width="60%" height="60%" viewBox="0 0 24 24"><path d="M5 12.5 10 17 19 7" fill="none" stroke={bright ? INK : PAPER} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>
                </div>
                {b}
              </div>
            );
          })}
        </div>
      </div>

      {/* price badge */}
      <div style={{
        position: 'absolute', left: bx + BW * 0.28, top: by + BH * 0.22, width: BW * 0.5, height: BW * 0.5, borderRadius: '50%', background: GOLD, color: INK,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop.toFixed(4)}) rotate(-12deg)`, boxShadow: `0 10px 30px ${alpha('#000000', 0.5)}`,
      }}>
        <div style={{ ...type(BW * 0.15, 900), lineHeight: 1 }}>{P.price}</div>
        <div style={{ ...type(BW * 0.05, 700), marginTop: 6 }}>{P.note}</div>
      </div>

      {/* bubbles */}
      {BUBBLES.map(([ic, tx], i) => {
        const t0 = 40 + i * 20;
        const k = ramp(frame, t0, 70, EASE.linear);
        if (k <= 0 || k >= 1) return null;
        const x = (v ? [0.12, 0.78, 0.2, 0.7, 0.85, 0.3] : [0.08, 0.44, 0.16, 0.9, 0.48, 0.86])[i] * W;
        return (
          <div key={i} style={{
            position: 'absolute', left: x, top: H * (0.95 - 0.55 * k), opacity: Math.sin(Math.PI * k), display: 'flex', alignItems: 'center', gap: 10,
            padding: '12px 20px', borderRadius: 30, background: alpha(PAPER, 0.12), border: `1.5px solid ${alpha(PAPER, 0.25)}`, ...type(v ? 30 : 26, 700), color: PAPER,
            backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
          }}>
            <BubbleIcon k={ic} c={ic === 'heart' ? '#FF4D6D' : ic === 'sale' ? GOLD : PAPER} s={v ? 30 : 26} />{tx}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
