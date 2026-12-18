import { useId, useMemo } from 'react'
import { motion } from 'framer-motion'

export const ASSET = {
  ganesha: '/images/cards/ganesha-mask.png',
  vel: '/images/cards/vel-mask.png',
}
export const ASPECT = { ganesha: 1024 / 1194, vel: 1519 / 1113 }

const rnd = (i, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453
  return x - Math.floor(x)
}
const useGid = () => 'g' + useId().replace(/[^a-zA-Z0-9]/g, '')

export function FoilGrad({ id }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" style={{ stopColor: 'var(--foil-c)' }} />
      <stop offset="0.35" style={{ stopColor: 'var(--foil-b)' }} />
      <stop offset="0.7" style={{ stopColor: 'var(--foil-a)' }} />
      <stop offset="1" style={{ stopColor: 'var(--foil-b)' }} />
    </linearGradient>
  )
}

/* your Ganesha / Vel artwork, painted with the palette's foil */
export function MaskArt({ kind, height, className = '', style }) {
  const src = ASSET[kind]
  const mask = {
    WebkitMaskImage: `url(${src})`, maskImage: `url(${src})`,
    WebkitMaskSize: 'contain', maskSize: 'contain',
    WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
    WebkitMaskPosition: 'center', maskPosition: 'center',
  }
  return (
    <div
      className={`foil-art ${className}`}
      style={{ width: height * ASPECT[kind], height, ...mask, ...style }}
    />
  )
}

/* ---------- geometry helpers ---------- */
const petalPath = (r1, r2, w) => {
  const L = r2 - r1
  return `M0 ${-r1} C ${w} ${-r1 - L * 0.3} ${w} ${-r2 + L * 0.28} 0 ${-r2} C ${-w} ${-r2 + L * 0.28} ${-w} ${-r1 - L * 0.3} 0 ${-r1} Z`
}
const leafPath = (h, w) =>
  `M0 0 C ${w} ${-h * 0.28} ${w * 0.9} ${-h * 0.82} 0 ${-h} C ${-w * 0.9} ${-h * 0.82} ${-w} ${-h * 0.28} 0 0 Z`

/* ================= kolam that draws itself ================= */
export function Kolam({ size = 300, draw = true, sw = 1.3, delay = 0, className = '', style }) {
  const rings = [
    { n: 8, r1: 12, r2: 50, w: 15, off: 0 },
    { n: 8, r1: 38, r2: 86, w: 19, off: 22.5 },
    { n: 16, r1: 92, r2: 120, w: 9, off: 0 },
  ]
  const shapes = []
  rings.forEach((r, ri) => {
    for (let k = 0; k < r.n; k++) shapes.push({ d: petalPath(r.r1, r.r2, r.w), rot: (360 / r.n) * k + r.off, ri, k })
  })
  const dots = Array.from({ length: 32 }, (_, i) => {
    const a = (i / 32) * Math.PI * 2
    return [Math.cos(a) * 134, Math.sin(a) * 134]
  })

  return (
    <svg
      viewBox="-150 -150 300 300" width={size} height={size} className={className}
      style={{ color: 'var(--c-accent)', ...style }}
      fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round"
    >
      {shapes.map((s, i) => (
        <g key={i} transform={`rotate(${s.rot})`}>
          <motion.path
            d={s.d}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: draw ? 1 : 0, opacity: draw ? 1 : 0 }}
            transition={{ duration: 1.4, delay: delay + s.ri * 0.35 + s.k * 0.04, ease: 'easeInOut' }}
          />
        </g>
      ))}
      {[96, 126].map((r, i) => (
        <motion.circle
          key={r} r={r}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: draw ? 1 : 0, opacity: draw ? 1 : 0 }}
          transition={{ duration: 1.6, delay: delay + 0.6 + i * 0.3 }}
        />
      ))}
      {dots.map(([x, y], i) => (
        <motion.circle
          key={i} cx={x} cy={y} r="2" fill="currentColor" stroke="none"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: draw ? 1 : 0, opacity: draw ? 1 : 0 }}
          transition={{ duration: 0.4, delay: delay + 1.1 + i * 0.02 }}
        />
      ))}
      <circle r="3.5" fill="currentColor" stroke="none" />
    </svg>
  )
}

