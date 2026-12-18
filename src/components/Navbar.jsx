import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  AnimatePresence,
  motion,
  useAnimation,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from 'framer-motion'
import { ChevronDown, Menu, ShoppingBag, X } from 'lucide-react'
import { useEventStore } from '../store/eventStore'
import { functions } from '../data/functions'
import { fmt, startingPrice } from '../data/pricing'
import AnimatedNumber from './AnimatedNumber'

const EASE = [0.22, 1, 0.36, 1]

const links = [
  { to: '/', en: 'Home', ta: 'முகப்பு' },
  { to: '/venues', en: 'Venues', ta: 'மண்டபம்' },
  { to: '/decor', en: 'Decor', ta: 'அலங்காரம்' },
  { to: '/food', en: 'Food', ta: 'விருந்து' },
  { to: '/cards', en: 'Cards', ta: 'அழைப்பிதழ்' },
  { to: '/services', en: 'Services', ta: 'சேவைகள்' },
]
const mobileLinks = [...links, { to: '/cart', en: 'Book', ta: 'முன்பதிவு' }]

/* ================= logo ================= */
function Logo({ onClick }) {
  return (
    <Link to="/" onClick={onClick} className="flex items-center gap-2.5">
      <motion.svg
        width="30"
        height="38"
        viewBox="0 0 32 40"
        aria-hidden
        whileHover={{ rotate: [0, -6, 6, 0], transition: { duration: 0.6 } }}
      >
        <motion.path
          d="M16 2 C20 8 21 11 16 15 C11 11 12 8 16 2 Z"
          fill="#ffb347"
          style={{ originX: 0.5, originY: 1 }}
          animate={{ scaleY: [1, 1.18, 0.94, 1.1, 1], scaleX: [1, 0.92, 1.05, 0.96, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <path d="M6 17 H26 C26 22 21 24 16 24 C11 24 6 22 6 17 Z" fill="#d4a017" />
        <path d="M14.5 24 H17.5 V31 H14.5 Z" fill="#d4a017" />
        <rect x="12" y="27" width="8" height="2" rx="1" fill="#f2a900" />
        <path d="M8 38 C8 33 12 31 16 31 C20 31 24 33 24 38 Z" fill="#d4a017" />
      </motion.svg>
      <span className="leading-none">
        <span className="block font-display text-xl tracking-wide text-gold">Mangalam</span>
        <span className="mt-0.5 block font-tamil text-[11px] tracking-wide text-cream/80">மங்களம்</span>
      </span>
    </Link>
  )
}

/* ================= nav link with English → Tamil roll ================= */
function NavItem({ to, en, ta, active }) {
  return (
    <Link to={to} className="group relative rounded-full px-3.5 py-1.5 text-sm">
      {active && (
        <motion.span
          layoutId="nav-pill"
          className="absolute inset-0 rounded-full bg-gold"
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        />
      )}
      <span
        className={`relative z-10 block h-[1.4em] overflow-hidden leading-[1.4em] ${
          active ? 'font-semibold text-maroon-dark' : 'text-cream'
        }`}
      >
        <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-full">{en}</span>
        <span className="block font-tamil transition-transform duration-300 ease-out group-hover:-translate-y-full">
          {ta}
        </span>
      </span>
    </Link>
  )
}

/* ================= functions dropdown ================= */
function FunctionsMenu({ open, setOpen }) {
  const navigate = useNavigate()
  const selected = useEventStore((s) => s.selectedFunction)
  const setFunction = useEventStore((s) => s.setFunction)

  const pick = (f) => {
    setFunction(f)
    setOpen(false)
    navigate('/venues')
  }

  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="group relative rounded-full px-3.5 py-1.5 text-sm text-cream"
      >
        <span className="relative z-10 flex items-center gap-1">
          <span className="block h-[1.4em] overflow-hidden leading-[1.4em]">
            <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-full">
              Functions
            </span>
            <span className="block font-tamil transition-transform duration-300 ease-out group-hover:-translate-y-full">
              விழாக்கள்
            </span>
          </span>
          <ChevronDown size={14} className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <div key="fn-menu" className="absolute left-1/2 top-full z-50 w-[580px] -translate-x-1/2 pt-4">
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="relative origin-top overflow-hidden rounded-2xl border border-gold/50 bg-maroon-dark/95 shadow-2xl shadow-black/50 backdrop-blur-xl"
            >
              <div className="kolam-bg pointer-events-none absolute inset-0 opacity-10" />
              <div className="relative p-4">
                <div className="mb-3 flex items-end justify-between px-2">
                  <div>
                    <div className="font-display text-gold">Choose your function</div>
                    <div className="font-tamil text-xs text-cream/60">உங்கள் விழாவைத் தேர்ந்தெடுங்கள்</div>
                  </div>
                  <Link to="/venues" onClick={() => setOpen(false)} className="text-xs text-gold hover:underline">
                    Browse all venues →
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {functions.map((f, i) => (
                    <motion.button
                      key={f.id}
                      type="button"
                      onClick={() => pick(f)}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.04 * i, duration: 0.3 }}
                      whileHover={{ x: 4 }}
                      className={`group flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                        selected?.id === f.id
                          ? 'border-gold bg-gold/15'
                          : 'border-transparent hover:border-gold/40 hover:bg-white/5'
                      }`}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold/40 bg-gold/15 text-2xl transition-transform group-hover:rotate-6 group-hover:scale-110">
                        {f.emoji}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-cream">{f.name}</span>
                        <span className="block font-tamil text-xs text-gold/90">{f.tamil}</span>
                      </span>
                      <span className="ml-auto text-right text-[11px] leading-tight text-cream/60">
                        from
                        <span className="block text-xs font-semibold text-turmeric">
                          {fmt(startingPrice[f.id])}
                        </span>
                      </span>
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ================= mobile full-screen menu ================= */
function MobileMenu({ open, onClose, total, pathname }) {
  const navigate = useNavigate()
  const setFunction = useEventStore((s) => s.setFunction)

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  const isActive = (to) => (to === '/' ? pathname === '/' : pathname.startsWith(to))

  const list = { hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.25 } } }
  const item = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
  }

  const pick = (f) => {
    setFunction(f)
    onClose()
    navigate('/venues')
  }

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="mobile-menu"
          className="fixed inset-0 z-[70] overflow-y-auto bg-gradient-to-br from-maroon-dark via-maroon to-[#2a0510] text-cream"
          initial={{ clipPath: 'circle(0% at 92% 4%)' }}
          animate={{ clipPath: 'circle(150% at 92% 4%)', transition: { duration: 0.7, ease: EASE } }}
          exit={{ clipPath: 'circle(0% at 92% 4%)', transition: { duration: 0.5, ease: EASE } }}
        >
          <div className="kolam-bg pointer-events-none absolute inset-0 opacity-15" />

          <motion.div variants={list} initial="hidden" animate="show" className="relative mx-auto max-w-lg px-6 pb-10">
            <motion.div variants={item} className="flex h-16 items-center justify-between">
              <Logo onClick={onClose} />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/50 text-gold"
              >
                <X size={20} />
              </button>
            </motion.div>

            <nav className="mt-4">
              {mobileLinks.map((l) => (
                <motion.div key={l.to} variants={item}>
                  <Link
                    to={l.to}
                    onClick={onClose}
                    className={`flex items-baseline justify-between border-b border-gold/20 py-3 ${
                      isActive(l.to) ? 'text-gold' : 'text-cream'
                    }`}
                  >
                    <span className="font-display text-3xl">{l.en}</span>
                    <span className="font-tamil text-sm text-cream/60">{l.ta}</span>
                  </Link>
                </motion.div>
              ))}
            </nav>

            <motion.div variants={item} className="mt-8">
              <div className="mb-3 text-xs uppercase tracking-widest text-gold">Pick a function</div>
              <div className="flex flex-wrap gap-2">
                {functions.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => pick(f)}
                    className="flex items-center gap-1.5 rounded-full border border-gold/40 bg-black/20 px-3 py-1.5 text-sm"
                  >
                    <span>{f.emoji}</span>
                    {f.name}
                  </button>
                ))}
              </div>
            </motion.div>

            <motion.div
              variants={item}
              className="mt-8 flex items-center justify-between rounded-2xl border border-gold/40 bg-black/25 p-4"
            >
              <div>
                <div className="text-xs text-cream/60">Your budget so far</div>
                <div className="font-display text-2xl text-turmeric">{fmt(total)}</div>
              </div>
              <Link
                to="/venues"
                onClick={onClose}
                className="rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-maroon-dark"
              >
                Start planning
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}

