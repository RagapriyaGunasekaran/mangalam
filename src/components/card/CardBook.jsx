import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  animate, motion, motionValue, useMotionValue, useSpring, useTransform,
} from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { BackCover, CardCtx, FACES } from './CardPages'
import { PetalBurst } from './CardArt'

const PW = 420
const PH = 600
const EASE = [0.645, 0.045, 0.355, 1]
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

function Face({ id, side }) {
  const C = FACES[id] ?? FACES.ornament
  return <C side={side} />
}

function Sheet({ rv, z, front, back }) {
  const shadeF = useTransform(rv, [0, -90], [0, 0.55])
  const shadeB = useTransform(rv, [-90, -180], [0.55, 0])
  return (
    <motion.div
      className="absolute top-0"
      style={{ left: PW, width: PW, height: PH, zIndex: z, rotateY: rv, transformOrigin: '0% 50%', transformStyle: 'preserve-3d', willChange: 'transform' }}
    >
      <div className="book-face absolute inset-0">
        {front}
        <motion.div
          className="pointer-events-none absolute inset-0 z-40"
          style={{ opacity: shadeF, background: 'linear-gradient(to right, rgba(20,8,0,0.9), rgba(20,8,0,0.25))' }}
        />
      </div>
      <div className="book-face absolute inset-0" style={{ transform: 'rotateY(180deg)' }}>
        {back}
        <motion.div
          className="pointer-events-none absolute inset-0 z-40"
          style={{ opacity: shadeB, background: 'linear-gradient(to left, rgba(20,8,0,0.9), rgba(20,8,0,0.25))' }}
        />
      </div>
    </motion.div>
  )
}

