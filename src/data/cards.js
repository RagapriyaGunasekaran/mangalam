export const PAGE_W = 420
export const PAGE_H = 600
export const SAMPLE_DATE = '2027-03-05'

/* ================= palettes ================= */
const GOLD = ['#8a6a12', '#d9a62e', '#fff1b5']
const DARK_GOLD = ['#6f4f08', '#b8860b', '#e6bf55']

export const palettes = [
  { id: 'templeGold', name: 'Temple Gold', cover: '#6e0b27', cover2: '#3d0416', page: '#fbf1dc', page2: '#f1dfb8', ink: '#5a0f27', soft: '#8b5a4a', accent: '#b8860b', accent2: '#8f1233', flower: '#f08a0c', foil: GOLD },
  { id: 'kolamIvory', name: 'Kolam Ivory', cover: '#f6eddc', cover2: '#e6d5b2', page: '#fffdf7', page2: '#f4ecda', ink: '#6b1d1d', soft: '#8a6d5a', accent: '#b9821a', accent2: '#a3123f', flower: '#c8102e', foil: DARK_GOLD },
  { id: 'royalPeacock', name: 'Royal Peacock', cover: '#0d4a50', cover2: '#06292d', page: '#f5f0e2', page2: '#e6dfc7', ink: '#0b3b3f', soft: '#47706f', accent: '#b8860b', accent2: '#1f8a7a', flower: '#1d6fa5', foil: GOLD },
  { id: 'blushRose', name: 'Blush Rose', cover: '#f3cdd5', cover2: '#e3a9b6', page: '#fff8f5', page2: '#fae6e2', ink: '#6b3346', soft: '#9b6a78', accent: '#b97a6b', accent2: '#7da184', flower: '#e0607e', foil: ['#8c4f47', '#c98b80', '#f4cfc3'] },
  { id: 'turmericGreen', name: 'Turmeric & Leaf', cover: '#16472b', cover2: '#0b2a19', page: '#fff8e1', page2: '#f6e8b8', ink: '#1c4d2c', soft: '#5f6f3a', accent: '#c98f00', accent2: '#a3123f', flower: '#e8590c', foil: ['#8a5f00', '#f0b400', '#fff2a8'] },
  { id: 'babySky', name: 'Baby Sky', cover: '#d3e5f3', cover2: '#b3cfe6', page: '#fbfdff', page2: '#e8f1f8', ink: '#2f4a66', soft: '#6b86a0', accent: '#b8975a', accent2: '#7fa8c9', flower: '#f2a1b5', foil: ['#6f5a2c', '#a98a47', '#dcc27d'] },
  { id: 'terracotta', name: 'Terracotta Home', cover: '#9a3b1c', cover2: '#5f2210', page: '#fff6e8', page2: '#f5e1c6', ink: '#5f2210', soft: '#8a5a40', accent: '#b8860b', accent2: '#1f6b3a', flower: '#f08a0c', foil: GOLD },
  { id: 'partyPop', name: 'Party Pop', cover: '#241a4b', cover2: '#120a2e', page: '#fffaf0', page2: '#fff0d6', ink: '#241a4b', soft: '#6b5d8f', accent: '#f2b705', accent2: '#e0245e', flower: '#00a6a6', foil: ['#b8860b', '#f6c945', '#fff6c4'] },
  { id: 'vintageForest', name: 'Vintage Forest', cover: '#27402e', cover2: '#142318', page: '#f4ecd8', page2: '#e8dcc0', ink: '#27402e', soft: '#6b7a5f', accent: '#b08d57', accent2: '#7a2433', flower: '#7a2433', foil: ['#7a5f30', '#b08d57', '#f0dba8'] },
  { id: 'minimalNoir', name: 'Minimal Noir', cover: '#1b1b1f', cover2: '#0c0c0e', page: '#fafaf7', page2: '#eeeee8', ink: '#1b1b1f', soft: '#6b6b70', accent: '#b08d57', accent2: '#1b1b1f', flower: '#b08d57', foil: ['#7a6236', '#b8975a', '#f1e2bd'] },
]

