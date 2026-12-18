// The scenes on each screen, all set in one illustrated world (see world.tsx).
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Backdrop, Bush, Clinic, Companion, Disc, Flower, GardenGate, IconCross, IconFlower, IconTick, Lotus, Pebbles, Scene, Signpost, Sparkle, StonePath, W, Woman, pathAt, type Pose,
} from './world'

/** Moves her to (x, y) at scale s, easing along; shows walking while she moves. */
function Walker({ x, y, s, dur = 0.8, children }: { x: number; y: number; s: number; dur?: number; children: (walking: boolean) => ReactNode }) {
  const reduce = useReducedMotion()
  const [pos, setPos] = useState({ x, y, s })
  const [walking, setWalking] = useState(false)
  const cur = useRef(pos)
  useEffect(() => {
    const from = { ...cur.current }, to = { x, y, s }
    if (reduce || (from.x === to.x && from.y === to.y && from.s === to.s)) { cur.current = to; setPos(to); return }
    setWalking(true)
    const t0 = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / (dur * 1000))
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
      const p = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, s: from.s + (to.s - from.s) * e }
      cur.current = p; setPos(p)
      if (k < 1) raf = requestAnimationFrame(tick); else setWalking(false)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); setWalking(false) }
  }, [x, y, s, dur, reduce])
  return <g transform={`translate(${pos.x} ${pos.y}) scale(${pos.s})`}>{children(walking)}</g>
}

const Foreground = ({ left = true, right = true }: { left?: boolean; right?: boolean }) => (
  <g aria-hidden>
    {left && <><Bush x={30} y={204} r={13} /><Flower x={46} y={196} s={0.95} /><Flower x={22} y={206} s={0.75} color="#F2A93B" d={0.7} /><Pebbles x={70} y={222} /></>}
    {right && <><Bush x={334} y={206} r={12} /><Lotus x={312} y={206} s={0.8} d={0.4} /><Pebbles x={290} y={224} /></>}
  </g>
)

/** Screen 3: a signpost at a fork. Flower board → garden gate ("Is this normal?"); cross board → clinic. */
export function HomeScene({ open, onDoor, labels, alt }: { open?: 1 | 2; onDoor?: (d: 1 | 2) => void; labels: [string, string]; alt: string }) {
  const target = open === 1 ? { x: 102, y: 154, s: 0.34 } : open === 2 ? { x: 262, y: 144, s: 0.32 } : { x: 168, y: 214, s: 0.8 }
  return (
    <Scene label={alt}>
      <Backdrop />
      <GardenGate x={82} y={146} s={0.9} />
      <Clinic x={274} y={136} s={0.85} glow={open === 2} />
      <StonePath n={4} t0={0} t1={1} from={{ x: 166, y: 184 }} ctrl={{ x: 120, y: 178 }} to={{ x: 104, y: 152 }} lit={open === 1 ? 4 : 0} />
      <StonePath n={4} t0={0} t1={1} from={{ x: 192, y: 184 }} ctrl={{ x: 250, y: 176 }} to={{ x: 264, y: 144 }} lit={open === 2 ? 4 : 0} />
      <Bush x={140} y={150} r={9} /><Bush x={214} y={146} r={8} />
      <Flower x={128} y={170} s={0.55} /><Flower x={232} y={166} s={0.5} color="#F2A93B" d={1} />
      <Disc x={178} y={212} s={0.9} />
      <Foreground />
      <Signpost x={236} y={210} s={0.95} boards={[
        { dir: 'left', dy: -60, icon: <IconFlower />, label: labels[0], onClick: onDoor ? () => onDoor(1) : undefined, tone: open === 1 ? '#FFD58A' : undefined },
        { dir: 'right', dy: -40, icon: <IconCross />, label: labels[1], onClick: onDoor ? () => onDoor(2) : undefined, tone: open === 2 ? '#CBEBE3' : undefined },
      ]} />
      <Walker {...target} dur={0.75}>{(walking) => <Woman x={0} y={0} pose={walking || open ? 'walk' : 'wave'} flip={open === 1} />}</Walker>
      {!open && <Companion x={204} y={100} s={1} />}
    </Scene>
  )
}

