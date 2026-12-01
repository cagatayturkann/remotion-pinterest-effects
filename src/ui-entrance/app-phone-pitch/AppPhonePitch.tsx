// app-phone-pitch — original card (2026-11-02), not from video-shotcraft. Idea from a reference frame
// found on Pinterest (an app promo): a phone tilted in the dark with a glowing rim and a pool of light under
// it, its screen an app dashboard (balance, growing chart, cards), and next to it a pitch line that comes in line by
// line with one phrase in the accent colour. Here the phone swings in, the dashboard builds itself (balance counts up,
// chart draws), the lines arrive. Pass `screen` (a screenshot in public/) to show your own app or site instead.
// Use it for an app / site promo, a product result, "this is what it looks like".
//
// Timeline (30 fps, 180 f):
//   0–30    phone swings up into place, light pool grows
//   18–60   dashboard parts come in (header, chips, balance, chart, cards)
//   40–120  balance counts up, chart draws
//   56–110  pitch lines, 14 f apart; the accent line glows
//   …–180   hold, phone floats
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { useBrand, useKit, withDefaults } from '../../_kit/Kit';
import { Phone3D } from '../../_lib/Phone3D';

export const APP_PHONE_PITCH_DURATION = 180;

// app name, balance (counts up), currency sign, chart month labels, section title, pitch lines, which line is
// accented, optional screenshot for the screen (public/ path; empty = the built-in dashboard)
export type AppPhonePitchProps = {
  app: string; balance: number; currency: string; months: string[]; section: string; lines: string[]; accentLine: number; screen: string;
};
export const APP_PHONE_PITCH_DEFAULTS: AppPhonePitchProps = {
  app: 'Planım', balance: 1136, currency: '₺', months: ['Oca', 'Şub', 'Mar', 'Nis', 'May'], section: 'Öne çıkanlar',
  lines: ['Kısa sürede,', 'sade bir planla', 'hedefine ulaş.'], accentLine: 2, screen: '',
};

// a fixed, rising series with small wiggles (no randomness)
const SERIES = Array.from({ length: 40 }, (_, i) => 0.18 + 0.55 * (i / 39) ** 1.4 + 0.06 * Math.sin(i * 1.3) + 0.03 * Math.sin(i * 3.1));