export const fontPairs = [
  { id: 'classic', name: 'Classic', display: "'Cinzel', serif", body: "'Cormorant Garamond', serif", script: "'Great Vibes', cursive", tamil: "'Noto Serif Tamil', serif" },
  { id: 'elegant', name: 'Elegant', display: "'Playfair Display', serif", body: "'Cormorant Garamond', serif", script: "'Great Vibes', cursive", tamil: "'Noto Serif Tamil', serif" },
  { id: 'modern', name: 'Modern', display: "'Poppins', sans-serif", body: "'Poppins', sans-serif", script: "'Playfair Display', serif", tamil: "'Catamaran', sans-serif" },
]

export const coverStyles = [
  { id: 'frame', name: 'Foil frame' },
  { id: 'arch', name: 'Arch window' },
  { id: 'kolam', name: 'Kolam field' },
]
export const borders = [
  { id: 'foil', name: 'Foil lines' },
  { id: 'kolam', name: 'Kolam dots' },
  { id: 'vine', name: 'Leaf vine' },
]

export const getPalette = (id) => palettes.find((p) => p.id === id) ?? palettes[0]
export const getFont = (id) => fontPairs.find((f) => f.id === id) ?? fontPairs[0]

/* ================= shared wording ================= */
export const T = {
  date: { ta: 'நாள்', en: 'Date' },
  time: { ta: 'நேரம்', en: 'Time' },
  venue: { ta: 'இடம்', en: 'Venue' },
  program: { ta: 'நிகழ்ச்சி நிரல்', en: 'Programme' },
  feast: { ta: 'விருந்து', en: 'The Feast' },
  rsvp: { ta: 'வருகையை உறுதிப்படுத்த', en: 'Kindly confirm your presence' },
  thanks: { ta: 'நன்றி', en: 'Thank you' },
  compliments: { ta: 'தங்கள் வருகையை விரும்பும்', en: 'With best compliments from' },
  togo: { ta: 'நாட்கள் உள்ளன', en: 'days to go' },
  joy: { ta: 'உங்கள் வருகையே எங்கள் மகிழ்ச்சி', en: 'Your presence is our greatest joy' },
}

/* ================= function templates ================= */
const hrs = (ta, en, time) => ({ ta, en, time })

