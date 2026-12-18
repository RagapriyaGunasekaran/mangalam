import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Plus, Trash2 } from 'lucide-react'
import StepperNav from '../components/StepperNav'
import AnimatedNumber from '../components/AnimatedNumber'
import { FoodShowcase, PlateTray } from '../components/FoodShowcase'
import Footer from '../components/Footer'
import { byId, categories, dishes, presets, toItem } from '../data/food'
import { fmt } from '../data/pricing'
import { useEventStore } from '../store/eventStore'

function VegMark({ veg }) {
  const c = veg ? 'border-green-600' : 'border-red-600'
  const d = veg ? 'bg-green-600' : 'bg-red-600'
  return (
    <span className={`inline-flex h-4 w-4 items-center justify-center rounded-sm border-2 ${c}`}>
      <i className={`h-1.5 w-1.5 rounded-full ${d}`} />
    </span>
  )
}

function Thumb({ dish }) {
  const [bad, setBad] = useState(false)
  return (
    <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#2a7d3f]/15 text-2xl">
      {bad ? (
        '🍽️'
      ) : (
        <img src={dish.img} alt="" onError={() => setBad(true)} className="h-full w-full object-contain" />
      )}
    </span>
  )
}

export default function Food() {
  const guests = useEventStore((s) => s.guests)
  const setGuests = useEventStore((s) => s.setGuests)
  const menuItems = useEventStore((s) => s.menuItems)
  const toggle = useEventStore((s) => s.toggleMenuItem)

  const [cat, setCat] = useState('meals')
  const [activeId, setActiveId] = useState(dishes[0].id)
  const [nv, setNv] = useState(menuItems.some((m) => byId[m.id] && !byId[m.id].veg))

  const ids = menuItems.map((m) => m.id)
  const perPlate = menuItems.reduce((s, m) => s + m.pricePerPlate, 0)
  const total = perPlate * guests
  const visible = dishes.filter((x) => nv || x.veg)
  const cats = categories.filter((c) => c.id !== 'nonveg' || nv)
  const list = visible.filter((x) => x.cat === cat)
  const shownId = visible.some((d) => d.id === activeId) ? activeId : visible[0].id

  const setMenu = (items) => useEventStore.setState({ menuItems: items })

  const changeCat = (id) => {
    setCat(id)
    const first = visible.find((x) => x.cat === id)
    if (first) setActiveId(first.id)
  }

  const applyPreset = (p) => {
    setMenu(p.ids.map((id) => toItem(byId[id])))
    setNv(p.ids.some((id) => !byId[id].veg))
    setActiveId(p.ids[0])
  }

  const toggleNv = () => {
    if (nv) {
      setMenu(menuItems.filter((m) => byId[m.id]?.veg))
      if (cat === 'nonveg') setCat('meals')
    }
    setNv(!nv)
  }

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0e3a1f] via-[#17512c] to-[#0b2f19] text-cream">
        <div className="kolam-bg absolute inset-0 opacity-15" />
        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-8">
          <StepperNav current={3} />
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="mt-8"
          >
            <div className="font-tamil text-lg text-gold">விருந்தை உருவாக்குங்கள்</div>
            <h1 className="mt-1 font-display text-4xl text-gold md:text-6xl">Build your feast</h1>
            <p className="mt-3 max-w-2xl text-cream/75">
              Browse each dish, add what you love, and your plate fills up below. Pricing is per plate, so the
              total follows your guest count.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="bg-gradient-to-b from-[#fff4e0] to-[#f7e2b8] py-10">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          {/* ---- showcase + plate ---- */}
          <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <FoodShowcase
              dishes={visible}
              activeId={shownId}
              onActive={setActiveId}
              selected={ids}
              onToggle={(d) => toggle(toItem(d))}
            />
            <PlateTray items={menuItems} byId={byId} perPlate={perPlate} onRemove={(d) => toggle(toItem(d))} />

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl bg-white/70 px-4 py-3 text-sm text-maroon">
              <label className="flex flex-1 items-center gap-3">
                <span className="shrink-0 font-semibold">Guests {guests}</span>
                <input
                  type="range" min={50} max={1000} step={10} value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full accent-gold"
                />
              </label>
            </div>
          </div>

          {/* ---- menu ---- */}
          <div className="space-y-5">
            <div className="rounded-3xl bg-white p-5 gold-border">
              <div className="mb-3 flex items-baseline justify-between">
                <h3 className="font-display text-lg text-maroon">Quick menus</h3>
                <span className="font-tamil text-xs text-gold">விரைவு மெனு</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {presets.map((p) => {
                  const price = p.ids.reduce((s, id) => s + byId[id].price, 0)
                  return (
                    <button
                      key={p.id} type="button" onClick={() => applyPreset(p)}
                      className="rounded-xl border border-gold/50 p-3 text-left transition hover:-translate-y-0.5 hover:bg-gold/15"
                    >
                      <div className="text-sm font-semibold text-maroon">{p.name}</div>
                      <div className="font-tamil text-xs text-gold">{p.tamil}</div>
                      <div className="mt-1 text-xs text-gray-500">{fmt(price)} / plate</div>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="rounded-3xl bg-white p-5 gold-border">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex gap-1 overflow-x-auto rounded-full bg-maroon/5 p-1 [scrollbar-width:none]">
                  {cats.map((c) => (
                    <button
                      key={c.id} type="button" onClick={() => changeCat(c.id)}
                      className="relative shrink-0 rounded-full px-3 py-1.5 text-sm"
                    >
                      {cat === c.id && (
                        <motion.span
                          layoutId="food-tab"
                          className="absolute inset-0 rounded-full bg-maroon"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                      <span className={`relative z-10 ${cat === c.id ? 'font-semibold text-gold' : 'text-maroon'}`}>
                        {c.name}
                      </span>
                    </button>
                  ))}
                </div>
                <button type="button" onClick={toggleNv} className="flex shrink-0 items-center gap-2 text-xs text-maroon">
                  <span className={`relative h-5 w-9 rounded-full transition ${nv ? 'bg-red-500' : 'bg-gray-300'}`}>
                    <motion.span
                      layout
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      className={`absolute top-0.5 h-4 w-4 rounded-full bg-white ${nv ? 'right-0.5' : 'left-0.5'}`}
                    />
                  </span>
                  Non-veg
                </button>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={cat}
                  initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-2"
                >
                  {list.map((x) => {
                    const on = ids.includes(x.id)
                    const viewing = shownId === x.id
                    return (
                      <div
                        key={x.id} role="button" tabIndex={0}
                        onClick={() => setActiveId(x.id)}
                        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setActiveId(x.id)}
                        className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-2.5 text-left transition ${
                          viewing ? 'border-gold bg-gold/15 ring-1 ring-gold' : 'border-gray-200 hover:border-gold'
                        }`}
                      >
                        <Thumb dish={x} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <VegMark veg={x.veg} />
                            <span className="text-sm font-semibold text-maroon">{x.name}</span>
                          </span>
                          <span className="block font-tamil text-xs text-gold">{x.tamil}</span>
                          <span className="block text-xs text-gray-500">{x.blurb}</span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block text-sm font-semibold text-maroon">{fmt(x.price)}</span>
                          <span className="block text-[10px] text-gray-400">per plate</span>
                          <button
                            type="button" aria-label={on ? `Remove ${x.name}` : `Add ${x.name}`}
                            onClick={(e) => {
                              e.stopPropagation()
                              toggle(toItem(x))
                              setActiveId(x.id)
                            }}
                            className={`ml-auto mt-1 flex h-7 w-7 items-center justify-center rounded-full transition hover:scale-110 ${
                              on ? 'bg-maroon text-gold' : 'bg-gold/30 text-maroon'
                            }`}
                          >
                            {on ? <Check size={15} /> : <Plus size={15} />}
                          </button>
                        </span>
                      </div>
                    )
                  })}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="rounded-3xl bg-[#0e3a1f] p-6 text-cream">
              <div className="flex items-center justify-between">
                <div className="font-semibold text-gold">Your menu</div>
                {ids.length > 0 && (
                  <button
                    type="button" onClick={() => setMenu([])}
                    className="flex items-center gap-1 text-xs text-cream/60 hover:text-gold"
                  >
                    <Trash2 size={13} /> Clear
                  </button>
                )}
              </div>

              <div className="mt-4 space-y-2 text-sm">
                {menuItems.length === 0 && <div className="text-cream/60">No dishes yet.</div>}
                {menuItems.map((m) => (
                  <div key={m.id} className="flex justify-between gap-4 border-b border-white/10 pb-2">
                    <span className="text-cream/80">{m.name}</span>
                    <span>{fmt(m.pricePerPlate)}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5">
                <div className="text-xs text-cream/60">
                  {fmt(perPlate)} × {guests} plates
                </div>
                <div className="font-display text-4xl text-turmeric">
                  <AnimatedNumber value={total} />
                </div>
              </div>

              <Link
                to="/cards"
                className="mt-5 flex items-center justify-center gap-2 rounded-full bg-gold py-3 font-semibold text-maroon-dark transition hover:scale-[1.02]"
              >
                Continue to Invitation Cards <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  )
}