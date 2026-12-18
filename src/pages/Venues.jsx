import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, BedDouble, Car, Check, ChevronLeft, ChevronRight, MapPin, Snowflake, Star, Users, Zap } from 'lucide-react'
import StepperNav from '../components/StepperNav'
import BookingCalendar from '../components/BookingCalendar'
import HallThumb from '../components/HallThumb'
import AnimatedNumber from '../components/AnimatedNumber'
import Footer from '../components/Footer'
import { functions } from '../data/functions'
import { areas, fmtDate, isBooked, tablesFor, venues } from '../data/venues'
import { fmt } from '../data/pricing'
import { useEventStore } from '../store/eventStore'

const EASE = [0.76, 0, 0.24, 1]

function Photo({ id, className = '', name }) {
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-maroon via-maroon-dark to-gold ${className}`}>
      {name && (
        <span className="absolute inset-0 flex items-center justify-center p-2 text-center font-display text-cream/70">
          {name}
        </span>
      )}
      <img
        src={`/images/venues/${id}.jpg`}
        alt=""
        className="relative h-full w-full object-cover"
        onError={(e) => (e.currentTarget.style.display = 'none')}
      />
    </div>
  )
}

/* one hall as two doors: the exiting layer splits open */
const layerV = {
  start: { zIndex: 0 },
  show: { zIndex: 0 },
  exit: { zIndex: 2, transition: { duration: 1.1 } },
}
const half = (side) => ({
  show: { x: 0 },
  exit: { x: side === 'l' ? '-101%' : '101%', transition: { duration: 1.1, ease: EASE } },
})
const seam = { show: { opacity: 0 }, exit: { opacity: 1 } }

function Doors({ id, name }) {
  return (
    <motion.div className="absolute inset-0" variants={layerV} initial="start" animate="show" exit="exit">
      {['l', 'r'].map((side) => (
        <motion.div
          key={side}
          variants={half(side)}
          className={`absolute top-0 h-full w-1/2 overflow-hidden ${side === 'l' ? 'left-0' : 'right-0'}`}
        >
          <motion.div
            initial={{ scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: 6, ease: 'easeOut' }}
            className={`absolute top-0 h-full w-[200%] ${side === 'l' ? 'left-0' : 'right-0'}`}
          >
            <Photo id={id} name={name} className="h-full w-full" />
          </motion.div>
          <motion.span
            variants={seam}
            className={`absolute inset-y-0 w-1 bg-gold ${side === 'l' ? 'right-0' : 'left-0'}`}
          />
        </motion.div>
      ))}
    </motion.div>
  )
}

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition ${
        active ? 'border-gold bg-gold font-semibold text-maroon-dark' : 'border-gold/40 text-cream hover:border-gold hover:text-gold'
      }`}
    >
      {children}
    </button>
  )
}

function Toggle({ on, onClick, label }) {
  return (
    <button type="button" onClick={onClick} className="flex items-center gap-2 text-sm text-cream">
      <span className={`relative h-5 w-9 rounded-full transition ${on ? 'bg-gold' : 'bg-white/25'}`}>
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className={`absolute top-0.5 h-4 w-4 rounded-full ${on ? 'right-0.5 bg-maroon-dark' : 'left-0.5 bg-white'}`}
        />
      </span>
      {label}
    </button>
  )
}

const selectCls = 'w-full rounded-lg border border-gold/50 bg-maroon-dark px-3 py-2 text-sm text-cream outline-none focus:border-gold'
const pill = 'flex items-center gap-1 rounded-full bg-maroon/10 px-2.5 py-1 text-maroon'