/* faint background mandala */
export function Mandala({ size = 400, className = '', style }) {
  return (
    <svg
      viewBox="-200 -200 400 400" width={size} height={size} className={className}
      style={{ color: 'var(--c-accent)', ...style }}
      fill="none" stroke="currentColor" strokeWidth="1"
    >
      {Array.from({ length: 72 }, (_, i) => (
        <line key={i} x1="0" y1={-(i % 2 ? 150 : 138)} x2="0" y2={-(i % 2 ? 190 : 178)} transform={`rotate(${i * 5})`} />
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <path key={`a${i}`} d={petalPath(40, 132, 28)} transform={`rotate(${i * 30})`} />
      ))}
      {Array.from({ length: 24 }, (_, i) => (
        <path key={`b${i}`} d={petalPath(96, 134, 11)} transform={`rotate(${i * 15 + 7.5})`} />
      ))}
      {[34, 134, 142, 196].map((r) => <circle key={r} r={r} />)}
    </svg>
  )
}

/* ================= lotus ================= */
export function Lotus({ size = 240, className = '' }) {
  const gid = useGid()
  const rows = [
    { angles: [-72, -36, 0, 36, 72], h: 100, w: 34, fill: 'var(--c-accent2)', op: 0.9 },
    { angles: [-54, -18, 18, 54], h: 90, w: 32, fill: 'var(--c-flower)', op: 0.95 },
    { angles: [-30, 0, 30], h: 74, w: 28, fill: 'color-mix(in srgb, var(--c-flower) 45%, white)', op: 1 },
  ]
  return (
    <svg viewBox="-130 -125 260 150" width={size} height={(size * 150) / 260} className={className}>
      <defs><FoilGrad id={gid} /></defs>
      <path d="M-120 6 Q-62 -10 0 8 Q-62 22 -120 6Z" fill="#2d7a36" opacity="0.9" />
      <path d="M120 6 Q62 -10 0 8 Q62 22 120 6Z" fill="#2d7a36" opacity="0.9" />
      {rows.map((r, ri) =>
        r.angles.map((a) => (
          <path
            key={`${ri}${a}`} d={leafPath(r.h, r.w)} transform={`rotate(${a})`}
            style={{ fill: r.fill }} fillOpacity={r.op} stroke={`url(#${gid})`} strokeWidth="1.5"
          />
        ))
      )}
      <circle r="5" fill={`url(#${gid})`} />
    </svg>
  )
}

/* ================= kalasam ================= */
export function Kalasam({ size = 220 }) {
  const gid = useGid()
  return (
    <svg viewBox="-80 -150 160 190" width={size} height={(size * 190) / 160}>
      <defs><FoilGrad id={gid} /></defs>
      {[-62, -38, -14, 14, 38, 62].map((a, i) => (
        <path
          key={a} d="M0 0 C 13 -16 13 -48 0 -64 C -13 -48 -13 -16 0 0Z"
          transform={`translate(0 -86) rotate(${a})`} fill={i % 2 ? '#2d7a36' : '#1f6b3a'}
          stroke="#0f4a22" strokeWidth="0.8"
        />
      ))}
      <ellipse cx="0" cy="-104" rx="19" ry="21" fill="#7a4a22" />
      <path d="M-5 -122 Q0 -132 5 -122" stroke="#4d2d12" strokeWidth="2" fill="none" />
      <ellipse cx="-6" cy="-110" rx="4" ry="7" fill="#a46a36" opacity="0.7" />
      <path d="M-30 0 C -54 -8 -60 -46 -41 -68 L -25 -80 L 25 -80 L 41 -68 C 60 -46 54 -8 30 0 Z" fill={`url(#${gid})`} />
      <rect x="-28" y="-88" width="56" height="9" rx="4.5" fill={`url(#${gid})`} />
      <path d="M-48 -46 Q0 -36 48 -46" stroke="#c1123c" strokeWidth="4" fill="none" />
      <path d="M-40 -22 Q-44 -46 -32 -62" stroke="#fff" strokeOpacity="0.45" strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="0" cy="2" rx="35" ry="5" fill={`url(#${gid})`} />
    </svg>
  )
}

