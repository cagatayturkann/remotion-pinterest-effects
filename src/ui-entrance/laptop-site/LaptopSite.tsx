// laptop-site — original card (2026-11-02), not from video-shotcraft. Idea from a reference video the
// found on Pinterest (a web studio's promo): a laptop in the dark showing a website, the camera turning slowly
// around it, a bold claim in big letters over it, then a short tagline. Here a big, thick laptop opens in a 3/4 view
// with a rim light, the camera swings round and pushes in until the screen fills the frame, the site scrolls, and the
// claim lines land on the screen, then give way to the tagline. (v2, 2026-11-02: v1 was small and paper-thin.)
// Pass `screen` (a long screenshot of your own site, in public/) and it scrolls top to bottom; empty = a site drawn
// in code with the channel's name and colours.
// Use it for a website / product launch, a portfolio piece, "I built this".
//
// Built with CSS 3D (lid + deck), no WebGL.
// Timeline (30 fps, 180 f):
//   0–26    lid opens, screen lights up
//   16–140  camera swings to the front and pushes in until the screen fills the frame; page scrolls
//   104–146 claim lines land on the screen (big, one by one), then out
//   146–170 tagline
//   …–180   hold
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { mixHex, useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const LAPTOP_SITE_DURATION = 180;

// claim lines, tagline, the drawn site's address (empty = the channel's own) and hero title, optional screenshot (public/ path)
export type LaptopSiteProps = { lines: string[]; tagline: string; url: string; title: string; screen: string };
export const LAPTOP_SITE_DEFAULTS: LaptopSiteProps = {
  lines: ['SİTENİZ,', 'İLK İZLENİMİNİZDİR.'], tagline: 'Ziyaretçiyi müşteriye çevirmek için tasarlandı.',
  url: '', title: 'Bir mühendisin yol defteri', screen: '',
};

// the site drawn in code, on a 1280×800 page that is taller than the screen (it scrolls)
const Site: React.FC<{ name: string; title: string; ACC: string; INK: string; PAPER: string; scroll: number }> = ({ name, title, ACC, INK, PAPER, scroll }) => {
  const S = mixHex(INK, '#FFFFFF', 0.06);
  return (
    <div style={{ position: 'absolute', left: 0, top: -scroll * 700, width: 1280, height: 1500, background: INK, color: PAPER }}>
      <div style={{ height: 76, display: 'flex', alignItems: 'center', padding: '0 48px', gap: 40, borderBottom: `1px solid ${alpha(PAPER, 0.08)}`, ...type(20, 500) }}>
        <div style={{ ...type(26, 800), color: PAPER, letterSpacing: '-0.02em' }}>{name}<span style={{ color: ACC }}>.</span></div>
        <div style={{ flex: 1 }} />
        {['Hakkımda', 'Projeler', 'Yazılar', 'İletişim'].map((x) => <span key={x} style={{ color: alpha(PAPER, 0.7) }}>{x}</span>)}
        <div style={{ height: 44, padding: '0 22px', borderRadius: 22, background: ACC, color: INK, display: 'flex', alignItems: 'center', ...type(18, 700) }}>Başla</div>
      </div>
      <div style={{ position: 'absolute', left: 48, top: 150, width: 640 }}>
        <div style={{ ...type(18, 600), color: ACC, letterSpacing: '0.12em' }}>YENİ · 2026</div>
        <div style={{ ...type(66, 800), lineHeight: 1.04, marginTop: 18, letterSpacing: '-0.03em' }}>{title}</div>
        <div style={{ ...type(22, 400), color: alpha(PAPER, 0.65), marginTop: 22, lineHeight: 1.5 }}>Gezi rotaları, koşu notları ve kodla yaptığım işler; hepsi tek yerde, sade ve hızlı.</div>
        <div style={{ display: 'flex', gap: 16, marginTop: 34 }}>
          <div style={{ height: 56, padding: '0 28px', borderRadius: 28, background: ACC, color: INK, display: 'flex', alignItems: 'center', ...type(20, 700) }}>Keşfet</div>
          <div style={{ height: 56, padding: '0 28px', borderRadius: 28, border: `1.5px solid ${alpha(PAPER, 0.3)}`, display: 'flex', alignItems: 'center', ...type(20, 600) }}>Projeler →</div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 740, top: 130, width: 492, height: 400, borderRadius: 24, overflow: 'hidden', background: `linear-gradient(140deg, ${alpha(ACC, 0.9)} 0%, ${mixHex(ACC, INK, 0.6)} 55%, ${S} 100%)` }}>
        <svg width="100%" height="100%" viewBox="0 0 492 400"><path d="M0 300 L120 190 L200 250 L320 120 L492 260 L492 400 L0 400Z" fill={alpha(INK, 0.55)} /><circle cx={390} cy={90} r={34} fill={alpha(PAPER, 0.85)} /></svg>
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 48 + i * 400, top: 640, width: 376, height: 300, borderRadius: 20, background: S, border: `1px solid ${alpha(PAPER, 0.08)}`, padding: 26, boxSizing: 'border-box' }}>
          <div style={{ width: '100%', height: 150, borderRadius: 14, background: `linear-gradient(135deg, ${alpha(ACC, 0.25 + 0.2 * i)}, ${alpha(PAPER, 0.05)})` }} />
          <div style={{ ...type(24, 700), marginTop: 20 }}>{['Rotalar', 'Koşu günlüğü', 'Projeler'][i]}</div>
          <div style={{ height: 10, width: '70%', borderRadius: 5, background: alpha(PAPER, 0.12), marginTop: 14 }} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 48, top: 1010, right: 48, height: 380, borderRadius: 24, background: S, padding: 40, boxSizing: 'border-box' }}>
        <div style={{ ...type(40, 800) }}>Son yazılar</div>
        {[0, 1, 2, 3].map((i) => <div key={i} style={{ height: 14, width: `${88 - i * 12}%`, borderRadius: 7, background: alpha(PAPER, 0.1), marginTop: 30 }} />)}
      </div>
    </div>
  );
};

