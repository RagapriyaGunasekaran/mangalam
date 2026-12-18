import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronLeft, ChevronRight, Plus, X } from 'lucide-react'
import AnimatedNumber from './AnimatedNumber'
import { fmt } from '../data/pricing'

const EASE = [0.22, 1, 0.36, 1]

function VegMark({ veg }) {
  const c = veg ? 'border-green-500' : 'border-red-500'
  const d = veg ? 'bg-green-500' : 'bg-red-500'
  return (
    <span className={`inline-flex h-[18px] w-[18px] items-center justify-center rounded-sm border-2 bg-white ${c}`}>
      <i className={`h-2 w-2 rounded-full ${d}`} />
    </span>
  )
}

/* dish photo with a tidy fallback when the file is missing */
function Photo({ dish, className = '', style }) {
  const [bad, setBad] = useState(false)
  if (bad) {
    return (
      <div className={`flex aspect-square items-center justify-center rounded-full border-2 border-dashed border-white/60 bg-white/10 p-2 text-center text-xs leading-tight text-white/90 ${className}`}>
        {dish.name}
        <br />
        add {dish.id}.png
      </div>
    )
  }
  return (
    <img src={dish.img} alt={dish.name} draggable={false} onError={() => setBad(true)} className={`select-none ${className}`} style={style} />
  )
}

const stageVariants = {
  enter: (d) => ({ opacity: 0, x: 110 * d, scale: 0.82, rotate: 7 * d }),
  center: { opacity: 1, x: 0, scale: 1, rotate: 0 },
  exit: (d) => ({ opacity: 0, x: -110 * d, scale: 0.9, rotate: -7 * d }),
}