/** Onboarding: she walks down the stepping-stone path onto the glowing platform and waves. */
export function ArrivalScene({ alt, arrived }: { alt: string; arrived: boolean }) {
  const reduce = useReducedMotion()
  const far = pathAt(0.78)
  const [there, setThere] = useState(!!reduce)
  useEffect(() => { const id = setTimeout(() => setThere(true), 50); return () => clearTimeout(id) }, [])
  const pos = there ? { x: 176, y: 214, s: 0.82 } : { x: far.x, y: far.y, s: 0.82 * far.s }
  return (
    <Scene label={alt}>
      <Backdrop />
      <StonePath n={8} t0={0.16} t1={0.97} lit={arrived ? 8 : 0} />
      <Disc x={178} y={212} s={0.92} />
      <Foreground />
      <Walker {...pos} dur={1.6}>{() => <Woman x={0} y={0} pose={arrived ? 'wave' : 'walk'} />}</Walker>
      {arrived && <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}><Companion x={212} y={98} s={1.1} /></motion.g>}
      {arrived && [[120, 150], [242, 150], [150, 108]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} s={0.8} d={i * 0.5} color="#FFE08A" />)}
    </Scene>
  )
}

/** Screen 5: one stone per question. She steps forward with each answer; flowers bloom where she has been. */
export function GardenPathScene({ step, total, alt }: { step: number; total: number; alt: string }) {
  const t0 = 0.08, t1 = 0.94
  const F = { x: 176, y: 204 }, Cc = { x: 112, y: 168 }, T = { x: 232, y: 134 }
  const tAt = (i: number) => t1 - (t1 - t0) * (total === 1 ? 1 : i / (total - 1))
  const here = pathAt(tAt(step), F, Cc, T)
  return (
    <Scene label={alt}>
      <Backdrop cards={false} />
      <StonePath n={total} t0={t0} t1={t1} lit={step} active={step} from={F} ctrl={Cc} to={T} />
      {Array.from({ length: step }, (_, i) => { const p = pathAt(tAt(i), F, Cc, T); return <Flower key={i} x={p.x + 30 * p.s} y={p.y - 4 * p.s} s={0.45 * p.s + 0.15} color={i % 2 ? '#F2A93B' : '#F6C343'} d={i * 0.4} /> })}
      <Disc x={178} y={214} s={0.82} glow={step === total - 1} />
      <Foreground right={false} />
      <Lotus x={318} y={210} s={0.75} />
      <Walker x={here.x} y={here.y + 1} s={0.2 + 0.58 * here.s} dur={0.6}>{(walking) => <Woman x={0} y={0} pose={walking ? 'walk' : 'hold'} />}</Walker>
    </Scene>
  )
}

/** Screen 6: she stands on the glowing platform; the signpost and the clinic show what to do next. */
export function ResultScene({ level, alt }: { level: 'usual' | 'worth' | 'urgent'; alt: string }) {
  const pose: Pose = level === 'usual' ? 'wave' : 'hold'
  return (
    <Scene label={alt}>
      <Backdrop cards={level === 'usual'} />
      {level !== 'usual' && <Clinic x={level === 'urgent' ? 278 : 258} y={level === 'urgent' ? 146 : 124} s={level === 'urgent' ? 0.85 : 0.5} glow={level === 'urgent'} />}
      <StonePath n={7} t0={0.16} t1={0.97} lit={level === 'usual' ? 7 : 0}
        to={level === 'usual' ? undefined : level === 'urgent' ? { x: 270, y: 150 } : { x: 256, y: 128 }} ctrl={level === 'usual' ? undefined : { x: 216, y: 186 }} />
      <Disc x={170} y={212} s={0.9} />
      {level === 'usual' && [[110, 196], [232, 198], [92, 214], [250, 216]].map(([x, y], i) => <Flower key={i} x={x} y={y} s={0.7} color={i % 2 ? '#F2A93B' : '#F6C343'} d={i * 0.3} />)}
      {level === 'usual' && [[120, 140], [230, 120], [178, 96]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} s={0.8} d={i * 0.6} color="#FFE08A" />)}
      <Foreground />
      <Signpost x={234} y={212} s={0.9} boards={[{ dir: 'right', dy: -52, icon: level === 'usual' ? <IconTick /> : <IconCross c={level === 'urgent' ? '#FFFFFF' : W.red} />, tone: level === 'usual' ? '#CBEBE3' : level === 'urgent' ? '#C2413A' : '#FFD58A' }]} />
      <Woman x={160} y={214} s={0.8} pose={pose} />
      <Companion x={198} y={104} />
    </Scene>
  )
}

