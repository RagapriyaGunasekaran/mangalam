import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-maroon-dark text-cream border-t-4 border-gold">
      <div className="max-w-7xl mx-auto px-4 py-10 grid gap-8 md:grid-cols-3">
        <div>
          <div className="font-display text-2xl text-gold">
            Mangalam <span className="font-tamil text-base text-cream">மங்களம்</span>
          </div>
          <p className="mt-3 text-sm text-cream/70">
            Plan every Tamil celebration in one place: venue, decor, food, invitations and more.
          </p>
        </div>
        <div className="text-sm">
          <div className="font-semibold text-gold mb-3">Explore</div>
          <div className="grid grid-cols-2 gap-2 text-cream/80">
            <Link to="/venues">Venues</Link>
            <Link to="/decor">Decoration</Link>
            <Link to="/food">Food</Link>
            <Link to="/cards">Cards</Link>
            <Link to="/services">Services</Link>
            <Link to="/cart">Book</Link>
          </div>
        </div>
        <div className="text-sm text-cream/80">
          <div className="font-semibold text-gold mb-3">Contact</div>
          <p>hello@mangalam.demo</p>
          <p>+91 98765 43210</p>
          <p className="mt-3 text-xs text-cream/50">Demo project. All prices are estimates.</p>
        </div>
      </div>
    </footer>
  )
}