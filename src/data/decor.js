import { LAYOUT } from './venues'
import { fmt } from './pricing'

export const stages = [
  { id: 'classic', name: 'Classic Mandap', tamil: 'பாரம்பரிய மேடை', emoji: '🏛️', price: 25000,
    desc: 'Gold pillars, velvet valance and hanging malai.' },
  { id: 'floral-arch', name: 'Floral Arch Stage', tamil: 'பூ வளைவு மேடை', emoji: '🌸', price: 45000,
    desc: 'A grand arch of marigold and roses around the kalasam.' },
  { id: 'royal', name: 'Royal Throne Stage', tamil: 'ராஜ மேடை', emoji: '👑', price: 75000,
    desc: 'Gold pillars, malai and twin carved thrones.' },
]

export const centers = [
  { id: 'basic', name: 'Simple posy', tamil: 'எளிய பூக்கள்', perTable: 0 },
  { id: 'flowers', name: 'Lush flowers', tamil: 'பூச்செண்டு', perTable: 180 },
  { id: 'candles', name: 'Glow candles', tamil: 'தீபம்', perTable: 120 },
]

export const extras = [
  { id: 'entrance', name: 'Entrance arch', tamil: 'நுழைவு வளைவு', icon: '🚪', price: 12000,
    desc: 'Flower-wrapped gate with a garland curtain.' },
  { id: 'kolam', name: 'Entrance kolam', tamil: 'கோலம்', icon: '🪷', price: 3000,
    desc: 'Hand-drawn style rangoli at the door.' },
  { id: 'lights', name: 'Fairy lights', tamil: 'ஒளி அலங்காரம்', icon: '✨', price: 10000,
    desc: 'Strings of warm lights across the ceiling.' },
  { id: 'wall', name: 'Flower wall', tamil: 'பூச்சுவர்', icon: '💐', price: 22000,
    desc: 'A full wall of flowers behind the stage.' },
  { id: 'sash', name: 'Chair sashes', tamil: 'நாற்காலி அலங்காரம்', icon: '🎀', perChair: 30,
    desc: 'A coloured sash on every chair.' },
]

export const DEFAULT_CFG = { stage: 'classic', center: 'basic', extras: [] }

export const presets = [
  { id: 'simple', name: 'Simple', tamil: 'எளிமை', cfg: { stage: 'classic', center: 'basic', extras: ['kolam'] } },
  { id: 'traditional', name: 'Traditional', tamil: 'பாரம்பரியம்',
    cfg: { stage: 'classic', center: 'flowers', extras: ['entrance', 'kolam', 'lights'] } },
  { id: 'grand', name: 'Grand', tamil: 'ராஜ வைபவம்',
    cfg: { stage: 'royal', center: 'flowers', extras: ['entrance', 'kolam', 'lights', 'wall', 'sash'] } },
]

export function priceLines(cfg, tables) {
  const stage = stages.find((s) => s.id === cfg.stage) ?? stages[0]
  const center = centers.find((c) => c.id === cfg.center) ?? centers[0]
  const chairs = tables * LAYOUT.perTable

  const lines = [{ label: stage.name, amount: stage.price }]
  if (center.perTable) {
    lines.push({
      label: `${center.name} (${tables} tables × ${fmt(center.perTable)})`,
      amount: center.perTable * tables,
    })
  }
  extras
    .filter((e) => cfg.extras.includes(e.id))
    .forEach((e) =>
      lines.push(
        e.perChair
          ? { label: `${e.name} (${chairs} chairs × ${fmt(e.perChair)})`, amount: e.perChair * chairs }
          : { label: e.name, amount: e.price }
      )
    )
  return lines
}

export const sumLines = (lines) => lines.reduce((s, l) => s + l.amount, 0)