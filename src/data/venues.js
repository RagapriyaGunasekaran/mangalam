export const LAYOUT = { sx: 2.4, sz: 2.5, stageD: 3.2, front: 1.2, margin: 1.2, perTable: 8 }

export const SIZES = {
  XS: { w: 14, d: 11 },
  S: { w: 19, d: 13.6 },
  M: { w: 22, d: 16 },
  L: { w: 28, d: 20 },
  XL: { w: 34, d: 24 },
}

export function layoutFor(size) {
  const { w, d } = SIZES[size]
  const cols = Math.floor((w - 2 * LAYOUT.margin) / LAYOUT.sx)
  const rows = Math.floor((d - LAYOUT.stageD - LAYOUT.front - LAYOUT.margin) / LAYOUT.sz)
  return { w, d, cols, rows, maxTables: cols * rows }
}

export const seatsFor = (size) => Math.floor((layoutFor(size).maxTables * LAYOUT.perTable) / 10) * 10
export const tablesFor = (size, guests) =>
  Math.min(Math.ceil(guests / LAYOUT.perTable), layoutFor(size).maxTables)

const ALL = ['marriage', 'ear-piercing', 'seemantham', 'puberty', 'naming', 'housewarming', 'birthday']
const HOME = ['ear-piercing', 'seemantham', 'puberty', 'naming', 'housewarming', 'birthday']

const raw = [
  {
    id: 'amudham', name: 'Amudham Mini Hall', tamil: 'அமுதம் மினி ஹால்', area: 'Singanallur', city: 'Coimbatore',
    size: 'XS', price: 18000, rating: 4.2, reviews: 86, ac: false, parking: true, rooms: 0, generator: true,
    suits: ['ear-piercing', 'naming', 'housewarming', 'birthday'], theme: 'modern',
    blurb: 'A cosy hall for small family functions, with a simple stage and easy parking.',
  },
  {
    id: 'pushpa', name: 'Pushpa Garden Hall', tamil: 'புஷ்பா கார்டன் ஹால்', area: 'Saibaba Colony', city: 'Coimbatore',
    size: 'S', price: 30000, rating: 4.4, reviews: 132, ac: false, parking: true, rooms: 2, generator: true,
    suits: HOME, theme: 'floral',
    blurb: 'Garden-style hall with a fresh, floral feel. Great for baby functions and birthdays.',
  },
  {
    id: 'valli', name: 'Sri Valli Kalyana Mandapam', tamil: 'ஸ்ரீ வள்ளி கல்யாண மண்டபம்', area: 'RS Puram', city: 'Coimbatore',
    size: 'S', price: 38000, rating: 4.5, reviews: 214, ac: true, parking: true, rooms: 4, generator: true,
    suits: ALL, theme: 'traditional',
    blurb: 'A classic AC mandapam with a raised stage and in-house kitchen. Ideal for small weddings.',
  },
  {
    id: 'annapoorani', name: 'Annapoorani Mahal', tamil: 'அன்னபூரணி மஹால்', area: 'Tiruppur Central', city: 'Tiruppur',
    size: 'M', price: 70000, rating: 4.3, reviews: 178, ac: true, parking: true, rooms: 6, generator: true,
    suits: ALL, theme: 'traditional',
    blurb: 'Spacious hall with a big dining floor, known for traditional banana-leaf feasts.',
  },
  {
    id: 'thirumagal', name: 'Thirumagal Mahal', tamil: 'திருமகள் மஹால்', area: 'Gandhipuram', city: 'Coimbatore',
    size: 'M', price: 85000, rating: 4.6, reviews: 305, ac: true, parking: true, rooms: 8, generator: true,
    suits: ALL, theme: 'traditional',
    blurb: 'Central location, grand stage and guest rooms for the families.',
  },
  {
    id: 'lotus', name: 'Lotus Pearl Banquet', tamil: 'லோட்டஸ் பெர்ல் பான்க்வெட்', area: 'Race Course', city: 'Coimbatore',
    size: 'M', price: 120000, rating: 4.7, reviews: 198, ac: true, parking: true, rooms: 6, generator: true,
    suits: ALL, theme: 'floral',
    blurb: 'Elegant banquet with soft lighting and a floral stage. Popular for receptions.',
  },
  {
    id: 'kovai-grand', name: 'Kovai Grand Palace', tamil: 'கோவை கிராண்ட் பேலஸ்', area: 'Peelamedu', city: 'Coimbatore',
    size: 'L', price: 180000, rating: 4.6, reviews: 267, ac: true, parking: true, rooms: 12, generator: true,
    suits: ['marriage', 'birthday', 'housewarming'], theme: 'modern',
    blurb: 'Modern convention-style hall with a large stage, valet parking and LED walls.',
  },
  {
    id: 'royal-heritage', name: 'Royal Heritage Convention', tamil: 'ராயல் ஹெரிடேஜ் கன்வென்ஷன்', area: 'Avinashi Road', city: 'Coimbatore',
    size: 'XL', price: 350000, rating: 4.8, reviews: 412, ac: true, parking: true, rooms: 20, generator: true,
    suits: ['marriage', 'birthday'], theme: 'traditional',
    blurb: 'Our grandest hall. Seats a full wedding crowd, with a royal stage and bridal suites.',
  },
]

export const venues = raw.map((v) => ({ ...v, capacity: seatsFor(v.size) }))
export const areas = ['All', ...new Set(venues.map((v) => v.area))]

/* ---------- demo calendar helpers ---------- */
const pad = (n) => String(n).padStart(2, '0')
export const toISO = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`

function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/* deterministic fake bookings; weekends are busier */
export function isBooked(venueId, iso) {
  const [y, m, d] = iso.split('-').map(Number)
  const dow = new Date(y, m - 1, d).getDay()
  const busy = dow === 0 || dow === 6 ? 48 : 20
  return hash(venueId + iso) % 100 < busy
}

export function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  })
}