import { motion } from 'framer-motion'

const ease = [0.76, 0, 0.24, 1]
const closeT = { duration: 0.55, ease }
const openT = { duration: 0.8, ease }

const ringDots = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2
  return [Math.cos(a) * 108, Math.sin(a) * 108]
})

function Panel({ side }) {
  const left = side === 'left'
  const off = left ? '-101%' : '101%'
  const pos = left ? 'left-0' : 'right-0'

  return (
    <>
      {/* gold layer: arrives first, leaves last, so a gold edge trails the maroon */}
      <motion.div
        className={`absolute top-0 h-full w-1/2 bg-gold ${pos}`}
        initial={{ x: 0 }}
        animate={{ x: off, transition: { ...openT, delay: 0.4 } }}
        exit={{ x: 0, transition: closeT }}
      />
      <motion.div
        className={`kolam-bg absolute top-0 h-full w-1/2 bg-maroon-dark ${pos} ${
          left ? 'border-r-4' : 'border-l-4'
        } border-gold/70`}
        initial={{ x: 0 }}
        animate={{ x: off, transition: { ...openT, delay: 0.27 } }}
        exit={{ x: 0, transition: { ...closeT, delay: 0.1 } }}
      />
    </>
  )
}

export default function PageTransition({ children }) {
  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
        <Panel side="left" />
        <Panel side="right" />

        <motion.div
          className="absolute inset-0 flex flex-col items-center justify-center"
          initial={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          animate={{
            opacity: 0,
            scale: 1.25,
            filter: 'blur(6px)',
            transition: { duration: 0.45, delay: 0.1 },
          }}
          exit={{
            opacity: 1,
            scale: 1,
            filter: 'blur(0px)',
            transition: { duration: 0.35, delay: 0.25 },
          }}
        >
          <motion.svg
            width="280"
            height="280"
            viewBox="-130 -130 260 260"
            className="absolute"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 14, ease: 'linear' }}
          >
            <circle r="96" fill="none" stroke="#d4a017" strokeWidth="1.5" strokeDasharray="2 7" />
            <circle r="122" fill="none" stroke="#d4a017" strokeWidth="1" strokeOpacity="0.5" />
            {ringDots.map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="2.6" fill="#fff4e0" />
            ))}
          </motion.svg>

          <div className="relative text-center">
            <div className="font-tamil text-5xl md:text-7xl text-gold">மங்களம்</div>
            <div className="font-display text-xs tracking-[0.55em] text-cream/70 mt-3">MANGALAM</div>
          </div>
        </motion.div>
      </div>

      <motion.main
        style={{ transformPerspective: 1200, transformOrigin: '50% 0%' }}
        initial={{ opacity: 0, y: 60, scale: 0.97, rotateX: -4 }}
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
          rotateX: 0,
          transition: { duration: 0.9, delay: 0.45, ease: [0.22, 1, 0.36, 1] },
        }}
        exit={{ opacity: 0, y: -40, scale: 0.97, transition: { duration: 0.4, ease } }}
      >
        {children}
      </motion.main>
    </>
  )
}