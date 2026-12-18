import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'

const steps = [
  { label: 'Function', to: '/' },
  { label: 'Venue', to: '/venues' },
  { label: 'Decor', to: '/decor' },
  { label: 'Food', to: '/food' },
  { label: 'Cards', to: '/cards' },
  { label: 'Book', to: '/cart' },
]

export default function StepperNav({ current = 0 }) {
  return (
    <ol className="flex items-center gap-2 overflow-x-auto py-1 [scrollbar-width:none]">
      {steps.map((s, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={s.to} className="flex shrink-0 items-center gap-2">
            <Link
              to={s.to}
              className={`flex items-center gap-2 rounded-full px-3 py-1.5 transition ${
                active ? 'bg-gold text-maroon-dark' : done ? 'text-gold' : 'text-cream/60 hover:text-cream'
              }`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                  active ? 'bg-maroon-dark text-gold' : done ? 'bg-gold text-maroon-dark' : 'border border-cream/30'
                }`}
              >
                {done ? <Check size={14} /> : i + 1}
              </span>
              <span className="text-sm font-medium">{s.label}</span>
            </Link>
            {i < steps.length - 1 && (
              <span className="relative h-0.5 w-5 bg-white/20 sm:w-10">
                <motion.span
                  className="absolute inset-y-0 left-0 bg-gold"
                  initial={{ width: 0 }}
                  animate={{ width: done ? '100%' : '0%' }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                />
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}