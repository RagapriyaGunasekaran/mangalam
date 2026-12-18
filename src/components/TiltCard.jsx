import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

export default function TiltCard({ children, className = '', max = 10, onClick }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const spring = { stiffness: 180, damping: 18 }
  const sx = useSpring(x, spring)
  const sy = useSpring(y, spring)

  const rotateY = useTransform(sx, [-0.5, 0.5], [-max, max])
  const rotateX = useTransform(sy, [-0.5, 0.5], [max, -max])

  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - r.left) / r.width - 0.5)
    y.set((e.clientY - r.top) / r.height - 0.5)
  }
  const leave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <div style={{ perspective: 1000 }} className={className}>
      <motion.div
        onMouseMove={move}
        onMouseLeave={leave}
        onClick={onClick}
        whileHover={{ scale: 1.03, y: -6 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative h-full rounded-2xl shadow-lg hover:shadow-2xl transition-shadow duration-300"
      >
        {children}
      </motion.div>
    </div>
  )
}