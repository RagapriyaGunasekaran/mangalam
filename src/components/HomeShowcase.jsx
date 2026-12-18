import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import AnimatedNumber from './AnimatedNumber'
import { functions } from '../data/functions'
import { fmt, startingPrice } from '../data/pricing'
import { useEventStore } from '../store/eventStore'

const smooth = { stiffness: 90, damping: 28, mass: 0.4 }

function Photo({ src, className = '', style }) {
  return (
    <div style={style} className={`relative overflow-hidden bg-gradient-to-br from-maroon via-maroon-dark to-gold ${className}`}>
      <img src={src} alt="" className="h-full w-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
    </div>
  )
}

/* ---------- 1. the doorway opens ---------- */
export function Portal() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, smooth)

  const clip = useTransform(
    p,
    [0, 0.7],
    ['inset(14% 25% 14% 25% round 25vw 25vw 1.5rem 1.5rem)', 'inset(0% 0% 0% 0% round 0vw 0vw 0rem 0rem)']
  )
  const zoom = useTransform(p, [0, 0.7], [1.35, 1])
  const lead = useTransform(p, [0, 0.25], [1, 0])
  const leadY = useTransform(p, [0, 0.25], [0, -40])
  const inside = useTransform(p, [0.65, 0.9], [0, 1])
  const insideY = useTransform(p, [0.65, 0.9], [40, 0])

  return (
    <section ref={ref} className="relative h-[240vh] bg-maroon-dark">
      <div className="sticky top-0 h-screen overflow-hidden">
        <motion.div style={{ opacity: lead, y: leadY }} className="absolute inset-x-0 top-[5vh] z-10 px-4 text-center text-cream">
          <div className="font-tamil text-gold">வாருங்கள்</div>
          <div className="font-display text-2xl md:text-4xl">Every celebration begins at the door</div>
        </motion.div>

        <motion.div style={{ clipPath: clip }} className="absolute inset-0">
          <motion.div style={{ scale: zoom }} className="h-full w-full">
            <Photo src="/images/bg/marriage.jpg" className="h-full w-full" />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/30" />
        </motion.div>

        <motion.div
          style={{ opacity: inside, y: insideY }}
          className="absolute inset-x-0 bottom-[12vh] z-10 px-4 text-center text-cream"
        >
          <div className="font-tamil text-xl text-gold">மங்களம்</div>
          <div className="mx-auto max-w-2xl font-display text-3xl md:text-6xl">Step inside, and choose your function</div>
        </motion.div>
      </div>
    </section>
  )
}

/* ---------- 2. function track ---------- */
export function FunctionTrack() {
  const navigate = useNavigate()
  const setFunction = useEventStore((s) => s.setFunction)
  const ref = useRef(null)
  const track = useRef(null)
  const [dist, setDist] = useState(0)

  useEffect(() => {
    const measure = () => setDist(Math.max(0, track.current.scrollWidth - window.innerWidth))
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, smooth)
  const x = useTransform(p, [0, 1], [0, -dist])
  const inner = useTransform(p, [0, 1], ['10%', '-10%'])

  return (
    <section ref={ref} style={{ height: `calc(100vh + ${dist}px)` }} className="relative bg-cream">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <motion.div ref={track} style={{ x }} className="flex w-max items-center gap-5 px-6 md:gap-8 md:px-[8vw]">
          <div className="w-[80vw] max-w-sm shrink-0 pr-4">
            <div className="font-tamil text-lg text-gold">உங்கள் விழா</div>
            <h2 className="font-display text-4xl text-maroon md:text-6xl">Which celebration are you planning?</h2>
            <p className="mt-3 text-sm text-gray-500">Keep scrolling, then tap a card to begin.</p>
          </div>

          {functions.map((f, i) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setFunction(f)
                navigate('/venues')
              }}
              className={`group relative aspect-[2/3] w-[64vw] max-w-[17rem] shrink-0 overflow-hidden rounded-b-2xl rounded-t-[9rem] border-2 border-gold/60 text-left shadow-xl shadow-maroon/20 sm:w-72 ${
                i % 2 ? 'translate-y-8' : '-translate-y-4'
              }`}
            >
              <motion.div style={{ x: inner, scale: 1.25 }} className="absolute inset-0">
                <Photo src={`/images/bg/${f.id}.jpg`} className="h-full w-full" />
              </motion.div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-cream">
                <div className="font-tamil text-sm text-gold">{f.tamil}</div>
                <div className="font-display text-2xl">{f.name}</div>
                <div className="mt-1 flex items-center gap-2 text-sm text-cream/85">
                  from {fmt(startingPrice[f.id])} <ArrowRight size={15} className="transition group-hover:translate-x-1" />
                </div>
              </div>
            </button>
          ))}
        </motion.div>

        <div className="mx-auto mt-10 h-1 w-40 overflow-hidden rounded-full bg-maroon/15">
          <motion.div style={{ scaleX: p, transformOrigin: '0 50%' }} className="h-full bg-gold" />
        </div>
      </div>
    </section>
  )
}