export default function Venues() {
  const guests = useEventStore((s) => s.guests)
  const setGuests = useEventStore((s) => s.setGuests)
  const selectedFunction = useEventStore((s) => s.selectedFunction)
  const setFunction = useEventStore((s) => s.setFunction)
  const storeVenue = useEventStore((s) => s.venue)
  const setVenue = useEventStore((s) => s.setVenue)
  const date = useEventStore((s) => s.date)
  const setDate = useEventStore((s) => s.setDate)

  const [fits, setFits] = useState(true)
  const [acOnly, setAcOnly] = useState(false)
  const [area, setArea] = useState('All')
  const [sort, setSort] = useState('recommended')
  const [viewId, setViewId] = useState(storeVenue?.id ?? null)

  const list = useMemo(() => {
    let l = venues.filter(
      (v) =>
        (!selectedFunction || v.suits.includes(selectedFunction.id)) &&
        (!fits || v.capacity >= guests) &&
        (!acOnly || v.ac) &&
        (area === 'All' || v.area === area)
    )
    if (sort === 'price-asc') l = [...l].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') l = [...l].sort((a, b) => b.price - a.price)
    if (sort === 'rating') l = [...l].sort((a, b) => b.rating - a.rating)
    if (sort === 'capacity') l = [...l].sort((a, b) => b.capacity - a.capacity)
    return l
  }, [selectedFunction, fits, guests, acOnly, area, sort])

  const current = list.find((v) => v.id === viewId) ?? list[0] ?? null
  const idx = current ? list.findIndex((v) => v.id === current.id) : -1

  const step = (delta) => {
    if (list.length > 1) setViewId(list[(idx + delta + list.length) % list.length].id)
  }

  /* keyboard arrows, unless typing in a field */
  useEffect(() => {
    const onKey = (e) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const resetFilters = () => {
    useEventStore.setState({ selectedFunction: null })
    setFits(false)
    setAcOnly(false)
    setArea('All')
  }

  const over = current ? guests > current.capacity : false
  const dateBooked = current && date ? isBooked(current.id, date) : false
  const isChosen = current && storeVenue?.id === current.id
  const canSelect = current && date && !dateBooked && !over

  const choose = () => {
    if (canSelect) setVenue({ id: current.id, name: current.name, price: current.price, size: current.size })
  }

  let buttonLabel = `Select this venue · ${current ? fmt(current.price) : ''}`
  if (!date) buttonLabel = 'Pick an available date first'
  else if (dateBooked) buttonLabel = 'That date is booked, choose another'
  else if (over) buttonLabel = `Too small for ${guests} guests`
  else if (isChosen) buttonLabel = 'Selected ✓ (tap to update)'

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-maroon-dark via-maroon to-[#2a0510] text-cream">
        <div className="kolam-bg absolute inset-0 opacity-20" />
        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-8">
          <StepperNav current={1} />
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="mt-8"
          >
            <div className="font-tamil text-lg text-gold">மண்டபத்தைத் தேர்ந்தெடுங்கள்</div>
            <h1 className="mt-1 font-display text-4xl text-gold md:text-6xl">Choose your venue</h1>
            <p className="mt-3 max-w-2xl text-cream/75">
              {selectedFunction ? `Halls that suit ${selectedFunction.name}` : 'Halls for any function'}. Open the
              doors on each hall, check your date and see how your guests would be seated.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.65 }}
            className="mt-8 rounded-2xl border border-gold/40 bg-black/25 p-4 backdrop-blur-md"
          >
            <div className="flex gap-2 overflow-x-auto pb-3 [scrollbar-width:none]">
              <Chip active={!selectedFunction} onClick={() => useEventStore.setState({ selectedFunction: null })}>
                All functions
              </Chip>
              {functions.map((f) => (
                <Chip key={f.id} active={selectedFunction?.id === f.id} onClick={() => setFunction(f)}>
                  {f.emoji} {f.name}
                </Chip>
              ))}
            </div>
            <div className="grid items-end gap-4 md:grid-cols-[1.5fr_1fr_1fr_auto]">
              <div>
                <div className="flex justify-between text-sm font-semibold text-gold">
                  <span>Guests</span>
                  <span>{guests}</span>
                </div>
                <input
                  type="range" min={50} max={1000} step={10} value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="mt-2 w-full accent-gold"
                />
              </div>
              <label className="text-xs text-cream/70">
                Area
                <select value={area} onChange={(e) => setArea(e.target.value)} className={`${selectCls} mt-1`}>
                  {areas.map((a) => <option key={a}>{a}</option>)}
                </select>
              </label>
              <label className="text-xs text-cream/70">
                Sort by
                <select value={sort} onChange={(e) => setSort(e.target.value)} className={`${selectCls} mt-1`}>
                  <option value="recommended">Recommended</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                  <option value="rating">Top rated</option>
                  <option value="capacity">Largest first</option>
                </select>
              </label>
              <div className="flex gap-5 pb-2">
                <Toggle on={acOnly} onClick={() => setAcOnly(!acOnly)} label="AC only" />
                <Toggle on={fits} onClick={() => setFits(!fits)} label="Fits my guests" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="overflow-x-hidden bg-gradient-to-b from-cream to-[#f7e2b8] py-10">
        <div className="mx-auto max-w-7xl px-4">
          {!current ? (
            <div className="rounded-3xl bg-white p-12 text-center gold-border">
              <div className="text-5xl">🏛️</div>
              <h2 className="mt-3 font-display text-2xl text-maroon">No halls match these filters</h2>
              <p className="mt-2 text-gray-600">Try fewer guests, another area, or switch off AC only.</p>
              <button
                type="button" onClick={resetFilters}
                className="mt-5 rounded-full bg-maroon px-6 py-2.5 font-semibold text-gold transition hover:scale-105"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
              {/* ---------- showcase ---------- */}
              <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
                <div className="relative h-[420px] overflow-hidden rounded-3xl border-2 border-gold/60 bg-maroon-dark shadow-2xl shadow-maroon/30 md:h-[560px]">
                  <AnimatePresence initial={false}>
                    <Doors key={current.id} id={current.id} name={current.name} />
                  </AnimatePresence>

                  <div className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-black/85 via-transparent to-black/30" />

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.id}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0, transition: { delay: 0.6, duration: 0.5 } }}
                      exit={{ opacity: 0, transition: { duration: 0.15 } }}
                      className="absolute bottom-5 left-5 right-28 z-[4] text-cream"
                    >
                      <div className="font-tamil text-sm text-gold">{current.tamil}</div>
                      <div className="font-display text-2xl md:text-3xl">{current.name}</div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-cream/85">
                        <span className="flex items-center gap-1"><MapPin size={14} /> {current.area}</span>
                        <span className="flex items-center gap-1"><Star size={14} className="fill-gold text-gold" /> {current.rating}</span>
                        <span>{fmt(current.price)}</span>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  <div className="absolute right-4 top-4 z-[4] w-28 rounded-xl border border-gold/50 bg-black/40 p-1.5 backdrop-blur-md md:w-32">
                    <HallThumb size={current.size} theme={current.theme} />
                    <div className="pb-0.5 text-center text-[10px] text-cream/70">
                      {over ? `Seats ${current.capacity}` : `${tablesFor(current.size, guests)} tables`}
                    </div>
                  </div>

                  {list.length > 1 && (
                    <>
                      <button
                        type="button" onClick={() => step(-1)} aria-label="Previous hall"
                        className="absolute left-3 top-1/2 z-[4] flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-gold/50 bg-black/40 text-cream backdrop-blur-md transition hover:scale-110"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        type="button" onClick={() => step(1)} aria-label="Next hall"
                        className="absolute bottom-5 right-4 z-[4] flex h-10 w-10 items-center justify-center rounded-full border border-gold/50 bg-black/40 text-cream backdrop-blur-md transition hover:scale-110"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </>
                  )}
                </div>

                {/* filmstrip */}
                <div className="mt-3 flex gap-3 overflow-x-auto rounded-2xl bg-white/70 p-3 [scrollbar-width:none]">
                  {list.map((v) => (
                    <motion.button
                      key={v.id}
                      layout
                      type="button"
                      onClick={() => setViewId(v.id)}
                      className="w-32 shrink-0 text-left"
                    >
                      <Photo
                        id={v.id}
                        className={`h-20 w-32 rounded-lg transition ${v.id === current.id ? 'ring-2 ring-gold' : 'opacity-75 hover:opacity-100'}`}
                      />
                      <span className="mt-1 block truncate text-xs font-semibold text-maroon">{v.name}</span>
                      <span className="block text-[11px] text-gray-500">
                        {fmt(v.price)} {storeVenue?.id === v.id && '· Selected'}
                      </span>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* ---------- details + date ---------- */}
              <div className="min-w-0 rounded-3xl bg-white p-6 gold-border">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                  >
                    <h2 className="font-display text-2xl text-maroon">{current.name}</h2>
                    <div className="mt-1 flex items-center gap-1 text-sm text-gray-600">
                      <MapPin size={14} /> {current.area}, {current.city}
                      <span className="ml-2 text-xs text-gray-500">({current.reviews} reviews)</span>
                    </div>
                    <p className="mt-3 text-sm text-gray-600">{current.blurb}</p>
                    <div className="mt-4 flex flex-wrap gap-2 text-xs">
                      <span className={pill}><Users size={13} /> Seats {current.capacity}</span>
                      {current.ac && <span className={pill}><Snowflake size={13} /> AC</span>}
                      {current.parking && <span className={pill}><Car size={13} /> Parking</span>}
                      {current.rooms > 0 && <span className={pill}><BedDouble size={13} /> {current.rooms} rooms</span>}
                      {current.generator && <span className={pill}><Zap size={13} /> Generator</span>}
                    </div>
                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="font-display text-3xl text-maroon"><AnimatedNumber value={current.price} /></span>
                      <span className="text-sm text-gray-500">per event</span>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-6 border-t border-gold/30 pt-5">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="text-sm font-semibold text-maroon">Choose your date</div>
                    {date && <div className="text-xs text-gray-600">{fmtDate(date)}</div>}
                  </div>
                  <BookingCalendar venueId={current.id} value={date} onChange={setDate} />
                </div>

                <button
                  type="button" onClick={choose} disabled={!canSelect}
                  className={`mt-6 flex w-full items-center justify-center gap-2 rounded-full py-3 font-semibold transition ${
                    canSelect ? 'bg-maroon text-gold hover:scale-[1.02]' : 'cursor-not-allowed bg-gray-200 text-gray-500'
                  }`}
                >
                  {isChosen && canSelect && <Check size={18} />}
                  {buttonLabel}
                </button>

                <AnimatePresence>
                  {isChosen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <Link
                        to="/decor"
                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3 font-semibold text-maroon-dark transition hover:scale-[1.02]"
                      >
                        Continue to Decoration <ArrowRight size={18} />
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </>
  )
}