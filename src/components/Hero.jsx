import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { slides } from '../data/heroSlides'
import { fmt, startingPrice } from '../data/pricing'

const DURATION = 6500
const EASE = [0.22, 1, 0.36, 1]

/* word-by-word masked reveal */
function Words({ text, className = '', delay = 0, stagger = 0.07 }) {
  return (
    <span className={className}>
      {text.split(' ').map((w, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.15em] -mb-[0.15em]">
          <motion.span
            className="inline-block"
            initial={{ y: '115%', rotate: 4, opacity: 0 }}
            animate={{ y: '0%', rotate: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: delay + i * stagger, ease: EASE }}
          >
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
    </span>
  )
}

export default function Hero() {
  const [idx, setIdx] = useState(0)
  const [ready, setReady] = useState(false)
  const ref = useRef(null)
  const slide = slides[idx]

  /* autoplay */
  useEffect(() => {
    const t = setTimeout(() => setIdx((i) => (i + 1) % slides.length), DURATION)
    return () => clearTimeout(t)
  }, [idx])

  /* intro finished: later word swaps should not wait for the intro delay */
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 2400)
    return () => clearTimeout(t)
  }, [])

  /* preload background images */
  useEffect(() => {
    slides.forEach((s) => {
      const im = new Image()
      im.src = s.img
    })
  }, [])

  /* mouse parallax */
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 50, damping: 20 })
  const sy = useSpring(my, { stiffness: 50, damping: 20 })
  const bgX = useTransform(sx, [-0.5, 0.5], [18, -18])
  const bgY = useTransform(sy, [-0.5, 0.5], [12, -12])
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }

  /* scroll parallax */
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const scrollY = useTransform(scrollYProgress, [0, 1], ['0%', '25%'])
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0])
  const lift = useTransform(scrollYProgress, [0, 1], [0, -60])

  return (
    <section
      ref={ref}
      onMouseMove={onMove}
      className="relative h-[calc(100vh-64px)] min-h-[640px] overflow-hidden bg-maroon-dark text-cream"
    >
      {/* ---------- background slideshow ---------- */}
      <motion.div style={{ y: scrollY }} className="absolute inset-0">
        <motion.div style={{ x: bgX, y: bgY, scale: 1.1 }} className="absolute inset-0">
          <AnimatePresence>
            <motion.div
              key={slide.id}
              className="absolute inset-0"
              style={{ background: slide.tint }}
              initial={{ opacity: 0, scale: 1.14 }}
              animate={{
                opacity: 1,
                scale: 1,
                transition: { opacity: { duration: 1.4 }, scale: { duration: 9, ease: 'linear' } },
              }}
              exit={{ opacity: 0, transition: { duration: 0.01, delay: 1.4 } }}
            >
              <img
                src={slide.img}
                alt=""
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                }}
              />
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </motion.div>

      {/* overlays for readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-maroon-dark/85 via-maroon-dark/50 to-maroon-dark/90" />
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 30%, rgba(30,3,12,0.65) 100%)' }}
      />
      <div className="kolam-bg absolute inset-0 opacity-20" />

      {/* ---------- toran across the top ---------- */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-20 aspect-[6.51/1] bg-repeat-x bg-top bg-[length:60%_auto] md:aspect-[13.02/1] md:bg-[length:30%_auto]"
        style={{
          backgroundImage: "url('/images/toran.webp')",
          transformOrigin: '50% 0%',
          filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.4))',
        }}
        initial={{ y: '-110%' }}
        animate={{ y: 0, skewX: [0, 1.1, -1.1, 1.1, 0] }}
        transition={{
          y: { type: 'spring', stiffness: 70, damping: 11, delay: 0.3 },
          skewX: { duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 1.8 },
        }}
      />

      {/* ---------- content ---------- */}
      <motion.div
        style={{ opacity: fade, y: lift }}
        className="relative z-10 flex h-full flex-col items-center justify-center px-4 pb-24 pt-[calc(25.6vw+1rem)] text-center md:pt-[calc(12.8vw+1rem)]"
      >
        <motion.div
          initial={{ opacity: 0, y: -20, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ delay: 0.9, duration: 0.7, ease: EASE }}
          className="rounded-full border border-gold/60 bg-black/25 px-4 py-1.5 text-xs text-gold backdrop-blur-sm sm:text-sm"
        >
          ✦ Every Tamil celebration, planned in one place ✦
        </motion.div>

        <h1
          className="font-display mt-5 leading-[1.05] text-cream"
          style={{ fontSize: 'clamp(2rem, 6.2vw, 4.75rem)' }}
        >
          <Words text="Plan your" delay={1.1} />
          <span className="relative mx-auto block h-[1.2em] overflow-hidden whitespace-nowrap text-gold">
            <AnimatePresence mode="wait">
              <motion.span
                key={slide.id}
                className="block"
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1, transition: { duration: 0.6, ease: EASE, delay: ready ? 0 : 1.5 } }}
                exit={{ y: '-100%', opacity: 0, transition: { duration: 0.4, ease: EASE } }}
              >
                {slide.word}
              </motion.span>
            </AnimatePresence>
          </span>
        </h1>

        <div className="mt-1 h-8 overflow-hidden sm:h-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              className="font-tamil text-lg text-cream/90 sm:text-2xl"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.5, delay: ready ? 0.15 : 1.7 } }}
              exit={{ opacity: 0, y: -14, transition: { duration: 0.3 } }}
            >
              {slide.tamil}
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="mt-4 max-w-xl text-base text-cream/85 sm:text-lg">
          <Words
            text="Design your function in 3D, compare packages and watch your budget update live."
            delay={1.9}
            stagger={0.035}
          />
        </p>

        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 120, damping: 14, delay: 2.5 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          <Link
            to="/venues"
            className="shine group inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3 font-semibold text-maroon-dark shadow-lg shadow-black/30 transition hover:scale-105"
          >
            Start planning
            <ArrowRight size={18} className="transition group-hover:translate-x-1" />
          </Link>
          <a
            href="#pricing"
            className="inline-flex items-center gap-2 rounded-full border-2 border-gold bg-black/20 px-7 py-3 text-gold backdrop-blur-sm transition hover:bg-gold hover:text-maroon-dark"
          >
            See pricing
          </a>
        </motion.div>
      </motion.div>

      {/* ---------- bottom bar ---------- */}
      <div className="absolute inset-x-0 bottom-3 z-10 flex items-end justify-between gap-4 px-4 sm:px-8">
        <div className="hidden min-w-[190px] rounded-2xl border border-gold/40 bg-black/30 px-4 py-3 text-left backdrop-blur-md sm:block">
          <div className="text-xs text-cream/70">{slide.word} packages from</div>
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              className="font-display text-2xl text-gold"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {fmt(startingPrice[slide.id])}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mx-auto flex gap-2 sm:mx-0">
          {slides.map((s, i) => (
            <button key={s.id} onClick={() => setIdx(i)} aria-label={s.word} className="py-3">
              <span className="block h-1 w-7 overflow-hidden rounded-full bg-white/25 sm:w-12">
                {i === idx ? (
                  <motion.span
                    key={idx}
                    className="block h-full bg-gold"
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: DURATION / 1000, ease: 'linear' }}
                  />
                ) : (
                  <span className="block h-full bg-gold" style={{ width: i < idx ? '100%' : '0%' }} />
                )}
              </span>
            </button>
          ))}
        </div>

        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
          className="hidden items-center gap-1 text-xs text-cream/70 md:flex"
        >
          Scroll <ChevronDown size={16} />
        </motion.div>
      </div>
    </section>
  )
}