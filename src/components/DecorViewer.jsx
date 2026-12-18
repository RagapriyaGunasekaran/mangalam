import { lazy, Suspense } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Hand, Moon, Sun } from 'lucide-react'

const HallScene = lazy(() => import('./HallScene'))

const FOCI = [
  ['hall', 'Whole hall'],
  ['stage', 'Stage'],
  ['entrance', 'Entrance'],
]

const glass = 'pointer-events-auto border border-gold/50 bg-black/40 text-cream backdrop-blur-md'

export default function DecorViewer({ venue, guests, theme, decor, focus, onFocus, night, onNight }) {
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
        <HallScene size={venue.size} guests={guests} theme={theme} night={night} decor={decor} focus={focus} />
      </Suspense>

      <div className="pointer-events-none absolute inset-0 p-3 sm:p-4">
        <div className="flex items-start justify-between gap-3">
          <div className={`${glass} rounded-2xl px-4 py-2`}>
            <div className="font-display text-sm text-gold sm:text-base">{venue.name}</div>
            <div className="font-tamil text-[11px] text-cream/70">{venue.tamil}</div>
          </div>

          <button
            type="button"
            onClick={() => onNight(!night)}
            className={`${glass} flex items-center gap-2 rounded-full px-3.5 py-2 text-sm transition hover:scale-105`}
          >
            {night ? <Moon size={16} className="text-gold" /> : <Sun size={16} className="text-gold" />}
            {night ? 'Night' : 'Day'}
          </button>
        </div>

        <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-2 sm:inset-x-4 sm:bottom-4">
          <div className={`${glass} flex gap-1 rounded-full p-1`}>
            {FOCI.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => onFocus(id)}
                className="relative rounded-full px-3 py-1 text-xs sm:text-sm"
              >
                {focus === id && (
                  <motion.span
                    layoutId="focus-pill"
                    className="absolute inset-0 rounded-full bg-gold"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <span className={`relative z-10 ${focus === id ? 'font-semibold text-maroon-dark' : 'text-cream/80'}`}>
                  {label}
                </span>
              </button>
            ))}
          </div>

          <div className="pointer-events-none hidden items-center gap-1.5 text-xs text-white/80 sm:flex">
            <Hand size={14} /> Drag to look around
          </div>
        </div>
      </div>
    </div>
  )
}