/** Screens 9–10: the consultation room, with a window onto the hills. While recording, the phone pulses. */
export function ConsultScene({ alt, recording }: { alt: string; recording?: boolean }) {
  return (
    <Scene label={alt}>
      <rect width="360" height="230" fill="url(#wWall)" />
      <clipPath id="wWin"><path d="M70 150 L70 70 Q70 30 120 30 L160 30 Q210 30 210 70 L210 150Z" /></clipPath>
      <g clipPath="url(#wWin)"><g transform="translate(40 18) scale(0.6)"><Backdrop cards={false} /></g></g>
      <path d="M70 150 L70 70 Q70 30 120 30 L160 30 Q210 30 210 70 L210 150" fill="none" stroke="url(#wWood)" strokeWidth="5" />
      <line x1="140" y1="32" x2="140" y2="150" stroke="url(#wWood)" strokeWidth="3" /><rect x="64" y="148" width="152" height="6" rx="2" fill="url(#wWood)" />
      <rect x="248" y="44" width="40" height="30" rx="2" fill="#FFFFFF" stroke="url(#wWood)" strokeWidth="2.5" /><g transform="translate(268 59)"><IconCross c={W.teal} /></g>
      <rect x="0" y="176" width="360" height="54" fill="#EAD9BE" /><rect x="0" y="176" width="360" height="3" fill="#DCC6A2" />
      <g transform="translate(36 182)"><path d="M-10 0 L10 0 L7 22 L-7 22Z" fill={W.teal} /><Bush x={0} y={-10} r={13} /></g>
      <Woman x={268} y={210} s={0.66} outfit="doctor" pose="hold" />
      <path d="M190 172 L330 172 L322 182 L198 182Z" fill="url(#wWood)" /><rect x="204" y="182" width="6" height="40" fill={W.woodDark} /><rect x="312" y="182" width="6" height="40" fill={W.woodDark} />
      <rect x="198" y="168" width="34" height="4" rx="1" fill="#FFFFFF" /><rect x="296" y="160" width="14" height="12" rx="2" fill={W.marigold} />
      <g transform="translate(220 166)">
        {recording && [0, 0.6, 1.2].map((d) => <motion.circle key={d} r="6" fill="none" stroke={W.red} strokeWidth="1.2" initial={{ scale: 1, opacity: 0.6 }} animate={{ scale: 2.8, opacity: 0 }} transition={{ duration: 1.8, repeat: Infinity, delay: d }} />)}
        <rect x="-5" y="-8" width="10" height="14" rx="2" fill="#24302F" /><rect x="-4" y="-6.5" width="8" height="10" rx="1" fill={recording ? '#FDECEA' : '#9ED6C9'} />
        {recording && <circle cx="0" cy="-1.5" r="2" fill={W.red} />}
      </g>
      <Woman x={128} y={216} s={0.7} pose="hold" prop="phone" />
    </Scene>
  )
}