/* ================= big featured dish ================= */
export function FoodShowcase({ dishes, activeId, onActive, selected, onToggle }) {
  const idx = Math.max(0, dishes.findIndex((d) => d.id === activeId))
  const dish = dishes[idx]
  const prevIdx = useRef(idx)
  const dir = idx >= prevIdx.current ? 1 : -1
  prevIdx.current = idx
  const added = selected.includes(dish.id)
  const [leafBad, setLeafBad] = useState(false)

  const go = (n) => onActive(dishes[(n + dishes.length) % dishes.length].id)

  return (
    <div className="overflow-hidden rounded-3xl border-2 border-gold/60 bg-[#0c2616] shadow-2xl shadow-black/30">
      {/* ---------- stage ---------- */}
      <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/10]">
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 45%, #2f7d3c, #14472a 55%, #0a2415)' }} />
        {!leafBad && (
          <img
            src="/images/food/leaf.png" alt="" onError={() => setLeafBad(true)} draggable={false}
            className="absolute inset-0 h-full w-full scale-125 select-none object-cover opacity-45 blur-[1.5px]"
          />
        )}
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(255,235,190,0.28), transparent 58%), linear-gradient(to bottom, rgba(0,0,0,0.25), transparent 30%, rgba(0,0,0,0.45))' }} />

        <AnimatePresence custom={dir} initial={false}>
          <motion.div
            key={dish.id} custom={dir} variants={stageVariants}
            initial="enter" animate="center" exit="exit"
            transition={{ duration: 0.7, ease: EASE }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="font-tamil pointer-events-none absolute select-none whitespace-nowrap text-white/[0.07]" style={{ fontSize: 'clamp(4.5rem, 13vw, 9.5rem)' }}>
              {dish.tamil}
            </div>
            <motion.div
              className="relative"
              style={{ height: `${Math.min(80, 52 + dish.size * 9)}%`, aspectRatio: '1' }}
              animate={{ y: [0, -9, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <div className="absolute inset-x-[8%] -bottom-[6%] h-[14%] rounded-[50%] bg-black/55 blur-xl" />
              <Photo dish={dish} className="relative block h-full w-full object-contain" style={{ filter: 'drop-shadow(0 14px 14px rgba(0,0,0,0.4))' }} />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full border border-gold/50 bg-black/45 px-3 py-1.5 text-xs text-cream backdrop-blur-md sm:left-4 sm:top-4">
          <VegMark veg={dish.veg} />
          {dish.veg ? 'Vegetarian' : 'Non-vegetarian'}
        </div>
        <div className="absolute right-3 top-3 rounded-full border border-gold/50 bg-black/45 px-3 py-1.5 text-xs text-cream backdrop-blur-md sm:right-4 sm:top-4">
          {idx + 1} / {dishes.length}
        </div>

        {[[-1, ChevronLeft, 'left-3 sm:left-4', 'Previous dish'], [1, ChevronRight, 'right-3 sm:right-4', 'Next dish']].map(([step, Icon, pos, label]) => (
          <button
            key={label} type="button" onClick={() => go(idx + step)} aria-label={label}
            className={`absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-gold/60 bg-black/40 text-gold backdrop-blur-md transition hover:scale-110 hover:bg-black/60 ${pos}`}
          >
            <Icon size={20} />
          </button>
        ))}
      </div>

      {/* ---------- caption ---------- */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-b from-[#0c2616] to-[#08180e] px-5 py-4 text-cream">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={dish.id}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }} className="min-w-0"
          >
            <div className="font-display text-xl text-gold sm:text-2xl">{dish.name}</div>
            <div className="font-tamil text-sm text-cream/70">{dish.tamil}</div>
            <div className="mt-1 text-xs text-cream/55">{dish.blurb}</div>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="font-display text-2xl text-turmeric">{fmt(dish.price)}</div>
            <div className="text-[10px] uppercase tracking-widest text-cream/50">per plate</div>
          </div>
          <button
            type="button" onClick={() => onToggle(dish)}
            className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition hover:scale-105 ${
              added ? 'border-2 border-green-400 bg-green-500/15 text-green-300' : 'bg-gold text-maroon-dark shadow-lg shadow-black/30'
            }`}
          >
            {added ? <Check size={17} /> : <Plus size={17} />}
            {added ? 'Added' : 'Add to feast'}
          </button>
        </div>
      </div>

      {/* ---------- thumbnails ---------- */}
      <div className="flex gap-3 overflow-x-auto border-t border-gold/20 bg-black/30 px-4 py-3 [scrollbar-width:none]">
        {dishes.map((d) => {
          const on = d.id === dish.id
          const inPlate = selected.includes(d.id)
          return (
            <button
              key={d.id} type="button" onClick={() => onActive(d.id)} aria-label={d.name}
              className={`relative flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-2xl p-1.5 transition ${
                on ? 'bg-gold/25 ring-2 ring-gold' : 'bg-white/5 opacity-70 hover:opacity-100'
              }`}
            >
              <Photo dish={d} className="h-full w-full object-contain" />
              {inPlate && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-green-500 text-white shadow">
                  <Check size={12} />
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ================= "your plate" tray ================= */
export function PlateTray({ items, byId, perPlate, onRemove }) {
  return (
    <div className="rounded-3xl bg-white/85 p-4 gold-border">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <div className="font-display text-lg text-maroon">Your plate</div>
          <div className="font-tamil text-xs text-gold">உங்கள் இலை</div>
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-500">{items.length} {items.length === 1 ? 'dish' : 'dishes'} · per plate</div>
          <div className="font-display text-2xl text-maroon"><AnimatedNumber value={perPlate} /></div>
        </div>
      </div>

      <div className="flex min-h-[92px] flex-wrap items-start gap-3 rounded-2xl bg-gradient-to-br from-[#2f7d3c]/15 to-[#14472a]/10 p-3">
        <AnimatePresence initial={false}>
          {items.map((m) => {
            const dish = byId[m.id]
            if (!dish) return null
            return (
              <motion.div
                key={m.id} layout
                initial={{ opacity: 0, scale: 0.4, y: 14 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.4 }}
                transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                className="group relative w-[72px] text-center"
              >
                <div className="relative mx-auto flex h-[62px] w-[62px] items-center justify-center rounded-full bg-white p-1.5 shadow-md ring-1 ring-gold/40">
                  <Photo dish={dish} className="h-full w-full object-contain" />
                  <button
                    type="button" onClick={() => onRemove(dish)} aria-label={`Remove ${dish.name}`}
                    className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-maroon text-gold opacity-0 shadow transition group-hover:opacity-100 focus:opacity-100"
                  >
                    <X size={12} />
                  </button>
                </div>
                <div className="mt-1 truncate text-[11px] font-medium text-maroon">{dish.name}</div>
              </motion.div>
            )
          })}
        </AnimatePresence>
        {items.length === 0 && (
          <div className="flex w-full items-center gap-3 text-sm text-gray-500">
            {[0, 1, 2].map((i) => <span key={i} className="h-[62px] w-[62px] rounded-full border-2 border-dashed border-gold/50" />)}
            <span>Add dishes to build your plate</span>
          </div>
        )}
      </div>
    </div>
  )
}