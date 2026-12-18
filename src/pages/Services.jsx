import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import StepperNav from '../components/StepperNav'
import AnimatedNumber from '../components/AnimatedNumber'
import Footer from '../components/Footer'
import { chapters, teams } from '../data/services'
import { fmt } from '../data/pricing'
import { fmtDate } from '../data/venues'
import { useEventStore } from '../store/eventStore'

const EASE = [0.76, 0, 0.24, 1]

function Photo({ name, className = '' }) {
  return (
    <div className={`overflow-hidden bg-gradient-to-br from-maroon via-maroon-dark to-gold ${className}`}>
      <img
        src={`/images/services/${name}.jpg`}
        alt=""
        className="h-full w-full object-cover"
        onError={(e) => (e.currentTarget.style.display = 'none')}
      />
    </div>
  )
}

const toItem = (c, t, guests) => ({
  id: c.id,
  tier: t.id,
  name: c.perGuest ? `${c.title}: ${t.name} × ${guests}` : `${c.title}: ${t.name}`,
  price: c.perGuest ? t.price * guests : t.price,
})

export default function Services() {
  const { services, guests, date, selectedFunction } = useEventStore()
  const total = services.reduce((s, x) => s + x.price, 0)
  const setServices = (list) => useEventStore.setState({ services: list })

  /* keep return gift price right when guests change */
  useEffect(() => {
    const list = useEventStore.getState().services.map((x) => {
      const c = chapters.find((c) => c.id === x.id)
      const t = c?.tiers.find((t) => t.id === x.tier)
      return t ? toItem(c, t, guests) : x
    })
    useEventStore.setState({ services: list })
  }, [guests])

  const choose = (c, t) => {
    const same = services.some((x) => x.id === c.id && x.tier === t.id)
    const rest = services.filter((x) => x.id !== c.id)
    setServices(same ? rest : [...rest, toItem(c, t, guests)])
  }

  const applyTeam = (team) =>
    setServices(
      chapters
        .filter((c) => team.picks[c.id])
        .map((c) => toItem(c, c.tiers.find((t) => t.id === team.picks[c.id]), guests))
    )

  return (
    <>
      {/* silk curtain */}
      <motion.div
        className="pointer-events-none fixed inset-0 z-[60]"
        style={{
          background: 'repeating-linear-gradient(90deg,#4f061d 0 40px,#8a1239 80px,#4f061d 120px)',
          borderBottom: '6px solid #d4a017',
          borderRadius: '0 0 50% 50% / 0 0 8% 8%',
        }}
        initial={{ y: 0 }}
        animate={{ y: '-110%' }}
        transition={{ duration: 1.2, delay: 0.2, ease: EASE }}
      />

      <section className="relative h-[70vh] overflow-hidden text-cream">
        <motion.div
          className="absolute inset-0"
          initial={{ scale: 1.15 }}
          animate={{ scale: 1 }}
          transition={{ duration: 7, ease: 'easeOut' }}
        >
          <Photo name="hero" className="h-full" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/50" />
        <div className="relative mx-auto flex h-full max-w-6xl flex-col justify-between px-4 py-8">
          <StepperNav current={4} />
          <div>
            <h1 className="font-display text-4xl md:text-6xl">Your function day</h1>
            <p className="mt-2 text-cream/80">
              {selectedFunction?.name ?? 'Your celebration'}
              {date ? `, ${fmtDate(date)}` : ''}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {teams.map((t) => (
                <button
                  key={t.name}
                  onClick={() => applyTeam(t)}
                  className="rounded-full border border-gold px-5 py-2 text-sm transition hover:bg-gold hover:text-maroon-dark"
                >
                  {t.name} team
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div>
        <div className="mx-auto max-w-6xl space-y-24 px-4 py-20">
          {chapters.map((c, i) => (
            <motion.section
              key={c.id}
              initial="hide"
              whileInView="show"
              viewport={{ once: true, amount: 0.3 }}
              className="grid items-center gap-10 md:grid-cols-2"
            >
              <div className={i % 2 ? 'md:order-2' : ''}>
                <motion.div
                  variants={{ hide: { clipPath: 'inset(0 0 100% 0)' }, show: { clipPath: 'inset(0 0 0% 0)' } }}
                  transition={{ duration: 1, ease: EASE }}
                >
                  <Photo name={c.img} className="h-80 rounded-t-[10rem] md:h-[28rem]" />
                </motion.div>
              </div>

              <div>
                <p className="text-sm text-gray-500">{c.time}</p>
                <h2 className="font-display text-3xl text-maroon">{c.title}</h2>
                <p className="font-tamil text-gold">{c.tamil}</p>
                <div className="mt-5 divide-y divide-gold/40 border-y border-gold/40">
                  {c.tiers.map((t) => {
                    const on = services.some((x) => x.id === c.id && x.tier === t.id)
                    return (
                      <button
                        key={t.id}
                        onClick={() => choose(c, t)}
                        aria-pressed={on}
                        className="relative flex w-full items-center justify-between gap-4 px-4 py-4 text-left"
                      >
                        {on && (
                          <motion.span
                            layoutId={`pick-${c.id}`}
                            className="absolute inset-0 bg-gold/25 ring-1 ring-gold"
                          />
                        )}
                        <span className="relative">
                          <span className="block font-semibold text-maroon">{t.name}</span>
                          <span className="block text-sm text-gray-600">{t.info}</span>
                        </span>
                        <span className="relative shrink-0 font-display text-lg text-maroon">
                          {fmt(t.price)}
                          {c.perGuest && <span className="text-xs"> / guest</span>}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </motion.section>
          ))}
        </div>

        {/* day timeline */}
        <div className="sticky bottom-0 z-30 border-t-2 border-gold bg-maroon-dark text-cream">
          <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
            <div className="relative flex flex-1 justify-between">
              <span className="absolute left-4 right-4 top-4 h-px bg-gold/40" />
              {chapters.map((c) => {
                const on = services.some((x) => x.id === c.id)
                return (
                  <div key={c.id} className="relative flex flex-col items-center">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/60 bg-maroon-dark">
                      <AnimatePresence>
                        {on && (
                          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                            <Photo name={c.img} className="h-8 w-8 rounded-full" />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                    <span className="mt-1 hidden text-[11px] text-cream/70 sm:block">{c.time}</span>
                  </div>
                )
              })}
            </div>
            <div className="text-right">
              <div className="font-display text-xl text-turmeric">
                <AnimatedNumber value={total} />
              </div>
              <Link to="/cart" className="text-sm text-gold underline">
                Go to booking
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  )
}