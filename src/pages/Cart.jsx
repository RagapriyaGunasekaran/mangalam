import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import StepperNav from '../components/StepperNav'
import AnimatedNumber from '../components/AnimatedNumber'
import Footer from '../components/Footer'
import { useEventStore } from '../store/eventStore'
import { fmtDate, isBooked } from '../data/venues'
import { fmt } from '../data/pricing'

const KEY = 'mangalam-bookings'
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || []
  } catch {
    return []
  }
}

const printCss = `
.print-invoice { display: none; }
@media print {
  #root { display: none; }
  .print-invoice { display: block; padding: 24px; color: #000; }
}`

function Invoice({ b }) {
  return (
    <div>
      <h2 className="font-display text-2xl">Mangalam மங்களம்</h2>
      <p className="text-sm">Booking {b.id}</p>
      <p className="mt-3 text-sm">
        {b.name} · {b.phone}<br />
        {b.fn} at {b.venue}<br />
        {fmtDate(b.date)} · {b.guests} guests
      </p>
      <table className="mt-4 w-full text-sm">
        <tbody>
          {b.lines.map(([label, amount]) => (
            <tr key={label} className="border-b border-gray-300">
              <td className="py-2">{label}</td>
              <td className="py-2 text-right">{fmt(amount)}</td>
            </tr>
          ))}
          <tr className="font-bold">
            <td className="py-2">Total</td>
            <td className="py-2 text-right">{fmt(b.total)}</td>
          </tr>
        </tbody>
      </table>
      <p className="mt-2 text-sm">Advance (20%): {fmt(b.total * 0.2)}</p>
      <p className="mt-4 text-xs">Demo project. All prices are estimates.</p>
    </div>
  )
}

export default function Cart() {
  const s = useEventStore()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [booking, setBooking] = useState(null)
  const [error, setError] = useState('')

  const lines = []
  if (s.venue) lines.push([`Venue: ${s.venue.name}`, s.venue.price])
  if (s.decor) lines.push([s.decor.name, s.decor.price])
  s.menuItems.forEach((m) =>
    lines.push([`${m.name} × ${s.guests}`, m.pricePerPlate * s.guests])
  )
  s.services.forEach((x) => lines.push([x.name, x.price]))
  if (s.card?.price) lines.push(['Invitation cards', s.card.price])
  const total = lines.reduce((sum, [, amount]) => sum + amount, 0)

  const ready = s.venue && s.date
  const valid = name.trim() && /^[6-9]\d{9}$/.test(phone)

  const confirm = () => {
    const all = load()
    const taken =
      isBooked(s.venue.id, s.date) ||
      all.some((b) => b.venueId === s.venue.id && b.date === s.date)
    if (taken) return setError('This hall is already booked on that date. Please pick another date.')

    const b = {
      id: 'MG-' + Date.now().toString().slice(-6),
      name: name.trim(),
      phone,
      fn: s.selectedFunction?.name ?? 'Function',
      venue: s.venue.name,
      venueId: s.venue.id,
      date: s.date,
      guests: s.guests,
      lines,
      total,
    }
    try {
      localStorage.setItem(KEY, JSON.stringify([...all, b]))
    } catch {
      return setError('Could not save the booking in this browser.')
    }
    setError('')
    setBooking(b)
  }

  const input =
    'w-full rounded-xl border border-gold/50 bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-gold'

  return (
    <>
      <style>{printCss}</style>

      <section className="bg-maroon-dark px-4 py-8 text-cream">
        <div className="mx-auto max-w-4xl">
          <StepperNav current={5} />
          <h1 className="mt-6 font-display text-4xl text-gold md:text-5xl">
            {booking ? 'Booking confirmed' : 'Review and book'}
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-10" style={{ perspective: 1200 }}>
        {booking ? (
          <motion.div
            initial={{ rotateY: -90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 60, damping: 14 }}
            className="rounded-3xl bg-white p-8 gold-border"
          >
            <Invoice b={booking} />
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => window.print()} className="rounded-full bg-maroon px-6 py-3 font-semibold text-gold">
                Print invoice
              </button>
              <Link to="/" onClick={() => s.reset()} className="rounded-full border border-gold px-6 py-3 text-maroon">
                Plan another function
              </Link>
            </div>
          </motion.div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl bg-maroon-dark p-6 text-cream">
              {lines.length === 0 && <p>Nothing added yet.</p>}
              {lines.map(([label, amount]) => (
                <div key={label} className="flex justify-between gap-4 border-b border-white/10 py-2 text-sm">
                  <span>{label}</span>
                  <span>{fmt(amount)}</span>
                </div>
              ))}
              <div className="mt-5 text-xs text-cream/60">Estimated total</div>
              <div className="font-display text-4xl text-turmeric">
                <AnimatedNumber value={total} />
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                {s.venue ? s.venue.name : <Link to="/venues" className="text-maroon underline">Choose a venue</Link>}
                {' · '}
                {s.date ? fmtDate(s.date) : <Link to="/venues" className="text-maroon underline">Pick a date</Link>}
                {' · '}
                {s.guests} guests
              </p>
              <input className={input} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
              <input
                className={input}
                placeholder="10-digit mobile number"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
              />
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button
                onClick={confirm}
                disabled={!ready || !valid}
                className="w-full rounded-full bg-gold py-3 font-semibold text-maroon-dark disabled:opacity-40"
              >
                Confirm booking
              </button>
            </div>
          </div>
        )}
      </section>

      {booking &&
        createPortal(
          <div className="print-invoice">
            <Invoice b={booking} />
          </div>,
          document.body
        )}

      <Footer />
    </>
  )
}