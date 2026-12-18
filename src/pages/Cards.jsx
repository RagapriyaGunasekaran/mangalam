import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight, CalendarPlus, Check, ImagePlus, Minus, Plus, RotateCcw, Share2, Trash2,
} from 'lucide-react'
import StepperNav from '../components/StepperNav'
import Footer from '../components/Footer'
import AnimatedNumber from '../components/AnimatedNumber'
import CardBook from '../components/card/CardBook'
import { CardCtx, Cover } from '../components/card/CardPages'
import {
  borders, buildICS, buildSheets, cardPrice, COMMON_FIELDS, coverStyles, fmtLong, fontPairs,
  getFont, getPalette, getTemplate, makeDefault, ORDERS, PAGE_LIBRARY, palettes, SAMPLE_DATE, templates,
} from '../data/cards'
import { functions } from '../data/functions'
import { venues } from '../data/venues'
import { byId } from '../data/food'
import { fmt } from '../data/pricing'
import { useEventStore } from '../store/eventStore'

const TABS = [
  ['words', 'Words'],
  ['style', 'Style'],
  ['pages', 'Pages'],
  ['order', 'Order'],
]

const cssVars = (pal, font) => ({
  '--c-cover': pal.cover, '--c-cover2': pal.cover2, '--c-page': pal.page, '--c-page2': pal.page2,
  '--c-ink': pal.ink, '--c-soft': pal.soft, '--c-accent': pal.accent, '--c-accent2': pal.accent2,
  '--c-flower': pal.flower, '--foil-a': pal.foil[0], '--foil-b': pal.foil[1], '--foil-c': pal.foil[2],
  '--f-display': font.display, '--f-body': font.body, '--f-script': font.script, '--f-tamil': font.tamil,
})

/* ---------- small UI pieces ---------- */
const inputCls =
  'mt-1 w-full rounded-xl border border-gold/50 bg-white px-3 py-2 text-sm text-maroon outline-none transition focus:border-gold focus:ring-1 focus:ring-gold'

function Field({ label, value, onChange, ph, area, type = 'text', min }) {
  return (
    <label className="block text-xs font-semibold text-maroon/80">
      {label}
      {area ? (
        <textarea rows={2} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={ph} className={inputCls} />
      ) : (
        <input type={type} min={min} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={ph} className={inputCls} />
      )}
    </label>
  )
}

