// Sahchari's illustrated world: a soft, layered landscape (sky, sun, misty hills, rock pillars),
// a stepping-stone path that ends on a glowing platform, and a young Indian woman who walks it.
// All vector (SVG). Motion comes from CSS classes in index.css (w-*), which stop under reduced motion.
import type { ReactNode } from 'react'

export const W = {
  teal: '#0E6B6B', tealDark: '#0A4F4F', tealMid: '#137A75', mint: '#CBEBE3',
  marigold: '#F2A93B', marigoldDeep: '#D9861A', marigoldLight: '#FFD58A', cream: '#FBF7F0',
  skin: '#C98B63', skinShade: '#A86E4C', skinLight: '#DDA27C', hair: '#2A1A14',
  wood: '#D7A46B', woodDark: '#B5814A', stoneSide: '#D8C19C', leaf: '#6FB58F', leafDark: '#4E9A74', red: '#C2413A',
}

export const VB_W = 360
export const VB_H = 230

/** Gradients and filters shared by every scene. Identical ids in two scenes are harmless. */
export function WorldDefs() {
  return (
    <defs>
      <linearGradient id="wSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E3F3EC" /><stop offset="0.55" stopColor="#F2F8F2" /><stop offset="1" stopColor="#FBF7F0" /></linearGradient>
      <radialGradient id="wSunGlow"><stop offset="0" stopColor="#FFF6D8" stopOpacity="1" /><stop offset="0.35" stopColor="#FFF1C9" stopOpacity="0.75" /><stop offset="1" stopColor="#FFF1C9" stopOpacity="0" /></radialGradient>
      <linearGradient id="wPillar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#CFE8DF" /><stop offset="1" stopColor="#E6F3EE" /></linearGradient>
      <linearGradient id="wHillFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#CBE6DB" /><stop offset="1" stopColor="#E4F2EC" /></linearGradient>
      <linearGradient id="wHillMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A6D6C2" /><stop offset="1" stopColor="#CDE9DD" /></linearGradient>
      <linearGradient id="wHillNear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9CD1B8" /><stop offset="0.6" stopColor="#B8DFC9" /><stop offset="1" stopColor="#D3EBDD" /></linearGradient>
      <radialGradient id="wDome" cx="35%" cy="25%" r="80%"><stop offset="0" stopColor="#C6E8D8" /><stop offset="0.6" stopColor="#8FCAB0" /><stop offset="1" stopColor="#6DB394" /></radialGradient>
      <radialGradient id="wBush" cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#B7E2C8" /><stop offset="0.65" stopColor="#7EC39F" /><stop offset="1" stopColor="#5DA984" /></radialGradient>
      <linearGradient id="wStoneTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFAF0" /><stop offset="1" stopColor="#F1E2C4" /></linearGradient>
      <radialGradient id="wStoneLit" cx="50%" cy="40%" r="70%"><stop offset="0" stopColor="#FFFDF2" /><stop offset="1" stopColor="#FCE7A8" /></radialGradient>
      <radialGradient id="wDisc" cx="50%" cy="45%" r="60%"><stop offset="0" stopColor="#FFFCE6" /><stop offset="0.6" stopColor="#FFF3C4" /><stop offset="1" stopColor="#F3DFA9" /></radialGradient>
      <radialGradient id="wDiscGlow"><stop offset="0" stopColor="#FFF3B8" stopOpacity="0.9" /><stop offset="1" stopColor="#FFF3B8" stopOpacity="0" /></radialGradient>
      <radialGradient id="wShadow"><stop offset="0" stopColor="#0A4F4F" stopOpacity="0.28" /><stop offset="1" stopColor="#0A4F4F" stopOpacity="0" /></radialGradient>
      <linearGradient id="wWood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E8BE88" /><stop offset="1" stopColor="#C9915A" /></linearGradient>
      <linearGradient id="wKurta" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFD58A" /><stop offset="0.55" stopColor="#F6B54C" /><stop offset="1" stopColor="#E99A2C" /></linearGradient>
      <linearGradient id="wJeans" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8FAAD3" /><stop offset="0.5" stopColor="#A9C0E2" /><stop offset="1" stopColor="#7E9BC8" /></linearGradient>
      <linearGradient id="wHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A251C" /><stop offset="1" stopColor="#1E130E" /></linearGradient>
      <radialGradient id="wFace" cx="42%" cy="38%" r="70%"><stop offset="0" stopColor="#DDA27C" /><stop offset="0.75" stopColor="#C98B63" /><stop offset="1" stopColor="#B37552" /></radialGradient>
      <linearGradient id="wCoat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#E4EEEB" /></linearGradient>
      <linearGradient id="wWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#CFEDEB" /><stop offset="1" stopColor="#A8DAD6" /></linearGradient>
      <linearGradient id="wWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFDF8" /><stop offset="1" stopColor="#F3E9D8" /></linearGradient>
      <radialGradient id="wOrb" cx="32%" cy="26%" r="80%"><stop offset="0" stopColor="#FFE9C2" /><stop offset="0.3" stopColor="#7CC9BB" /><stop offset="0.7" stopColor="#1A8A84" /><stop offset="1" stopColor="#0A4F4F" /></radialGradient>
      <filter id="wSoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" /></filter>
      <filter id="wCardShadow" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#0A4F4F" floodOpacity="0.12" /></filter>
    </defs>
  )
}

