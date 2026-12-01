// subscribe-youtube (overlay): YouTube's own like / subscribe / bell flow as an end-of-Short call to action. A pointer
// presses the like button, the dislike button gives way to the channel pill (avatar, name, second line), the pointer
// presses "Abone ol" (red → grey "Abone olundu"), then the bell, picks "Tümü" in the bell menu and the bell fills and rings.
// Our own card (2026-11-18), the flow seen in a stock "YouTube subscribe animation" (Sumppy, via Pinterest); no file
// taken, drawn from scratch in YouTube's light and dark UI (not the channel colours: it should read as YouTube).
// transparent: true renders on alpha (ProRes 4444) to lay over a Short; false = over media / our drawn screen (OVERLAY_BG).
// Timeline (30 fps): like 12–40 · pill opens 46–64 · subscribe 70–98 · bell 104–128 · menu 128–178 · ring 172–210 · out 228–240.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Roboto';
import { EASE, mix, ramp } from '../../_fixtures/Polish';
import { useBrand, withDefaults } from '../../_kit/Kit';
import { OVERLAY_BG, OverlayStage, Placed, life, useOv, type OverlayBg, type Pos } from '../../_lib/Overlay';

const ROBOTO = loadFont('normal', { weights: ['400', '500', '700'], subsets: ['latin', 'latin-ext'] }).fontFamily;

export type SubscribeYoutubeProps = OverlayBg & {
  theme: 'light' | 'dark';
  /** true = nothing behind the card (alpha render for laying over a Short) */
  transparent: boolean;
  channel: string; // '' = the channel's display name (brand.short)
  avatar: string; // public/ path; '' = the initial
  subs: string; // second line, e.g. "412 abone"; '' = "@<channel>"
  text: string;
  done: string;
  menu: [string, string, string];
  pos: Pos;
  /** size multiplier of the whole row */
  scale: number;
  /** playback speed (1.33 = the 8 s flow in 6 s, for a short closing card) */
  speed: number;
  /** bell menu opens 'up' (card low in the frame) or 'down' (card mid-frame, above the Shorts UI) */
  menuDir: 'up' | 'down';
};
export const SUBSCRIBE_YOUTUBE_DEFAULTS: SubscribeYoutubeProps = {
  ...OVERLAY_BG, theme: 'light', transparent: false, channel: '', avatar: '', subs: '',
  text: 'Abone ol', done: 'Abone olundu', menu: ['Tümü', 'Kişiselleştirilmiş', 'Hiçbiri'], pos: 'alt', scale: 1, speed: 1, menuDir: 'up',
};
export const SUBSCRIBE_YOUTUBE_DURATION = 240;

const PAL = {
  light: { card: '#ffffff', ink: '#0f0f0f', sub: '#606060', soft: '#f2f2f2', hover: '#e5e5e5', line: 'rgba(0,0,0,0.10)', shadow: 'rgba(0,0,0,0.28)' },
  dark: { card: '#212121', ink: '#f1f1f1', sub: '#aaaaaa', soft: '#3f3f3f', hover: '#4a4a4a', line: 'rgba(255,255,255,0.12)', shadow: 'rgba(0,0,0,0.55)' },
};
const RED = '#ff0033';

// layout in row units (scaled as a whole): like circle, then the pill. The pointer moves in the same space.
const H = 96, GAP = 16, PAD = 12, AV = 72, NAME_W = 300, BTN_W = 236, BELL = 72;
const PILL_X = H + GAP;
const PILL_W = PAD + AV + 18 + NAME_W + 18 + BTN_W + 14 + BELL + PAD;
const ROW_W = PILL_X + PILL_W;
const BTN_X = PILL_X + PAD + AV + 18 + NAME_W + 18;
const BELL_X = BTN_X + BTN_W + 14;
const MENU_W = 420, ITEM_H = 66, MENU_PAD = 8;
const MENU_H = MENU_PAD * 2 + ITEM_H * 3;
const MENU_X = BELL_X + BELL - MENU_W;
const menuY = (dir: 'up' | 'down') => (dir === 'up' ? -14 - MENU_H : H + 14);

// pointer path: [frame, x, y] of its tip; eased between keys. It leaves away from the row (up-right, or down-right under a menu that opens down).
const pathOf = (dir: 'up' | 'down'): [number, number, number][] => {
  const item = menuY(dir) + MENU_PAD + ITEM_H * 0.55;
  return [
    [12, 430, 300], [30, 60, 60], [70, 60, 60], [88, BTN_X + BTN_W * 0.62, 62], [104, BTN_X + BTN_W * 0.62, 62],
    [118, BELL_X + BELL * 0.55, 58], [140, BELL_X + BELL * 0.55, 58], [156, MENU_X + 110, item],
    [176, MENU_X + 110, item], [198, 1000, dir === 'up' ? -200 : item + 260],
  ];
};
const at = (path: [number, number, number][], f: number) => {
  if (f <= path[0][0]) return path[0];
  for (let i = 1; i < path.length; i++) {
    const [f1, x1, y1] = path[i];
    const [f0, x0, y0] = path[i - 1];
    if (f <= f1) {
      const t = ramp(f, f0, f1 - f0, EASE.smooth);
      return [f, mix(x0, x1, t), mix(y0, y1, t)] as const;
    }
  }
  return path[path.length - 1];
};
// a press: 1 → 0.9 → 1 over 6 frames
const press = (f: number, s: number) => (f >= s && f < s + 6 ? 1 - 0.1 * Math.sin(((f - s) / 6) * Math.PI) : 1);

