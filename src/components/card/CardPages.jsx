import { createContext, useContext, useEffect } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import {
  Balloons, Bangles, Bell, Confetti, Cradle, Divider, Diya, FoilGrad, Frame, Kalasam,
  Kolam, Lotus, Mandala, MaskArt,
} from './CardArt'
import { dateParts, daysUntil, fitSize, rsvpBy, T } from '../../data/cards'

export const CardCtx = createContext(null)
const useCard = () => useContext(CardCtx)
const useOn = (id) => {
  const { active } = useCard()
  return active ? active.has(id) : true
}

/* ---------- language helper ---------- */
function Bi({ ta, en, taCls = '', enCls = '', className = '', gap = 'mt-1' }) {
  const { lang } = useCard()
  return (
    <div className={className}>
      {lang !== 'en' && <div className={`f-tamil ${taCls}`}>{ta}</div>}
      {lang !== 'ta' && <div className={`f-body ${enCls} ${lang === 'both' ? gap : ''}`}>{en}</div>}
    </div>
  )
}

const SOFT = { color: 'var(--c-soft)' }

/* ---------- page shell ---------- */
function PageShell({ side, children, pad = 'px-11 pt-12 pb-10', mark = true, justify = 'justify-start' }) {
  const { cfg } = useCard()
  return (
    <div
      className={`relative h-full w-full overflow-hidden ${cfg.grain ? 'grain' : ''}`}
      style={{ background: 'linear-gradient(160deg, var(--c-page), var(--c-page2))', color: 'var(--c-ink)' }}
    >
      {mark && (
        <Mandala size={540} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ opacity: 0.07 }} />
      )}
      <Frame kind={cfg.border} />
      <div className={`relative z-10 flex h-full flex-col items-center ${justify} ${pad}`}>{children}</div>
      <div
        className="pointer-events-none absolute inset-y-0 z-30 w-12"
        style={{
          [side === 'right' ? 'left' : 'right']: 0,
          background: `linear-gradient(to ${side === 'right' ? 'right' : 'left'}, rgba(60,30,10,0.26), transparent)`,
        }}
      />
    </div>
  )
}

/* ---------- art picker ---------- */
function Art({ kind, h = 180 }) {
  if (kind === 'ganesha') return <MaskArt kind="ganesha" height={h} />
  if (kind === 'vel') return <MaskArt kind="vel" height={h * 0.82} />
  if (kind === 'bangles') return <Bangles size={h * 1.4} />
  if (kind === 'lotus') return <Lotus size={h * 1.25} />
  if (kind === 'cradle') return <Cradle size={h * 1.1} />
  if (kind === 'kalasam') return <Kalasam size={h * 0.85} />
  if (kind === 'balloons') return <Balloons size={h * 0.95} />
  return null
}

/* ================= COVER ================= */
function Thread({ tied }) {
  return (
    <svg viewBox="0 0 420 600" width={420} height={600} className="pointer-events-none absolute inset-0 z-30">
      <motion.g animate={{ x: tied ? 0 : 540, opacity: tied ? 1 : 0 }} transition={{ duration: 0.95, ease: [0.65, 0, 0.35, 1] }}>
        <path d="M-14 497 C 90 509 330 509 434 497" stroke="#3a1a04" strokeOpacity="0.35" strokeWidth="7" fill="none" />
        <path d="M-14 494 C 90 506 330 506 434 494" stroke="#f3d77a" strokeWidth="5" fill="none" />
        <path d="M-14 494 C 90 506 330 506 434 494" stroke="#c98f00" strokeWidth="5" strokeDasharray="2 5" fill="none" />
      </motion.g>
      <motion.g animate={{ y: tied ? 0 : 180, opacity: tied ? 1 : 0 }} transition={{ duration: 0.8, ease: [0.55, 0, 1, 0.45] }}>
        {[-34, 0, 34].map((a) => (
          <path key={a} d="M0 0 C 9 -10 9 -30 0 -40 C -9 -30 -9 -10 0 0Z" transform={`translate(300 504) rotate(${a + 180})`} fill={a ? '#2d7a36' : '#1f6b3a'} stroke="#0f4a22" strokeWidth="0.6" />
        ))}
        <circle cx="300" cy="504" r="8" fill="#f2b705" stroke="#8a5f00" strokeWidth="1.2" />
        <circle cx="297" cy="501" r="2.5" fill="#fff6c4" />
        <line x1="296" y1="510" x2="293" y2="534" stroke="#d9a62e" strokeWidth="1.6" />
        <line x1="304" y1="510" x2="307" y2="534" stroke="#d9a62e" strokeWidth="1.6" />
        <g className="swing" transform="translate(300 530)">
          <path d="M-11 24 C -11 14 -8 4 0 2 C 8 4 11 14 11 24 Z" fill="#e0b13a" stroke="#8a5f00" strokeWidth="0.8" />
          <rect x="-13" y="22" width="26" height="4.5" rx="2.2" fill="#f3d77a" stroke="#8a5f00" strokeWidth="0.6" />
          <circle cx="0" cy="31" r="3.4" fill="#f3d77a" stroke="#8a5f00" strokeWidth="0.6" />
        </g>
      </motion.g>
    </svg>
  )
}