export function Scene({ label, h = VB_H, children }: { label: string; h?: number; children: ReactNode }) {
  return (
    <svg viewBox={`0 0 ${VB_W} ${h}`} role="img" aria-label={label} className="w-full h-auto block select-none">
      <WorldDefs />
      {children}
    </svg>
  )
}

/* ---------------- Landscape ---------------- */

export function Cloud({ x, y, s = 1, cls = 'w-drift' }: { x: number; y: number; s?: number; cls?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} aria-hidden>
      <g className={cls}>
        <g filter="url(#wSoft)" opacity="0.55"><ellipse cx="2" cy="6" rx="26" ry="7" fill="#DDEBE6" /></g>
        <ellipse cx="0" cy="2" rx="24" ry="8" fill="#FFFFFF" />
        <circle cx="-8" cy="-3" r="9" fill="#FFFFFF" /><circle cx="5" cy="-6" r="11" fill="#FFFFFF" /><circle cx="15" cy="-1" r="7" fill="#FFFFFF" />
        <ellipse cx="2" cy="5" rx="22" ry="3.5" fill="#EEF5F2" />
      </g>
    </g>
  )
}

/** Soft "UI cards" floating in the air, as in the reference. */
export function FloatCard({ x, y, s = 1, r = 0, d = 0 }: { x: number; y: number; s?: number; r?: number; d?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} aria-hidden>
      <g className="w-float" style={{ animationDelay: `${d}s` }}>
        <rect x="-11" y="-11" width="22" height="22" rx="5" fill="#FFFFFF" opacity="0.92" filter="url(#wCardShadow)" />
        <rect x="-11" y="-11" width="22" height="22" rx="5" fill="none" stroke="#F1F5F3" />
        <rect x="-6" y="-5" width="12" height="2.2" rx="1.1" fill="#E3EEEA" /><rect x="-6" y="0" width="8" height="2.2" rx="1.1" fill="#EEF4F1" />
      </g>
    </g>
  )
}

