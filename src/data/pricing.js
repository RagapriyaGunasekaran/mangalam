export const fmt = (n) => '₹' + Math.round(n).toLocaleString('en-IN')

export const startingPrice = {
  marriage: 150000,
  'ear-piercing': 40000,
  seemantham: 60000,
  puberty: 55000,
  naming: 35000,
  housewarming: 45000,
  birthday: 25000,
}

export const packages = [
  {
    id: 'essential', name: 'Essential', tamil: 'எளிமை', base: 45000, perPlate: 250, popular: false,
    tagline: 'Simple, warm and affordable',
    features: ['Hall booking (6 hours)', 'Basic floral decoration', 'Traditional veg meals', 'Digital invitation card', 'Sound system'],
  },
  {
    id: 'traditional', name: 'Traditional', tamil: 'பாரம்பரியம்', base: 120000, perPlate: 400, popular: true,
    tagline: 'Our most loved celebration package',
    features: ['AC hall booking (10 hours)', 'Mandap + stage decoration', 'Full banana-leaf feast', 'Printed + digital invitations', 'Nadaswaram for muhurtham', 'Photographer (6 hours)'],
  },
  {
    id: 'royal', name: 'Royal', tamil: 'ராஜ வைபவம்', base: 300000, perPlate: 650, popular: false,
    tagline: 'A grand, no-compromise celebration',
    features: ['Premium AC hall (full day)', 'Theme mandap + entrance arch', 'Multi-cuisine + live counters', 'Designer invitation suite', 'Photo + video + drone', 'Bridal makeup + return gifts'],
  },
]

export const addons = [
  { id: 'photo', name: 'Photo & Video', price: 35000 },
  { id: 'nadaswaram', name: 'Nadaswaram & Thavil', price: 15000 },
  { id: 'makeup', name: 'Bridal Makeup', price: 25000 },
  { id: 'gifts', name: 'Return Gifts', price: 60, perGuest: true },
  { id: 'cards', name: 'Printed Invitations', price: 25, perGuest: true },
]

export const services = [
  { id: 'venue', icon: '🏛️', title: 'Venues', tamil: 'மண்டபம்', desc: 'Walk through halls in 3D and compare capacity and price.', price: '₹25,000', unit: '/ event', to: '/venues' },
  { id: 'decor', icon: '🌺', title: 'Decoration', tamil: 'அலங்காரம்', desc: 'Mandap, stage and entrance themes with a live 3D preview.', price: '₹15,000', unit: '/ event', to: '/decor' },
  { id: 'food', icon: '🍛', title: 'Food & Catering', tamil: 'விருந்து', desc: 'Build your banana-leaf menu from breakfast to dinner.', price: '₹250', unit: '/ plate', to: '/food' },
  { id: 'cards', icon: '💌', title: 'Invitation Cards', tamil: 'அழைப்பிதழ்', desc: 'Pick a template, add names and date, download instantly.', price: 'Free', unit: 'digital · ₹25 printed', to: '/cards' },
  { id: 'services', icon: '🎶', title: 'Music, Photo & more', tamil: 'சேவைகள்', desc: 'Nadaswaram, photographers, makeup artists and priests.', price: '₹15,000', unit: '/ service', to: '/services' },
]

export const steps = [
  { n: 1, title: 'Pick function', desc: 'Marriage, ear piercing and more' },
  { n: 2, title: 'Choose venue', desc: 'Explore halls in 3D' },
  { n: 3, title: 'Design decor', desc: 'Themes and mandap styles' },
  { n: 4, title: 'Select food', desc: 'Build your menu' },
  { n: 5, title: 'Make cards', desc: 'Design invitations' },
  { n: 6, title: 'Book', desc: 'Confirm and download invoice' },
]