export function Cover() {
  const { cfg, tpl, c, date, tied, mini, lang } = useCard()
  const dp = dateParts(date)
  const isWed = tpl.id === 'marriage'
  const nameText = isWed ? `${c.name1} & ${c.name2}` : c.name1
  const fs = fitSize(nameText, 48, 26)
  const sizes = { ganesha: 176, vel: 168, bangles: 168, lotus: 150, cradle: 170, kalasam: 190, balloons: 190 }
  const dateText = `${dp.day} ${dp.monthEn.toUpperCase()} ${dp.year}`

  return (
    <div
      className={`relative h-full w-full overflow-hidden ${cfg.grain ? 'grain' : ''}`}
      style={{ background: 'radial-gradient(120% 90% at 28% 12%, color-mix(in srgb, var(--c-cover) 80%, white), var(--c-cover) 48%, var(--c-cover2))' }}
    >
      <div className="pointer-events-none absolute inset-0" style={{ background: 'linear-gradient(115deg, transparent 28%, rgba(255,255,255,0.1) 46%, transparent 62%)' }} />

      {cfg.cover === 'kolam' && (
        <Kolam size={620} draw={false} sw={1.1} className="absolute left-1/2 top-[250px] -translate-x-1/2 -translate-y-1/2" style={{ color: 'var(--foil-b)', opacity: 0.3 }} />
      )}
      {cfg.cover !== 'kolam' && (
        <Mandala size={340} className="kolam-spin absolute left-1/2 top-[268px] -translate-x-1/2 -translate-y-1/2" style={{ color: 'var(--foil-b)', opacity: 0.2 }} />
      )}

      <Frame kind="foil" inset={16} color="var(--foil-b)" />

      {cfg.cover === 'arch' && (
        <div
          className="absolute"
          style={{ left: 78, right: 78, top: 150, height: 232, borderRadius: '999px 999px 14px 14px', border: '1.5px solid var(--foil-b)', background: 'rgba(255,255,255,0.07)', boxShadow: 'inset 0 0 40px rgba(0,0,0,0.18)' }}
        />
      )}

      {/* toran */}
      {cfg.toran && (
        <motion.img
          src="/images/toran.webp" alt=""
          className="pointer-events-none absolute z-20 select-none"
          style={{ left: -6, top: -2, width: 432, transformOrigin: '50% 0%', filter: 'drop-shadow(0 8px 8px rgba(0,0,0,0.4))' }}
          animate={mini ? undefined : { skewX: [0, 0.9, -0.9, 0.9, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* title */}
      <div className="absolute inset-x-0 z-10 text-center" style={{ top: cfg.toran ? 118 : 56 }}>
        <div className="f-display foil text-[10.5px] uppercase tracking-[0.34em]">{tpl.en}</div>
        {lang !== 'en' && <div className="f-tamil foil mt-1 text-[23px] leading-tight">{tpl.ta}</div>}
      </div>

      {/* art */}
      <div className="absolute inset-x-0 z-10 flex items-center justify-center" style={{ top: 168, height: 196 }}>
        <Art kind={tpl.art} h={sizes[tpl.art]} />
      </div>
      {tpl.art === 'balloons' && (
        <Confetti className="pointer-events-none absolute inset-0" colors={['#f2b705', '#e0245e', '#00a6a6', '#8e5bd6', '#fff']} seed={3} />
      )}

      {/* names + date */}
      <div className="absolute inset-x-6 z-10 text-center" style={{ top: 372 }}>
        <div className="f-script foil leading-[1.1]" style={{ fontSize: fs }}>
          {isWed ? (
            <>
              {c.name1} <span style={{ fontSize: fs * 0.62 }}>&</span> {c.name2}
            </>
          ) : (
            c.name1
          )}
        </div>
        <div className="f-display foil mt-3 text-[12.5px] uppercase tracking-[0.3em]">{dateText}</div>
      </div>

      <div className="absolute inset-x-0 z-10 flex justify-center" style={{ bottom: 34 }}>
        <Divider w={150} className="opacity-80" />
      </div>

      {!mini && <Thread tied={tied} />}
      {!mini && tied && (
        <div className="hint-pulse absolute inset-x-0 z-30 text-center" style={{ bottom: 56 }}>
          <span className="f-display foil text-[10px] uppercase tracking-[0.32em]">Tap the thread to open</span>
        </div>
      )}
    </div>
  )
}

/* ================= BLESSING (inside cover, left) ================= */
export function BlessingPage() {
  const { tpl } = useCard()
  const on = useOn('blessing')
  const b = tpl.blessing
  return (
    <PageShell side="left" justify="justify-center">
      <motion.div
        className="f-tamil foil leading-none"
        style={{ fontSize: 74 }}
        initial={{ clipPath: 'inset(0 0 100% 0)' }}
        animate={{ clipPath: on ? 'inset(0 0 0% 0)' : 'inset(0 0 100% 0)' }}
        transition={{ duration: 1.3, delay: 0.5, ease: 'easeInOut' }}
      >
        உ
      </motion.div>
      <motion.div
        className="mt-5 flex min-h-[210px] items-center justify-center"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: on ? 1 : 0, scale: on ? 1 : 0.92 }}
        transition={{ duration: 1, delay: 0.9 }}
      >
        <Art kind={b.art} h={b.art === 'ganesha' ? 200 : 170} />
      </motion.div>
      <Divider className="mt-5" />
      <Bi
        className="mt-5 text-center"
        ta={b.ta} en={b.en}
        taCls="foil text-[27px] leading-tight" enCls="text-[16px] italic" gap="mt-2"
      />
    </PageShell>
  )
}

/* ================= INVITE (right) ================= */
function NameBlock({ label, tl, name, host, rel, size }) {
  return (
    <div className="text-center">
      <Bi ta={tl} en={label} taCls="text-[12px]" enCls="text-[10px] uppercase tracking-[0.3em]" className="opacity-70" gap="mt-0" />
      <div className="f-script foil leading-[1.15]" style={{ fontSize: size }}>{name}</div>
      {rel && host && (
        <Bi ta={`${host} ${rel.ta}`} en={`${rel.en} ${host}`} taCls="text-[12.5px]" enCls="text-[13px]" gap="mt-0" className="px-2" />
      )}
    </div>
  )
}

export function InvitePage() {
  const { tpl, c, lang } = useCard()
  const isWed = tpl.id === 'marriage'
  const rels = tpl.relations
  return (
    <PageShell side="right" pad="px-11 pt-11 pb-9">
      <Bi ta={tpl.ta} en={tpl.en} taCls="foil text-[19px]" enCls="foil f-display text-[10px] uppercase tracking-[0.32em]" className="text-center" />
      <Divider className="mt-3" />

      <Bi
        className="mt-4 text-center"
        ta={tpl.invite.ta} en={tpl.invite.en}
        taCls={`${lang === 'both' ? 'text-[13px] leading-[1.8]' : 'text-[15.5px] leading-[1.95]'}`}
        enCls={`italic ${lang === 'both' ? 'text-[14px] leading-[1.45]' : 'text-[18px] leading-[1.6]'}`}
        gap="mt-2"
      />

      <div className="mt-auto flex w-full flex-col items-center gap-3">
        {isWed ? (
          <>
            <NameBlock label={rels[0].label} tl={rels[0].tl} name={c.name1} host={c.host1} rel={rels[0]} size={fitSize(c.name1, 40, 26, 10)} />
            <div className="f-script foil text-[26px] leading-none">&</div>
            <NameBlock label={rels[1].label} tl={rels[1].tl} name={c.name2} host={c.host2} rel={rels[1]} size={fitSize(c.name2, 40, 26, 10)} />
          </>
        ) : (
          <>
            <NameBlock label={rels[0]?.label ?? 'With love'} tl={rels[0]?.tl ?? 'அன்புடன்'} name={c.name1} host={c.host1} rel={rels[0]} size={fitSize(c.name1, 50, 28, 12)} />
            {!rels[0] && c.host1 && (
              <Bi ta={`அன்புடன், ${c.host1}`} en={`With love, ${c.host1}`} taCls="text-[13px]" enCls="text-[14px]" gap="mt-0" className="text-center" />
            )}
          </>
        )}
        {c.extra && <div className="f-body mt-1 text-center text-[14px] italic" style={SOFT}>{c.extra}</div>}
      </div>
    </PageShell>
  )
}

/* ================= HONOREE (left) ================= */
function ArchPhoto({ src, w = 196, h = 252 }) {
  return (
    <div style={{ width: w, height: h, borderRadius: `${w / 2}px ${w / 2}px 14px 14px`, padding: 5, background: 'linear-gradient(145deg, var(--foil-c), var(--foil-b), var(--foil-a))', boxShadow: '0 12px 28px rgba(0,0,0,0.28)' }}>
      <div style={{ width: '100%', height: '100%', borderRadius: `${w / 2 - 5}px ${w / 2 - 5}px 10px 10px`, overflow: 'hidden' }}>
        <img src={src} alt="" className="h-full w-full object-cover" />
      </div>
    </div>
  )
}

export function HonoreePage() {
  const { tpl, c, photo } = useCard()
  const on = useOn('honoree')
  const isWed = tpl.id === 'marriage'
  const initial = (s) => (s || '').trim().charAt(0).toUpperCase()
  const nameText = isWed ? `${c.name1} & ${c.name2}` : c.name1

  let art
  if (photo) {
    art = <ArchPhoto src={photo} />
  } else {
    art = (
      <div className="relative flex items-center justify-center" style={{ width: 280, height: 280 }}>
        <Kolam size={280} draw={on} delay={0.4} className="absolute inset-0" />
        <div className="relative z-10 flex items-center justify-center">
          {tpl.honoree === 'monogram' && (
            <div className="f-script foil leading-none" style={{ fontSize: isWed ? 64 : 112 }}>
              {isWed ? `${initial(c.name1)}\u2009&\u2009${initial(c.name2)}` : initial(c.name1)}
            </div>
          )}
          {tpl.honoree === 'lotus' && <div className="mt-6"><Lotus size={170} /></div>}
          {tpl.honoree === 'kalasam' && <Kalasam size={118} />}
          {tpl.honoree === 'age' && (
            <div className="text-center">
              <div className="f-display foil leading-none" style={{ fontSize: 108, fontWeight: 700 }}>{c.age || '5'}</div>
              <Bi ta="வயது" en="years of joy" taCls="text-[13px]" enCls="text-[11px] uppercase tracking-[0.3em]" gap="mt-0" />
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <PageShell side="left" justify="justify-center">
      {tpl.honoree === 'age' && (
        <Confetti className="pointer-events-none absolute inset-0 z-0" colors={['#f2b705', '#e0245e', '#00a6a6', '#8e5bd6']} seed={7} count={34} />
      )}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: on ? 1 : 0, y: on ? 0 : 20 }}
        transition={{ duration: 0.8, delay: 0.3 }} className="flex flex-col items-center"
      >
        {art}
        <div className="f-script foil mt-3 text-center leading-[1.1]" style={{ fontSize: fitSize(nameText, 46, 26, 12) }}>{nameText}</div>
        <Divider className="mt-3" />
        <Bi ta={tpl.tagline.ta} en={tpl.tagline.en} taCls="text-[15px]" enCls="text-[16px] italic" className="mt-3 text-center" gap="mt-1" />
      </motion.div>
    </PageShell>
  )
}

/* ================= WHEN (right) ================= */
function CountUp({ to, run }) {
  const mv = useMotionValue(0)
  const text = useTransform(mv, (v) => Math.round(v))
  useEffect(() => {
    const ctl = animate(mv, run ? to : 0, { duration: run ? 1.6 : 0.2, delay: run ? 0.8 : 0, ease: 'easeOut' })
    return () => ctl.stop()
  }, [to, run, mv])
  return <motion.span>{text}</motion.span>
}

export function WhenPage() {
  const { tpl, c, date } = useCard()
  const on = useOn('when')
  const dp = dateParts(date)
  const days = daysUntil(date)
  return (
    <PageShell side="right" justify="justify-center">
      <Bi ta={T.date.ta} en={T.date.en} taCls="foil text-[16px]" enCls="foil f-display text-[10px] uppercase tracking-[0.34em]" className="text-center" gap="mt-0" />
      <div className="relative mt-3 flex items-center justify-center" style={{ width: 270, height: 270 }}>
        <Kolam size={270} draw={on} delay={0.3} className="absolute inset-0" />
        <div className="relative z-10 text-center">
          <div className="f-display foil leading-none" style={{ fontSize: 96, fontWeight: 700 }}>{dp.day}</div>
          <Bi ta={dp.monthTa} en={`${dp.monthEn} ${dp.year}`} taCls="text-[17px]" enCls="f-display text-[12px] uppercase tracking-[0.24em]" gap="mt-1" className="mt-1" />
        </div>
      </div>
      <Bi ta={dp.weekTa} en={dp.weekEn} taCls="text-[15px]" enCls="text-[19px] italic" className="mt-3 text-center" gap="mt-0" />
      <Divider className="mt-4" />
      <div className="mt-4 flex items-center gap-3">
        <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="var(--c-accent)" strokeWidth="1.5">
          <circle cx="13" cy="13" r="11" /><path d="M13 6 V13 L18 16" strokeLinecap="round" />
        </svg>
        <div className="text-left">
          <Bi ta={tpl.event.ta} en={tpl.event.en} taCls="text-[13px]" enCls="text-[11px] uppercase tracking-[0.22em]" gap="mt-0" className="opacity-70" />
          <div className="f-display foil text-[19px] tracking-wide">{c.time}</div>
        </div>
      </div>
      {days >= 0 && (
        <div className="mt-5 rounded-full px-5 py-2 text-center" style={{ border: '1px solid var(--c-accent)', background: 'color-mix(in srgb, var(--c-accent) 10%, transparent)' }}>
          <span className="f-display foil text-[22px]"><CountUp to={days} run={on} /></span>
          <span className="f-body ml-2 text-[14px] italic" style={SOFT}>{T.togo.en}</span>
        </div>
      )}
    </PageShell>
  )
}

/* ================= PROGRAMME (left) ================= */
export function ProgramPage() {
  const { cfg } = useCard()
  const rows = cfg.program.filter((r) => r.on)
  return (
    <PageShell side="left" justify="justify-center">
      <Bi ta={T.program.ta} en={T.program.en} taCls="foil text-[24px]" enCls="foil f-display text-[11px] uppercase tracking-[0.34em]" className="text-center" />
      <Divider className="mt-3" />
      <div className="relative mt-6 w-full">
        <div className="absolute bottom-4 top-4 w-px" style={{ left: 114, background: 'var(--c-accent)', opacity: 0.5 }} />
        {rows.map((r, i) => (
          <motion.div
            key={r.id}
            className="grid items-center py-[9px]" style={{ gridTemplateColumns: '98px 32px 1fr' }}
            initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.08 }}
          >
            <div className="f-display foil text-right text-[14px] tracking-wide">{r.time}</div>
            <div className="relative z-10 flex justify-center" style={{ background: 'transparent' }}><Diya size={24} /></div>
            <Bi ta={r.ta} en={r.en} taCls="text-[15px] leading-tight" enCls="text-[13.5px] italic" gap="mt-0" className="pl-2" />
          </motion.div>
        ))}
        {rows.length === 0 && <div className="text-center text-[14px]" style={SOFT}>Switch on programme rows in the Pages tab.</div>}
      </div>
    </PageShell>
  )
}

/* ================= VENUE (right) ================= */
function MapCard() {
  return (
    <svg viewBox="0 0 320 168" width="100%" className="overflow-hidden rounded-xl" style={{ border: '1px solid var(--c-accent)', background: 'color-mix(in srgb, var(--c-page2) 80%, white)' }}>
      <path d="M-10 128 C 70 96 120 150 190 110 S 300 70 340 90" fill="none" stroke="#7fb2d6" strokeWidth="16" strokeOpacity="0.45" />
      {[[22, 18], [70, 30], [250, 22], [270, 120], [30, 90], [200, 140]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width={30 + (i % 3) * 8} height={18 + (i % 2) * 8} rx="3" fill="var(--c-accent)" opacity="0.12" />
      ))}
      <path d="M0 60 H320 M0 0 L320 168" stroke="var(--c-accent)" strokeOpacity="0.35" strokeWidth="5" fill="none" />
      <path d="M150 0 C 140 60 180 100 160 168" stroke="var(--c-accent)" strokeOpacity="0.35" strokeWidth="5" fill="none" />
      <path d="M0 60 H320 M0 0 L320 168" stroke="#fff" strokeOpacity="0.7" strokeWidth="1" strokeDasharray="6 6" fill="none" />
      <circle cx="168" cy="72" r="20" fill="var(--c-accent2)" opacity="0.18">
        <animate attributeName="r" values="12;26;12" dur="2.4s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.35;0;0.35" dur="2.4s" repeatCount="indefinite" />
      </circle>
      <path d="M168 88 C 156 72 152 66 152 58 A16 16 0 1 1 184 58 C 184 66 180 72 168 88Z" style={{ fill: 'var(--c-accent2)' }} />
      <circle cx="168" cy="58" r="6" fill="#fff" />
    </svg>
  )
}