export function Backdrop({ sun = true, cards = true, pillars = true, clouds = true, h = VB_H }: { sun?: boolean; cards?: boolean; pillars?: boolean; clouds?: boolean; h?: number }) {
  return (
    <g aria-hidden>
      <rect width={VB_W} height={h} fill="url(#wSky)" />
      {sun && <><circle cx="268" cy="98" r="70" fill="url(#wSunGlow)" /><circle cx="268" cy="98" r="14" fill="#FFF9E6" /></>}
      {pillars && (
        <g opacity="0.9">
          {/* soft misty mountains with rounded tops, like karst hills in haze */}
          {[[236, 66, 30], [256, 48, 26], [276, 60, 30], [296, 40, 28], [318, 58, 30], [340, 72, 26]].map(([x, top, w], n) => (
            <g key={x}>
              <path d={`M${x} 120 C${x} ${top + 14} ${x + w * 0.18} ${top} ${x + w / 2} ${top} C${x + w * 0.82} ${top} ${x + w} ${top + 14} ${x + w} 120Z`} fill="url(#wPillar)" opacity={n % 2 ? 0.85 : 1} />
              <path d={`M${x + w * 0.62} ${top + 6} C${x + w * 0.74} ${top + 14} ${x + w * 0.78} ${top + 30} ${x + w * 0.78} 118`} stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2" fill="none" />
            </g>
          ))}
          <rect x="220" y="96" width="140" height="24" fill="url(#wHillFar)" opacity="0.6" />
        </g>
      )}
      {clouds && <><Cloud x={300} y={34} s={1} /><Cloud x={70} y={48} s={0.7} cls="w-drift2" /></>}
      <path d="M0 126 C28 104 58 100 88 112 C118 92 150 88 180 104 C214 92 240 82 270 98 C300 88 332 94 360 104 L360 240 L0 240Z" fill="url(#wHillFar)" />
      {/* rounded green domes, like the reference's soft hills */}
      <ellipse cx="44" cy="150" rx="40" ry="54" fill="url(#wDome)" />
      <ellipse cx="96" cy="146" rx="30" ry="40" fill="url(#wDome)" opacity="0.95" />
      <ellipse cx="330" cy="148" rx="38" ry="48" fill="url(#wDome)" />
      <path d="M0 152 C40 128 80 128 112 142 C144 126 172 124 202 138 C240 122 280 120 312 134 C332 128 350 130 360 134 L360 240 L0 240Z" fill="url(#wHillMid)" />
      {cards && <><FloatCard x={34} y={72} s={1.05} r={-12} /><FloatCard x={132} y={40} s={0.8} r={8} d={1.2} /></>}
      {[[60, 96, 2.2], [152, 70, 1.8], [205, 40, 1.6], [338, 120, 2]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#9ED6C9" className="w-float" style={{ animationDelay: `${x / 100}s` }} />)}
      <path d="M0 186 C46 166 104 164 146 176 C196 162 258 158 306 170 C332 166 350 168 360 172 L360 240 L0 240Z" fill="url(#wHillNear)" />
    </g>
  )
}

export function Bush({ x, y, r = 10 }: { x: number; y: number; r?: number }) {
  return (
    <g aria-hidden>
      <ellipse cx={x} cy={y + r * 0.85} rx={r * 1.5} ry={r * 0.3} fill="url(#wShadow)" />
      <circle cx={x - r * 0.7} cy={y + r * 0.2} r={r * 0.75} fill="url(#wBush)" />
      <circle cx={x + r * 0.75} cy={y + r * 0.25} r={r * 0.7} fill="url(#wBush)" />
      <circle cx={x} cy={y - r * 0.15} r={r} fill="url(#wBush)" />
      <ellipse cx={x - r * 0.3} cy={y - r * 0.55} rx={r * 0.35} ry={r * 0.18} fill="#FFFFFF" opacity="0.35" />
    </g>
  )
}

export function Pebbles({ x, y }: { x: number; y: number }) {
  return <g aria-hidden><ellipse cx={x} cy={y} rx="5" ry="3.4" fill="#C9D8D2" /><ellipse cx={x + 7} cy={y + 1.5} rx="3.4" ry="2.4" fill="#B5C8C0" /><ellipse cx={x - 1.5} cy={y - 1} rx="2" ry="0.9" fill="#FFFFFF" opacity="0.5" /></g>
}

export function Lotus({ x, y, s = 1, d = 0 }: { x: number; y: number; s?: number; d?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} aria-hidden>
      <path d="M0 0 C-2 8 -1 16 0 22" stroke={W.leafDark} strokeWidth="1.6" fill="none" />
      <path d="M0 14 C-10 8 -16 12 -14 18 C-8 20 -3 18 0 14Z" fill={W.leaf} /><path d="M0 16 C9 10 16 13 14 19 C8 21 3 20 0 16Z" fill={W.leafDark} />
      <g className="w-sway" style={{ animationDelay: `${d}s` }}>
        {[-58, -30, 0, 30, 58].map((a) => <ellipse key={a} cx="0" cy="-6" rx="4.2" ry="8.5" transform={`rotate(${a})`} fill={a === 0 ? '#FFFFFF' : '#FBF6F1'} stroke="#EBDCD2" strokeWidth="0.5" />)}
        <ellipse cx="0" cy="-1" rx="9" ry="3.5" fill="#FFFFFF" />
        <circle cx="0" cy="-3" r="3" fill="#F6C343" /><circle cx="-0.8" cy="-3.8" r="1" fill="#FFF1B5" />
      </g>
    </g>
  )
}

export function Flower({ x, y, s = 1, color = '#F6C343', d = 0 }: { x: number; y: number; s?: number; color?: string; d?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} aria-hidden>
      <path d="M0 0 C1 9 0 18 -1 26" stroke={W.leafDark} strokeWidth="1.6" fill="none" />
      <path d="M-1 16 C-10 12 -14 16 -12 21 C-6 22 -3 20 -1 16Z" fill={W.leaf} />
      <g className="w-sway" style={{ animationDelay: `${d}s` }}>
        {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx="0" cy="-5.5" rx="3.8" ry="6.5" transform={`rotate(${a})`} fill={color} />)}
        {[30, 90, 150, 210, 270, 330].map((a) => <ellipse key={a} cx="0" cy="-3.8" rx="2.8" ry="4.6" transform={`rotate(${a})`} fill="#FFE08A" opacity="0.9" />)}
        <circle r="2.6" fill={W.marigoldDeep} /><circle cx="-0.8" cy="-0.8" r="0.9" fill="#FFF1B5" />
      </g>
    </g>
  )
}

export function Sparkle({ x, y, s = 1, d = 0, color = '#FFFFFF' }: { x: number; y: number; s?: number; d?: number; color?: string }) {
  return <path d="M0 -6 L1.4 -1.4 L6 0 L1.4 1.4 L0 6 L-1.4 1.4 L-6 0 L-1.4 -1.4Z" transform={`translate(${x} ${y}) scale(${s})`} fill={color} className="w-twinkle" style={{ animationDelay: `${d}s` }} aria-hidden />
}

/* ---------------- Path and platform ---------------- */

export type Pt = { x: number; y: number; s: number }
/** A point along the path: t=0 is the near end (big), t=1 is the horizon (small). */
export function pathAt(t: number, from = { x: 206, y: 198 }, ctrl = { x: 290, y: 160 }, to = { x: 236, y: 116 }): Pt {
  const u = 1 - t
  const y = u * u * from.y + 2 * u * t * ctrl.y + t * t * to.y
  // size follows depth: things lower in the picture are nearer, so bigger
  const s = Math.max(0.18, Math.min(1.05, 0.2 + (0.8 * (y - 112)) / (206 - 112)))
  return { x: u * u * from.x + 2 * u * t * ctrl.x + t * t * to.x, y, s }
}

