import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check } from 'lucide-react'
import AnimatedNumber from '../components/AnimatedNumber'
import Footer from '../components/Footer'
import Hero from '../components/Hero'
import { functions } from '../data/functions'
import { addons, fmt, packages, startingPrice } from '../data/pricing'
import { useEventStore } from '../store/eventStore'
import { Portal, FunctionTrack, Thread } from '../components/HomeShowcase'

const EASE = [0.76, 0, 0.24, 1]

function Photo({ src, className = '' }) {
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-maroon via-maroon-dark to-gold ${className}`}>
      <img
        src={src}
        alt=""
        className="h-full w-full object-cover"
        onError={(e) => (e.currentTarget.style.display = 'none')}
      />
    </div>
  )
}

/* heading words rise out of a mask */
function Heading({ tamil, title, light }) {
  return (
    <div className="mb-10 text-center">
      <div className="font-tamil text-lg text-gold">{tamil}</div>
      <h2 className={`overflow-hidden pb-2 font-display text-3xl md:text-5xl ${light ? 'text-cream' : 'text-maroon'}`}>
        <motion.span
          className="inline-block"
          initial={{ y: '110%' }}
          whileInView={{ y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          {title}
        </motion.span>
      </h2>
    </div>
  )
}


/* ---------- 3. budget estimator ---------- */
function Estimator() {
  const navigate = useNavigate()
  const setGuests = useEventStore((s) => s.setGuests)
  const [pkgId, setPkgId] = useState('traditional')
  const [guests, setLocal] = useState(200)
  const [picked, setPicked] = useState(['photo'])
  const pkg = packages.find((p) => p.id === pkgId)

  const lines = useMemo(() => {
    const l = [
      { label: 'Hall and decoration', amount: pkg.base },
      { label: `Catering (${guests} × ${fmt(pkg.perPlate)})`, amount: pkg.perPlate * guests },
    ]
    addons
      .filter((a) => picked.includes(a.id))
      .forEach((a) => l.push({ label: a.name, amount: a.perGuest ? a.price * guests : a.price }))
    return l
  }, [pkg, guests, picked])
  const total = lines.reduce((s, l) => s + l.amount, 0)
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  return (
    <section className="bg-gradient-to-b from-cream to-[#f7e2b8] px-4 py-20">
      <Heading tamil="கட்டண மதிப்பீடு" title="Estimate your budget" />
      <div className="mx-auto grid max-w-5xl gap-8 rounded-3xl bg-white p-6 gold-border md:p-10 lg:grid-cols-2">
        <div>
          <div className="flex flex-wrap gap-2">
            {packages.map((p) => (
              <button
                key={p.id}
                onClick={() => setPkgId(p.id)}
                className={`rounded-full border px-4 py-1.5 text-sm transition ${
                  pkgId === p.id ? 'border-maroon bg-maroon text-gold' : 'border-gold text-maroon hover:bg-gold/20'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
          <div className="mt-6 flex justify-between text-sm font-semibold text-maroon">
            <span>Guests</span>
            <span>{guests}</span>
          </div>
          <input
            type="range" min={50} max={1000} step={10} value={guests}
            onChange={(e) => setLocal(Number(e.target.value))}
            className="mt-2 w-full accent-gold"
          />
          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            {addons.map((a) => {
              const on = picked.includes(a.id)
              return (
                <button
                  key={a.id}
                  onClick={() => toggle(a.id)}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition ${
                    on ? 'border-gold bg-gold/15' : 'border-gray-200 hover:border-gold'
                  }`}
                >
                  {a.name}
                  {on && <Check size={16} className="text-leaf" />}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col rounded-2xl bg-maroon-dark p-6 text-cream">
          <div className="flex-1 space-y-2 text-sm">
            {lines.map((l) => (
              <div key={l.label} className="flex justify-between gap-4 border-b border-white/10 pb-2">
                <span className="text-cream/80">{l.label}</span>
                <span>{fmt(l.amount)}</span>
              </div>
            ))}
          </div>
          <div className="mt-5 text-xs text-cream/60">Estimated total (about {fmt(total / guests)} per guest)</div>
          <div className="font-display text-4xl text-turmeric">
            <AnimatedNumber value={total} />
          </div>
          <button
            onClick={() => {
              setGuests(guests)
              navigate('/venues')
            }}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-gold py-3 font-semibold text-maroon-dark transition hover:scale-[1.02]"
          >
            Start planning with this <ArrowRight size={18} />
          </button>
          <p className="mt-2 text-center text-xs text-cream/50">Estimates only. Final prices depend on your choices.</p>
        </div>
      </div>
    </section>
  )
}

/* ---------- page ---------- */
export default function Home() {
  return (
    <>
      <Hero />
      <Portal />
      <FunctionTrack />
      <Thread />
      <Estimator />

      <section className="relative overflow-hidden bg-maroon py-24 text-center text-cream">
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-24 bg-[length:auto_100%] bg-repeat-x"
          style={{ backgroundImage: "url('/images/toran.webp')" }}
        />
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: EASE }}
          className="relative px-4 pt-10"
        >
          <div className="font-tamil text-xl text-gold">மங்கள நிகழ்வுகள் தொடங்கட்டும்</div>
          <h2 className="mt-2 font-display text-3xl text-gold md:text-5xl">Ready to plan your function?</h2>
          <Link
            to="/venues"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-gold px-8 py-3 font-semibold text-maroon-dark transition hover:scale-105"
          >
            Explore venues <ArrowRight size={18} />
          </Link>
        </motion.div>
      </section>

      <Footer />
    </>
  )
}