export function VenuePage() {
  const { c, venue } = useCard()
  const addr = c.address || (venue ? `${venue.area}, ${venue.city}` : 'Venue details will be added here')
  const chips = venue
    ? [venue.ac && 'Air-conditioned', venue.parking && 'Parking', venue.rooms > 0 && `${venue.rooms} guest rooms`, venue.generator && 'Power backup'].filter(Boolean)
    : []
  return (
    <PageShell side="right" justify="justify-center">
      <Bi ta={T.venue.ta} en={T.venue.en} taCls="foil text-[24px]" enCls="foil f-display text-[11px] uppercase tracking-[0.34em]" className="text-center" />
      <Divider className="mt-3" />
      <div className="mt-5 text-center">
        <div className="f-display text-[22px] font-semibold leading-tight">{venue?.name ?? 'Your chosen venue'}</div>
        {venue?.tamil && <div className="f-tamil mt-1 text-[15px]" style={SOFT}>{venue.tamil}</div>}
        <div className="f-body mt-2 text-[16px] italic" style={SOFT}>{addr}</div>
      </div>
      <div className="mt-5 w-full"><MapCard /></div>
      {chips.length > 0 && (
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {chips.map((t) => (
            <span key={t} className="f-body rounded-full px-3 py-1 text-[13px]" style={{ border: '1px solid var(--c-accent)', background: 'color-mix(in srgb, var(--c-accent) 8%, transparent)' }}>{t}</span>
          ))}
        </div>
      )}
    </PageShell>
  )
}

