const tier = (id, name, price, info) => ({ id, name, price, info })

export const chapters = [
  { id: 'priest', time: 'Dawn', title: 'Priest', tamil: 'புரோகிதர்', img: 'priest',
    tiers: [tier('basic', 'Basic pooja', 5000, 'One priest, short ceremony'),
      tier('full', 'Full ceremony', 8000, 'All main rituals'),
      tier('homam', 'With homam', 15000, 'Two priests and homam')] },
  { id: 'makeup', time: 'Early morning', title: 'Makeup', tamil: 'ஒப்பனை', img: 'makeup',
    tiers: [tier('simple', 'Simple', 6000, 'Light makeup and hair'),
      tier('hd', 'HD', 12000, 'Long-lasting HD finish'),
      tier('bridal', 'Bridal', 25000, 'HD, hair styling and saree draping')] },
  { id: 'music', time: 'Muhurtham', title: 'Nadaswaram and thavil', tamil: 'மங்கள இசை', img: 'music',
    tiers: [tier('two', '2 artists', 8000, 'Nadaswaram and thavil'),
      tier('four', '4 artists', 15000, 'A fuller sound'),
      tier('six', '6 artists', 24000, 'Grand procession set')] },
  { id: 'photo', time: 'All day', title: 'Photo and video', tamil: 'புகைப்படம்', img: 'photo',
    tiers: [tier('trad', 'Traditional', 25000, 'Photos and video, one day'),
      tier('candid', 'Candid', 45000, 'Adds a candid photographer'),
      tier('cine', 'Cinematic', 75000, 'Adds a film and album')] },
  { id: 'gifts', time: 'Send-off', title: 'Return gifts', tamil: 'தாம்பூலம்', img: 'gifts', perGuest: true,
    tiers: [tier('bag', 'Thamboolam bag', 60, 'Betel, coconut and sweet'),
      tier('brass', 'Brass item', 150, 'A small brass keepsake'),
      tier('hamper', 'Premium hamper', 300, 'Sweets and keepsake box')] },
]

export const teams = [
  { name: 'Essential', picks: { priest: 'basic', music: 'two', photo: 'trad' } },
  { name: 'Traditional', picks: { priest: 'full', music: 'four', photo: 'candid', gifts: 'bag' } },
  { name: 'Grand', picks: { priest: 'homam', makeup: 'bridal', music: 'six', photo: 'cine', gifts: 'brass' } },
]