export const templates = [
  {
    id: 'marriage', short: 'Wedding', ta: 'திருமண அழைப்பிதழ்', en: 'Wedding Invitation',
    art: 'ganesha', honoree: 'monogram',
    blessing: { ta: 'ஸ்ரீ விநாயகர் துணை', en: 'With the blessings of Lord Ganesha', art: 'ganesha' },
    invite: {
      ta: 'எங்கள் இல்லத் திருமண விழாவிற்கு தாங்கள் குடும்பத்துடன் வருகை தந்து, மணமக்களை வாழ்த்தி ஆசீர்வதிக்குமாறு அன்புடன் அழைக்கிறோம்.',
      en: 'With the blessings of the Almighty, we joyfully invite you and your family to the wedding of our beloved children.',
    },
    tagline: { ta: 'இரு உள்ளங்கள் ஒன்றாகும் நாள்', en: 'The day two hearts become one' },
    event: { ta: 'முகூர்த்தம்', en: 'Muhurtham' },
    relations: [
      { key: 'host1', ta: 'அவர்களின் மகன்', en: 'Son of', label: 'The Groom', tl: 'மணமகன்' },
      { key: 'host2', ta: 'அவர்களின் மகள்', en: 'Daughter of', label: 'The Bride', tl: 'மணமகள்' },
    ],
    palette: 'templeGold', font: 'classic', cover: 'frame', border: 'foil',
    fields: [
      { key: 'name1', label: 'Groom', ph: 'Arun' },
      { key: 'name2', label: 'Bride', ph: 'Meena' },
      { key: 'host1', label: "Groom's parents", ph: 'Mr. S. Kumar & Mrs. K. Lakshmi' },
      { key: 'host2', label: "Bride's parents", ph: 'Mr. R. Murugan & Mrs. M. Valli' },
    ],
    defaults: {
      name1: 'Arun', name2: 'Meena',
      host1: 'Mr. S. Kumar & Mrs. K. Lakshmi', host2: 'Mr. R. Murugan & Mrs. M. Valli',
      time: '6:00 AM – 7:30 AM', family: 'Kumar & Murugan families',
    },
    program: [
      hrs('வரவேற்பு', 'Reception (previous evening)', '6:30 PM'),
      hrs('மாப்பிள்ளை அழைப்பு', "Groom's Welcome", '5:30 AM'),
      hrs('முகூர்த்தம்', 'Muhurtham', '6:00 AM'),
      hrs('திருமாங்கல்ய தாரணம்', 'Mangalya Dharanam', '7:00 AM'),
      hrs('விருந்து', 'Wedding Feast', '12:30 PM'),
    ],
    pages: ['blessing', 'invite', 'honoree', 'when', 'program', 'venue', 'menu', 'rsvp', 'thanks'],
  },
  {
    id: 'ear-piercing', short: 'Ear piercing', ta: 'காது குத்து விழா', en: 'Ear Piercing Ceremony',
    art: 'vel', honoree: 'lotus',
    blessing: { ta: 'ஸ்ரீ முருகன் துணை', en: 'With the blessings of Lord Murugan', art: 'vel' },
    invite: {
      ta: 'எங்கள் செல்வக் குழந்தையின் காது குத்து விழாவிற்கு தாங்கள் குடும்பத்துடன் வருகை தந்து, குழந்தையை வாழ்த்தி ஆசீர்வதிக்குமாறு அன்புடன் அழைக்கிறோம்.',
      en: 'We lovingly invite you and your family to the ear piercing ceremony of our precious child, to bless and celebrate with us.',
    },
    tagline: { ta: 'இறைவன் ஆசியுடன்', en: 'With divine blessings' },
    event: { ta: 'காது குத்து', en: 'Ear Piercing' },
    relations: [{ key: 'host1', ta: 'அவர்களின் செல்வக் குழந்தை', en: 'Beloved child of', label: 'The little one', tl: 'செல்வம்' }],
    palette: 'royalPeacock', font: 'classic', cover: 'arch', border: 'foil',
    fields: [
      { key: 'name1', label: "Child's name", ph: 'Aaradhya' },
      { key: 'host1', label: 'Parents', ph: 'Mr. S. Kumar & Mrs. K. Lakshmi' },
    ],
    defaults: { name1: 'Aaradhya', host1: 'Mr. S. Kumar & Mrs. K. Lakshmi', time: '10:30 AM', family: 'Kumar family' },
    program: [
      hrs('வரவேற்பு', 'Welcome', '10:00 AM'),
      hrs('காது குத்து', 'Ear Piercing Ceremony', '10:30 AM'),
      hrs('ஆசீர்வாதம்', 'Blessings', '11:30 AM'),
      hrs('விருந்து', 'Lunch', '12:30 PM'),
    ],
    pages: ['blessing', 'invite', 'honoree', 'when', 'venue', 'rsvp', 'thanks'],
  },
  {
    id: 'seemantham', short: 'Seemantham', ta: 'வளைகாப்பு அழைப்பிதழ்', en: 'Seemantham Invitation',
    art: 'bangles', honoree: 'lotus',
    blessing: { ta: 'ஸ்ரீ விநாயகர் துணை', en: 'With the blessings of Lord Ganesha', art: 'ganesha' },
    invite: {
      ta: 'எங்கள் இல்லத்தில் நடைபெறும் வளைகாப்பு விழாவிற்கு தாங்கள் குடும்பத்துடன் வருகை தந்து, தாயையும் சேயையும் வாழ்த்தி ஆசீர்வதிக்குமாறு அன்புடன் அழைக்கிறோம்.',
      en: 'We joyfully invite you and your family to the bangle ceremony, to shower your blessings on the mother-to-be and her little one.',
    },
    tagline: { ta: 'புதிய வரவை வரவேற்போம்', en: 'Welcoming a new little one' },
    event: { ta: 'வளைகாப்பு', en: 'Seemantham' },
    relations: [{ key: 'host1', ta: 'அவர்களின் மனைவி', en: 'Wife of', label: 'The mother-to-be', tl: 'தாய்' }],
    palette: 'blushRose', font: 'elegant', cover: 'frame', border: 'vine',
    fields: [
      { key: 'name1', label: 'Mother-to-be', ph: 'Meena' },
      { key: 'host1', label: 'Husband & family', ph: 'Mr. Arun Kumar' },
    ],
    defaults: { name1: 'Meena', host1: 'Mr. Arun Kumar', time: '10:30 AM', family: 'Kumar & Murugan families' },
    program: [
      hrs('வரவேற்பு', 'Welcome', '10:00 AM'),
      hrs('வளையல் அணிவித்தல்', 'Bangle Ceremony', '10:30 AM'),
      hrs('ஆசீர்வாதம்', 'Blessings', '11:30 AM'),
      hrs('விருந்து', 'Lunch', '12:30 PM'),
    ],
    pages: ['blessing', 'invite', 'honoree', 'when', 'venue', 'menu', 'rsvp', 'thanks'],
  },
  {
    id: 'puberty', short: 'Puberty function', ta: 'மஞ்சள் நீராட்டு விழா', en: 'Manjal Neerattu Vizha',
    art: 'lotus', honoree: 'monogram',
    blessing: { ta: 'ஸ்ரீ விநாயகர் துணை', en: 'With the blessings of Lord Ganesha', art: 'ganesha' },
    invite: {
      ta: 'எங்கள் இல்லத்தில் நடைபெறும் மஞ்சள் நீராட்டு விழாவிற்கு தாங்கள் குடும்பத்துடன் வருகை தந்து, எங்கள் செல்வ மகளை வாழ்த்தி ஆசீர்வதிக்குமாறு அன்புடன் அழைக்கிறோம்.',
      en: 'We warmly invite you and your family to the Manjal Neerattu Vizha of our beloved daughter, to bless her on this special day.',
    },
    tagline: { ta: 'எங்கள் இல்லத்தின் மகிழ்ச்சி', en: 'The joy of our home' },
    event: { ta: 'மஞ்சள் நீராட்டு', en: 'Manjal Neerattu' },
    relations: [{ key: 'host1', ta: 'அவர்களின் செல்வ மகள்', en: 'Beloved daughter of', label: 'Our daughter', tl: 'செல்வ மகள்' }],
    palette: 'turmericGreen', font: 'classic', cover: 'kolam', border: 'kolam',
    fields: [
      { key: 'name1', label: "Girl's name", ph: 'Aaradhya' },
      { key: 'host1', label: 'Parents', ph: 'Mr. S. Kumar & Mrs. K. Lakshmi' },
    ],
    defaults: { name1: 'Aaradhya', host1: 'Mr. S. Kumar & Mrs. K. Lakshmi', time: '10:30 AM', family: 'Kumar family' },
    program: [
      hrs('வரவேற்பு', 'Welcome', '10:00 AM'),
      hrs('மஞ்சள் நீராட்டு', 'Manjal Neerattu', '10:30 AM'),
      hrs('ஆசீர்வாதம்', 'Blessings', '11:30 AM'),
      hrs('விருந்து', 'Lunch', '12:30 PM'),
    ],
    pages: ['blessing', 'invite', 'honoree', 'when', 'venue', 'menu', 'rsvp', 'thanks'],
  },
  {
    id: 'naming', short: 'Naming ceremony', ta: 'பெயர் சூட்டு விழா', en: 'Naming Ceremony',
    art: 'cradle', honoree: 'monogram',
    blessing: { ta: 'ஸ்ரீ விநாயகர் துணை', en: 'With the blessings of Lord Ganesha', art: 'ganesha' },
    invite: {
      ta: 'எங்கள் செல்வக் குழந்தைக்குப் பெயர் சூட்டும் விழாவிற்கு தாங்கள் குடும்பத்துடன் வருகை தந்து, குழந்தையை வாழ்த்தி ஆசீர்வதிக்குமாறு அன்புடன் அழைக்கிறோம்.',
      en: 'We joyfully invite you and your family to the cradle and naming ceremony of our little one, to bless and welcome the new arrival.',
    },
    tagline: { ta: 'புதிய பெயர், புதிய தொடக்கம்', en: 'A new name, a new beginning' },
    event: { ta: 'பெயர் சூட்டு விழா', en: 'Naming Ceremony' },
    relations: [{ key: 'host1', ta: 'அவர்களின் செல்வக் குழந்தை', en: 'Beloved child of', label: 'The little one', tl: 'செல்வம்' }],
    palette: 'babySky', font: 'elegant', cover: 'arch', border: 'foil',
    fields: [
      { key: 'name1', label: "Baby's name", ph: 'Aarav' },
      { key: 'host1', label: 'Parents', ph: 'Mr. Arun Kumar & Mrs. Meena Arun' },
    ],
    defaults: { name1: 'Aarav', host1: 'Mr. Arun Kumar & Mrs. Meena Arun', time: '11:00 AM', family: 'Kumar & Murugan families' },
    program: [
      hrs('வரவேற்பு', 'Welcome', '10:30 AM'),
      hrs('தொட்டிலிடுதல்', 'Cradle Ceremony', '11:00 AM'),
      hrs('பெயர் சூட்டுதல்', 'Naming', '11:30 AM'),
      hrs('விருந்து', 'Lunch', '12:30 PM'),
    ],
    pages: ['blessing', 'invite', 'honoree', 'when', 'venue', 'rsvp', 'thanks'],
  },
  {
    id: 'housewarming', short: 'Housewarming', ta: 'புதுமனை புகுவிழா', en: 'Housewarming Ceremony',
    art: 'kalasam', honoree: 'kalasam',
    blessing: { ta: 'ஸ்ரீ விநாயகர் துணை', en: 'With the blessings of Lord Ganesha', art: 'ganesha' },
    invite: {
      ta: 'எங்கள் புதிய இல்லத்தின் புதுமனை புகுவிழாவிற்கு தாங்கள் குடும்பத்துடன் வருகை தந்து, சிறப்பிக்குமாறு அன்புடன் அழைக்கிறோம்.',
      en: 'We joyfully invite you and your family to the Griha Pravesam of our new home, to bless it with your presence.',
    },
    tagline: { ta: 'புதிய இல்லம், புதிய தொடக்கம்', en: 'A new home, a new beginning' },
    event: { ta: 'கிரகப்பிரவேசம்', en: 'Griha Pravesam' },
    relations: [],
    palette: 'terracotta', font: 'classic', cover: 'frame', border: 'kolam',
    fields: [
      { key: 'name1', label: 'Family name', ph: 'The Kumar Family' },
      { key: 'host1', label: 'Hosts', ph: 'Mr. S. Kumar & Mrs. K. Lakshmi' },
    ],
    defaults: { name1: 'The Kumar Family', host1: 'Mr. S. Kumar & Mrs. K. Lakshmi', time: '8:00 AM', family: 'Kumar family' },
    program: [
      hrs('கணபதி ஹோமம்', 'Ganapathi Homam', '6:30 AM'),
      hrs('பால் காய்ச்சுதல்', 'Milk Boiling', '7:30 AM'),
      hrs('கிரகப்பிரவேசம்', 'Griha Pravesam', '8:00 AM'),
      hrs('விருந்து', 'Lunch', '12:30 PM'),
    ],
    pages: ['blessing', 'invite', 'honoree', 'when', 'program', 'venue', 'menu', 'rsvp', 'thanks'],
  },
  {
    id: 'birthday', short: 'Birthday', ta: 'பிறந்தநாள் விழா', en: 'Birthday Party',
    art: 'balloons', honoree: 'age',
    blessing: { ta: 'மகிழ்ச்சியான பிறந்தநாள்', en: 'Make a wish!', art: 'balloons' },
    invite: {
      ta: 'எங்கள் செல்லக் குழந்தையின் பிறந்தநாள் விழாவில் தாங்கள் குடும்பத்துடன் கலந்து கொண்டு மகிழ்விக்குமாறு அன்புடன் அழைக்கிறோம்.',
      en: 'Join us for an evening of cake, games and laughter as we celebrate a very special birthday!',
    },
    tagline: { ta: 'கொண்டாடுவோம்!', en: "Let's celebrate!" },
    event: { ta: 'பிறந்தநாள் விழா', en: 'Birthday Party' },
    relations: [{ key: 'host1', ta: 'அவர்களின் செல்லக் குழந்தை', en: 'Cherished child of', label: 'The birthday star', tl: 'பிறந்தநாள் நாயகன்' }],
    palette: 'partyPop', font: 'modern', cover: 'frame', border: 'foil',
    fields: [
      { key: 'name1', label: 'Birthday star', ph: 'Aarav' },
      { key: 'age', label: 'Turning', ph: '5' },
      { key: 'host1', label: 'Parents', ph: 'Mr. S. Kumar & Mrs. K. Lakshmi' },
    ],
    defaults: { name1: 'Aarav', age: '5', host1: 'Mr. S. Kumar & Mrs. K. Lakshmi', time: '5:00 PM', family: 'Kumar family' },
    program: [
      hrs('வரவேற்பு', 'Welcome', '5:00 PM'),
      hrs('கேக் வெட்டுதல்', 'Cake Cutting', '6:00 PM'),
      hrs('விளையாட்டுகள்', 'Games & Fun', '6:30 PM'),
      hrs('இரவு உணவு', 'Dinner', '7:30 PM'),
    ],
    pages: ['blessing', 'invite', 'honoree', 'when', 'venue', 'rsvp', 'thanks'],
  },
]