const Thumb: React.FC<{ filled: boolean; down?: boolean; c: string; size: number }> = ({ filled, down, c, size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ transform: down ? 'scaleY(-1)' : undefined, flex: 'none' }}>
    <path d="M3 10h3.5v10H3zM8.5 20h8.3c.9 0 1.6-.6 1.8-1.4l1.8-6.6c.3-1.1-.5-2.2-1.7-2.2h-5.1l.8-3.7c.2-.9-.3-1.8-1.1-2.1l-.6-.2-4.2 5.3z"
      fill={filled ? c : 'none'} stroke={c} strokeWidth={filled ? 0 : 1.7} strokeLinejoin="round" />
  </svg>
);

const Bell: React.FC<{ filled: boolean; c: string; size: number; rot?: number; waves?: number }> = ({ filled, c, size, rot = 0, waves = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none', overflow: 'visible' }}>
    <g style={{ transform: `rotate(${rot}deg)`, transformOrigin: '12px 3px' }}>
      <path d="M12 3.2a5.6 5.6 0 0 0-5.6 5.6v4.4L4.6 16v1h14.8v-1l-1.8-2.8V8.8A5.6 5.6 0 0 0 12 3.2z" fill={filled ? c : 'none'} stroke={c} strokeWidth={filled ? 0 : 1.7} strokeLinejoin="round" />
      <path d="M9.8 18.6a2.2 2.2 0 0 0 4.4 0z" fill={c} />
    </g>
    {waves > 0 ? (
      <g stroke={c} strokeWidth={1.7} fill="none" strokeLinecap="round" opacity={waves}>
        <path d="M3.4 7.2a9 9 0 0 1 2.4-3.6" /><path d="M20.6 7.2a9 9 0 0 0-2.4-3.6" />
      </g>
    ) : null}
  </svg>
);

const BellOff: React.FC<{ c: string; size: number }> = ({ c, size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <path d="M12 3.2a5.6 5.6 0 0 0-5.6 5.6v4.4L4.6 16v1h14.8v-1l-1.8-2.8V8.8A5.6 5.6 0 0 0 12 3.2z" fill="none" stroke={c} strokeWidth={1.7} strokeLinejoin="round" />
    <path d="M4 4l16 16" stroke={c} strokeWidth={1.7} strokeLinecap="round" />
  </svg>
);

export const SubscribeYoutube: React.FC<Partial<SubscribeYoutubeProps>> = (props) => {
  const P = withDefaults(SUBSCRIBE_YOUTUBE_DEFAULTS, props);
  const f = useCurrentFrame() * P.speed;
  const { o } = useOv();
  const brand = useBrand();
  const C = PAL[P.theme];
  const ch = P.channel || brand.short; // the display name, as YouTube shows it; the handle goes on the second line
  const line2 = P.subs || `@${brand.name}`;
  const p = life(f, SUBSCRIBE_YOUTUBE_DURATION);
  const s = P.scale * o(1.25, 1);

  const liked = f >= 37;
  const likePop = liked ? 1 + 0.22 * Math.sin(Math.min(1, (f - 37) / 8) * Math.PI) : 1;
  const open = ramp(f, 46, 18, EASE.snappy); // pill grows out of the dislike button
  const shift = mix((ROW_W - (PILL_X + H)) / 2, 0, open); // the like pair starts centred
  const subbed = f >= 95;
  const menuIn = ramp(f, 128, 10, EASE.snappy) * (1 - ramp(f, 168, 9, EASE.exit));
  const hover = f >= 150 && f < 176;
  const allOn = f >= 163;
  const ring = allOn ? Math.sin((f - 172) / 2.1) * 24 * Math.max(0, 1 - (f - 172) / 36) * (f >= 172 ? 1 : 0) : 0;
  const waves = allOn ? Math.max(0, 1 - ramp(f, 196, 14, EASE.out)) * ramp(f, 170, 4, EASE.out) : 0;
  const [, px, py] = at(pathOf(P.menuDir), f);
  const ptrOp = ramp(f, 12, 6, EASE.out) * (1 - ramp(f, 186, 12, EASE.out));

  const circle = (x: number, extra?: React.CSSProperties): React.CSSProperties => ({
    position: 'absolute', left: x, top: 0, width: H, height: H, borderRadius: '50%', background: C.card, border: `1.5px solid ${C.line}`,
    boxShadow: `0 14px 36px ${C.shadow}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', ...extra,
  });

  const card = (
    <Placed pos={P.pos} p={p}>
      <div style={{ width: ROW_W * s, height: H * s, flex: 'none' }}>
        {/* data-centre="skip" (text-layout-check): the row centres what shows itself (shift) and the bell menu hangs off the
            bell; the element's box is wider than what shows before the pill opens */}
        <div data-centre="skip" style={{ position: 'relative', width: ROW_W, height: H, transform: `scale(${s}) translateX(${shift}px)`, transformOrigin: '0 0', fontFamily: ROBOTO, color: C.ink }}>
          {/* like */}
          <div style={circle(0, { transform: `scale(${press(f, 34) * likePop})` })}>
            <Thumb filled={liked} c={C.ink} size={46} />
          </div>
          {/* dislike: gives way to the pill */}
          <div style={circle(PILL_X, { opacity: 1 - ramp(f, 44, 8, EASE.out) })}>
            <Thumb filled={false} down c={C.ink} size={46} />
          </div>
          {/* pill */}
          <div style={{
            position: 'absolute', left: PILL_X, top: 0, width: PILL_W, height: H, borderRadius: H / 2, background: C.card, border: `1.5px solid ${C.line}`,
            boxSizing: 'border-box', boxShadow: `0 14px 36px ${C.shadow}`, display: 'flex', alignItems: 'center', padding: `0 ${PAD}px`, gap: 18,
            clipPath: `inset(-40px ${(1 - open) * (PILL_W - H)}px -40px -40px round ${H / 2}px)`, opacity: open > 0 ? 1 : 0,
          }}>
            <div style={{ width: AV, height: AV, borderRadius: '50%', overflow: 'hidden', background: RED, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {P.avatar
                ? <Img src={staticFile(P.avatar)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%' }} />
                : <span style={{ fontSize: 36, fontWeight: 700, color: '#ffffff' }}>{ch.slice(0, 1).toLocaleUpperCase('tr')}</span>}
            </div>
            <div style={{ width: NAME_W, flex: 'none', display: 'flex', flexDirection: 'column', gap: 4, overflow: 'hidden' }}>
              <div style={{ fontSize: 30, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ch}</div>
              <div style={{ fontSize: 22, fontWeight: 400, color: C.sub, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{line2}</div>
            </div>
            {/* the state swaps at the bottom of the press (no cross-fade) */}
            <div style={{
              width: BTN_W, height: 64, flex: 'none', borderRadius: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: subbed ? C.soft : RED, color: subbed ? C.ink : '#ffffff', fontSize: 27, fontWeight: 500, whiteSpace: 'nowrap',
              transform: `scale(${press(f, 92)})`,
            }}>{subbed ? P.done : P.text}</div>
            <div style={{
              width: BELL, height: BELL, flex: 'none', borderRadius: '50%', background: f >= 122 && f < 170 ? C.hover : C.soft,
              display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${press(f, 122)})`,
            }}>
              <Bell filled={allOn} c={C.ink} size={38} rot={ring} waves={waves} />
            </div>
          </div>
          {/* bell menu */}
          {menuIn > 0 ? (
            <div style={{
              position: 'absolute', left: MENU_X, top: menuY(P.menuDir), width: MENU_W, height: MENU_H, boxSizing: 'border-box', padding: `${MENU_PAD}px 0`,
              background: C.card, borderRadius: 18, border: `1.5px solid ${C.line}`, boxShadow: `0 18px 48px ${C.shadow}`,
              opacity: menuIn, transform: `scale(${mix(0.92, 1, menuIn)})`, transformOrigin: P.menuDir === 'up' ? '100% 100%' : '100% 0%',
            }}>
              {P.menu.map((label, i) => (
                <div key={i} style={{
                  height: ITEM_H, display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px', fontSize: 26, fontWeight: 400,
                  background: i === 0 && hover ? C.hover : 'transparent',
                }}>
                  {i === 0 ? <Bell filled c={C.ink} size={34} /> : i === 1 ? <Bell filled={false} c={C.ink} size={34} /> : <BellOff c={C.ink} size={34} />}
                  <span style={{ flex: 1 }}>{label}</span>
                  {i === 0 && allOn ? <span style={{ width: 12, height: 12, borderRadius: '50%', background: RED }} /> : null}
                </div>
              ))}
            </div>
          ) : null}
          {/* pointer: its tip is the path point */}
          <svg width={56} height={56} viewBox="0 0 24 24" style={{
            position: 'absolute', left: px - 56 * (3 / 24), top: py - 56 * (2 / 24), opacity: ptrOp,
            transform: `scale(${f >= 34 && f < 40 || f >= 92 && f < 98 || f >= 122 && f < 128 || f >= 160 && f < 166 ? 0.88 : 1})`,
            transformOrigin: '12% 8%', filter: 'drop-shadow(0 5px 8px rgba(0,0,0,0.45))',
          }}>
            <path d="M3 2l7 19 3-8 8-3z" fill="#ffffff" stroke="#111111" strokeWidth="1.4" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </Placed>
  );

  return P.transparent ? <AbsoluteFill>{card}</AbsoluteFill> : <OverlayStage bg={P} dur={SUBSCRIBE_YOUTUBE_DURATION} f={f}>{card}</OverlayStage>;
};