/* ---------- 3. the gold thread ---------- */
const trip = [
  { n: '01', t: 'Venue', ta: 'மண்டபம்', d: 'Compare halls, see which dates are free and how many guests fit.', img: '/images/venues/valli.jpg', to: '/venues', cost: 38000, note: 'Sri Valli Kalyana Mandapam' },
  { n: '02', t: 'Decoration', ta: 'அலங்காரம்', d: 'Pick a stage, table flowers and add-ons. The price follows every tap.', img: '/images/decor/stage-classic.jpg', to: '/decor', cost: 25000, note: 'Classic mandap stage' },
  { n: '03', t: 'Food', ta: 'விருந்து', d: 'Build the menu dish by dish, priced per plate for your guests.', img: '/images/home/food.jpg', to: '/food', cost: 22000, note: '200 plates, simple meals' },
  { n: '04', t: 'Invitation', ta: 'அழைப்பிதழ்', d: 'A book-style invitation in Tamil and English, ready to share.', img: '/images/home/cards.jpg', to: '/cards', cost: 0, note: 'Digital card is free' },
  { n: '05', t: 'The team', ta: 'விழாக் குழு', d: 'Priest, makeup, music, photography and return gifts for the day.', img: '/images/services/hero.jpg', to: '/services', cost: 48000, note: 'Priest, music, photographer' },
]

function Chapter({ c, i }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.92', 'start 0.35'] })
  const p = useSpring(scrollYProgress, smooth)
  const clip = useTransform(p, [0, 1], ['inset(35% 22% 0% 22% round 8rem 8rem 1rem 1rem)', 'inset(0% 0% 0% 0% round 8rem 8rem 1rem 1rem)'])
  const shift = useTransform(p, [0, 1], [i % 2 ? -40 : 40, 0])
  const fade = useTransform(p, [0.2, 1], [0, 1])
  const node = useTransform(p, [0.4, 1], ['#5b0a21', '#d4a017'])
  const ring = useTransform(p, [0.4, 1], [0, 1])
  const flip = i % 2

  return (
    <div ref={ref} className="relative grid items-center gap-6 py-10 pl-12 md:grid-cols-2 md:gap-16 md:py-16 md:pl-0">
      <motion.span
        style={{ backgroundColor: node }}
        className="absolute left-[10px] top-1/2 z-10 h-4 w-4 -translate-y-1/2 rounded-full border-2 border-gold md:left-1/2 md:-ml-2"
      >
        <motion.span style={{ opacity: ring }} className="absolute -inset-2 rounded-full border border-gold" />
      </motion.span>

      <motion.div style={{ clipPath: clip }} className={`aspect-[4/3] w-full md:aspect-[4/4.5] ${flip ? 'md:order-2' : ''}`}>
        <Photo src={c.img} className="h-full w-full" />
      </motion.div>

      <motion.div style={{ opacity: fade, x: shift }} className={flip ? 'md:text-right' : ''}>
        <div className="font-display text-5xl text-gold/80 md:text-7xl">{c.n}</div>
        <div className="font-tamil text-gold">{c.ta}</div>
        <h3 className="font-display text-3xl text-cream md:text-4xl">{c.t}</h3>
        <p className="mt-2 max-w-sm text-cream/85 md:inline-block">{c.d}</p>
        <div className="mt-3 text-sm text-turmeric">
          {c.cost ? `+ ${fmt(c.cost)}` : 'Free'} · {c.note}
        </div>
        <Link to={c.to} className="mt-3 inline-flex items-center gap-2 text-gold underline">
          Open {c.t.toLowerCase()} <ArrowRight size={16} />
        </Link>
      </motion.div>
    </div>
  )
}

export function Thread() {
  const ref = useRef(null)
  const [seen, setSeen] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.6', 'end 0.6'] })
  const p = useSpring(scrollYProgress, smooth)
  useMotionValueEvent(scrollYProgress, 'change', (v) =>
    setSeen(Math.max(0, Math.min(trip.length - 1, Math.floor(v * trip.length))))
  )
  const total = trip.slice(0, seen + 1).reduce((s, c) => s + c.cost, 0)

  return (
    <section className="relative bg-maroon-dark px-4 py-20 text-cream">
      <div className="text-center">
        <div className="font-tamil text-lg text-gold">ஐந்து படிகள்</div>
        <h2 className="font-display text-3xl md:text-5xl">Five chapters, one budget</h2>
      </div>

      <div ref={ref} className="relative mx-auto mt-10 max-w-5xl">
        <div className="sticky top-3 z-20 mx-auto w-fit max-w-full rounded-full border border-gold bg-black/60 px-5 py-2 text-center backdrop-blur-md">
          <span className="text-xs text-cream/70">Example for 200 guests </span>
          <span className="font-display text-xl text-turmeric">
            <AnimatedNumber value={total} />
          </span>
        </div>

        <div className="absolute bottom-0 left-[17px] top-16 w-px bg-gold/20 md:left-1/2">
          <motion.div style={{ scaleY: p, transformOrigin: '50% 0' }} className="h-full w-full bg-gold" />
        </div>

        {trip.map((c, i) => (
          <Chapter key={c.n} c={c} i={i} />
        ))}
      </div>
    </section>
  )
}