export const getTemplate = (id) => templates.find((t) => t.id === id) ?? templates[0]

export const COMMON_FIELDS = [
  { key: 'time', label: 'Time', ph: '6:00 AM – 7:30 AM' },
  { key: 'address', label: 'Venue / address (leave empty to use your chosen venue)', ph: 'e.g. 12, Temple Road, Coimbatore' },
  { key: 'rsvpName', label: 'RSVP contact', ph: 'Mr. S. Kumar' },
  { key: 'rsvpPhone', label: 'RSVP phone', ph: '+91 98765 43210' },
  { key: 'family', label: 'With compliments from', ph: 'Kumar family' },
  { key: 'extra', label: 'Extra message (optional)', ph: 'Kindly join us for lunch.', area: true },
]

export const PAGE_LIBRARY = [
  { id: 'blessing', name: 'Blessing', ta: 'ஆசீர்வாதம்', required: false },
  { id: 'invite', name: 'Invitation', ta: 'அழைப்பு', required: true },
  { id: 'honoree', name: 'The honouree', ta: 'சிறப்பு விருந்தினர்', required: false },
  { id: 'when', name: 'Date & time', ta: 'நாள் & நேரம்', required: true },
  { id: 'program', name: 'Programme', ta: 'நிகழ்ச்சி நிரல்', required: false },
  { id: 'venue', name: 'Venue', ta: 'இடம்', required: false },
  { id: 'menu', name: 'Feast menu', ta: 'விருந்து', required: false },
  { id: 'rsvp', name: 'RSVP', ta: 'வருகை', required: false },
  { id: 'thanks', name: 'Thank you', ta: 'நன்றி', required: false },
]

