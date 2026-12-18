import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Trash2 } from 'lucide-react'
import StepperNav from '../components/StepperNav'
import AnimatedNumber from '../components/AnimatedNumber'
import Footer from '../components/Footer'
import { centers, DEFAULT_CFG, extras, presets, priceLines, stages, sumLines } from '../data/decor'
import { tablesFor, venues } from '../data/venues'
import { fmt } from '../data/pricing'
import { useEventStore } from '../store/eventStore'

const EASE = [0.76, 0, 0.24, 1]
const stageKey = (id) => `stage-${id}`

function Photo({ k, className = '', zoom = false }) {
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-maroon via-maroon-dark to-gold ${className}`}>
      <motion.img
        src={`/images/decor/${k}.jpg`}
        alt=""
        className="h-full w-full object-cover"
        initial={zoom ? { scale: 1.15 } : false}
        animate={zoom ? { scale: 1 } : undefined}
        transition={{ duration: 6, ease: 'easeOut' }}
        onError={(e) => (e.currentTarget.style.display = 'none')}
      />
    </div>
  )
}

function Block({ title, tamil, children }) {
  return (
    <div className="rounded-3xl bg-white p-5 gold-border">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h3 className="font-display text-lg text-maroon">{title}</h3>
        <span className="font-tamil text-xs text-gold">{tamil}</span>
      </div>
      {children}
    </div>
  )
}

export default function Decor() {
  const storeVenue = useEventStore((s) => s.venue)
  const guests = useEventStore((s) => s.guests)
  const setGuests = useEventStore((s) => s.setGuests)
  const decor = useEventStore((s) => s.decor)
  const setDecor = useEventStore((s) => s.setDecor)

  const venue = useMemo(() => venues.find((v) => v.id === storeVenue?.id) ?? venues[2], [storeVenue])
  const hasVenue = Boolean(storeVenue)

  const [cfg, setCfg] = useState(decor?.config ?? DEFAULT_CFG)
  const [view, setView] = useState(stageKey((decor?.config ?? DEFAULT_CFG).stage))

  const tables = tablesFor(venue.size, guests)
  const lines = priceLines(cfg, tables)
  const decorTotal = sumLines(lines)

  /* what the main photo is showing: name, tamil name and price */
  const info = (() => {
    const [kind, ...rest] = view.split('-')
    const id = rest.join('-')
    const list = kind === 'stage' ? stages : kind === 'center' ? centers : extras
    const it = list.find((x) => x.id === id) ?? stages[0]
    const price = it.price ?? (it.perChair ? `${fmt(it.perChair)} / chair` : it.perTable ? `${fmt(it.perTable)} / table` : 'Included')
    return { name: it.name, tamil: it.tamil, price: typeof price === 'number' ? fmt(price) : price }
  })()

  const commit = (next, nextView) => {
    setCfg(next)
    setDecor({
      id: 'custom',
      name: 'Custom decoration',
      price: sumLines(priceLines(next, tables)),
      config: next,
    })
    if (nextView) setView(nextView)
  }

  /* keep the saved price right when guests or venue change */
  useEffect(() => {
    if (!decor) return
    const price = sumLines(priceLines(cfg, tables))
    if (price !== decor.price) setDecor({ ...decor, price })
  }, [tables, decor, cfg, setDecor])

  const toggleExtra = (id) => {
    const on = cfg.extras.includes(id)
    const nextExtras = on ? cfg.extras.filter((x) => x !== id) : [...cfg.extras, id]
    commit({ ...cfg, extras: nextExtras }, on ? undefined : `extra-${id}`)
  }

  const clear = () => {
    setCfg(DEFAULT_CFG)
    setDecor(null)
    setView(stageKey(DEFAULT_CFG.stage))
  }

  const picked = extras.filter((e) => cfg.extras.includes(e.id))

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-maroon-dark via-maroon to-[#2a0510] text-cream">
        <div className="kolam-bg absolute inset-0 opacity-20" />
        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-8">
          <StepperNav current={2} />
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="mt-8"
          >
            <div className="font-tamil text-lg text-gold">அலங்காரத்தை வடிவமைக்கவும்</div>
            <h1 className="mt-1 font-display text-4xl text-gold md:text-6xl">Design your decoration</h1>
            <p className="mt-3 max-w-2xl text-cream/75">
              Choose a stage, flowers and finishing touches. Each choice opens up in the photo, and the price
              updates with every tap.
            </p>
          </motion.div>

          {!hasVenue && (
            <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-gold/50 bg-black/25 px-4 py-3 text-sm">
              <span>You haven't chosen a venue yet, so prices use {venue.name}.</span>
              <Link to="/venues" className="font-semibold text-gold underline">
                Choose a venue
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="bg-gradient-to-b from-cream to-[#f7e2b8] py-10">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
          {/* ---------- showcase ---------- */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="relative h-[420px] overflow-hidden rounded-t-[9rem] rounded-b-3xl border-2 border-gold/60 bg-maroon-dark shadow-2xl shadow-maroon/30 md:h-[560px]">
              <AnimatePresence initial={false}>
                <motion.div
                  key={view}
                  className="absolute inset-0"
                  initial={{ clipPath: 'circle(0% at 50% 50%)' }}
                  animate={{ clipPath: 'circle(80% at 50% 50%)' }}
                  exit={{ opacity: 0.99, transition: { duration: 1.1 } }}
                  transition={{ duration: 1.1, ease: EASE }}
                >
                  <Photo k={view} zoom className="h-full w-full" />
                </motion.div>
              </AnimatePresence>

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

              <AnimatePresence mode="wait">
                <motion.div
                  key={view}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: 0.5, duration: 0.5 } }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  className="absolute bottom-5 left-5 right-28 text-cream"
                >
                  <div className="font-tamil text-sm text-gold">{info.tamil}</div>
                  <div className="font-display text-2xl">{info.name}</div>
                  <div className="text-sm text-cream/80">{info.price}</div>
                </motion.div>
              </AnimatePresence>

              {/* centrepiece circle */}
              <button
                type="button"
                onClick={() => setView(`center-${cfg.center}`)}
                aria-label="View table centrepiece"
                className="absolute bottom-5 right-5 h-20 w-20 overflow-hidden rounded-full border-2 border-gold shadow-xl md:h-24 md:w-24"
              >
                <AnimatePresence initial={false}>
                  <motion.div
                    key={cfg.center}
                    className="absolute inset-0"
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ opacity: 0.99, transition: { duration: 0.6 } }}
                    transition={{ type: 'spring', stiffness: 120, damping: 16 }}
                  >
                    <Photo k={`center-${cfg.center}`} className="h-full w-full" />
                  </motion.div>
                </AnimatePresence>
              </button>
            </div>

            {/* picked add-ons */}
            <div className="mt-3 min-h-[72px] rounded-2xl bg-white/70 p-3">
              {picked.length === 0 ? (
                <p className="px-1 py-3 text-sm text-gray-500">Add-ons you choose will appear here.</p>
              ) : (
                <div className="flex gap-3 overflow-x-auto [scrollbar-width:none]">
                  <AnimatePresence>
                    {picked.map((e) => (
                      <motion.button
                        key={e.id}
                        layout
                        type="button"
                        onClick={() => setView(`extra-${e.id}`)}
                        initial={{ opacity: 0, scale: 0.5, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        className={`w-24 shrink-0 text-left ${view === `extra-${e.id}` ? 'opacity-100' : 'opacity-80'}`}
                      >
                        <Photo
                          k={`extra-${e.id}`}
                          className={`h-14 w-24 rounded-lg ${view === `extra-${e.id}` ? 'ring-2 ring-gold' : ''}`}
                        />
                        <span className="mt-1 block truncate text-xs text-maroon">{e.name}</span>
                      </motion.button>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl bg-white/70 px-4 py-3 text-sm text-maroon">
              <span>
                <b>{tables}</b> tables · <b>{tables * 8}</b> chairs
              </span>
              <label className="flex flex-1 items-center gap-3">
                <span className="shrink-0 font-semibold">Guests {guests}</span>
                <input
                  type="range"
                  min={50}
                  max={1000}
                  step={10}
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full accent-gold"
                />
              </label>
            </div>
          </div>

          {/* ---------- options ---------- */}
          <div className="space-y-5">
            <Block title="Quick start" tamil="விரைவு தேர்வு">
              <div className="grid grid-cols-3 gap-2">
                {presets.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => commit(p.cfg, stageKey(p.cfg.stage))}
                    className="rounded-xl border border-gold/50 p-3 text-left transition hover:-translate-y-0.5 hover:bg-gold/15"
                  >
                    <div className="font-display text-maroon">{p.name}</div>
                    <div className="font-tamil text-xs text-gold">{p.tamil}</div>
                    <div className="mt-1 text-xs text-gray-500">≈ {fmt(sumLines(priceLines(p.cfg, tables)))}</div>
                  </button>
                ))}
              </div>
            </Block>

            <Block title="Stage style" tamil="மேடை அலங்காரம்">
              <div className="space-y-2">
                {stages.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => commit({ ...cfg, stage: s.id }, stageKey(s.id))}
                    className={`flex w-full items-center gap-3 rounded-xl border p-2 text-left transition ${
                      cfg.stage === s.id ? 'border-gold bg-gold/15 ring-1 ring-gold' : 'border-gray-200 hover:border-gold'
                    }`}
                  >
                    <Photo k={stageKey(s.id)} className="h-16 w-20 shrink-0 rounded-lg" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-maroon">{s.name}</span>
                      <span className="block font-tamil text-xs text-gold">{s.tamil}</span>
                      <span className="block text-xs text-gray-500">{s.desc}</span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-sm font-semibold text-maroon">{fmt(s.price)}</span>
                      {cfg.stage === s.id && <Check size={16} className="ml-auto text-leaf" />}
                    </span>
                  </button>
                ))}
              </div>
            </Block>

            <Block title="Table centrepieces" tamil="மேசை அலங்காரம்">
              <div className="grid grid-cols-3 gap-2">
                {centers.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => commit({ ...cfg, center: c.id }, `center-${c.id}`)}
                    className={`overflow-hidden rounded-xl border text-left transition ${
                      cfg.center === c.id ? 'border-gold bg-gold/15 ring-1 ring-gold' : 'border-gray-200 hover:border-gold'
                    }`}
                  >
                    <Photo k={`center-${c.id}`} className="h-20 w-full" />
                    <div className="p-2">
                      <div className="text-sm font-medium text-maroon">{c.name}</div>
                      <div className="font-tamil text-xs text-gold">{c.tamil}</div>
                      <div className="mt-1 text-xs text-gray-500">
                        {c.perTable ? `${fmt(c.perTable)} / table` : 'Included'}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </Block>

            <Block title="Add-ons" tamil="கூடுதல் அலங்காரம்">
              <div className="grid gap-2 sm:grid-cols-2">
                {extras.map((e) => {
                  const on = cfg.extras.includes(e.id)
                  return (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => toggleExtra(e.id)}
                      className={`flex items-start gap-3 rounded-xl border p-3 text-left transition ${
                        on ? 'border-gold bg-gold/15' : 'border-gray-200 hover:border-gold'
                      }`}
                    >
                      <span className="text-2xl">{e.icon}</span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-maroon">{e.name}</span>
                          {on && <Check size={16} className="text-leaf" />}
                        </span>
                        <span className="block font-tamil text-xs text-gold">{e.tamil}</span>
                        <span className="block text-xs text-gray-500">{e.desc}</span>
                        <span className="mt-1 block text-xs font-semibold text-maroon">
                          {e.perChair ? `${fmt(e.perChair)} / chair` : fmt(e.price)}
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </Block>

            <div className="rounded-3xl bg-maroon-dark p-6 text-cream">
              <div className="flex items-center justify-between">
                <div className="font-semibold text-gold">Your decoration</div>
                {decor && (
                  <button
                    type="button"
                    onClick={clear}
                    className="flex items-center gap-1 text-xs text-cream/60 hover:text-gold"
                  >
                    <Trash2 size={13} /> Clear
                  </button>
                )}
              </div>
              <div className="mt-4 space-y-2 text-sm">
                {lines.map((l) => (
                  <div key={l.label} className="flex justify-between gap-4 border-b border-white/10 pb-2">
                    <span className="text-cream/80">{l.label}</span>
                    <span>{fmt(l.amount)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5">
                <div className="text-xs text-cream/60">Decoration total</div>
                <div className="font-display text-4xl text-turmeric">
                  <AnimatedNumber value={decorTotal} />
                </div>
              </div>
              <Link
                to="/food"
                onClick={() => commit(cfg)}
                className="mt-5 flex items-center justify-center gap-2 rounded-full bg-gold py-3 font-semibold text-maroon-dark transition hover:scale-[1.02]"
              >
                Save decoration & continue to Food <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  )
}