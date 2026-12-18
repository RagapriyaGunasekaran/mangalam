import { lazy, Suspense } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Hand, Moon, Sun, Users } from 'lucide-react'
import { LAYOUT, tablesFor } from '../data/venues'

const HallScene = lazy(() => import('./HallScene'))

const THEMES = [
  ['traditional', 'Traditional'],
  ['floral', 'Floral'],
  ['modern', 'Modern'],
]

const glass = 'pointer-events-auto border border-gold/50 bg-black/40 text-cream backdrop-blur-md'

export default function VenueViewer({ venue, guests, theme, onTheme, night, onNight, onPrev, onNext, many }) {
  const tables = tablesFor(venue.size, guests)
  const over = guests > venue.capacity

  return (
    <div
      className={`relative h-[440px] overflow-hidden rounded-3xl border-2 border-gold/60 shadow-2xl shadow-maroon/30 transition-colors duration-700 md:h-[580px] ${
        night
          ? 'bg-gradient-to-b from-[#0b0614] via-[#1a0a1c] to-[#3a0716]'
          : 'bg-gradient-to-b from-[#fde9c4] via-[#ecbc7e] to-[#8a1239]'
      }`}
    >
      <Suspense
        fallback={
          <div className="flex h-full animate-pulse items-center justify-center font-tamil text-4xl text-maroon">
            மங்களம்
          </div>
        }
      >
        <HallScene size={venue.size} guests={guests} theme={theme} night={night} />
      </Suspense>

      <div className="pointer-events-none absolute inset-0 p-3 sm:p-4">
        {/* top row */}
        <div className="flex items-start justify-between gap-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={venue.id}
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 14 }}
              transition={{ duration: 0.25 }}
              className={`${glass} rounded-2xl px-4 py-2`}
            >
              <div className="font-display text-sm text-gold sm:text-base">{venue.name}</div>
              <div className="font-tamil text-[11px] text-cream/70">{venue.tamil}</div>
            </motion.div>
          </AnimatePresence>

          <button
            type="button"
            onClick={() => onNight(!night)}
            className={`${glass} flex items-center gap-2 rounded-full px-3.5 py-2 text-sm transition hover:scale-105`}
          >
            {night ? <Moon size={16} className="text-gold" /> : <Sun size={16} className="text-gold" />}
            {night ? 'Night' : 'Day'}
          </button>
        </div>

        {/* prev / next */}
        {many && (
          <>
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous venue"
              className={`${glass} absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full transition hover:scale-110`}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next venue"
              className={`${glass} absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full transition hover:scale-110`}
            >
              <ChevronRight size={18} />
            </button>
          </>
        )}

        {/* bottom row */}
        <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-2 sm:inset-x-4 sm:bottom-4">
          <div className={`${glass} flex gap-1 rounded-full p-1`}>
            {THEMES.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => onTheme(id)}
                className={`rounded-full px-3 py-1 text-xs transition sm:text-sm ${
                  theme === id ? 'bg-gold font-semibold text-maroon-dark' : 'text-cream/80 hover:text-gold'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="pointer-events-none hidden items-center gap-1.5 text-xs text-white/80 sm:flex">
              <Hand size={14} /> Drag to rotate · scroll to zoom
            </div>
            <div
              className={`${glass} flex items-center gap-2 rounded-full px-3.5 py-2 text-xs sm:text-sm ${
                over ? '!border-red-400 !text-red-200' : ''
              }`}
            >
              <Users size={15} className={over ? 'text-red-300' : 'text-gold'} />
              {over
                ? `Too small: seats ${venue.capacity}`
                : `${tables} tables · ${tables * LAYOUT.perTable} seats`}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}