import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { isBooked, toISO } from '../data/venues'

const WEEK = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const MAX_AHEAD = 14

export default function BookingCalendar({ venueId, value, onChange }) {
  const today = useMemo(() => {
    const t = new Date()
    t.setHours(0, 0, 0, 0)
    return t
  }, [])
  const todayISO = toISO(today.getFullYear(), today.getMonth(), today.getDate())

  const [cursor, setCursor] = useState({ y: today.getFullYear(), m: today.getMonth() })
  const [dir, setDir] = useState(1)

  const first = new Date(cursor.y, cursor.m, 1)
  const daysIn = new Date(cursor.y, cursor.m + 1, 0).getDate()
  const cells = [...Array(first.getDay()).fill(null), ...Array.from({ length: daysIn }, (_, i) => i + 1)]
  const monthName = first.toLocaleString('en-IN', { month: 'long', year: 'numeric' })

  const offset = (cursor.y - today.getFullYear()) * 12 + (cursor.m - today.getMonth())
  const canPrev = offset > 0
  const canNext = offset < MAX_AHEAD

  const go = (delta) => {
    setDir(delta)
    setCursor((c) => {
      const d = new Date(c.y, c.m + delta, 1)
      return { y: d.getFullYear(), m: d.getMonth() }
    })
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={!canPrev}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/50 text-maroon transition hover:bg-gold/20 disabled:opacity-30"
          aria-label="Previous month"
        >
          <ChevronLeft size={16} />
        </button>
        <div className="font-display text-maroon">{monthName}</div>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={!canNext}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/50 text-maroon transition hover:bg-gold/20 disabled:opacity-30"
          aria-label="Next month"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-gray-500">
        {WEEK.map((d, i) => (
          <div key={i} className="py-1">{d}</div>
        ))}
      </div>

      <div className="relative overflow-hidden">
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div
            key={`${cursor.y}-${cursor.m}`}
            custom={dir}
            variants={{
              enter: (d) => ({ x: 30 * d, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d) => ({ x: -30 * d, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.22 }}
            className="grid grid-cols-7 gap-1"
          >
            {cells.map((day, i) => {
              if (day === null) return <div key={`e${i}`} />
              const iso = toISO(cursor.y, cursor.m, day)
              const past = new Date(cursor.y, cursor.m, day) < today
              const booked = !past && isBooked(venueId, iso)
              const selected = value === iso
              return (
                <button
                  key={iso}
                  type="button"
                  disabled={past || booked}
                  onClick={() => onChange(iso)}
                  title={booked ? 'Already booked' : undefined}
                  className={`aspect-square rounded-lg text-sm transition ${
                    selected
                      ? 'scale-105 bg-maroon font-semibold text-gold shadow-md'
                      : past
                        ? 'text-gray-300'
                        : booked
                          ? 'bg-gray-100 text-gray-400 line-through'
                          : 'text-maroon hover:bg-gold/25'
                  } ${iso === todayISO && !selected ? 'ring-1 ring-gold' : ''}`}
                >
                  {day}
                </button>
              )
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-600">
        <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-white ring-1 ring-gold" /> Available</span>
        <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-gray-200" /> Booked</span>
        <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-maroon" /> Your date</span>
      </div>
    </div>
  )
}