export function Stone({ x, y, s, lit = false, active = false }: { x: number; y: number; s: number; lit?: boolean; active?: boolean }) {
  const rx = 30 * s, ry = 7.6 * s, th = 5 * s
  return (
    <g aria-hidden>
      {active && <ellipse cx={x} cy={y + th / 2} rx={rx * 1.5} ry={ry * 2} fill="url(#wDiscGlow)" className="w-pulse" />}
      <ellipse cx={x} cy={y + th + ry * 0.4} rx={rx * 1.1} ry={ry * 0.9} fill="url(#wShadow)" />
      <path d={`M${x - rx} ${y} L${x - rx} ${y + th} A${rx} ${ry} 0 0 0 ${x + rx} ${y + th} L${x + rx} ${y}Z`} fill={W.stoneSide} />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={lit ? 'url(#wStoneLit)' : 'url(#wStoneTop)'} />
      <ellipse cx={x - rx * 0.25} cy={y - ry * 0.25} rx={rx * 0.45} ry={ry * 0.28} fill="#FFFFFF" opacity="0.55" />
    </g>
  )
}

/** The glowing round platform in the foreground. */
export function Disc({ x = 180, y = 208, s = 1, glow = true }: { x?: number; y?: number; s?: number; glow?: boolean }) {
  const rx = 66 * s, ry = 15 * s, th = 9 * s
  return (
    <g aria-hidden>
      {glow && <ellipse cx={x} cy={y} rx={rx * 1.35} ry={ry * 2.6} fill="url(#wDiscGlow)" className="w-pulse" />}
      <path d={`M${x - rx} ${y} L${x - rx} ${y + th} A${rx} ${ry} 0 0 0 ${x + rx} ${y + th} L${x + rx} ${y}Z`} fill="#D9C29A" />
      <path d={`M${x - rx} ${y + th * 0.5} A${rx} ${ry} 0 0 0 ${x + rx} ${y + th * 0.5}`} stroke="#E8D5B0" strokeWidth={1.2} fill="none" />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="url(#wDisc)" />
      <ellipse cx={x} cy={y} rx={rx * 0.8} ry={ry * 0.72} fill="none" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth={1} />
    </g>
  )
}

/** A path of n stones from the near end (t0) towards the horizon (t1). */
export function StonePath({ n, t0 = 0.12, t1 = 1, lit = 0, active = -1, from, ctrl, to }: { n: number; t0?: number; t1?: number; lit?: number; active?: number; from?: { x: number; y: number }; ctrl?: { x: number; y: number }; to?: { x: number; y: number } }) {
  const stones = Array.from({ length: n }, (_, i) => ({ i, p: pathAt(t1 - (t1 - t0) * (n === 1 ? 1 : i / (n - 1)), from, ctrl, to) }))
  // draw far stones first
  return <g>{[...stones].sort((a, b) => a.p.y - b.p.y).map(({ i, p }) => <Stone key={i} x={p.x} y={p.y} s={p.s} lit={i < lit} active={i === active} />)}</g>
}

/* ---------------- Signpost ---------------- */

export function Signpost({ x, y, s = 1, boards }: { x: number; y: number; s?: number; boards: { dir: 'left' | 'right'; dy: number; icon: ReactNode; label?: string; onClick?: () => void; tone?: string }[] }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="10" ry="2.6" fill="url(#wShadow)" />
      <rect x="-3" y="-62" width="6" height="64" rx="2" fill="url(#wWood)" />
      <rect x="-1" y="-60" width="1.4" height="58" rx="0.7" fill="#F3D3A8" opacity="0.7" />
      {boards.map((b, n) => {
        const w = 40, h = 15, sgn = b.dir === 'right' ? 1 : -1
        const pts = sgn > 0 ? `-6,${b.dy} ${w - 7},${b.dy} ${w},${b.dy + h / 2} ${w - 7},${b.dy + h} -6,${b.dy + h}` : `6,${b.dy} ${-w + 7},${b.dy} ${-w},${b.dy + h / 2} ${-w + 7},${b.dy + h} 6,${b.dy + h}`
        const cx = sgn * (w / 2 - 4)
        const clickable = !!b.onClick
        return (
          <g key={n} role={clickable ? 'button' : undefined} tabIndex={clickable ? 0 : undefined} aria-label={b.label} style={{ cursor: clickable ? 'pointer' : 'default' }}
            onClick={b.onClick} onKeyDown={(e) => { if (clickable && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); b.onClick!() } }} className={clickable ? 'w-board' : undefined}>
            <polygon points={pts} fill={b.tone ?? 'url(#wWood)'} stroke={W.woodDark} strokeWidth="0.8" strokeLinejoin="round" />
            <line x1={sgn * -4} x2={sgn * (w - 9)} y1={b.dy + 3} y2={b.dy + 3} stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
            <g transform={`translate(${cx} ${b.dy + h / 2})`}>{b.icon}</g>
          </g>
        )
      })}
    </g>
  )
}