/* ================= bangles ================= */
const BANGLE_COLORS = ['#c1123c', '#1f8a4c', '#d9a62e', '#c1123c', '#e8590c', '#1f8a4c', '#d9a62e', '#c1123c', '#1f8a4c']
export function Bangles({ size = 280 }) {
  const stack = (x, rot, flip) => (
    <g transform={`translate(${x} 0) rotate(${rot})`}>
      {BANGLE_COLORS.map((c, i) => {
        const col = flip ? BANGLE_COLORS[(i + 3) % BANGLE_COLORS.length] : c
        return (
          <g key={i} transform={`translate(0 ${i * 13})`}>
            <ellipse rx="62" ry="17" fill="none" stroke={col} strokeWidth="7" />
            <path d="M-52 -9 A62 17 0 0 1 -14 -16" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            {Array.from({ length: 7 }, (_, k) => {
              const t = (Math.PI * (0.18 + k * 0.105))
              return <circle key={k} cx={Math.cos(t) * 62} cy={Math.sin(t) * 17} r="1.5" fill="#fff4c2" />
            })}
          </g>
        )
      })}
    </g>
  )
  return (
    <svg viewBox="-170 -50 340 210" width={size} height={(size * 210) / 340}>
      {stack(-62, -9, false)}
      {stack(62, 9, true)}
      {[[-130, -22], [128, -18], [0, -34], [-4, 150]].map(([x, y], i) => (
        <path key={i} d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2Z" transform={`translate(${x} ${y})`} fill="var(--foil-b)" />
      ))}
    </svg>
  )
}

/* ================= cradle (thottil) ================= */
export function Cradle({ size = 240 }) {
  const gid = useGid()
  return (
    <svg viewBox="-130 -30 260 230" width={size} height={(size * 230) / 260}>
      <defs><FoilGrad id={gid} /></defs>
      <circle cx="0" cy="-14" r="7" fill="none" stroke={`url(#${gid})`} strokeWidth="3" />
      {[[-92, 92], [92, 92], [-60, 98], [60, 98]].map(([x, y], i) => (
        <line key={i} x1="0" y1="-7" x2={x} y2={y} stroke={`url(#${gid})`} strokeWidth={i < 2 ? 2.4 : 1.6} />
      ))}
      {[-96, 96].map((x) => (
        <g key={x}>
          <line x1={x} y1="104" x2={x} y2="76" stroke={`url(#${gid})`} strokeWidth="3.5" />
          <circle cx={x} cy="72" r="5.5" fill={`url(#${gid})`} />
        </g>
      ))}
      <path d="M-98 104 Q-78 172 0 176 Q78 172 98 104 Q0 134 -98 104 Z" fill={`url(#${gid})`} />
      <path d="M-92 104 Q0 80 92 104 Q0 130 -92 104 Z" fill="var(--c-page)" />
      <path d="M-76 108 Q0 92 76 108" stroke="var(--c-accent2)" strokeOpacity="0.5" strokeWidth="2" fill="none" />
      <path d="M-70 134 Q-40 156 0 160" stroke="#fff" strokeOpacity="0.4" strokeWidth="3" fill="none" strokeLinecap="round" />
      {[[-108, 20, 1], [112, 34, 0.8], [-116, 70, 0.6], [124, 80, 0.7]].map(([x, y, s], i) => (
        <path key={i} d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3Z" transform={`translate(${x} ${y}) scale(${s})`} fill="var(--foil-b)" />
      ))}
      <path d="M100 -10 A22 22 0 1 0 122 18 A17 17 0 1 1 100 -10Z" fill="var(--foil-b)" opacity="0.9" />
    </svg>
  )
}

/* ================= balloons + confetti ================= */
export function Balloons({ size = 260 }) {
  const items = [
    { x: -62, y: 20, r: 38, c: 'var(--c-accent2)' },
    { x: 4, y: -6, r: 44, c: 'var(--c-accent)' },
    { x: 66, y: 22, r: 36, c: 'var(--c-flower)' },
    { x: 26, y: 54, r: 32, c: '#8e5bd6' },
  ]
  return (
    <svg viewBox="-120 -60 240 270" width={size} height={(size * 270) / 240}>
      {items.map((b, i) => (
        <path key={`s${i}`} d={`M${b.x} ${b.y + b.r * 1.28} Q${b.x + (i % 2 ? 14 : -14)} ${b.y + b.r * 1.28 + 40} 2 200`} stroke="var(--c-soft)" strokeOpacity="0.7" strokeWidth="1.3" fill="none" />
      ))}
      {items.map((b, i) => (
        <g key={i}>
          <ellipse cx={b.x} cy={b.y} rx={b.r} ry={b.r * 1.2} style={{ fill: b.c }} />
          <path d={`M${b.x - 5} ${b.y + b.r * 1.2} l5 8 l5 -8z`} style={{ fill: b.c }} />
          <ellipse cx={b.x - b.r * 0.36} cy={b.y - b.r * 0.4} rx={b.r * 0.14} ry={b.r * 0.26} fill="#fff" opacity="0.5" transform={`rotate(24 ${b.x - b.r * 0.36} ${b.y - b.r * 0.4})`} />
        </g>
      ))}
    </svg>
  )
}

