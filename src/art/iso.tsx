// Sahchari's isometric world, drawn in SVG. One light source (top-left), one 2:1 isometric grid,
// teal + marigold palette. Everything is vector, so it stays sharp and light.
import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

export const C = {
  teal: '#0E6B6B', tealDark: '#0A4F4F', tealMid: '#137A75', mint: '#CBEBE3', mintDeep: '#9ED6C9',
  marigold: '#F2A93B', marigoldDeep: '#D9861A', marigoldLight: '#FFD58A', cream: '#FBF7F0', ivory: '#FFF4E3',
  peach: '#FFE2B0', grass: '#BFE3C4', grassDark: '#8FC79B', grassSide: '#7DB58A', soil: '#E9C99A', soilSide: '#D2AE7C',
  wall: '#FFF7EC', wallL: '#F6E7D0', wallR: '#EAD5B6', roof: '#0E6B6B', roofL: '#0A4F4F', red: '#B3261E', skin: '#9A5B3A', hair: '#2B1B14',
}

const TW = 18 // half tile width; tile height = TW
const P = (i: number, j: number, k = 0, ox = 180, oy = 40) => [ox + (i - j) * TW, oy + (i + j) * (TW / 2) - k * TW] as const
const pts = (a: (readonly [number, number])[]) => a.map((p) => p.join(',')).join(' ')

/** An isometric box at grid (i,j) with size (w,d,h). */
export function Box({ i, j, w, d, h, top, left, right, k = 0, ox, oy, stroke }: { i: number; j: number; w: number; d: number; h: number; top: string; left: string; right: string; k?: number; ox?: number; oy?: number; stroke?: string }) {
  const q = (a: number, b: number, c: number) => P(a, b, c, ox, oy)
  const T = [q(i, j, k + h), q(i + w, j, k + h), q(i + w, j + d, k + h), q(i, j + d, k + h)]
  const L = [q(i, j + d, k + h), q(i + w, j + d, k + h), q(i + w, j + d, k), q(i, j + d, k)]
  const R = [q(i + w, j, k + h), q(i + w, j + d, k + h), q(i + w, j + d, k), q(i + w, j, k)]
  const s = stroke ? { stroke, strokeWidth: 0.6, strokeLinejoin: 'round' as const } : {}
  return (
    <g>
      <polygon points={pts(L)} fill={left} {...s} />
      <polygon points={pts(R)} fill={right} {...s} />
      <polygon points={pts(T)} fill={top} {...s} />
    </g>
  )
}

/** Flat tile (path, garden bed). */
export function Tile({ i, j, w = 1, d = 1, fill, k = 0, ox, oy }: { i: number; j: number; w?: number; d?: number; fill: string; k?: number; ox?: number; oy?: number }) {
  const q = (a: number, b: number) => P(a, b, k, ox, oy)
  return <polygon points={pts([q(i, j), q(i + w, j), q(i + w, j + d), q(i, j + d)])} fill={fill} />
}

export function Island({ w, d, ox, oy }: { w: number; d: number; ox?: number; oy?: number }) {
  return <Box i={0} j={0} w={w} d={d} h={0.6} k={-0.6} top={C.grass} left={C.soilSide} right={C.soil} ox={ox} oy={oy} />
}

export function Tree({ i, j, s = 1, ox, oy, sway = true }: { i: number; j: number; s?: number; ox?: number; oy?: number; sway?: boolean }) {
  const [x, y] = P(i, j, 0, ox, oy)
  const reduce = useReducedMotion()
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={9} ry={4} fill="rgba(10,79,79,0.18)" />
      <rect x={-1.6} y={-14} width={3.2} height={15} rx={1.2} fill="#8B5A2B" />
      <motion.g animate={sway && !reduce ? { rotate: [-2, 2, -2] } : undefined} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }} style={{ originX: '0px', originY: '-12px' }}>
        <circle cx={0} cy={-22} r={11} fill={C.grassDark} />
        <circle cx={-5} cy={-18} r={7} fill="#79B886" />
        <circle cx={4} cy={-27} r={6} fill="#A6D7AE" />
      </motion.g>
    </g>
  )
}

export function Marigold({ i, j, ox, oy, r = 3 }: { i: number; j: number; ox?: number; oy?: number; r?: number }) {
  const [x, y] = P(i, j, 0, ox, oy)
  return (
    <g transform={`translate(${x} ${y - 3})`}>
      <rect x={-0.5} y={0} width={1} height={4} fill={C.grassSide} />
      <circle r={r} fill={C.marigold} />
      <circle r={r * 0.45} fill={C.marigoldDeep} />
    </g>
  )
}