export const IconFlower = ({ c = W.tealDark }: { c?: string }) => <g aria-hidden>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-3" rx="2" ry="3.2" transform={`rotate(${a})`} fill={c} />)}<circle r="1.6" fill="#FFE08A" /></g>
export const IconCross = ({ c = W.red }: { c?: string }) => <g aria-hidden><rect x="-1.8" y="-5" width="3.6" height="10" rx="0.8" fill={c} /><rect x="-5" y="-1.8" width="10" height="3.6" rx="0.8" fill={c} /></g>
export const IconTick = ({ c = W.tealDark }: { c?: string }) => <path d="M-5 0 L-1.5 3.5 L5 -3.5" stroke={c} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden />

/* ---------------- Buildings ---------------- */

/** A small clinic pavilion with a teal roof and a red cross. */
export function Clinic({ x, y, s = 1, glow = false }: { x: number; y: number; s?: number; glow?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} aria-hidden>
      {glow && <ellipse cx="0" cy="-14" rx="44" ry="34" fill="url(#wDiscGlow)" className="w-pulse" />}
      <ellipse cx="0" cy="2" rx="30" ry="5" fill="url(#wShadow)" />
      <rect x="-24" y="-28" width="48" height="30" rx="3" fill="url(#wWall)" stroke="#E5D9C6" strokeWidth="0.8" />
      <path d="M-29 -27 Q0 -50 29 -27 Z" fill={W.teal} /><path d="M-29 -27 Q0 -50 29 -27" stroke={W.tealDark} strokeWidth="1.2" fill="none" />
      <path d="M-20 -31 Q0 -45 20 -31" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="2" fill="none" />
      <rect x="-7" y="-16" width="14" height="18" rx="7" fill={W.tealMid} /><rect x="-5.5" y="-14.5" width="11" height="16.5" rx="5.5" fill="#9ED6C9" opacity="0.5" />
      <rect x="-20" y="-20" width="9" height="8" rx="2" fill="#CFEDEB" stroke="#E5D9C6" strokeWidth="0.6" /><rect x="11" y="-20" width="9" height="8" rx="2" fill="#CFEDEB" stroke="#E5D9C6" strokeWidth="0.6" />
      <g transform="translate(0 -36)"><circle r="6.5" fill="#FFFFFF" stroke="#F0E2D0" strokeWidth="0.6" /><IconCross /></g>
    </g>
  )
}

/** Garden arch with a marigold garland and a small lotus pond. */
export function GardenGate({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} aria-hidden>
      <ellipse cx="4" cy="6" rx="34" ry="8" fill="url(#wWater)" /><ellipse cx="0" cy="4" rx="8" ry="2.4" fill="#7EC39F" /><ellipse cx="16" cy="7" rx="6" ry="1.8" fill="#7EC39F" />
      <path d="M-18 2 L-18 -30 Q0 -50 18 -30 L18 2" stroke="url(#wWood)" strokeWidth="5" fill="none" strokeLinecap="round" />
      {Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 8); return <circle key={i} cx={-18 * Math.cos(a)} cy={-30 - 14 * Math.sin(a) + 3} r="2.6" fill={i % 2 ? W.marigoldDeep : W.marigold} /> })}
      <Lotus x={2} y={2} s={0.45} /><Lotus x={18} y={5} s={0.35} d={0.6} />
    </g>
  )
}

/** Sahchari, the companion: a small glowing orb with a leaf. */
export function Companion({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} aria-hidden>
      <g className="w-hover">
        <circle r="14" fill="url(#wDiscGlow)" />
        <circle r="7.5" fill="url(#wOrb)" />
        <path d="M2 -7.5 Q7 -13 10.5 -10 Q7 -6.5 2 -7.5Z" fill={W.leaf} />
        <circle cx="-2.5" cy="-2.5" r="1.8" fill="#FFFFFF" opacity="0.75" />
      </g>
    </g>
  )
}

/* ---------------- The woman ---------------- */

export type Pose = 'stand' | 'walk' | 'wave' | 'cheer' | 'hold'
export type Outfit = 'kurta' | 'doctor'

/**
 * A young Indian woman (early 20s), about 150 units tall at s=1, feet at (x, y).
 * Short fitted kurta with a teal border, jeans, white sneakers, a teal sling bag; long dark hair.
 * outfit="doctor": white coat, stethoscope, hair in a bun.
 */
