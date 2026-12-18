import { lazy, Suspense, useRef } from 'react'
import { motion, useInView } from 'framer-motion'

const HeroScene = lazy(() => import('./HeroScene'))

export default function StageSection() {
  const ref = useRef(null)
  const near = useInView(ref, { once: true, margin: '300px' })

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#2a0510] via-maroon-dark to-[#2a0510] text-cream">
      <div className="kolam-bg absolute inset-0 opacity-20" />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="relative px-4 pt-20 text-center"
      >
        <div className="font-tamil text-lg text-gold">உள்ளே வாருங்கள்</div>
        <h2 className="mt-1 font-display text-3xl text-gold md:text-5xl">Step into your celebration</h2>
        <p className="mx-auto mt-3 max-w-2xl text-cream/70">
          Every function has its own look, from the kalasam and kuthuvilakku to the cradle and the pongal pot.
        </p>
      </motion.div>

      <div ref={ref} className="relative mx-auto h-[520px] max-w-6xl md:h-[680px]">
        {near && (
          <Suspense
            fallback={
              <div className="flex h-full animate-pulse items-center justify-center font-tamil text-4xl text-gold">
                மங்களம்
              </div>
            }
          >
            <HeroScene />
          </Suspense>
        )}
      </div>
    </section>
  )
}