const Dashboard: React.FC<{ P: AppPhonePitchProps; f: number; ACC: string; PAPER: string }> = ({ P, f, ACC, PAPER }) => {
  // drawn on a 440×900 screen, the parent scales it
  const show = (start: number) => ({ opacity: ramp(f, start, 14, EASE.out), transform: `translateY(${((1 - ramp(f, start, 14, EASE.out)) * 16).toFixed(2)}px)` });
  const bal = Math.round(P.balance * ramp(f, 40, 70, EASE.out));
  const draw = ramp(f, 50, 70, EASE.out);
  const n = Math.max(2, Math.round(SERIES.length * draw));
  const cw = 440, chTop = 300, chH = 200;
  const pts = SERIES.slice(0, n).map((v, i) => `${(i / (SERIES.length - 1)) * cw},${chTop + chH * (1 - v)}`);
  const chips = ['Ana sayfa', 'İstatistik', 'Güncelle', 'Uyarı'];
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 440, height: 900, background: `linear-gradient(180deg, #050806 0%, #030403 100%)`, color: PAPER }}>
      <div style={{ position: 'absolute', left: 28, top: 58, display: 'flex', alignItems: 'center', gap: 10, ...type(26, 700), color: ACC, ...show(18) }}>
        <svg width={28} height={28} viewBox="0 0 24 24">{[[3, 6, 10], [10, 3, 16], [17, 9, 8]].map(([x, y, hh], i) => <rect key={i} x={x} y={y} width={4.5} height={hh} rx={2} fill={ACC} />)}</svg>
        {P.app}
      </div>
      <div style={{ position: 'absolute', right: 24, top: 52, height: 40, padding: '0 14px', borderRadius: 20, background: alpha(PAPER, 0.08), display: 'flex', alignItems: 'center', gap: 8, ...type(18, 600), ...show(20) }}>
        <div style={{ width: 22, height: 22, borderRadius: '50%', background: alpha(ACC, 0.5) }} />Ben ▾
      </div>
      <div style={{ position: 'absolute', left: 22, right: 22, top: 118, display: 'flex', gap: 8, ...show(24) }}>
        {chips.map((c, i) => (
          <div key={i} style={{ height: 36, padding: '0 12px', borderRadius: 18, display: 'flex', alignItems: 'center', ...type(16, 600), background: i === 1 ? ACC : alpha(PAPER, 0.07), color: i === 1 ? '#06100A' : alpha(PAPER, 0.85), whiteSpace: 'nowrap' }}>{c}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 28, top: 178, ...type(18, 600), color: ACC, ...show(28) }}>Bakiye</div>
      <div style={{ position: 'absolute', left: 26, top: 200, ...type(76, 800), fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em', ...show(30) }}>{P.currency}{bal}</div>
      <svg width={440} height={900} style={{ position: 'absolute', left: 0, top: 0, opacity: ramp(f, 46, 10, EASE.out) }}>
        <defs>
          <linearGradient id="app-fill" x1="0" y1={chTop} x2="0" y2={chTop + chH} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={alpha(ACC, 0.45)} /><stop offset="1" stopColor={alpha(ACC, 0)} />
          </linearGradient>
        </defs>
        <polygon points={`0,${chTop + chH} ${pts.join(' ')} ${(((n - 1) / (SERIES.length - 1)) * cw).toFixed(1)},${chTop + chH}`} fill="url(#app-fill)" />
        <polyline points={pts.join(' ')} fill="none" stroke={ACC} strokeWidth={3.5} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 6px ${alpha(ACC, 0.8)})` }} />
      </svg>
      <div style={{ position: 'absolute', left: 20, right: 20, top: 520, display: 'flex', justifyContent: 'space-between', ...type(18, 500), color: alpha(PAPER, 0.55), ...show(40) }}>
        {P.months.slice(0, 6).map((m, i, a) => <span key={i} style={{ color: i === a.length - 2 ? PAPER : undefined }}>{m}</span>)}
      </div>
      <div style={{ position: 'absolute', left: 28, top: 580, ...type(24, 700), ...show(44) }}>{P.section}</div>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{
          position: 'absolute', left: 24 + i * 134, top: 626, width: 120, height: 160, borderRadius: 20, background: alpha(PAPER, 0.06),
          display: 'flex', alignItems: 'center', justifyContent: 'center', ...show(48 + i * 4),
        }}>
          <svg width={52} height={52} viewBox="0 0 24 24">
            {i === 0 && <path d="M12 2 20 12 12 22 4 12Z" fill="none" stroke={alpha(PAPER, 0.8)} strokeWidth={1.6} />}
            {i === 1 && <><rect x={4} y={5} width={16} height={4} rx={2} fill={ACC} /><rect x={4} y={10.5} width={16} height={4} rx={2} fill={alpha(ACC, 0.6)} /><rect x={4} y={16} width={16} height={4} rx={2} fill={alpha(ACC, 0.3)} /></>}
            {i === 2 && <circle cx={12} cy={12} r={9} fill="#F5A524" />}
          </svg>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 820, display: 'flex', justifyContent: 'center', gap: 12, ...show(56) }}>
        {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: alpha(PAPER, i === 0 ? 0.9 : 0.35) }} />)}
      </div>
    </div>
  );
};

export const AppPhonePitch: React.FC<Partial<AppPhonePitchProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(APP_PHONE_PITCH_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#2FC24A' : brand.accent;
  const INK = own ? '#000000' : brand.ink;
  const PAPER = own ? '#FFFFFF' : brand.paper;

  const pw = v ? 500 : 420, ph = pw * (900 / 440);
  const px = v ? W / 2 : W * 0.32, py = v ? H * 0.42 : H / 2;
  const sIn = ramp(frame, 0, 30, EASE.snappy);
  const float = Math.sin(frame / 28) * 8;
  const ry = -24 + 8 * (1 - sIn) + 3 * Math.sin(frame / 50);
  const tf = `translateY(${((1 - sIn) * 260 + float).toFixed(2)}px) rotateX(${(8 + 12 * (1 - sIn)).toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(-6deg)`;
  const k = (pw - pw * 0.07) / 440; // screen scale (minus bezel)
  const LS = v ? 66 : 58;

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      {/* light pool under the phone */}
      <div style={{
        position: 'absolute', left: px - pw * 1.1, top: py + ph * 0.55, width: pw * 2.2, height: pw * 0.36, borderRadius: '50%',
        background: `radial-gradient(ellipse, ${alpha(ACC, 0.55 * sIn)} 0%, ${alpha(ACC, 0.18 * sIn)} 35%, transparent 70%)`, filter: 'blur(6px)',
      }} />
      <div style={{ position: 'absolute', left: px - pw * 0.35, top: py + ph * 0.66, width: pw * 0.7, height: 10, borderRadius: '50%', background: alpha('#FFFFFF', 0.75 * sIn), filter: 'blur(6px)' }} />

      <AbsoluteFill style={{ perspective: 2200 }}>
        <Phone3D w={pw} h={ph} rim={ACC} glow={0.35 + 0.3 * sIn} transform={tf} style={{ left: px - pw / 2, top: py - ph / 2, opacity: ramp(frame, 0, 10, EASE.out) }}>
          {P.screen
            ? <Img src={staticFile(P.screen)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
            : <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `scale(${k})` }}><Dashboard P={P} f={frame} ACC={ACC} PAPER={PAPER} /></div>}
        </Phone3D>
      </AbsoluteFill>

      {/* pitch lines */}
      <div style={{ position: 'absolute', left: v ? W * 0.08 : W * 0.55, width: v ? W * 0.84 : W * 0.4, top: v ? H * 0.77 : H / 2 - P.lines.length * LS * 0.7, textAlign: v ? 'center' : 'left' }}>
        {P.lines.map((l, i) => {
          const a = ramp(frame, 56 + i * 14, 18, EASE.out);
          const acc = i === P.accentLine;
          return (
            <div key={i} style={{
              ...type(acc ? LS * 1.12 : LS, acc ? 800 : 700), lineHeight: 1.3, color: acc ? ACC : PAPER, opacity: a, filter: `blur(${((1 - a) * 8).toFixed(2)}px)`,
              transform: `translateY(${((1 - a) * 20).toFixed(2)}px)`, textShadow: acc ? `0 0 24px ${alpha(ACC, 0.45)}` : 'none',
            }}>{l}</div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
