import { useEffect } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'framer-motion'

export default function AnimatedNumber({ value, prefix = '₹' }) {
  const mv = useMotionValue(value)
  const text = useTransform(mv, (v) => prefix + Math.round(v).toLocaleString('en-IN'))

  useEffect(() => {
    const controls = animate(mv, value, { duration: 0.7, ease: 'easeOut' })
    return () => controls.stop()
  }, [value, mv])

  return <motion.span>{text}</motion.span>
}