export function Confetti({ count = 46, w = 420, h = 600, colors, seed = 1, className = '' }) {
  const items = useMemo(
    () => Array.from({ length: count }, (_, i) => ({
      x: rnd(i, seed) * w, y: rnd(i, seed + 2) * h, r: rnd(i, seed + 3) * 360,
      s: 5 + rnd(i, seed + 4) * 7, c: colors[i % colors.length], t: Math.floor(rnd(i, seed + 5) * 3),
    })),
    [count, w, h, colors, seed]
  )
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} width={w} height={h}>
      {items.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.r})`} fill={p.c} opacity="0.85">
          {p.t === 0 && <rect x={-p.s / 2} y={-p.s / 4} width={p.s} height={p.s / 2} rx="1" />}
          {p.t === 1 && <circle r={p.s / 2.4} />}
          {p.t === 2 && <path d={`M0 ${-p.s / 2} L${p.s / 2} ${p.s / 2} L${-p.s / 2} ${p.s / 2}Z`} />}
        </g>
      ))}
    </svg>
  )
}

/* ================= small pieces ================= */
export function Diya({ size = 26 }) {
  const gid = useGid()
  return (
    <svg viewBox="-16 -26 32 40" width={size} height={(size * 40) / 32}>
      <defs><FoilGrad id={gid} /></defs>
      <path className="flicker" d="M0 -24 C 6 -16 7 -10 0 -5 C -7 -10 -6 -16 0 -24Z" fill="#ffb347" />
      <path d="M-14 -2 H14 C14 7 8 12 0 12 C-8 12 -14 7 -14 -2Z" fill={`url(#${gid})`} />
      <path d="M-14 -2 Q-19 -6 -17 -9 Q-12 -5 -9 -2" fill={`url(#${gid})`} />
    </svg>
  )
}

