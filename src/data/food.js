export const categories = [
  { id: 'meals', name: 'Meals', tamil: 'சாப்பாடு' },
  { id: 'sweet', name: 'Sweets', tamil: 'இனிப்பு' },
  { id: 'nonveg', name: 'Non-veg', tamil: 'அசைவம்' },
]

// slot = [x, y] position on the leaf (x: left to right, y: bottom to top), size = width on the leaf
// hot = shows rising steam
const d = (id, name, tamil, cat, veg, price, slot, size, hot, blurb) => ({
  id, name, tamil, cat, veg, price, slot, size, hot, blurb,
  img: `/images/food/${id}.png`,
})

export const dishes = [
  d('rice', 'Steamed rice', 'சாதம்', 'meals', true, 60, [-2.2, 0.2], 2.5, true, 'Fluffy white rice, served hot.'),
  d('chapathi', 'Chapathi', 'சப்பாத்தி', 'meals', true, 40, [-0.2, 1.7], 1.7, true, 'Soft, freshly made.'),
  d('appalam', 'Appalam', 'அப்பளம்', 'meals', true, 10, [-0.2, -1.75], 1.5, false, 'Crisp papad.'),
  d('payasam', 'Payasam', 'பாயசம்', 'sweet', true, 45, [2.5, -1.6], 1.5, true, 'Sweet milk pudding.'),
  d('biriyani', 'Chicken biriyani', 'சிக்கன் பிரியாணி', 'nonveg', false, 140, [1.7, 0.55], 2.3, true, 'Fragrant dum biriyani.'),
  d('chicken65', 'Chicken 65', 'சிக்கன் 65', 'nonveg', false, 110, [-2.7, -1.8], 1.5, true, 'Spicy fried chicken.'),
]

export const byId = Object.fromEntries(dishes.map((x) => [x.id, x]))

export const presets = [
  { id: 'simple', name: 'Simple meals', tamil: 'எளிய சாப்பாடு', ids: ['rice', 'chapathi', 'appalam'] },
  { id: 'sweet', name: 'Meals + sweet', tamil: 'இனிப்புடன்', ids: ['rice', 'chapathi', 'appalam', 'payasam'] },
  { id: 'feast', name: 'Biriyani feast', tamil: 'பிரியாணி விருந்து', ids: ['biriyani', 'chicken65', 'appalam', 'payasam'] },
]

export const toItem = (x) => ({ id: x.id, name: x.name, pricePerPlate: x.price })