export default function CardBook({ sheets, ctx, vars, shine, petals, petalColors, stageClass = '' }) {
  const N = sheets.length
  const [page, setPage] = useState(0)
  const [turning, setTurning] = useState(null)
  const [untied, setUntied] = useState(false)
  const [burst, setBurst] = useState(0)
  const [k, setK] = useState(0.8)

  const pageRef = useRef(0)
  const opening = useRef(false)
  const drag = useRef(null)
  const wrapRef = useRef(null)
  const bookRef = useRef(null)

  const rv = useMemo(() => sheets.map(() => motionValue(0)), [N]) // eslint-disable-line react-hooks/exhaustive-deps

  const setP = (p) => {
    pageRef.current = p
    setPage(p)
  }

  /* keep sheet angles right when the page list changes */
  useEffect(() => {
    const p = Math.min(pageRef.current, N)
    setP(p)
    rv.forEach((m, i) => m.set(i < p ? -180 : 0))
  }, [rv]) // eslint-disable-line react-hooks/exhaustive-deps

  /* fit the book to its container */
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const fit = () => setK(clamp(Math.min(el.clientWidth / 900, (window.innerHeight * 0.8) / 690), 0.3, 1.15))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    window.addEventListener('resize', fit)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', fit)
    }
  }, [])

  const flip = useCallback(
    (i, dir) => {
      setTurning(i)
      animate(rv[i], dir === 1 ? -180 : 0, {
        duration: 1.05, ease: EASE,
        onComplete: () => setTurning((t) => (t === i ? null : t)),
      })
    },
    [rv]
  )

  const closeSoon = () => setTimeout(() => setUntied(false), 1200)

  const openBook = () => {
    if (opening.current || pageRef.current !== 0) return
    opening.current = true
    setUntied(true)
    setTimeout(() => {
      flip(0, 1)
      setP(1)
      if (petals) setBurst((b) => b + 1)
      opening.current = false
    }, 800)
  }

  const next = () => {
    const p = pageRef.current
    if (p === 0) return openBook()
    if (p < N) {
      flip(p, 1)
      setP(p + 1)
    }
  }
  const prev = () => {
    const p = pageRef.current
    if (p > 0) {
      flip(p - 1, -1)
      setP(p - 1)
      if (p - 1 === 0) closeSoon()
    }
  }
  const goTo = (t) => {
    const p = pageRef.current
    if (t === p) return
    if (t > p) {
      if (p === 0) {
        setUntied(true)
        if (petals) setBurst((b) => b + 1)
      }
      for (let i = p; i < t; i++) setTimeout(() => flip(i, 1), (i - p) * 140)
    } else {
      for (let i = p - 1; i >= t; i--) setTimeout(() => flip(i, -1), (p - 1 - i) * 140)
      if (t === 0) closeSoon()
    }
    setP(t)
  }

  /* ---------- drag to turn ---------- */
  const onDown = (e) => {
    if (e.target.closest('[data-nodrag]')) return
    if (e.button !== undefined && e.button !== 0) return
    const r = bookRef.current.getBoundingClientRect()
    const right = e.clientX >= r.left + r.width / 2
    const p = pageRef.current
    if (p === 0) {
      if (right) drag.current = { cover: true, x0: e.clientX }
      return
    }
    if (right && p < N) drag.current = { dir: 1, i: p, x0: e.clientX, moved: false, p: 0 }
    else if (!right && p > 0) drag.current = { dir: -1, i: p - 1, x0: e.clientX, moved: false, p: 0 }
    else return
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  const onMove = (e) => {
    const d = drag.current
    if (d && !d.cover) {
      const dx = e.clientX - d.x0
      if (Math.abs(dx) > 6) d.moved = true
      if (d.moved) {
        const span = PW * k * 1.05
        d.p = clamp(d.dir === 1 ? -dx / span : dx / span, 0, 1)
        setTurning(d.i)
        rv[d.i].set(d.dir === 1 ? -180 * d.p : -180 + 180 * d.p)
      }
    }
    /* tilt follows the pointer */
    const r = wrapRef.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }

  const onUp = (e) => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (d.cover) {
      if (Math.abs(e.clientX - d.x0) < 10) openBook()
      return
    }
    if (!d.moved) {
      if (d.dir === 1) next()
      else prev()
      return
    }
    const p = pageRef.current
    if (d.p > 0.28) {
      flip(d.i, d.dir)
      setP(d.dir === 1 ? p + 1 : p - 1)
      if (d.dir === -1 && p - 1 === 0) closeSoon()
    } else {
      flip(d.i, -d.dir)
    }
  }

  const onKey = (e) => {
    if (e.key === 'ArrowRight') next()
    if (e.key === 'ArrowLeft') prev()
  }

  /* ---------- tilt + shift ---------- */
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 18 })
  const sy = useSpring(my, { stiffness: 60, damping: 18 })
  const rotateY = useTransform(sx, [-0.5, 0.5], [-5, 5])
  const rotateX = useTransform(sy, [-0.5, 0.5], [4, -4])
  const shift = page === 0 ? -PW / 2 : page === N ? PW / 2 : 0

  const visible = useMemo(() => {
    const s = new Set()
    if (page > 0 && sheets[page - 1]) s.add(sheets[page - 1].back)
    if (page < N && sheets[page]) s.add(sheets[page].front)
    return s
  }, [page, sheets, N])

  const tied = page === 0 && !untied
  const full = useMemo(() => ({ ...ctx, active: visible, tied }), [ctx, visible, tied])

  const rightEdge = (N - page) * 1.8 + 3
  const leftEdge = page * 1.8 + 3
  const edgeBg = 'repeating-linear-gradient(to right, #f6ecd4 0 1px, #cfc09a 1px 2px)'

  return (
    <div className={stageClass}>
      <div
        ref={wrapRef}
        className={`card-root ${shine ? 'shine' : ''} relative w-full select-none outline-none`}
        style={{ ...vars, height: PH * k + 80, touchAction: 'pan-y' }}
        tabIndex={0}
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <div
          className="absolute"
          style={{ left: '50%', top: 36, width: PW * 2, height: PH, marginLeft: -PW, transform: `scale(${k})`, transformOrigin: '50% 0' }}
        >
          <CardCtx.Provider value={full}>
            <motion.div
              style={{ width: PW * 2, height: PH, rotateX, rotateY, transformPerspective: 2800 }}
              animate={{ x: shift, y: page === 0 ? [0, -9, 0] : 0 }}
              transition={{
                x: { type: 'spring', stiffness: 70, damping: 18 },
                y: page === 0 ? { duration: 5, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.6 },
              }}
            >
              <div ref={bookRef} className="relative" style={{ width: PW * 2, height: PH, perspective: 2400 }}>
                <div
                  className="pointer-events-none absolute"
                  style={{ left: 30, right: 30, bottom: -36, height: 46, background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.5), transparent 70%)', filter: 'blur(8px)' }}
                />
                <div className="absolute overflow-hidden rounded-r-md" style={{ left: PW, width: PW, height: PH, zIndex: 0 }}>
                  <BackCover />
                </div>
                <motion.div
                  className="absolute" style={{ left: PW * 2, top: 4, height: PH - 8, background: edgeBg, zIndex: 0 }}
                  animate={{ width: rightEdge, opacity: page < N ? 1 : 0 }}
                />
                <motion.div
                  className="absolute" style={{ left: 0, top: 4, height: PH - 8, background: edgeBg, zIndex: 0 }}
                  animate={{ width: leftEdge, x: -leftEdge, opacity: page > 0 ? 1 : 0 }}
                />
                {sheets.map((s, i) => (
                  <Sheet
                    key={i}
                    rv={rv[i]}
                    z={turning === i ? 100 : i < page ? i + 1 : N - i}
                    front={<Face id={s.front} side="right" />}
                    back={<Face id={s.back} side="left" />}
                  />
                ))}
              </div>
            </motion.div>
          </CardCtx.Provider>
        </div>
        {petals && <PetalBurst trigger={burst} colors={petalColors} />}
      </div>

      <div className="mt-2 flex items-center justify-center gap-4">
        <button
          type="button" onClick={prev} disabled={page === 0} aria-label="Previous page"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/60 bg-black/30 text-gold transition hover:scale-110 disabled:opacity-30"
        >
          <ChevronLeft size={18} />
        </button>
        <div className="flex items-center gap-2">
          {Array.from({ length: N + 1 }, (_, i) => (
            <button
              key={i} type="button" onClick={() => goTo(i)}
              aria-label={i === 0 ? 'Cover' : i === N ? 'Back cover' : `Spread ${i}`}
              className="relative h-2.5 w-2.5 rounded-full bg-white/30 transition hover:bg-white/60"
            >
              {i === page && (
                <motion.span layoutId={`book-dot-${N}`} className="absolute -inset-1 rounded-full bg-gold" style={{ zIndex: -1 }} />
              )}
            </button>
          ))}
        </div>
        <button
          type="button" onClick={next} disabled={page === N} aria-label="Next page"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/60 bg-black/30 text-gold transition hover:scale-110 disabled:opacity-30"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  )
}