export function Divider({ w = 190, className = '' }) {
  return (
    <svg viewBox="0 0 190 16" width={w} height={(w * 16) / 190} className={className} style={{ color: 'var(--c-accent)' }} fill="none" stroke="currentColor" strokeWidth="1">
      <path d="M0 8 H72" />
      <path d="M118 8 H190" />
      <path d="M95 1 L102 8 L95 15 L88 8Z" fill="currentColor" />
      <circle cx="78" cy="8" r="2" fill="currentColor" stroke="none" />
      <circle cx="112" cy="8" r="2" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function Bell({ size = 30 }) {
  const gid = useGid()
  return (
    <svg viewBox="-16 -4 32 44" width={size} height={(size * 44) / 32}>
      <defs><FoilGrad id={gid} /></defs>
      <path d="M-13 28 C -13 16 -10 4 0 2 C 10 4 13 16 13 28 Z" fill={`url(#${gid})`} />
      <rect x="-15" y="26" width="30" height="5" rx="2.5" fill={`url(#${gid})`} />
      <circle cx="0" cy="36" r="4" fill={`url(#${gid})`} />
      <circle cx="0" cy="0" r="2.4" fill="none" stroke="var(--foil-b)" strokeWidth="1.4" />
    </svg>
  )
}

/* ================= page borders ================= */
function perimeter(w, h, inset, step) {
  const W = w - inset * 2
  const H = h - inset * 2
  const per = 2 * (W + H)
  const n = Math.round(per / step)
  const pts = []
  for (let i = 0; i < n; i++) {
    const d = (i / n) * per
    let x, y, a
    if (d < W) { x = inset + d; y = inset; a = 0 }
    else if (d < W + H) { x = w - inset; y = inset + (d - W); a = 90 }
    else if (d < 2 * W + H) { x = w - inset - (d - W - H); y = h - inset; a = 180 }
    else { x = inset; y = h - inset - (d - 2 * W - H); a = 270 }
    pts.push({ x, y, a })
  }
  return pts
}

const CORNERS = [[1, 1], [-1, 1], [1, -1], [-1, -1]]

export function Frame({ kind = 'foil', w = 420, h = 600, inset = 20, color = 'var(--c-accent)' }) {
  const corner = (sx, sy, i) => {
    const x = sx === 1 ? inset : w - inset
    const y = sy === 1 ? inset : h - inset
    return (
      <g key={i} transform={`translate(${x} ${y}) scale(${sx} ${sy})`}>
        {kind === 'foil' && (
          <>
            <path d="M0 26 A26 26 0 0 0 26 0" />
            <path d="M0 16 A16 16 0 0 0 16 0" />
            <path d="M6 6 L10 2 L14 6 L10 10Z" fill="currentColor" />
          </>
        )}
        {kind !== 'foil' && (
          <g transform="translate(14 14)">
            {[0, 90, 180, 270].map((a) => <path key={a} d={leafPath(11, 4.4)} transform={`rotate(${a})`} fill="currentColor" fillOpacity="0.2" />)}
            <circle r="2" fill="currentColor" stroke="none" />
          </g>
        )}
      </g>
    )
  }

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="pointer-events-none absolute inset-0" style={{ color }} fill="none" stroke="currentColor" strokeWidth="1.1">
      {kind === 'foil' && (
        <>
          <rect x={inset} y={inset} width={w - inset * 2} height={h - inset * 2} />
          <rect x={inset + 6} y={inset + 6} width={w - inset * 2 - 12} height={h - inset * 2 - 12} strokeWidth="0.5" />
        </>
      )}
      {kind === 'kolam' && (
        <>
          <rect x={inset + 10} y={inset + 10} width={w - inset * 2 - 20} height={h - inset * 2 - 20} strokeWidth="0.6" />
          {perimeter(w, h, inset, 13).map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={i % 4 === 0 ? 2.3 : 1.4} fill="currentColor" stroke="none" />
          ))}
        </>
      )}
      {kind === 'vine' && (
        <>
          <rect x={inset + 6} y={inset + 6} width={w - inset * 2 - 12} height={h - inset * 2 - 12} strokeWidth="0.6" />
          {perimeter(w, h, inset + 6, 19).map((p, i) => (
            <path key={i} d={leafPath(11, 4.2)} transform={`translate(${p.x} ${p.y}) rotate(${p.a + 90 + (i % 2 ? 38 : -38)})`} fill="currentColor" fillOpacity="0.28" strokeWidth="0.7" />
          ))}
        </>
      )}
      {CORNERS.map(([sx, sy], i) => corner(sx, sy, i))}
    </svg>
  )
}

/* ================= falling petals ================= */
export function PetalBurst({ trigger, colors }) {
  const items = useMemo(
    () => Array.from({ length: 30 }, (_, i) => ({
      x: (rnd(i, 1) - 0.5) * 760, delay: rnd(i, 2) * 0.9, dur: 3.4 + rnd(i, 3) * 2.8,
      rot: (rnd(i, 4) - 0.5) * 900, s: 9 + rnd(i, 5) * 9, c: colors[i % colors.length], sway: (rnd(i, 6) - 0.5) * 140,
    })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [trigger]
  )
  if (!trigger) return null
  return (
    <div key={trigger} className="pointer-events-none absolute inset-0 z-50 overflow-hidden">
      {items.map((p, i) => (
        <motion.span
          key={i}
          className="absolute left-1/2 top-0 block"
          style={{ width: p.s, height: p.s * 1.45, background: p.c, borderRadius: '70% 0 70% 0' }}
          initial={{ x: p.x * 0.4, y: -60, rotate: 0, opacity: 0 }}
          animate={{
            x: [p.x * 0.4, p.x * 0.4 + p.sway, p.x * 0.4 - p.sway * 0.6, p.x],
            y: 900, rotate: p.rot, opacity: [0, 1, 1, 0],
          }}
          transition={{ duration: p.dur, delay: p.delay, ease: 'easeIn' }}
        />
      ))}
    </div>
  )
}