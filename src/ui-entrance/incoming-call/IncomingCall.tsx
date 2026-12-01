// incoming-call — original card (2026-11-02), not from video-shotcraft. Idea from a reference video the
// found on Pinterest (a launch teaser): a black phone-call screen, "NEW PROJECT · incoming…", a slide-to-answer
// bar; after it is answered, single words appear one at a time on a grey band ("something… is… coming"). Here the call
// rings (pulsing rings round the knob), the knob slides across, the screen flashes, and the words follow.
// Use it for a launch teaser, "coming soon", a surprise announcement.
//
// Timeline (30 fps, 150 f):
//   0–14    caller name and status fade in, knob pulses
//   36–54   knob slides to answer, bar fills
//   54–62   flash to the word band
//   62–…    words one by one (`step` frames each), the last one in the accent colour
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const INCOMING_CALL_DURATION = 150;

// caller, status line, slider hint, the words shown after answering (2–6)
export type IncomingCallProps = { caller: string; status: string; hint: string; words: string[] };
export const INCOMING_CALL_DEFAULTS: IncomingCallProps = { caller: 'YENİ PROJE', status: 'arıyor…', hint: 'cevaplamak için kaydır', words: ['Çok', 'yakında', 'bir şey', 'geliyor'] };

export const IncomingCall: React.FC<Partial<IncomingCallProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(INCOMING_CALL_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#34C759' : brand.accent;
  const INK = own ? '#000000' : brand.ink;
  const PAPER = own ? '#FFFFFF' : brand.paper;
  const words = P.words.slice(0, 6);

  const BW = v ? 700 : 620, BH = v ? 130 : 112, K = BH - 16;
  const bx = (W - BW) / 2, by = H * (v ? 0.62 : 0.66);
  const slide = ramp(frame, 36, 18, EASE.swift);
  const callOut = ramp(frame, 54, 6, EASE.out);
  const flash = Math.sin(Math.PI * ramp(frame, 52, 10, EASE.linear));
  const callIn = ramp(frame, 0, 14, EASE.out) * (1 - callOut);
  const step = Math.max(12, Math.floor(84 / Math.max(1, words.length)));
  const shake = frame < 36 ? Math.sin(frame * 1.9) * 3 * (Math.floor(frame / 12) % 2) : 0;

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      {/* call screen */}
      <div style={{ position: 'absolute', inset: 0, opacity: callIn }}>
        <div style={{ position: 'absolute', left: 0, width: W, top: H * (v ? 0.36 : 0.3), textAlign: 'center', ...type(v ? 92 : 84, 800), color: PAPER, letterSpacing: '0.01em' }}>{P.caller}</div>
        <div style={{ position: 'absolute', left: 0, width: W, top: H * (v ? 0.36 : 0.3) + (v ? 120 : 108), textAlign: 'center', ...type(v ? 38 : 34, 400), color: alpha(PAPER, 0.6) }}>{P.status}</div>
        <div style={{ position: 'absolute', left: bx, top: by, width: BW, height: BH, borderRadius: BH / 2, background: alpha(PAPER, 0.12), overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: K + 16 + slide * (BW - K - 16), borderRadius: BH / 2, background: alpha(ACC, 0.25 + 0.4 * slide) }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingLeft: K, ...type(v ? 32 : 28, 500), color: alpha(PAPER, 0.55 * (1 - slide)) }}>{P.hint}</div>
        </div>
        {/* knob with ringing pulses */}
        {[0, 1].map((j) => {
          const t = ((frame + j * 15) % 30) / 30;
          return <div key={j} style={{ position: 'absolute', left: bx + 8 + K / 2 - (K / 2) * (1 + t), top: by + 8 + K / 2 - (K / 2) * (1 + t), width: K * (1 + t), height: K * (1 + t), borderRadius: '50%', border: `3px solid ${alpha(ACC, 0.6 * (1 - t))}`, opacity: 1 - slide }} />;
        })}
        <div style={{ position: 'absolute', left: bx + 8 + slide * (BW - K - 16) + shake, top: by + 8, width: K, height: K, borderRadius: '50%', background: ACC, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 30px ${alpha(ACC, 0.6)}` }}>
          <svg width={K * 0.46} height={K * 0.46} viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1Z" fill={INK} /></svg>
        </div>
      </div>
      <AbsoluteFill style={{ background: PAPER, opacity: flash * 0.5 }} />

      {/* words on a grey band */}
      {frame >= 58 && (
        <div style={{ position: 'absolute', left: 0, width: W, top: H / 2 - (v ? 150 : 120), height: v ? 300 : 240, background: alpha(PAPER, 0.42 * ramp(frame, 58, 8, EASE.out)), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {words.map((w, i) => {
            const t0 = 62 + i * step, last = i === words.length - 1;
            const on = frame >= t0 && (last || frame < t0 + step);
            if (!on) return null;
            const a = ramp(frame, t0, 6, EASE.snappy);
            return <div key={i} style={{ ...type(v ? 120 : 110, 900), color: last ? ACC : INK, letterSpacing: '0.02em', transform: `scale(${(1.15 - 0.15 * a).toFixed(4)})`, opacity: a, textShadow: last ? `0 0 26px ${alpha(ACC, 0.5)}` : 'none' }}>{w.toLocaleUpperCase('tr')}</div>;
          })}
        </div>
      )}
    </AbsoluteFill>
  );
};