/** Screen 12: a wooden cabinet in the garden fills with her plan items. */
export function CabinetScene({ alt, items }: { alt: string; items: number }) {
  const slots = [[-22, -50], [0, -50], [22, -50], [-22, -22], [0, -22], [22, -22]]
  return (
    <Scene label={alt}>
      <Backdrop cards={false} />
      <Disc x={150} y={212} s={0.75} glow={false} />
      <g transform="translate(262 208)">
        <ellipse cx="0" cy="2" rx="42" ry="5" fill="url(#wShadow)" />
        <rect x="-38" y="-80" width="76" height="82" rx="5" fill="url(#wWood)" stroke={W.woodDark} />
        <rect x="-33" y="-74" width="66" height="70" rx="3" fill="#F6E4C7" />
        <rect x="-33" y="-40" width="66" height="3.5" fill={W.woodDark} /><rect x="-33" y="-12" width="66" height="3.5" fill={W.woodDark} />
        <path d="M-42 -80 Q0 -96 42 -80Z" fill={W.teal} />
        {slots.slice(0, Math.min(items, 6)).map(([x, y], i) => (
          <motion.g key={i} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            {i % 3 === 1
              ? <g transform={`translate(${x} ${y})`}><rect x="-7" y="-14" width="14" height="14" rx="2" fill="#FFFFFF" stroke="#DCE3E1" /><rect x="-7" y="-10" width="14" height="3" fill={W.teal} /></g>
              : <g transform={`translate(${x} ${y})`}><rect x="-5" y="-16" width="10" height="16" rx="3" fill={i % 2 ? W.marigold : W.tealMid} /><rect x="-4" y="-19" width="8" height="4" rx="1" fill="#FFFFFF" /><rect x="-3" y="-11" width="6" height="5" rx="1" fill="#FFFFFF" opacity="0.8" /></g>}
          </motion.g>
        ))}
      </g>
      <Foreground right={false} />
      <Woman x={142} y={214} s={0.76} pose="hold" />
      <Companion x={178} y={110} />
    </Scene>
  )
}

/** Screen 14: her garden grows with each step completed (level 0–5). */
export function GrowthScene({ level, alt }: { level: number; alt: string }) {
  const L = Math.max(0, Math.min(5, level))
  const trunk = 14 + L * 9, crown = 8 + L * 5.5
  return (
    <Scene label={alt}>
      <Backdrop cards={L >= 4} />
      <ellipse cx="236" cy="206" rx="70" ry="18" fill="url(#wDome)" />
      <g transform="translate(236 200)">
        <motion.g initial={false} animate={{ scale: 1 }} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
          <path d={`M-3 0 L-2 ${-trunk} L2 ${-trunk} L3 0Z`} fill={W.woodDark} />
          {L > 0 && <path d={`M0 ${-trunk * 0.6} L-8 ${-trunk * 0.8}`} stroke={W.woodDark} strokeWidth="2" />}
          <g className="w-sway" style={{ animationDuration: '6s' }}>
            <circle cx="0" cy={-trunk - crown * 0.4} r={crown} fill="url(#wBush)" />
            {L >= 2 && <circle cx={-crown * 0.7} cy={-trunk} r={crown * 0.7} fill="url(#wBush)" />}
            {L >= 2 && <circle cx={crown * 0.7} cy={-trunk + 2} r={crown * 0.7} fill="url(#wBush)" />}
            {L >= 3 && Array.from({ length: L * 2 }, (_, i) => <circle key={i} cx={Math.cos(i * 1.7) * crown * 0.8} cy={-trunk - crown * 0.4 + Math.sin(i * 1.7) * crown * 0.7} r="2" fill={i % 2 ? W.marigold : '#FFFFFF'} />)}
          </g>
        </motion.g>
      </g>
      {Array.from({ length: L * 2 }, (_, i) => <Flower key={i} x={180 + ((i * 37) % 120)} y={214 - (i % 3) * 4} s={0.5} color={i % 2 ? '#F2A93B' : '#F6C343'} d={i * 0.3} />)}
      {L >= 3 && [[200, 110], [270, 100], [236, 80]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} s={0.7} d={i * 0.5} color="#FFE08A" />)}
      <Foreground right={false} />
      <Woman x={118} y={216} s={0.74} pose={L >= 5 ? 'cheer' : L >= 1 ? 'wave' : 'hold'} />
    </Scene>
  )
}