/* ================= MENU (left) ================= */
const SAMPLE_MENU = [
  { id: 's1', name: 'Steamed rice', tamil: 'சாதம்' }, { id: 's2', name: 'Sambar', tamil: 'சாம்பார்' },
  { id: 's3', name: 'Rasam', tamil: 'ரசம்' }, { id: 's4', name: 'Poriyal', tamil: 'பொரியல்' },
  { id: 's5', name: 'Appalam', tamil: 'அப்பளம்' }, { id: 's6', name: 'Payasam', tamil: 'பாயசம்' },
]

export function MenuPage() {
  const { menu } = useCard()
  const items = menu.length ? menu : SAMPLE_MENU
  const small = items.length > 10
  return (
    <PageShell side="left" justify="justify-center">
      <svg width="86" height="34" viewBox="0 0 86 34" aria-hidden>
        <path d="M2 17 C 20 -2 66 -2 84 17 C 66 36 20 36 2 17Z" fill="#2d7a36" opacity="0.9" />
        <path d="M4 17 H82" stroke="#bfe2a0" strokeWidth="1.2" />
      </svg>
      <Bi ta={T.feast.ta} en={T.feast.en} taCls="foil text-[26px]" enCls="foil f-display text-[11px] uppercase tracking-[0.34em]" className="mt-2 text-center" />
      <Divider className="mt-3" />
      <div className="mt-5 grid w-full grid-cols-2 gap-x-6 gap-y-2">
        {items.map((d) => (
          <div key={d.id} className="flex items-start gap-2">
            <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rotate-45" style={{ background: 'var(--c-accent)' }} />
            <div className="leading-tight">
              <div className={`f-tamil ${small ? 'text-[13px]' : 'text-[15px]'}`}>{d.tamil || d.name}</div>
              <div className={`f-body italic ${small ? 'text-[12.5px]' : 'text-[14px]'}`} style={SOFT}>{d.name}</div>
            </div>
          </div>
        ))}
      </div>
      {!menu.length && <div className="f-body mt-5 text-center text-[13px] italic" style={SOFT}>Sample menu. Your Food choices appear here.</div>}
    </PageShell>
  )
}