function Switch({ on, onClick, label }) {
  return (
    <button type="button" onClick={onClick} className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 px-3 py-2 text-sm text-maroon transition hover:border-gold">
      {label}
      <span className={`relative h-5 w-9 shrink-0 rounded-full transition ${on ? 'bg-gold' : 'bg-gray-300'}`}>
        <motion.span
          layout transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow ${on ? 'right-0.5' : 'left-0.5'}`}
        />
      </span>
    </button>
  )
}

function Section({ title, children }) {
  return (
    <div>
      <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-gold">{title}</div>
      {children}
    </div>
  )
}

function Seg({ value, options, onChange, id }) {
  return (
    <div className="flex gap-1 rounded-full bg-maroon/5 p-1">
      {options.map(([v, label]) => (
        <button key={v} type="button" onClick={() => onChange(v)} className="relative flex-1 rounded-full px-3 py-1.5 text-sm">
          {value === v && (
            <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-full bg-maroon" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
          )}
          <span className={`relative z-10 ${value === v ? 'font-semibold text-gold' : 'text-maroon'}`}>{label}</span>
        </button>
      ))}
    </div>
  )
}

/* ---------- mini cover for the design gallery ---------- */
function MiniCover({ fnId, scale = 0.3333 }) {
  const cfg = useMemo(() => makeDefault(fnId), [fnId])
  const tpl = getTemplate(fnId)
  const pal = getPalette(cfg.palette)
  const font = getFont(cfg.font)
  const ctx = useMemo(
    () => ({ cfg, tpl, pal, c: cfg.content, lang: 'both', date: SAMPLE_DATE, venue: null, menu: [], photo: null, active: null, tied: false, mini: true }),
    [cfg, tpl, pal]
  )
  return (
    <div className="card-root" style={{ ...cssVars(pal, font), width: 420 * scale, height: 600 * scale }}>
      <div style={{ width: 420, height: 600, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
        <CardCtx.Provider value={ctx}><Cover /></CardCtx.Provider>
      </div>
    </div>
  )
}

export default function Cards() {
  const selectedFunction = useEventStore((s) => s.selectedFunction)
  const setFunction = useEventStore((s) => s.setFunction)
  const guests = useEventStore((s) => s.guests)
  const date = useEventStore((s) => s.date)
  const setDate = useEventStore((s) => s.setDate)
  const storeVenue = useEventStore((s) => s.venue)
  const menuItems = useEventStore((s) => s.menuItems)
  const stored = useEventStore((s) => s.card)
  const setCard = useEventStore((s) => s.setCard)

  const [tab, setTab] = useState('words')
  const [photo, setPhoto] = useState(null)

  const keep = { qty: Math.max(50, Math.ceil(guests / 3)) }
  const fnId = stored?.fnId ?? selectedFunction?.id ?? 'marriage'
  const cfg = useMemo(() => stored ?? makeDefault(fnId, keep), [stored, fnId]) // eslint-disable-line react-hooks/exhaustive-deps

  /* first visit: save the starting design; function changed elsewhere: follow it */
  useEffect(() => {
    if (!stored) setCard(makeDefault(fnId, keep))
    else if (selectedFunction && selectedFunction.id !== stored.fnId) setCard(makeDefault(selectedFunction.id, stored))
  }, [selectedFunction?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => photo && URL.revokeObjectURL(photo), [photo])

  const tpl = getTemplate(cfg.fnId)
  const pal = getPalette(cfg.palette)
  const font = getFont(cfg.font)
  const iso = date ?? SAMPLE_DATE
  const venue = venues.find((v) => v.id === storeVenue?.id) ?? null
  const c = cfg.content

  const update = (patch) => {
    const next = { ...cfg, ...patch }
    setCard({ ...next, price: cardPrice(next.order, next.qty) })
  }
  const setField = (key, val) => update({ content: { ...cfg.content, [key]: val } })

  const chooseFn = (id) => {
    if (id === cfg.fnId) return
    const fn = functions.find((f) => f.id === id)
    if (fn) setFunction(fn)
    setCard({ ...makeDefault(id, cfg), price: cardPrice(cfg.order, cfg.qty) })
  }

  const menu = useMemo(
    () => menuItems.map((m) => ({ id: m.id, name: m.name, tamil: byId?.[m.id]?.tamil })),
    [menuItems]
  )

  const names = tpl.id === 'marriage' ? `${c.name1} & ${c.name2}` : c.name1
  const where = c.address || venue?.name || 'our venue'

  const addToCalendar = () => {
    const ics = buildICS({ title: `${tpl.en}: ${names}`, iso, location: where, description: `${c.time}. ${c.family ?? ''}` })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
    a.download = 'invitation.ics'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }
  const share = () => {
    const text = `${names} invite you to the ${tpl.en} on ${fmtLong(iso)}, ${c.time}, at ${where}. Designed with Mangalam.`
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
  }

  const ctx = useMemo(
    () => ({ cfg, tpl, pal, c, lang: cfg.lang, date: iso, venue, menu, photo, onCalendar: addToCalendar, mini: false }),
    [cfg, tpl, pal, c, iso, venue, menu, photo] // eslint-disable-line react-hooks/exhaustive-deps
  )

  const pageIds = PAGE_LIBRARY.filter((p) => cfg.pages.includes(p.id)).map((p) => p.id)
  const sheets = useMemo(() => buildSheets(pageIds), [pageIds.join('|')]) // eslint-disable-line react-hooks/exhaustive-deps
  const vars = cssVars(pal, font)
  const petalColors = [pal.flower, '#f7b500', pal.accent2, '#fff6e0', pal.accent]

  const togglePage = (id) => {
    const lib = PAGE_LIBRARY.find((p) => p.id === id)
    if (lib.required) return
    update({ pages: cfg.pages.includes(id) ? cfg.pages.filter((x) => x !== id) : [...cfg.pages, id] })
  }
  const setProgram = (id, patch) => update({ program: cfg.program.map((r) => (r.id === id ? { ...r, ...patch } : r)) })
  const resetStyle = () => {
    const d = makeDefault(cfg.fnId, cfg)
    update({ palette: d.palette, font: d.font, cover: d.cover, border: d.border, toran: true, petals: true, shine: true, grain: true })
  }
  const onPhoto = (e) => {
    const f = e.target.files?.[0]
    if (f) setPhoto(URL.createObjectURL(f))
  }

  return (
    <>
      {/* ================= header ================= */}
      <section className="relative overflow-hidden bg-gradient-to-br from-maroon-dark via-maroon to-[#2a0510] text-cream">
        <div className="kolam-bg absolute inset-0 opacity-20" />
        <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-8">
          <StepperNav current={4} />
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.9 }} className="mt-8">
            <div className="font-tamil text-lg text-gold">அழைப்பிதழை வடிவமைக்கவும்</div>
            <h1 className="mt-1 font-display text-4xl text-gold md:text-6xl">Your invitation book</h1>
            <p className="mt-3 max-w-2xl text-cream/75">
              A hand-finished book for every Tamil function. Untie the thread, turn the pages, and change
              anything on the right to see it update live.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ================= design gallery ================= */}
      <section className="bg-gradient-to-b from-[#2a0510] to-[#1a0d06] pb-8 pt-8">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-4 flex items-baseline justify-between">
            <div>
              <div className="font-tamil text-sm text-gold">ஒவ்வொரு விழாவிற்கும் ஒரு வடிவமைப்பு</div>
              <h2 className="font-display text-xl text-cream">A design for every function</h2>
            </div>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-3 [scrollbar-width:thin] lg:grid lg:grid-cols-7 lg:overflow-visible">
            {templates.map((t, i) => {
              const on = cfg.fnId === t.id
              return (
                <motion.button
                  key={t.id} type="button" onClick={() => chooseFn(t.id)}
                  initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 + i * 0.06 }}
                  whileHover={{ y: -6 }}
                  className="group shrink-0 text-left"
                >
                  <div className={`overflow-hidden rounded-lg shadow-xl transition ${on ? 'ring-2 ring-gold ring-offset-2 ring-offset-[#1a0d06]' : 'opacity-80 group-hover:opacity-100'}`} style={{ width: 140 }}>
                    <MiniCover fnId={t.id} scale={140 / 420} />
                  </div>
                  <div className={`mt-2 text-sm font-semibold ${on ? 'text-gold' : 'text-cream/80'}`}>{t.short}</div>
                  <div className="font-tamil text-[11px] text-cream/50">{t.ta}</div>
                </motion.button>
              )
            })}
          </div>
        </div>
      </section>

      {/* ================= workspace ================= */}
      <section className="bg-gradient-to-b from-[#1a0d06] to-[#2a1208] pb-14">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          {/* ---- book ---- */}
          <div className="lg:sticky lg:top-20 lg:self-start">
            <div className="relative overflow-hidden rounded-3xl border border-gold/30 bg-[radial-gradient(ellipse_at_50%_30%,#5a3418,#2a1409_60%,#150a04)] px-2 pt-2 shadow-2xl shadow-black/50">
              <div className="kolam-bg pointer-events-none absolute inset-0 opacity-[0.08]" />
              <CardBook sheets={sheets} ctx={ctx} vars={vars} shine={cfg.shine} petals={cfg.petals} petalColors={petalColors} stageClass="relative" />
              <div className="pb-3 text-center text-xs text-cream/50">Drag a page corner, tap the arrows, or use ← → keys</div>
            </div>
          </div>

          {/* ---- customization ---- */}
          <div className="rounded-3xl bg-white p-5 gold-border">
            <div className="mb-4 flex items-baseline justify-between">
              <div>
                <h3 className="font-display text-lg text-maroon">{tpl.short} invitation</h3>
                <div className="font-tamil text-xs text-gold">{tpl.ta}</div>
              </div>
              <div className="text-right text-xs text-gray-500">
                {cfg.pages.length + 1} pages · {sheets.length} sheets
              </div>
            </div>

            <Seg id="tabs" value={tab} onChange={setTab} options={TABS} />

            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
                className="mt-5 space-y-5"
              >
                {tab === 'words' && (
                  <>
                    <Section title="Language">
                      <Seg id="lang" value={cfg.lang} onChange={(v) => update({ lang: v })} options={[['ta', 'தமிழ்'], ['en', 'English'], ['both', 'Both']]} />
                    </Section>
                    <Section title="Names">
                      <div className="grid gap-3 sm:grid-cols-2">
                        {tpl.fields.map((f) => (
                          <Field key={f.key} label={f.label} ph={f.ph} value={c[f.key]} onChange={(v) => setField(f.key, v)} />
                        ))}
                      </div>
                    </Section>
                    <Section title="Date & details">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Field label="Date" type="date" value={date ?? ''} onChange={(v) => setDate(v || null)} min={new Date().toISOString().slice(0, 10)} />
                        {COMMON_FIELDS.filter((f) => !f.area).slice(0, 1).map((f) => (
                          <Field key={f.key} label={f.label} ph={f.ph} value={c[f.key]} onChange={(v) => setField(f.key, v)} />
                        ))}
                      </div>
                      <div className="mt-3 grid gap-3">
                        {COMMON_FIELDS.slice(1).map((f) => (
                          <Field key={f.key} label={f.label} ph={f.ph} area={f.area} value={c[f.key]} onChange={(v) => setField(f.key, v)} />
                        ))}
                      </div>
                      {!date && <div className="mt-2 text-xs text-gray-500">No date chosen yet, so the card shows a sample date.</div>}
                      {venue && <div className="mt-2 text-xs text-gray-500">Venue pulled from your booking: <b>{venue.name}</b></div>}
                    </Section>
                  </>
                )}

                {tab === 'style' && (
                  <>
                    <Section title="Colour palette">
                      <div className="grid grid-cols-2 gap-2">
                        {palettes.map((p) => (
                          <button
                            key={p.id} type="button" onClick={() => update({ palette: p.id })}
                            className={`flex items-center gap-2 rounded-xl border p-2 text-left transition ${cfg.palette === p.id ? 'border-gold bg-gold/15 ring-1 ring-gold' : 'border-gray-200 hover:border-gold'}`}
                          >
                            <span className="flex -space-x-1">
                              {[p.cover, p.page, p.foil[1]].map((col, i) => (
                                <span key={i} className="h-5 w-5 rounded-full border border-white" style={{ background: col }} />
                              ))}
                            </span>
                            <span className="text-xs font-medium text-maroon">{p.name}</span>
                          </button>
                        ))}
                      </div>
                    </Section>
                    <Section title="Typography">
                      <div className="grid grid-cols-3 gap-2">
                        {fontPairs.map((f) => (
                          <button
                            key={f.id} type="button" onClick={() => update({ font: f.id })}
                            className={`rounded-xl border p-2 text-center transition ${cfg.font === f.id ? 'border-gold bg-gold/15 ring-1 ring-gold' : 'border-gray-200 hover:border-gold'}`}
                          >
                            <div className="text-2xl text-maroon" style={{ fontFamily: f.display }}>Aa <span style={{ fontFamily: f.tamil }}>அ</span></div>
                            <div className="text-[11px] text-gray-500">{f.name}</div>
                          </button>
                        ))}
                      </div>
                    </Section>
                    <Section title="Cover style">
                      <Seg id="cover" value={cfg.cover} onChange={(v) => update({ cover: v })} options={coverStyles.map((s) => [s.id, s.name])} />
                    </Section>
                    <Section title="Page border">
                      <Seg id="border" value={cfg.border} onChange={(v) => update({ border: v })} options={borders.map((s) => [s.id, s.name])} />
                    </Section>
                    <Section title="Finishing">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <Switch on={cfg.toran} onClick={() => update({ toran: !cfg.toran })} label="Toran on cover" />
                        <Switch on={cfg.petals} onClick={() => update({ petals: !cfg.petals })} label="Falling petals" />
                        <Switch on={cfg.shine} onClick={() => update({ shine: !cfg.shine })} label="Foil shimmer" />
                        <Switch on={cfg.grain} onClick={() => update({ grain: !cfg.grain })} label="Paper texture" />
                      </div>
                    </Section>
                    <Section title="Photo">
                      <div className="flex items-center gap-3">
                        <label className="flex cursor-pointer items-center gap-2 rounded-full border border-gold bg-gold/10 px-4 py-2 text-sm font-semibold text-maroon transition hover:bg-gold/25">
                          <ImagePlus size={16} /> {photo ? 'Change photo' : 'Add a photo'}
                          <input type="file" accept="image/*" onChange={onPhoto} className="hidden" />
                        </label>
                        {photo && (
                          <button type="button" onClick={() => setPhoto(null)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-maroon">
                            <Trash2 size={13} /> Remove
                          </button>
                        )}
                      </div>
                      <div className="mt-2 text-xs text-gray-500">Shown in an arch frame on the honouree page. It stays on your device.</div>
                    </Section>
                    <button type="button" onClick={resetStyle} className="flex items-center gap-2 text-sm text-maroon/70 hover:text-maroon">
                      <RotateCcw size={14} /> Reset style to this function's design
                    </button>
                  </>
                )}

                {tab === 'pages' && (
                  <>
                    <Section title="Pages in the book">
                      <div className="space-y-2">
                        {PAGE_LIBRARY.map((p) => {
                          const on = cfg.pages.includes(p.id)
                          return (
                            <button
                              key={p.id} type="button" onClick={() => togglePage(p.id)} disabled={p.required}
                              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition ${on ? 'border-gold bg-gold/10' : 'border-gray-200 text-gray-400'} ${p.required ? 'cursor-default' : 'hover:border-gold'}`}
                            >
                              <span><span className="font-medium text-maroon">{p.name}</span> <span className="font-tamil text-xs text-gold">{p.ta}</span></span>
                              <span className="text-xs">{p.required ? 'Always on' : on ? <Check size={16} className="text-leaf" /> : 'Off'}</span>
                            </button>
                          )
                        })}
                      </div>
                    </Section>
                    <Section title="Programme">
                      <div className="space-y-2">
                        {cfg.program.map((r) => (
                          <div key={r.id} className="flex items-center gap-2">
                            <button type="button" onClick={() => setProgram(r.id, { on: !r.on })} className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${r.on ? 'border-gold bg-gold text-maroon-dark' : 'border-gray-300 text-transparent'}`}>
                              <Check size={14} />
                            </button>
                            <div className={`min-w-0 flex-1 truncate text-sm ${r.on ? 'text-maroon' : 'text-gray-400'}`}>{r.en}</div>
                            <input value={r.time} onChange={(e) => setProgram(r.id, { time: e.target.value })} className="w-24 rounded-lg border border-gold/50 px-2 py-1 text-sm text-maroon outline-none focus:border-gold" />
                          </div>
                        ))}
                      </div>
                    </Section>
                  </>
                )}

                {tab === 'order' && (
                  <>
                    <Section title="How will you send it?">
                      <div className="space-y-2">
                        {ORDERS.map((o) => (
                          <button
                            key={o.id} type="button" onClick={() => update({ order: o.id })}
                            className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition ${cfg.order === o.id ? 'border-gold bg-gold/15 ring-1 ring-gold' : 'border-gray-200 hover:border-gold'}`}
                          >
                            <span>
                              <span className="block text-sm font-semibold text-maroon">{o.name} <span className="font-tamil text-xs text-gold">{o.tamil}</span></span>
                              <span className="block text-xs text-gray-500">{o.note}</span>
                            </span>
                            <span className="shrink-0 text-sm font-semibold text-maroon">{o.per ? fmt(o.per) : 'Free'}</span>
                          </button>
                        ))}
                      </div>
                    </Section>
                    {cfg.order !== 'digital' && (
                      <Section title="How many cards?">
                        <div className="flex items-center gap-3">
                          <button type="button" onClick={() => update({ qty: Math.max(10, cfg.qty - 10) })} className="flex h-9 w-9 items-center justify-center rounded-full border border-gold text-maroon hover:bg-gold/20"><Minus size={16} /></button>
                          <div className="w-16 text-center font-display text-xl text-maroon">{cfg.qty}</div>
                          <button type="button" onClick={() => update({ qty: cfg.qty + 10 })} className="flex h-9 w-9 items-center justify-center rounded-full border border-gold text-maroon hover:bg-gold/20"><Plus size={16} /></button>
                          <span className="text-xs text-gray-500">about one per family ({guests} guests)</span>
                        </div>
                      </Section>
                    )}
                    <div className="rounded-2xl bg-maroon-dark p-5 text-cream">
                      <div className="text-xs text-cream/60">Invitation cost</div>
                      <div className="font-display text-4xl text-turmeric"><AnimatedNumber value={cfg.price ?? 0} /></div>
                      <div className="mt-1 text-xs text-cream/50">{cfg.order === 'digital' ? 'Digital cards are free.' : `${cfg.qty} × ${fmt(ORDERS.find((o) => o.id === cfg.order).per)}`} Added to your budget.</div>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <button type="button" onClick={addToCalendar} className="flex items-center justify-center gap-2 rounded-full border border-gold py-2.5 text-sm font-semibold text-maroon transition hover:bg-gold/20">
                        <CalendarPlus size={16} /> Add to calendar
                      </button>
                      <button type="button" onClick={share} className="flex items-center justify-center gap-2 rounded-full border border-gold py-2.5 text-sm font-semibold text-maroon transition hover:bg-gold/20">
                        <Share2 size={16} /> Share on WhatsApp
                      </button>
                    </div>
                    <Link to="/services" className="flex items-center justify-center gap-2 rounded-full bg-gold py-3 font-semibold text-maroon-dark transition hover:scale-[1.02]">
                      Save invitation & continue to Services <ArrowRight size={18} />
                    </Link>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      <Footer />
    </>
  )
}