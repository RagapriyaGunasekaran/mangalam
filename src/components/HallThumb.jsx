import { LAYOUT, layoutFor } from '../data/venues'

const PAL = {
  traditional: { bg: '#7a1a2e', table: '#f2a900' },
  floral: { bg: '#b8566f', table: '#fde2e8' },
  modern: { bg: '#2b3a55', table: '#e5e7eb' },
}

export default function HallThumb({ size, theme = 'traditional' }) {
  const { w, d, cols, rows } = layoutFor(size)
  const pal = PAL[theme] ?? PAL.traditional
  const sw = Math.min(10, w - 4)
  const x0 = -((cols - 1) * LAYOUT.sx) / 2
  const z0 = -d / 2 + LAYOUT.stageD + LAYOUT.front + 1.1

  const tables = []
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) tables.push([x0 + c * LAYOUT.sx, z0 + r * LAYOUT.sz])

  return (
    <svg viewBox={`${-w / 2 - 0.6} ${-d / 2 - 0.6} ${w + 1.2} ${d + 1.2}`} className="h-36 w-full">
      <rect x={-w / 2} y={-d / 2} width={w} height={d} rx="0.6" fill={pal.bg} stroke="#d4a017" strokeWidth="0.18" />
      <rect x={-sw / 2} y={-d / 2 + 0.1} width={sw} height="2.8" rx="0.25" fill="#d4a017" opacity="0.95" />
      <circle cx="0" cy={-d / 2 + 1.5} r="0.45" fill="#7a0c2e" />
      {tables.map(([x, z], i) => (
        <circle key={i} cx={x} cy={z} r="0.75" fill={pal.table} opacity="0.92" />
      ))}
    </svg>
  )
}