/* ================= RSVP (right) ================= */
export function RsvpPage() {
  const { c, date } = useCard()
  return (
    <PageShell side="right" justify="justify-center">
      <Bi ta={T.rsvp.ta} en={T.rsvp.en} taCls="foil text-[22px] leading-snug" enCls="foil f-display text-[11px] uppercase tracking-[0.3em]" className="text-center" />
      <Divider className="mt-3" />
      <div className="mt-6 text-center">
        <div className="f-body text-[16px] italic" style={SOFT}>{c.rsvpName}</div>
        <div className="f-display foil mt-2 text-[30px] font-semibold tracking-wide">{c.rsvpPhone}</div>
        <div className="f-body mt-2 text-[14px]" style={SOFT}>Kindly reply by {rsvpBy(date)}</div>
      </div>
      <div className="mt-7 flex items-end gap-5">
        <Diya size={30} /><Diya size={38} /><Diya size={30} />
      </div>
      <Bi ta={T.joy.ta} en={T.joy.en} taCls="text-[15px]" enCls="text-[17px] italic" className="mt-7 text-center" gap="mt-1" />
    </PageShell>
  )
}

/* ================= THANKS (left) ================= */
export function ThanksPage() {
  const { c, onCalendar, mini } = useCard()
  return (
    <PageShell side="left" justify="justify-center">
      <div className="f-tamil foil leading-none" style={{ fontSize: 78 }}>{T.thanks.ta}</div>
      <div className="f-script foil mt-1 text-[44px] leading-none">{T.thanks.en}</div>
      <Divider className="mt-5" />
      <Bi ta={T.compliments.ta} en={T.compliments.en} taCls="text-[14px]" enCls="text-[15px] italic" className="mt-5 text-center" gap="mt-0" />
      <div className="f-display foil mt-2 text-center text-[19px]">{c.family}</div>
      <div className="mt-5"><Lotus size={150} /></div>
      {!mini && onCalendar && (
        <button
          type="button" data-nodrag onClick={onCalendar}
          className="f-body mt-5 rounded-full px-5 py-2 text-[13px] font-semibold"
          style={{ border: '1px solid var(--c-accent)', color: 'var(--c-ink)', background: 'color-mix(in srgb, var(--c-accent) 12%, transparent)' }}
        >
          Add to calendar
        </button>
      )}
    </PageShell>
  )
}