export const LaptopSite: React.FC<Partial<LaptopSiteProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(LAPTOP_SITE_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#2F7BFF' : brand.accent;
  const INK = own ? '#0A0C10' : brand.ink;
  const PAPER = own ? '#F4F6FA' : brand.paper;
  const BG = own ? '#000000' : mixHex(brand.ink, '#000000', 0.55);
  const METAL = '#3A3E46', METAL_D = '#1C1F24';
  const url = P.url || brand.url;
  const siteName = P.url ? P.url.split('.')[0] : brand.name;

  // the laptop in its own units; the camera scales it
  const LW = 1000, LH = 640, bz = 22, sw = LW - bz * 2, sh = LH - bz * 2 - 16;
  const T_LID = 14, T_DECK = 26, DECK_D = 660;
  const open = ramp(frame, 0, 26, EASE.out);
  const lid = -82 + 92 * open; // rotateX of the lid about the hinge: −82 = almost shut, 10 = open
  const c = ramp(frame, 16, 124, EASE.smooth); // camera progress
  const s0 = (v ? W * 0.86 : W * 0.6) / LW, s1 = (W * (v ? 0.98 : 0.94)) / sw;
  const sc = s0 + (s1 - s0) * c;
  const ry = -36 * (1 - c), rx = -(22 * (1 - c) + 2);
  const scroll = ramp(frame, 30, 120, EASE.smooth);
  const glow = ramp(frame, 10, 20, EASE.out);
  const hingeY = H / 2 + (LH / 2) * sc * (0.55 + 0.45 * c); // lid centre drifts to the frame centre

  // claim lines on the screen, then the tagline
  const linesIn = (i: number) => ramp(frame, 104 + i * 10, 14, EASE.snappy);
  const linesOut = ramp(frame, 140, 8, EASE.exit);
  const scrim = ramp(frame, 98, 14, EASE.out) * (1 - 0.3 * linesOut);
  const tag = ramp(frame, 146, 16, EASE.out);
  const CS = Math.min(v ? 104 : 140, (W * 0.88) / (Math.max(...P.lines.map((l) => l.length), 6) * 0.62));
  const curX = sw * (0.35 + 0.3 * Math.sin(frame / 40)), curY = sh * (0.4 + 0.15 * Math.sin(frame / 31 + 1));
  // a thick part = n stacked layers; the top layer carries the face content (keyboard, screen) in its own plane, so
  // no two layers share a depth (shared depths made Chrome paint stray fragments)
  const slab = (n: number, depth: number, f: (i: number) => React.CSSProperties, face: React.ReactNode) =>
    Array.from({ length: n }, (_, i) => (
      <div key={i} style={{ position: 'absolute', inset: 0, borderRadius: 'inherit', transform: `translateZ(${(-(depth * i) / (n - 1)).toFixed(2)}px)`, ...f(i) }}>{i === 0 ? face : null}</div>
    ));

  return (
    <AbsoluteFill style={{ background: BG, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 60%, ${alpha(ACC, 0.18 * glow)} 0%, transparent 55%)` }} />
      {/* floor shadow */}
      <div style={{ position: 'absolute', left: W / 2 - LW * sc * 0.7, top: hingeY + DECK_D * sc * 0.18, width: LW * sc * 1.4, height: LW * sc * 0.22, borderRadius: '50%', background: `radial-gradient(ellipse, ${alpha('#000000', 0.8)} 0%, transparent 70%)`, opacity: 1 - c }} />
      <AbsoluteFill style={{ perspective: 2400, perspectiveOrigin: '50% 45%' }}>
        <div style={{ position: 'absolute', left: W / 2 - LW / 2, top: hingeY, width: LW, height: 0, transformStyle: 'preserve-3d', transformOrigin: `${LW / 2}px ${-LH / 2}px`, transform: `scale(${sc.toFixed(4)}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)` }}>
          {/* deck: a thick slab lying towards us */}
          <div style={{ position: 'absolute', left: -LW * 0.03, top: 0, width: LW * 1.06, height: DECK_D, borderRadius: 26, transformOrigin: '50% 0%', transform: 'rotateX(90deg)', transformStyle: 'preserve-3d' }}>
            {slab(6, T_DECK, (i) => ({ background: i === 0 ? `linear-gradient(175deg, ${mixHex(METAL, '#FFFFFF', 0.18)} 0%, ${METAL} 45%, ${METAL_D} 100%)` : METAL_D, boxShadow: i === 0 ? `inset 0 0 0 2px ${alpha('#FFFFFF', 0.12)}, inset 0 3px 0 ${alpha('#FFFFFF', 0.18)}` : `0 0 0 1px ${alpha('#000000', 0.5)}` }), (
              <>
            <div style={{ position: 'absolute', left: '7%', right: '7%', top: '9%', height: '46%', borderRadius: 12, backgroundColor: '#121418', boxShadow: `inset 0 2px 6px ${alpha('#000000', 0.8)}`,
              backgroundImage: `linear-gradient(90deg, transparent 0 86%, ${alpha('#000000', 0.7)} 86% 100%), linear-gradient(180deg, transparent 0 80%, ${alpha('#000000', 0.7)} 80% 100%)`, backgroundSize: '56px 56px' }} />
            <div style={{ position: 'absolute', left: '33%', right: '33%', top: '62%', height: '30%', borderRadius: 16, background: mixHex(METAL, '#FFFFFF', 0.07), boxShadow: `inset 0 0 0 1.5px ${alpha('#FFFFFF', 0.1)}` }} />
              </>
            ))}
          </div>
          {/* lid: a thin slab with a rim light, hinged at the bottom */}
          <div style={{ position: 'absolute', left: 0, top: -LH, width: LW, height: LH, borderRadius: '28px 28px 10px 10px', transformOrigin: '50% 100%', transform: `rotateX(${lid.toFixed(2)}deg)`, transformStyle: 'preserve-3d' }}>
            {slab(5, T_LID, (i) => ({ background: i === 0 ? '#07080A' : i === 4 ? `linear-gradient(135deg, ${mixHex(METAL, '#FFFFFF', 0.25)}, ${METAL_D})` : METAL, boxShadow: i === 0 ? `inset 0 0 0 2px ${alpha('#FFFFFF', 0.12)}, 0 0 ${70 * glow}px ${alpha(ACC, 0.3 * glow)}` : 'none' }), (
              <>
            <div style={{ position: 'absolute', left: bz, top: bz, width: sw, height: sh, overflow: 'hidden', borderRadius: 8, background: INK, opacity: glow }}>
              {P.screen
                ? <Img src={staticFile(P.screen)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: `50% ${(scroll * 100).toFixed(2)}%` }} />
                : <div style={{ position: 'absolute', left: 0, top: 0, zoom: sw / 1280 }}>
                    <Site name={siteName} title={P.title} ACC={ACC} INK={INK} PAPER={PAPER} scroll={scroll} />
                  </div>}
              <svg width={28} height={28} viewBox="0 0 24 24" style={{ position: 'absolute', left: curX, top: curY, filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.6))' }}>
                <path d="M4 2 4 19 9 14.5 12.5 22 15.5 20.5 12 13.5 19 13Z" fill="#FFFFFF" stroke="#000000" strokeWidth={1.2} />
              </svg>
              <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(${(115 + ry).toFixed(1)}deg, ${alpha('#FFFFFF', 0.12)} 0%, transparent 38%)` }} />
              <div style={{ position: 'absolute', inset: 0, background: alpha(INK, 0.72 * scrim) }} />
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 4, textAlign: 'center', ...type(11, 600), color: alpha('#FFFFFF', 0.35), letterSpacing: '0.1em' }}>{url}</div>
              </>
            ))}
          </div>
        </div>
      </AbsoluteFill>

      {/* claim lines (on the screen once it fills the frame) and the tagline */}
      <AbsoluteFill style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        {P.lines.map((l, i) => (
          <div key={i} style={{ overflow: 'hidden', height: CS * 1.1 }}>
            <div style={{
              ...type(CS, 900), color: i === P.lines.length - 1 ? ACC : PAPER, letterSpacing: '-0.02em', whiteSpace: 'nowrap', lineHeight: 1.06,
              transform: `translateY(${((1 - linesIn(i)) * CS * 1.5 - linesOut * CS * 1.5).toFixed(2)}px)`, // 1.5: the dot of a capital İ sits above the line box
            }}>{l}</div>
          </div>
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: W * 0.08 }}>
        <div style={{ ...type(v ? 66 : 76, 800), color: PAPER, textAlign: 'center', textWrap: 'balance', opacity: tag, transform: `translateY(${((1 - tag) * 24).toFixed(2)}px)` }}>{P.tagline}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