export const ORDERS = [
  { id: 'digital', name: 'Digital card', tamil: 'டிஜிட்டல்', per: 0, note: 'Share the book as a link or WhatsApp message' },
  { id: 'printed', name: 'Printed cards', tamil: 'அச்சு அட்டை', per: 25, note: 'Premium paper, ₹25 per card' },
  { id: 'premium', name: 'Foil box set', tamil: 'தங்க அச்சு', per: 60, note: 'Gold foil + keepsake box, ₹60 per set' },
]

export const cardPrice = (order, qty) => (ORDERS.find((o) => o.id === order)?.per ?? 0) * qty

/* ================= config helpers ================= */
const COMMON_DEFAULTS = {
  rsvpName: 'Mr. S. Kumar', rsvpPhone: '+91 98765 43210', address: '', extra: '',
}

export function makeDefault(fnId, keep = {}) {
  const t = getTemplate(fnId)
  const order = keep.order ?? 'digital'
  const qty = keep.qty ?? 100
  return {
    fnId: t.id,
    palette: t.palette, font: t.font, cover: t.cover, border: t.border,
    toran: true, petals: true, shine: true, grain: true, lang: 'both',
    pages: [...t.pages],
    content: { ...COMMON_DEFAULTS, ...t.defaults },
    program: t.program.map((r, i) => ({ ...r, id: `${t.id}-${i}`, on: true })),
    order, qty, price: cardPrice(order, qty),
  }
}

