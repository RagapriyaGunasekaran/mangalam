const items = [
  'திருமணம் · Marriage',
  'காது குத்து · Ear Piercing',
  'வளைகாப்பு · Seemantham',
  'மஞ்சள் நீராட்டு · Puberty Function',
  'பெயர் சூட்டு · Naming Ceremony',
  'கிரகப்பிரவேசம் · Housewarming',
  'பிறந்தநாள் · Birthday',
]

export default function FunctionsMarquee() {
  const row = [...items, ...items]
  return (
    <div className="bg-gold text-maroon-dark border-y-2 border-maroon-dark overflow-hidden">
      <div className="marquee flex w-max py-3 whitespace-nowrap">
        {row.map((t, i) => (
          <span key={i} className="inline-flex items-center gap-10 pr-10 font-tamil text-sm md:text-base font-semibold">
            {t}
            <span className="text-maroon">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}