/** The user: an adult Indian woman in a marigold saree with a teal border. Optional; walks when `walking`. */
export function Woman({ x, y, s = 1, walking = false, wave = false, armsUp = false, flip = false }: { x: number; y: number; s?: number; walking?: boolean; wave?: boolean; armsUp?: boolean; flip?: boolean }) {
  const reduce = useReducedMotion()
  const step = walking && !reduce
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} aria-hidden="true">
      <ellipse cx={0} cy={1} rx={8} ry={3} fill="rgba(10,79,79,0.2)" />
      <motion.g animate={step ? { y: [0, -1.2, 0] } : undefined} transition={{ duration: 0.5, repeat: Infinity }}>
        <motion.rect x={-3} y={-10} width={2.4} height={10} rx={1.2} fill={C.skin} animate={step ? { rotate: [12, -12, 12] } : undefined} transition={{ duration: 0.5, repeat: Infinity }} style={{ originX: '0px', originY: '-10px' }} />
        <motion.rect x={0.6} y={-10} width={2.4} height={10} rx={1.2} fill={C.skin} animate={step ? { rotate: [-12, 12, -12] } : undefined} transition={{ duration: 0.5, repeat: Infinity }} style={{ originX: '0px', originY: '-10px' }} />
        <path d="M-7 -6 L-5 -24 Q0 -27 5 -24 L7 -6 Q0 -3 -7 -6Z" fill={C.marigold} />
        <path d="M-7 -6 Q0 -3 7 -6 L6.4 -8.4 Q0 -5.6 -6.4 -8.4Z" fill={C.teal} />
        <path d="M5 -24 Q-1 -16 -6 -7 L-3.6 -7 Q1 -15 6.4 -21Z" fill={C.teal} opacity={0.9} />
        <motion.rect x={-8.6} y={-23} width={2.4} height={11} rx={1.2} fill={C.skin}
          animate={armsUp ? { rotate: 150 } : step ? { rotate: [-14, 14, -14] } : { rotate: 0 }}
          transition={armsUp ? { type: 'spring', stiffness: 120 } : { duration: 0.5, repeat: step ? Infinity : 0 }} style={{ originX: '1.2px', originY: '0px' }} />
        <motion.rect x={6.2} y={-23} width={2.4} height={11} rx={1.2} fill={C.skin}
          animate={wave && !reduce ? { rotate: [-150, -120, -150] } : armsUp ? { rotate: -150 } : step ? { rotate: [14, -14, 14] } : { rotate: 0 }}
          transition={wave ? { duration: 0.9, repeat: Infinity } : armsUp ? { type: 'spring', stiffness: 120 } : { duration: 0.5, repeat: step ? Infinity : 0 }} style={{ originX: '1.2px', originY: '0px' }} />
        <rect x={-1.4} y={-28} width={2.8} height={4} fill={C.skin} />
        <circle cx={0} cy={-31.5} r={5.2} fill={C.skin} />
        <path d="M-5.4 -32 Q-5 -38 0 -38 Q5 -38 5.4 -32 Q3 -35 0 -35 Q-3 -35 -5.4 -32Z" fill={C.hair} />
        <circle cx={-4.6} cy={-36} r={2.6} fill={C.hair} />
        <circle cx={0} cy={-33} r={0.7} fill={C.red} />
      </motion.g>
    </g>
  )
}

/** Sahchari, the companion: a small glowing orb with a leaf, not a person. */
export function Companion({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const reduce = useReducedMotion()
  return (
    <motion.g transform={`translate(${x} ${y}) scale(${s})`} animate={reduce ? undefined : { y: [0, -3, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} aria-hidden="true">
      <circle r={9} fill="url(#orbG)" />
      <path d="M2 -9 Q8 -16 12 -12 Q8 -8 2 -9Z" fill={C.grassDark} />
      <circle cx={-3} cy={-3} r={2.2} fill="#FFF" opacity={0.7} />
    </motion.g>
  )
}

export function SceneDefs() {
  return (
    <defs>
      <radialGradient id="orbG" cx="32%" cy="26%" r="80%">
        <stop offset="0" stopColor="#FFE9C2" /><stop offset="0.3" stopColor="#7CC9BB" /><stop offset="0.7" stopColor="#1A8A84" /><stop offset="1" stopColor="#0A4F4F" />
      </radialGradient>
      <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE6BD" /><stop offset="1" stopColor="#FBF7F0" /></linearGradient>
    </defs>
  )
}

export function SceneFrame({ children, label, h = 200, sky = true }: { children: ReactNode; label: string; h?: number; sky?: boolean }) {
  return (
    <svg viewBox={`0 0 360 ${h}`} role="img" aria-label={label} className="w-full h-auto block">
      <SceneDefs />
      {sky && <rect width="360" height={h} fill="url(#skyG)" rx="0" />}
      {children}
    </svg>
  )
}

export { P as isoPoint }