/* ================= header ================= */
export default function Navbar() {
  const { pathname } = useLocation()
  const total = useEventStore((s) => s.getTotal())
  const selectedFunction = useEventStore((s) => s.selectedFunction)

  const [open, setOpen] = useState(false)
  const [fnOpen, setFnOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)

  const { scrollY, scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 20 })

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setScrolled(y > 24)
    if (y > prev && y > 160 && !open && !fnOpen) setHidden(true)
    else if (y < prev) setHidden(false)
  })

  /* bump the budget button whenever the total changes */
  const bump = useAnimation()
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    bump.start({ scale: [1, 1.2, 1], transition: { duration: 0.45 } })
  }, [total, bump])

  /* Esc closes menus */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        setFnOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const isActive = (to) => (to === '/' ? pathname === '/' : pathname.startsWith(to))
  const [home, ...rest] = links

  return (
    <>
      <motion.header
        animate={{ y: hidden ? '-110%' : 0 }}
        transition={{ duration: 0.35, ease: EASE }}
        className={`sticky top-0 z-50 border-b transition-[background-color,box-shadow,border-color] duration-300 ${
          scrolled
            ? 'border-gold/60 bg-maroon-dark/80 shadow-xl shadow-black/30 backdrop-blur-xl'
            : 'border-gold bg-maroon-dark'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
          <Logo />

          {/* desktop nav */}
          <nav className="hidden items-center gap-0.5 rounded-full border border-gold/30 bg-black/20 px-1.5 py-1 xl:flex">
            <NavItem {...home} active={isActive(home.to)} />
            <FunctionsMenu open={fnOpen} setOpen={setFnOpen} />
            {rest.map((l) => (
              <NavItem key={l.to} {...l} active={isActive(l.to)} />
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <AnimatePresence>
              {selectedFunction && (
                <motion.div
                  key={selectedFunction.id}
                  initial={{ opacity: 0, scale: 0.8, x: 10 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="hidden xl:block"
                >
                  <Link
                    to="/venues"
                    className="flex items-center gap-1.5 rounded-full border border-gold/50 bg-black/20 px-3 py-1.5 text-xs text-cream"
                  >
                    <span className="text-base">{selectedFunction.emoji}</span>
                    {selectedFunction.name}
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>

            <Link
              to="/cart"
              title="Review & book"
              className="flex items-center gap-2 rounded-full bg-gold px-3.5 py-1.5 text-sm font-semibold text-maroon-dark shadow-md shadow-black/30 transition hover:scale-105"
            >
              <ShoppingBag size={16} />
              <motion.span animate={bump} className="inline-block">
                <AnimatedNumber value={total} />
              </motion.span>
            </Link>

            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/50 text-gold xl:hidden"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>

        <motion.div
          style={{ scaleX, transformOrigin: '0% 50%' }}
          className="absolute -bottom-px left-0 right-0 h-[3px] bg-gradient-to-r from-gold via-turmeric to-gold"
        />
      </motion.header>

      <MobileMenu open={open} onClose={() => setOpen(false)} total={total} pathname={pathname} />
    </>
  )
}