/** Screen 16: a small library under an arch; her saved papers float to the shelf. */
export function LibraryScene({ alt, count }: { alt: string; count: number }) {
  return (
    <Scene label={alt}>
      <Backdrop cards={false} />
      <g transform="translate(258 210)">
        <ellipse cx="0" cy="2" rx="46" ry="5" fill="url(#wShadow)" />
        <path d="M-40 2 L-40 -62 Q0 -100 40 -62 L40 2Z" fill="url(#wWood)" stroke={W.woodDark} />
        <path d="M-33 -2 L-33 -60 Q0 -90 33 -60 L33 -2Z" fill="#F6E4C7" />
        {[-58, -34, -10].map((y) => <rect key={y} x="-33" y={y + 18} width="66" height="3" fill={W.woodDark} />)}
        {Array.from({ length: 14 }, (_, i) => { const row = Math.floor(i / 7), col = i % 7; return <rect key={i} x={-30 + col * 8.6} y={-40 + row * 24 + (col % 3)} width="6.5" height={16 - (col % 3)} rx="1" fill={[W.teal, W.marigold, '#9ED6C9', W.tealMid, '#F6C343'][i % 5]} /> })}
      </g>
      {Array.from({ length: Math.min(count, 5) }, (_, i) => (
        <g key={i} transform={`translate(${196 + i * 16} ${96 - (i % 2) * 14}) rotate(${(i % 2 ? 8 : -8)})`}>
          <g className="w-float" style={{ animationDelay: `${i * 0.5}s` }}><rect x="-8" y="-10" width="16" height="20" rx="2" fill="#FFFFFF" filter="url(#wCardShadow)" />{[0, 1, 2].map((n) => <rect key={n} x="-5" y={-6 + n * 4} width={n === 2 ? 6 : 10} height="1.5" rx="0.7" fill="#BFD6D0" />)}</g>
        </g>
      ))}
      <Disc x={150} y={212} s={0.75} glow={false} />
      <Foreground right={false} />
      <Woman x={142} y={214} s={0.76} pose="hold" prop="doc" />
    </Scene>
  )
}

/** Screen 15: the whole path glows, a marigold toran hangs above, petals fall, and she cheers. */
export function CompleteScene({ alt }: { alt: string }) {
  return (
    <Scene label={alt}>
      <Backdrop />
      <StonePath n={8} t0={0.16} t1={0.97} lit={8} />
      <Disc x={178} y={212} s={0.92} />
      <Foreground />
      <Woman x={176} y={214} s={0.8} pose="cheer" />
      {/* toran: a marigold garland with mango leaves */}
      <path d="M0 10 Q180 52 360 10" stroke={W.woodDark} strokeWidth="1.2" fill="none" />
      {Array.from({ length: 19 }, (_, i) => { const x = i * 20; const y = 10 + 42 * (1 - Math.pow((x - 180) / 180, 2)) * 0.5 + 4; return (
        <g key={i} transform={`translate(${x} ${y})`}>
          {i % 2 === 0 ? <path d="M0 0 C-5 8 -3 16 0 20 C3 16 5 8 0 0Z" fill={W.leaf} /> : <g><circle cy="4" r="4.2" fill={W.marigold} /><circle cy="11" r="3.6" fill={W.marigoldDeep} /><circle cy="4" r="1.6" fill="#FFE08A" /></g>}
        </g>) })}
      {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={20 + i * 29} cy={30} rx="2.4" ry="3.6" fill={i % 2 ? W.marigold : '#F6C343'} className="w-petal" style={{ animationDelay: `${(i * 0.37) % 4}s` }} />)}
      {[[110, 110], [250, 100], [180, 80], [300, 150]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} d={i * 0.4} color="#FFE08A" />)}
      <Companion x={218} y={92} s={1.1} />
    </Scene>
  )
}