export function Woman({ x, y, s = 1, pose = 'stand', flip = false, outfit = 'kurta', prop = 'notebook' }: { x: number; y: number; s?: number; pose?: Pose; flip?: boolean; outfit?: Outfit; prop?: 'notebook' | 'phone' | 'doc' | 'none' }) {
  const walking = pose === 'walk'
  const doc = outfit === 'doctor'
  const top = doc ? 'url(#wCoat)' : 'url(#wKurta)'
  const bent = doc || prop === 'phone' || prop === 'doc' // forearm raised in front of the body

  const leg = (side: -1 | 1) => {
    const m = (n: number) => side * n
    return (
      <g className={walking ? (side < 0 ? 'w-leg-l' : 'w-leg-r') : undefined}>
        <path d={`M${m(10.6)} -77 L${m(1)} -77 C${m(1)} -60 ${m(2)} -48 ${m(2.6)} -40 C${m(3)} -30 ${m(3.2)} -20 ${m(3.4)} -13 L${m(8.4)} -13 C${m(8.8)} -22 ${m(9.2)} -32 ${m(9.4)} -40 C${m(10)} -50 ${m(10.9)} -62 ${m(10.6)} -77Z`} fill={doc ? '#2F6F6A' : 'url(#wJeans)'} />
        {!doc && <path d={`M${m(5.5)} -60 C${m(5.8)} -50 ${m(6)} -44 ${m(6)} -40`} stroke="#C9D8EE" strokeWidth="0.8" fill="none" opacity="0.8" />}
        {!doc && <rect x={side < 0 ? -9.1 : 2.9} y={-17} width="6.2" height="3.6" rx="1.2" fill="#C3D4EC" />}
        <rect x={side < 0 ? -7.9 : 3.5} y={-13.6} width="4.4" height="6" fill={W.skinShade} />
        <path d={side < 0 ? 'M-10.5 -8 C-10 -10 -4 -10 -3.2 -8 L-1.4 -3.4 C-0.6 -0.4 -1.4 1 -3.2 1 L-11.6 1 C-13.4 1 -13.4 -2 -11.6 -4Z' : 'M10.5 -8 C10 -10 4 -10 3.2 -8 L1.4 -3.4 C0.6 -0.4 1.4 1 3.2 1 L11.6 1 C13.4 1 13.4 -2 11.6 -4Z'} fill={doc ? '#3A4A48' : '#FFFFFF'} stroke={doc ? 'none' : '#DCE3E1'} strokeWidth="0.6" />
        <rect x={side < 0 ? -12.2 : 1.2} y={-0.4} width="11" height="1.8" rx="0.9" fill={doc ? '#26302F' : '#E3E8E6'} />
      </g>
    )
  }
  // an arm hanging at her side; holds the notebook on the right when asked
  const armDown = (side: -1 | 1, swing: boolean, book = false) => {
    const m = (n: number) => side * n
    return (
      <g className={swing ? 'w-arm' : undefined} style={swing && side > 0 ? { animationDelay: '-0.45s' } : undefined}>
        <path d={`M${m(13.4)} -111 C${m(17.4)} -109 ${m(18.4)} -102 ${m(18.4)} -94 L${m(13.4)} -93 C${m(13.4)} -100 ${m(13)} -106 ${m(11.4)} -109Z`} fill={top} />
        <path d={`M${m(18.2)} -95 C${m(18.5)} -86 ${m(18.3)} -77 ${m(17.5)} -66 L${m(13.7)} -66 C${m(13.9)} -76 ${m(13.7)} -86 ${m(13.5)} -94Z`} fill={W.skin} />
        <path d={`M${m(17.3)} -88 C${m(17.4)} -82 ${m(17.2)} -76 ${m(16.8)} -70`} stroke={W.skinShade} strokeWidth="0.8" fill="none" opacity="0.6" />
        {book && <g transform={`rotate(${side * 6} ${m(16)} -66)`}><rect x={m(13) - (side < 0 ? 13 : 0)} y="-79" width="13" height="17" rx="1.6" fill={W.teal} /><rect x={side < 0 ? m(13) - 13 : m(13)} y="-79" width="1.6" height="17" fill="#F4EAD7" /><rect x={(side < 0 ? m(13) - 13 : m(13)) + 4} y="-75" width="6" height="1.8" rx="0.9" fill="#9ED6C9" /></g>}
        <ellipse cx={m(15.6)} cy="-63.5" rx="2.8" ry="3.6" fill={W.skin} />
      </g>
    )
  }
  const armBent = (
    <g>
      <path d="M13.4 -111 C17.4 -109 18.4 -102 18.4 -94 L13.4 -93 C13.4 -100 13 -106 11.4 -109Z" fill={top} />
      <path d="M18.2 -95 C17.8 -90 15.5 -86.5 10 -86.5 L5.5 -87 L5.5 -91.5 L10 -91 C12.6 -91.2 13.6 -92.4 13.5 -94Z" fill={W.skin} />
      {prop === 'phone' && <g transform="rotate(-8 5 -95)"><rect x="0.5" y="-106" width="9" height="15.5" rx="2" fill="#24302F" /><rect x="1.5" y="-104.5" width="7" height="11.5" rx="1" fill="#9ED6C9" /></g>}
      {prop === 'doc' && !doc && <g transform="rotate(-6 4 -96)"><rect x="-4" y="-108" width="15" height="20" rx="1.5" fill="#FFFFFF" stroke="#DCE3E1" strokeWidth="0.6" />{[0, 1, 2, 3].map((n) => <rect key={n} x="-1.5" y={-104 + n * 4} width={n === 3 ? 6 : 10} height="1.4" rx="0.7" fill="#BFD6D0" />)}</g>}
      {doc && <g><rect x="-4" y="-106" width="14" height="18" rx="1.5" fill="#E9C99A" /><rect x="-2" y="-103" width="10" height="13" fill="#FFFFFF" /><rect x="0.5" y="-108" width="5" height="3" rx="1" fill="#8A97A0" />{[0, 1, 2].map((n) => <rect key={n} x="-0.5" y={-100 + n * 3.4} width="7" height="1.2" rx="0.6" fill="#BFD6D0" />)}</g>}
      <ellipse cx="5" cy="-89" rx="3.4" ry="2.8" fill={W.skin} />
    </g>
  )
  const armWave = (
    <g>
      <path d="M13.4 -111 C17.5 -113 20.5 -117 22 -121 L17 -124 C15.5 -119 13.5 -116 11.4 -112Z" fill={top} />
      <g className="w-wave">
        <path d="M21.8 -120.5 C23.4 -126 24.4 -132 24.8 -138 L20 -138.5 C19.6 -132.6 18.6 -127.6 17 -123Z" fill={W.skin} />
        <ellipse cx="22.6" cy="-141" rx="3.2" ry="4" fill={W.skin} />
        <path d="M20.8 -144.2 L20.4 -147.4 M22.7 -144.8 L22.7 -148.2 M24.6 -144.2 L25 -147.2" stroke={W.skin} strokeWidth="1.5" strokeLinecap="round" />
      </g>
    </g>
  )
  const armUp = (side: -1 | 1) => {
    const m = (n: number) => side * n
    return (
      <g className="w-cheer" style={{ animationDelay: side < 0 ? '0s' : '0.15s' }}>
        <path d={`M${m(13.4)} -111 C${m(17.5)} -114 ${m(20.5)} -119 ${m(22.5)} -125 L${m(17.5)} -127.5 C${m(16)} -121.5 ${m(14)} -117 ${m(11.4)} -112Z`} fill={top} />
        <path d={`M${m(22.3)} -124.5 C${m(24.3)} -131 ${m(26)} -138 ${m(27)} -144 L${m(22.2)} -145 C${m(21.2)} -139 ${m(19.6)} -132.6 ${m(17.6)} -127.4Z`} fill={W.skin} />
        <ellipse cx={m(25)} cy={-147.5} rx="3.2" ry="3.8" fill={W.skin} />
      </g>
    )
  }

  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx="0" cy="1" rx="18" ry="3.8" fill="url(#wShadow)" />
      <g className={walking ? 'w-bob' : 'w-idle'}>
        {/* hair, back: long and flowing (doctor: a bun) */}
        {doc ? <><circle cx="0" cy="-148.5" r="6" fill="url(#wHair)" /><path d="M-4 -146 Q0 -144 4 -146" stroke="#4B3125" strokeWidth="0.8" fill="none" /></> : (
          <g className="w-hair">
            <path d="M-11.5 -146 C-19 -141 -20 -124 -18.5 -108 C-17.5 -96 -16 -86 -13 -79.5 C-6 -76.5 6 -76.5 13 -79.5 C16 -87 17.5 -97 18 -109 C19 -125 18 -141 11 -146.5 C4 -150.5 -5 -150.5 -11.5 -146Z" fill="url(#wHair)" />
            <path d="M-15 -118 C-16 -104 -14.5 -92 -12 -84 M15.5 -120 C16 -106 15 -94 12.5 -85" stroke="#5A3B2C" strokeWidth="0.9" fill="none" opacity="0.7" />
          </g>
        )}
        {leg(-1)}{leg(1)}
        {/* neck */}
        <path d="M-3.6 -122 L3.6 -122 L4.2 -110 L-4.2 -110Z" fill={W.skinShade} />
        {/* top */}
        {doc ? (
          <g>
            <path d="M-13.5 -111 C-9 -114 9 -114 13.5 -111 C16 -104 16 -96 15 -90 L17.5 -52 L-17.5 -52 L-15 -90 C-16 -96 -16 -104 -13.5 -111Z" fill={top} stroke="#D7E3E0" strokeWidth="0.6" />
            <path d="M-5.5 -112.5 L0 -99 L5.5 -112.5" fill="#2F8A83" />
            <path d="M-5.5 -112.5 L-2.5 -88 M5.5 -112.5 L2.5 -88 M0 -86 L0 -54" stroke="#D7E3E0" strokeWidth="0.9" />
            <path d="M-6.5 -111 C-9.5 -100 -6 -92 0 -94 C6 -92 9.5 -100 6.5 -111" stroke="#6E7C80" strokeWidth="1.3" fill="none" /><circle cx="0" cy="-93" r="1.9" fill="#8A97A0" />
            <rect x="-14" y="-80" width="7" height="7" rx="1" fill="none" stroke="#D7E3E0" /><rect x="7" y="-80" width="7" height="7" rx="1" fill="none" stroke="#D7E3E0" />
          </g>
        ) : (
          <g>
            <path d="M-13.5 -111 C-9 -114 9 -114 13.5 -111 C15.5 -108 15.5 -100 14 -94 C12.6 -88 12.4 -84 12.8 -80 L16.6 -68 C9 -64.5 -9 -64.5 -16.6 -68 L-12.8 -80 C-12.4 -84 -12.6 -88 -14 -94 C-15.5 -100 -15.5 -108 -13.5 -111Z" fill={top} />
            {/* side slits, folds and a soft shadow on her left side */}
            <path d="M-14.6 -75 L-13.2 -68.6 M14.6 -75 L13.2 -68.6" stroke="#D8892A" strokeWidth="0.9" />
            <path d="M-6 -86 C-7 -80 -8 -74 -9 -67 M5 -86 C6 -79 7 -73 8 -67" stroke="#E2942E" strokeWidth="0.8" fill="none" opacity="0.7" />
            <path d="M8 -108 C11 -100 11 -92 10 -86" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="2.4" fill="none" />
            <path d="M-16.4 -70.8 C-9 -67.4 9 -67.4 16.4 -70.8 L16.6 -68 C9 -64.5 -9 -64.5 -16.6 -68Z" fill={W.teal} />
            {[-12, -6, 0, 6, 12].map((n) => <circle key={n} cx={n} cy={-66.4 + Math.abs(n) * 0.03} r="0.75" fill={W.marigoldLight} />)}
            <path d="M-5 -112.6 L0 -103 L5 -112.6" fill={W.skin} />
            <path d="M-5 -112.6 L0 -103 L5 -112.6" stroke={W.teal} strokeWidth="1.2" fill="none" />
            {/* a thin gold necklace */}
            <path d="M-4 -112 Q0 -106 4 -112" stroke="#E2B04A" strokeWidth="0.6" fill="none" /><circle cx="0" cy="-107.6" r="0.9" fill="#E9B64B" />
            {/* sling bag over her right shoulder, bag at her left hip */}
            <path d="M11 -111.5 L-13 -76" stroke={W.tealMid} strokeWidth="2.2" strokeLinecap="round" />
            <rect x="-21.5" y="-80" width="10.5" height="9.5" rx="3" fill={W.tealDark} /><rect x="-21.5" y="-80" width="10.5" height="4" rx="2" fill={W.teal} /><circle cx="-16.2" cy="-76.4" r="0.9" fill={W.marigold} />
          </g>
        )}
        {/* arms */}
        {pose === 'cheer' ? <>{armUp(-1)}{armUp(1)}</> : (
          <>
            {armDown(-1, walking)}
            {pose === 'wave' ? armWave : bent ? armBent : armDown(1, walking, prop === 'notebook' && pose !== 'stand')}
          </>
        )}
        {/* head */}
        <ellipse cx="-10.6" cy="-132" rx="1.8" ry="2.8" fill={W.skinShade} /><ellipse cx="10.6" cy="-132" rx="1.8" ry="2.8" fill={W.skinShade} />
        <circle cx="-10.8" cy="-128.6" r="1.15" fill="#E9B64B" /><circle cx="10.8" cy="-128.6" r="1.15" fill="#E9B64B" />
        <ellipse cx="0" cy="-132" rx="10.5" ry="12.8" fill="url(#wFace)" />
        {/* hair, front: side part, with strands framing the face */}
        <path d="M-11 -140 C-7 -150 6 -151 11 -142 C12.6 -136 12 -129 11 -123.5 C9 -131 5.5 -138.5 -1.5 -140 C-5.5 -140 -9 -138 -10.8 -133Z" fill="url(#wHair)" />
        <path d="M-6 -145 C-2 -147.5 4 -147 8 -143.5" stroke="#5A3B2C" strokeWidth="0.8" fill="none" opacity="0.8" />
        {!doc && <><path d="M-10.8 -138 C-14 -128 -14 -115 -12.4 -104 L-9.6 -106 C-10.2 -116 -10.2 -127 -8.4 -136Z" fill="url(#wHair)" /><path d="M11 -137 C13.8 -126 13.6 -114 12.8 -103 L10 -105.5 C10.8 -116 10.8 -126 9.4 -133Z" fill="url(#wHair)" /></>}
        {/* face */}
        <path d="M-7 -136.4 Q-4.3 -138.1 -1.9 -136.6 M1.9 -136.6 Q4.3 -138.1 7 -136.4" stroke="#2A1A14" strokeWidth="1" fill="none" strokeLinecap="round" />
        <g className="w-blink">
          <ellipse cx="-4.2" cy="-132" rx="1.75" ry="2.1" fill="#2A1A14" /><ellipse cx="4.2" cy="-132" rx="1.75" ry="2.1" fill="#2A1A14" />
          <circle cx="-3.65" cy="-132.7" r="0.62" fill="#FFFFFF" /><circle cx="4.75" cy="-132.7" r="0.62" fill="#FFFFFF" />
        </g>
        <path d="M-6.4 -133.6 Q-4.2 -134.9 -2.2 -133.6 M2.2 -133.6 Q4.2 -134.9 6.4 -133.6" stroke="#2A1A14" strokeWidth="0.75" fill="none" />
        <path d="M0.2 -129.8 Q1.3 -126.8 -0.5 -126.3" stroke={W.skinShade} strokeWidth="0.85" fill="none" strokeLinecap="round" />
        <path d="M-2.9 -122.8 Q0 -120 2.9 -122.8 Q0 -121.9 -2.9 -122.8Z" fill="#9C4535" />
        <ellipse cx="-6.2" cy="-126.6" rx="2.2" ry="1.3" fill="#E58F7A" opacity="0.35" /><ellipse cx="6.2" cy="-126.6" rx="2.2" ry="1.3" fill="#E58F7A" opacity="0.35" />
      </g>
    </g>
  )
}