/* ================= fillers ================= */
export function OrnamentPage({ side = 'left' }) {
  return (
    <PageShell side={side} justify="justify-center" mark={false}>
      <div className="relative flex items-center justify-center" style={{ width: 300, height: 300 }}>
        <Kolam size={300} draw sw={1.2} className="absolute inset-0" />
        <div className="f-tamil foil text-[34px]">மங்களம்</div>
      </div>
    </PageShell>
  )
}

export function BackCover() {
  const { cfg } = useCard()
  return (
    <div
      className={`relative h-full w-full overflow-hidden ${cfg.grain ? 'grain' : ''}`}
      style={{ background: 'radial-gradient(120% 90% at 70% 20%, color-mix(in srgb, var(--c-cover) 80%, white), var(--c-cover) 50%, var(--c-cover2))' }}
    >
      <Frame kind="foil" inset={16} color="var(--foil-b)" />
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <Mandala size={260} style={{ color: 'var(--foil-b)', opacity: 0.45 }} />
        <div className="f-tamil foil absolute text-[30px]">மங்களம்</div>
      </div>
    </div>
  )
}

export const FACES = {
  cover: Cover, blessing: BlessingPage, invite: InvitePage, honoree: HonoreePage, when: WhenPage,
  program: ProgramPage, venue: VenuePage, menu: MenuPage, rsvp: RsvpPage, thanks: ThanksPage, ornament: OrnamentPage,
}

/* the foil gradient needs one global definition for SVG fills inside the book */
export function FoilDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <defs><FoilGrad id="foil-global" /></defs>
    </svg>
  )
}