/* faces after the cover, padded so every sheet has two sides */
export function buildSheets(pageIds) {
  const list = ['cover', ...pageIds]
  if (list.length % 2) list.push('ornament')
  const sheets = []
  for (let i = 0; i < list.length; i += 2) sheets.push({ front: list[i], back: list[i + 1] })
  return sheets
}

/* ================= dates ================= */
const parse = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function dateParts(iso) {
  const dt = parse(iso)
  return {
    day: dt.getDate(),
    year: dt.getFullYear(),
    monthEn: dt.toLocaleDateString('en-IN', { month: 'long' }),
    monthTa: dt.toLocaleDateString('ta-IN', { month: 'long' }),
    weekEn: dt.toLocaleDateString('en-IN', { weekday: 'long' }),
    weekTa: dt.toLocaleDateString('ta-IN', { weekday: 'long' }),
  }
}

export const fmtLong = (iso) =>
  parse(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

export function daysUntil(iso) {
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  return Math.round((parse(iso) - now) / 86400000)
}

export function rsvpBy(iso) {
  const dt = parse(iso)
  dt.setDate(dt.getDate() - 7)
  return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

/* shrink long names so they always fit */
export const fitSize = (text, max, min, free = 12, step = 1.6) =>
  Math.max(min, Math.round(max - Math.max(0, String(text).length - free) * step))

/* ================= calendar file ================= */
const esc = (s) => String(s).replace(/[\\;,]/g, (m) => '\\' + m).replace(/\n/g, '\\n')

export function buildICS({ title, iso, location, description }) {
  const day = iso.replaceAll('-', '')
  const next = parse(iso)
  next.setDate(next.getDate() + 1)
  const pad = (n) => String(n).padStart(2, '0')
  const end = `${next.getFullYear()}${pad(next.getMonth() + 1)}${pad(next.getDate())}`
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mangalam//Invitation//EN', 'BEGIN:VEVENT',
    `UID:${Date.now()}@mangalam`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:${esc(title)}`, `LOCATION:${esc(location)}`, `DESCRIPTION:${esc(description)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
}