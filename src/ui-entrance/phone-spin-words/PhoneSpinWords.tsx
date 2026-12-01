// phone-spin-words — original card (2026-11-02), not from video-shotcraft. Idea from a reference video
// found on Pinterest (an app explainer): a phone spins in the dark with a coloured rim light while big words
// change behind it ("10 leads", "message", "seconds"), soft coloured shapes floating around. Here the phone turns a
// full round (back plate and camera visible), settles facing us, and a word swaps behind it on each beat; the last
// word is in the accent colour. Pass `screen` (public/ path) to show your own app or site on the phone.
// Use it for a product in three words, a three-step explainer, "fast · simple · free".
//
// Built with CSS 3D (shared Phone3D body), no WebGL.
// Timeline (30 fps, 150 f):
//   0–24    phone rises in, already turning
//   0–100   one and a half turns, easing into facing us
//   10–…    words swap every `beat` frames (blur in, scale up, blur out)
//   …–150   last word holds, phone floats
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { mixHex, useBrand, useKit, withDefaults } from '../../_kit/Kit';
import { Phone3D } from '../../_lib/Phone3D';

export const PHONE_SPIN_WORDS_DURATION = 150;

// the words behind the phone (2–5, last one accented), optional screenshot on the phone, text on the drawn screen
export type PhoneSpinWordsProps = { words: string[]; screen: string; label: string };
export const PHONE_SPIN_WORDS_DEFAULTS: PhoneSpinWordsProps = { words: ['10 müşteri', '1 mesaj', '30 saniye'], screen: '', label: 'Yeni mesaj' };

export const PhoneSpinWords: React.FC<Partial<PhoneSpinWordsProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(PHONE_SPIN_WORDS_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#2F6BFF' : brand.accent;
  const ACC2 = own ? '#FF3B5C' : mixHex(brand.accent, '#FFFFFF', 0.35);
  const INK = own ? '#050608' : brand.ink;
  const PAPER = own ? '#F2F3F5' : brand.paper;
  const words = P.words.slice(0, 5);
  const n = Math.max(1, words.length);

  const pw = v ? 380 : 300, ph = pw * 2.05;
  const turn = ramp(frame, 0, 100, EASE.out);
  const ry = -540 * (1 - turn) + 14 * Math.sin(frame / 40) * turn;
  const rx = 10 + 6 * Math.sin(frame / 33);
  const rise = ramp(frame, 0, 24, EASE.snappy);
  const float = Math.sin(frame / 26) * 10;
  const tf = `translateY(${((1 - rise) * 300 + float).toFixed(2)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${(-8 + 4 * turn).toFixed(2)}deg)`;

  // words: each gets `beat` frames; the last one stays
  const beat = Math.floor(120 / n);
  const WS = Math.min(v ? 170 : 190, (W * (v ? 0.92 : 0.58)) / (Math.max(...words.map((w) => w.length), 4) * 0.58));

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, ${alpha(ACC, 0.22)} 0%, transparent 55%)` }} />
      {/* floating soft shapes */}
      {[[0.18, 0.28, ACC2, 1.4], [0.82, 0.7, ACC, 1.0], [0.75, 0.2, ACC2, 0.7]].map(([x, y, c, s], i) => (
        <div key={i} style={{
          position: 'absolute', left: W * (x as number) - 90 * (s as number), top: H * (y as number) - 90 * (s as number) + Math.sin(frame / 30 + i * 2) * 20,
          width: 180 * (s as number), height: 180 * (s as number), borderRadius: '32%', background: `linear-gradient(135deg, ${alpha(c as string, 0.9)}, ${alpha(c as string, 0.25)})`,
          filter: 'blur(26px)', opacity: 0.55 * ramp(frame, 6, 20, EASE.out), transform: `rotate(${(frame * (i % 2 ? 0.6 : -0.5)).toFixed(1)}deg)`,
        }} />
      ))}

      {/* words behind the phone */}
      {words.map((w, i) => {
        const t0 = 10 + i * beat;
        const a = ramp(frame, t0, 10, EASE.out);
        const out = i === n - 1 ? 0 : ramp(frame, t0 + beat - 8, 8, EASE.exit);
        const op = a * (1 - out);
        if (op <= 0) return null;
        const last = i === n - 1;
        return (
          <div key={i} style={{
            position: 'absolute', left: 0, width: v ? W : W * 0.62, top: (v ? H * 0.3 : H / 2) - WS * 0.6, textAlign: 'center', ...type(WS, 800), letterSpacing: '-0.03em', whiteSpace: 'nowrap',
            color: last ? ACC : alpha(PAPER, 0.92), opacity: op, filter: `blur(${((1 - a + out) * 14).toFixed(2)}px)`,
            transform: `scale(${(0.86 + 0.14 * a + 0.06 * out).toFixed(4)})`, textShadow: last ? `0 0 40px ${alpha(ACC, 0.5)}` : 'none',
          }}>{w}</div>
        );
      })}

      <AbsoluteFill style={{ perspective: 1800 }}>
        <Phone3D w={pw} h={ph} rim={ACC} glow={0.6} back transform={tf} style={{ left: (v ? W / 2 : W * 0.74) - pw / 2, top: (v ? H * 0.6 : H / 2) - ph / 2 }}>
          {P.screen
            ? <Img src={staticFile(P.screen)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
            : (
              <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(170deg, ${mixHex(ACC, INK, 0.35)} 0%, ${INK} 70%)` }}>
                <div style={{ position: 'absolute', left: '50%', top: '14%', transform: 'translateX(-50%)', ...type(pw * 0.2, 300), color: PAPER, fontVariantNumeric: 'tabular-nums' }}>09:41</div>
                <div style={{ position: 'absolute', left: '7%', right: '7%', top: '38%', borderRadius: pw * 0.06, padding: pw * 0.05, background: alpha(PAPER, 0.14), color: PAPER }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: pw * 0.03, ...type(pw * 0.055, 700) }}>
                    <div style={{ width: pw * 0.07, height: pw * 0.07, borderRadius: pw * 0.018, background: ACC }} />{P.label}
                  </div>
                  <div style={{ height: pw * 0.025, width: '85%', borderRadius: 4, background: alpha(PAPER, 0.35), marginTop: pw * 0.04 }} />
                  <div style={{ height: pw * 0.025, width: '60%', borderRadius: 4, background: alpha(PAPER, 0.22), marginTop: pw * 0.025 }} />
                </div>
              </div>
            )}
        </Phone3D>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
