import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { LAYOUT, layoutFor } from '../data/venues'

/* ---- tweak if the hall looks too dark / bright: [day, night] ---- */
const AMBIENT = [0.5, 0.15]
const SUN = [1.8, 0.1]
const BULBS = [4, 60]

const WALL_H = 4.2
const GOLD = '#d9a62e'

const PAL = {
  traditional: { wall: '#7a1a2e', back: '#5b0a21', floor: '#f1e2bd', cloth: '#8f1233', chair: '#f3e3c2', flower: '#f08a0c' },
  floral: { wall: '#efcfd6', back: '#d98aa0', floor: '#f7efe4', cloth: '#f2a7ba', chair: '#fffaf0', flower: '#e0245e' },
  modern: { wall: '#2b3a55', back: '#1a2438', floor: '#dfe3ea', cloth: '#f4f4f6', chair: '#1e293b', flower: '#ffffff' },
}

const DAY_SKY = new THREE.Color('#a8d4ff')
const NIGHT_SKY = new THREE.Color('#25356e')
const MALAI = ['#f08a0c', '#e0245e', '#fff6e0', '#f7b500', '#e0245e', '#fff6e0']
const WALL_FLOWERS = ['#f08a0c', '#f7b500', '#e0245e', '#fff6e0', '#c1123c', '#2d7a36']

const DEFAULT_DECOR = {
  stage: 'classic',
  center: 'basic',
  entrance: false,
  kolam: false,
  lights: false,
  wall: false,
  sash: false,
}

const lerpTo = (k, a, b) => THREE.MathUtils.lerp(a, b, k)
const rnd = (i, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453
  return x - Math.floor(x)
}

/* ================= materials ================= */
function Gold(props) {
  return (
    <meshPhysicalMaterial
      color={GOLD}
      metalness={1}
      roughness={0.25}
      clearcoat={0.3}
      envMapIntensity={1.4}
      {...props}
    />
  )
}

function ThemedMat({ hex, ...props }) {
  const ref = useRef()
  const initial = useRef(hex).current
  const target = useMemo(() => new THREE.Color(hex), [hex])
  useFrame((_, d) => {
    if (ref.current) ref.current.color.lerp(target, 1 - Math.exp(-d * 5))
  })
  return <meshStandardMaterial ref={ref} color={initial} {...props} />
}

function Turned({ pts, segments = 36, children, ...props }) {
  const geo = useMemo(
    () => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), segments),
    [pts, segments]
  )
  return (
    <mesh geometry={geo} {...props}>
      {children}
    </mesh>
  )
}

/* ================= flowers ================= */
function FlowerString({ curve, count, size = 0.09, palette = MALAI }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    const c = new THREE.Color()
    for (let i = 0; i < count; i++) {
      o.position.copy(curve.getPoint(i / (count - 1)))
      o.rotation.set(rnd(i, 1) * 6, rnd(i, 2) * 6, rnd(i, 3) * 6)
      const s = size * (0.85 + rnd(i, 4) * 0.35)
      o.scale.set(s, s * 0.75, s)
      o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
      ref.current.setColorAt(i, c.set(palette[i % palette.length]))
    }
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.instanceColor.needsUpdate = true
  }, [curve, count, size, palette])

  return (
    <instancedMesh ref={ref} args={[null, null, count]} frustumCulled={false}>
      <icosahedronGeometry args={[1, 1]} />
      <meshStandardMaterial roughness={0.6} />
    </instancedMesh>
  )
}

function FlowerWall({ width, height, position }) {
  const cols = Math.floor(width / 0.28)
  const rows = Math.floor(height / 0.28)
  const count = cols * rows
  const ref = useRef()

  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    const c = new THREE.Color()
    let i = 0
    for (let r = 0; r < rows; r++) {
      for (let q = 0; q < cols; q++) {
        o.position.set(
          -width / 2 + (q + 0.5) * (width / cols) + (rnd(i, 1) - 0.5) * 0.06,
          (r + 0.5) * (height / rows),
          (rnd(i, 2) - 0.5) * 0.08
        )
        o.rotation.set(rnd(i, 3) * 6, rnd(i, 4) * 6, rnd(i, 5) * 6)
        o.scale.setScalar(0.17 * (0.85 + rnd(i, 6) * 0.3))
        o.updateMatrix()
        ref.current.setMatrixAt(i, o.matrix)
        ref.current.setColorAt(i, c.set(WALL_FLOWERS[Math.floor(rnd(i, 7) * WALL_FLOWERS.length)]))
        i++
      }
    }
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.instanceColor.needsUpdate = true
  }, [cols, rows, width, height])

  return (
    <group position={position}>
      <instancedMesh ref={ref} args={[null, null, count]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial roughness={0.7} />
      </instancedMesh>
    </group>
  )
}

/* ================= stage pieces ================= */
const POT = [
  [0.01, 0], [0.2, 0], [0.3, 0.04], [0.43, 0.2], [0.47, 0.38], [0.4, 0.56],
  [0.26, 0.68], [0.2, 0.76], [0.24, 0.8], [0.3, 0.86], [0.27, 0.88], [0.19, 0.82], [0.16, 0.76],
]
const LAMP_STEM = [
  [0.01, 0], [0.42, 0], [0.42, 0.05], [0.32, 0.1], [0.16, 0.18], [0.1, 0.3], [0.15, 0.4],
  [0.09, 0.55], [0.13, 0.65], [0.08, 0.78], [0.06, 0.9], [0.06, 1.45], [0.1, 1.52], [0.01, 1.54],
]
const LAMP_BOWL = [
  [0.01, 0], [0.12, 0.01], [0.3, 0.1], [0.4, 0.24], [0.37, 0.25], [0.27, 0.16], [0.1, 0.07], [0.01, 0.06],
]

function Kalasam(props) {
  return (
    <group {...props}>
      <Turned pts={POT}>
        <Gold side={THREE.DoubleSide} />
      </Turned>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <group key={i} position={[0, 0.84, 0]} rotation={[0, (i / 7) * Math.PI * 2, 0]}>
          <mesh position={[0.18, 0.12, 0]} rotation={[0, 0, -0.7]} scale={[0.08, 0.36, 0.02]}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color={i % 2 ? '#2d7a36' : '#1f6b3a'} roughness={0.5} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.98, 0]} scale={[1, 1.08, 1]}>
        <sphereGeometry args={[0.24, 20, 20]} />
        <meshStandardMaterial color="#7a4a22" roughness={0.95} />
      </mesh>
    </group>
  )
}

function Lamp({ phase = 0, ...props }) {
  const flames = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase
    if (flames.current) flames.current.scale.set(1, 1 + Math.sin(t * 11) * 0.08 + Math.sin(t * 23.7) * 0.05, 1)
  })
  return (
    <group {...props}>
      <Turned pts={LAMP_STEM}>
        <Gold side={THREE.DoubleSide} />
      </Turned>
      <Turned pts={LAMP_BOWL} position={[0, 1.5, 0]}>
        <Gold side={THREE.DoubleSide} />
      </Turned>
      <group ref={flames} position={[0, 1.66, 0]}>
        {[-0.22, 0, 0.22].map((x) => (
          <mesh key={x} position={[x, 0.08, 0]} scale={[0.75, 1.8, 0.75]}>
            <sphereGeometry args={[0.065, 12, 12]} />
            <meshBasicMaterial color="#ffd070" toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Throne({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[1.1, 0.5, 0.9]} />
        <meshStandardMaterial color="#7a0c2e" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.62, 0.02]}>
        <boxGeometry args={[0.98, 0.18, 0.78]} />
        <meshStandardMaterial color="#a3123f" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.15, -0.4]}>
        <boxGeometry args={[1.0, 1.4, 0.14]} />
        <meshStandardMaterial color="#8a1239" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.2, -0.47]}>
        <boxGeometry args={[1.2, 1.6, 0.08]} />
        <Gold />
      </mesh>
      {[-0.58, 0.58].map((x) => (
        <mesh key={x} position={[x, 0.7, 0]}>
          <boxGeometry args={[0.14, 0.5, 0.85]} />
          <Gold />
        </mesh>
      ))}
      <mesh position={[0, 2.08, -0.47]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <Gold />
      </mesh>
    </group>
  )
}

const ARCH_R = 2.5
const arcCurve = (r) =>
  new THREE.CatmullRomCurve3(
    Array.from({ length: 25 }, (_, i) => {
      const a = (i / 24) * Math.PI
      return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0)
    })
  )
const ARCH = arcCurve(ARCH_R)
const ARCH_IN = arcCurve(ARCH_R - 0.28)
const FOOT = new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1.2, 0))
const DROP = new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.7, 0))

function FloralArch({ zp }) {
  return (
    <group position={[0, 0.45, zp]}>
      <mesh>
        <torusGeometry args={[ARCH_R, 0.05, 12, 64, Math.PI]} />
        <Gold />
      </mesh>
      <FlowerString curve={ARCH} count={66} size={0.18} />
      <FlowerString curve={ARCH_IN} count={54} size={0.12} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * ARCH_R, 0, 0]}>
          <FlowerString curve={FOOT} count={12} size={0.16} />
        </group>
      ))}
      {[-0.7, 0, 0.7].map((x) => (
        <group key={x} position={[x, Math.sqrt(ARCH_R * ARCH_R - x * x), 0.02]}>
          <FlowerString curve={DROP} count={10} size={0.09} />
        </group>
      ))}
    </group>
  )
}

function Stage({ w, d, pal, style, wall }) {
  const sw = Math.min(10, w - 4)
  const zb = -d / 2
  const zp = zb + 2.3
  const pillared = style === 'classic' || style === 'royal'

  const swag = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-sw / 2 + 0.2, 0, 0),
        new THREE.Vector3(-sw / 4, -0.38, 0),
        new THREE.Vector3(0, -0.5, 0),
        new THREE.Vector3(sw / 4, -0.38, 0),
        new THREE.Vector3(sw / 2 - 0.2, 0, 0),
      ]),
    [sw]
  )
  const strand = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.06, -0.7, 0.03),
        new THREE.Vector3(-0.05, -1.4, -0.03),
        new THREE.Vector3(0, -2.1, 0),
      ]),
    []
  )

  return (
    <group>
      {/* platform */}
      <mesh position={[0, 0.225, zb + 1.5]}>
        <boxGeometry args={[sw, 0.45, 2.8]} />
        <meshStandardMaterial color="#3a1a0c" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.43, zb + 2.9]}>
        <boxGeometry args={[sw, 0.06, 0.06]} />
        <Gold />
      </mesh>

      {/* backdrop + frame */}
      <mesh position={[0, 0.45 + 1.7, zb + 0.12]}>
        <boxGeometry args={[sw, 3.4, 0.08]} />
        <ThemedMat hex={pal.back} roughness={1} />
      </mesh>
      <mesh position={[0, 0.45 + 1.7, zb + 0.07]}>
        <boxGeometry args={[sw + 0.2, 3.5, 0.05]} />
        <Gold />
      </mesh>
      {wall && <FlowerWall width={sw - 0.3} height={3.2} position={[0, 0.5, zb + 0.22]} />}

      {/* classic / royal: pillars, valance, malai */}
      {pillared && (
        <>
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[s * (sw / 2 - 0.3), 0.45 + 1.7, zp]}>
                <cylinderGeometry args={[0.15, 0.19, 3.4, 20]} />
                <Gold />
              </mesh>
              <mesh position={[s * (sw / 2 - 0.3), 3.9, zp]}>
                <sphereGeometry args={[0.2, 16, 16]} />
                <Gold />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 3.98, zp]}>
            <boxGeometry args={[sw + 0.4, 0.28, 0.35]} />
            <meshStandardMaterial color="#5b0a21" roughness={0.6} />
          </mesh>
          <mesh position={[0, 3.82, zp]}>
            <boxGeometry args={[sw + 0.4, 0.04, 0.37]} />
            <Gold />
          </mesh>
          <group position={[0, 3.8, zp + 0.2]}>
            <FlowerString curve={swag} count={Math.round(sw * 5)} />
          </group>
          {[-1, 1].flatMap((s) =>
            [0, 0.5].map((off, j) => (
              <group key={`${s}${j}`} position={[s * (sw / 2 - 0.35 - off), 3.8, zp + 0.25]}>
                <FlowerString curve={strand} count={30} />
              </group>
            ))
          )}
        </>
      )}

      {style === 'floral-arch' && <FloralArch zp={zp} />}

      {style === 'royal' && (
        <>
          <Throne position={[-0.95, 0.45, zb + 2.15]} />
          <Throne position={[0.95, 0.45, zb + 2.15]} />
        </>
      )}

      {/* kalasam + lamps */}
      <group position={[0, 0.45, zb + 1.4]}>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.7, 0.75, 0.3, 32]} />
          <meshStandardMaterial color="#5b0a21" roughness={0.8} />
        </mesh>
        <Kalasam position={[0, 0.3, 0]} scale={1.2} />
      </group>
      <Lamp position={[-(sw / 2 - 1.3), 0.45, zb + 2.3]} scale={0.8} />
      <Lamp position={[sw / 2 - 1.3, 0.45, zb + 2.3]} scale={0.8} phase={1.7} />
    </group>
  )
}

/* ================= entrance extras ================= */
const GATE_X = 2.3
const HELIX = new THREE.CatmullRomCurve3(
  Array.from({ length: 44 }, (_, i) => {
    const t = i / 43
    const a = t * Math.PI * 8
    return new THREE.Vector3(Math.cos(a) * 0.2, t * 3.5, Math.sin(a) * 0.2)
  })
)
const GATE_TOP = new THREE.CatmullRomCurve3(
  Array.from({ length: 21 }, (_, i) => {
    const a = Math.PI - (i / 20) * Math.PI
    return new THREE.Vector3(Math.cos(a) * GATE_X, 3.5 + Math.sin(a) * 0.9, 0)
  })
)
const GATE_DROP = new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -1.1, 0))

function EntranceArch({ d }) {
  return (
    <group position={[0, 0, d / 2 + 0.05]}>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * GATE_X, 0, 0]}>
          <mesh position={[0, 1.75, 0]}>
            <cylinderGeometry args={[0.14, 0.18, 3.5, 16]} />
            <Gold />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.3, 0.34, 0.2, 16]} />
            <Gold />
          </mesh>
          <FlowerString curve={HELIX} count={60} size={0.1} />
        </group>
      ))}
      <mesh position={[0, 3.55, 0]}>
        <boxGeometry args={[GATE_X * 2 + 0.5, 0.18, 0.3]} />
        <meshStandardMaterial color="#5b0a21" roughness={0.6} />
      </mesh>
      <mesh position={[0, 3.66, 0]}>
        <boxGeometry args={[GATE_X * 2 + 0.5, 0.04, 0.32]} />
        <Gold />
      </mesh>
      <FlowerString curve={GATE_TOP} count={70} size={0.12} />
      {[-1.6, -0.8, 0, 0.8, 1.6].map((x) => (
        <group key={x} position={[x, 3.48, 0.1]}>
          <FlowerString curve={GATE_DROP} count={12} size={0.08} />
        </group>
      ))}
    </group>
  )
}

function Kolam({ position }) {
  return (
    <group position={position} rotation={[0, 0.4, 0]}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.3, 0.025, Math.sin(a) * 0.3]}
            rotation={[0, -a, 0]}
            scale={[0.28, 0.012, 0.1]}
          >
            <sphereGeometry args={[1, 14, 8]} />
            <meshStandardMaterial color="#fff4e0" roughness={0.9} />
          </mesh>
        )
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 0.62, 0.025, Math.sin(a) * 0.62]}>
            <sphereGeometry args={[0.03, 8, 8]} />
            <meshStandardMaterial color="#fff4e0" />
          </mesh>
        )
      })}
      <mesh position={[0, 0.03, 0]}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <meshStandardMaterial color="#e0245e" />
      </mesh>
    </group>
  )
}

function FairyLights({ w, d, k }) {
  const ref = useRef()
  const mat = useRef()
  const strings = Math.max(3, Math.round((d - LAYOUT.stageD) / 3.2))
  const per = Math.round(w * 2.2)
  const count = strings * per

  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    let i = 0
    for (let s = 0; s < strings; s++) {
      const z = -d / 2 + LAYOUT.stageD + 1 + ((s + 0.5) / strings) * (d - LAYOUT.stageD - 1.5)
      for (let b = 0; b < per; b++) {
        const u = b / (per - 1)
        o.position.set(
          -w / 2 + 0.3 + u * (w - 0.6),
          3.95 - 0.55 * (1 - Math.pow(2 * u - 1, 2)),
          z + (rnd(i, 1) - 0.5) * 0.05
        )
        o.scale.setScalar(0.8 + rnd(i, 2) * 0.6)
        o.updateMatrix()
        ref.current.setMatrixAt(i, o.matrix)
        i++
      }
    }
    ref.current.instanceMatrix.needsUpdate = true
  }, [w, d, strings, per])

  useFrame(() => {
    if (mat.current) mat.current.emissiveIntensity = lerpTo(k.current, 1.2, 4)
  })

  return (
    <instancedMesh ref={ref} args={[null, null, count]} frustumCulled={false}>
      <sphereGeometry args={[0.06, 8, 8]} />
      <meshStandardMaterial ref={mat} color="#fff3d1" emissive="#ffd27a" emissiveIntensity={1.2} />
    </instancedMesh>
  )
}

/* ================= hall shell ================= */
function Shell({ w, d, pal, k }) {
  const winMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#10131f', emissive: DAY_SKY.clone(), emissiveIntensity: 1.3 }),
    []
  )

  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')
    g.fillStyle = '#f4f1ea'
    g.fillRect(0, 0, 256, 256)
    g.strokeStyle = '#cfc7b6'
    g.lineWidth = 6
    g.strokeRect(0, 0, 256, 256)
    g.strokeStyle = 'rgba(0,0,0,0.05)'
    g.lineWidth = 1
    for (let i = 0; i < 40; i++) {
      g.beginPath()
      g.moveTo(rnd(i, 1) * 256, rnd(i, 2) * 256)
      g.lineTo(rnd(i, 3) * 256, rnd(i, 4) * 256)
      g.stroke()
    }
    const t = new THREE.CanvasTexture(c)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [])

  useLayoutEffect(() => {
    tex.repeat.set(w / 2.4, d / 2.4)
    tex.needsUpdate = true
  }, [tex, w, d])

  useFrame(() => {
    winMat.emissiveIntensity = lerpTo(k.current, 1.3, 0.08)
    winMat.emissive.lerpColors(DAY_SKY, NIGHT_SKY, k.current)
  })

  const nWin = Math.max(2, Math.floor(d / 3.8))
  const winZ = Array.from({ length: nWin }, (_, i) => -d / 2 + 4.6 + (i * (d - 6.4)) / Math.max(1, nWin - 1))

  return (
    <group>
      <mesh position={[0, -0.17, 0]}>
        <boxGeometry args={[w + 0.8, 0.34, d + 0.8]} />
        <meshStandardMaterial color="#2a0510" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.005, 0]}>
        <boxGeometry args={[w + 0.8, 0.02, d + 0.8]} />
        <Gold />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w, d]} />
        <ThemedMat hex={pal.floor} map={tex} roughness={0.35} metalness={0.1} />
      </mesh>

      <mesh position={[0, WALL_H / 2, -d / 2]}>
        <planeGeometry args={[w, WALL_H]} />
        <ThemedMat hex={pal.wall} roughness={0.9} />
      </mesh>
      <mesh position={[-w / 2, WALL_H / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[d, WALL_H]} />
        <ThemedMat hex={pal.wall} roughness={0.9} />
      </mesh>
      <mesh position={[w / 2, WALL_H / 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[d, WALL_H]} />
        <ThemedMat hex={pal.wall} roughness={0.9} />
      </mesh>

      {[0.14, WALL_H - 0.1].map((y) => (
        <group key={y}>
          <mesh position={[0, y, -d / 2 + 0.05]}>
            <boxGeometry args={[w, 0.2, 0.1]} />
            <Gold />
          </mesh>
          <mesh position={[-w / 2 + 0.05, y, 0]}>
            <boxGeometry args={[0.1, 0.2, d]} />
            <Gold />
          </mesh>
          <mesh position={[w / 2 - 0.05, y, 0]}>
            <boxGeometry args={[0.1, 0.2, d]} />
            <Gold />
          </mesh>
        </group>
      ))}

      {[-1, 1].map((s) =>
        winZ.map((z) => (
          <group key={`${s}${z}`} position={[s * (w / 2 - 0.02), 2.3, z]} rotation={[0, -s * (Math.PI / 2), 0]}>
            <mesh position={[0, 0, -0.005]}>
              <planeGeometry args={[1.5, 2.6]} />
              <Gold />
            </mesh>
            <mesh>
              <planeGeometry args={[1.25, 2.35]} />
              <primitive object={winMat} attach="material" />
            </mesh>
          </group>
        ))
      )}
    </group>
  )
}

/* ================= chandeliers + lights ================= */
function Chandeliers({ w, d }) {
  const cx = Math.max(1, Math.round(w / 8))
  const cz = Math.max(1, Math.round((d - LAYOUT.stageD) / 7))
  const zAt = (j) => -d / 2 + LAYOUT.stageD + ((j + 0.5) / cz) * (d - LAYOUT.stageD)
  const spots = []
  for (let i = 0; i < cx; i++)
    for (let j = 0; j < cz; j++) spots.push([((i + 0.5) / cx) * w - w / 2, zAt(j)])

  return (
    <group>
      {Array.from({ length: cz }, (_, j) => (
        <mesh key={j} position={[0, 4.05, zAt(j)]}>
          <boxGeometry args={[w, 0.2, 0.3]} />
          <meshStandardMaterial color="#3a1a0c" roughness={0.6} />
        </mesh>
      ))}
      {spots.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 3.78, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.5, 6]} />
            <Gold />
          </mesh>
          <mesh position={[0, 3.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.45, 0.04, 10, 32]} />
            <Gold />
          </mesh>
          {Array.from({ length: 8 }, (_, b) => {
            const a = (b / 8) * Math.PI * 2
            return (
              <mesh key={b} position={[Math.cos(a) * 0.45, 3.5, Math.sin(a) * 0.45]}>
                <sphereGeometry args={[0.07, 10, 10]} />
                <meshStandardMaterial color="#fff3d1" emissive="#ffd27a" emissiveIntensity={1.5} />
              </mesh>
            )
          })}
        </group>
      ))}
    </group>
  )
}

function Lights({ k, w, d }) {
  const amb = useRef()
  const sun = useRef()
  const p1 = useRef()
  const p2 = useRef()
  const p3 = useRef()

  useFrame(() => {
    const n = k.current
    if (amb.current) amb.current.intensity = lerpTo(n, AMBIENT[0], AMBIENT[1])
    if (sun.current) sun.current.intensity = lerpTo(n, SUN[0], SUN[1])
    for (const r of [p1, p2, p3]) if (r.current) r.current.intensity = lerpTo(n, BULBS[0], BULBS[1])
  })

  const dist = Math.max(w, d) * 1.1
  return (
    <>
      <ambientLight ref={amb} color="#ffe9cc" />
      <directionalLight ref={sun} position={[w * 0.4, 12, d * 0.3]} color="#fff1d6" />
      <pointLight ref={p1} position={[-w / 4, 3.2, 1]} color="#ffcf8a" distance={dist} decay={2} />
      <pointLight ref={p2} position={[w / 4, 3.2, 1]} color="#ffcf8a" distance={dist} decay={2} />
      <pointLight ref={p3} position={[0, 3.2, d / 4]} color="#ffcf8a" distance={dist} decay={2} />
    </>
  )
}

/* ================= seating ================= */
function Seating({ size, n, pal, center, sash }) {
  const { d, cols, maxTables } = useMemo(() => layoutFor(size), [size])
  const tableRef = useRef()
  const centerRef = useRef()
  const seatRef = useRef()
  const backRef = useRef()
  const sashRef = useRef()
  const scales = useRef(new Float32Array(maxTables))
  const first = useRef(true)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const slots = useMemo(() => {
    const order = Array.from({ length: cols }, (_, c) => c).sort(
      (a, b) => Math.abs(a - (cols - 1) / 2) - Math.abs(b - (cols - 1) / 2) || a - b
    )
    const x0 = -((cols - 1) * LAYOUT.sx) / 2
    const z0 = -d / 2 + LAYOUT.stageD + LAYOUT.front + 1.1
    return Array.from({ length: maxTables }, (_, i) => [
      x0 + order[i % cols] * LAYOUT.sx,
      z0 + Math.floor(i / cols) * LAYOUT.sz,
    ])
  }, [cols, d, maxTables])

  useFrame((_, delta) => {
    if (!tableRef.current) return
    const cen = centerRef.current
    const sa = sashRef.current
    const s = scales.current
    let dirty = first.current || (cen && !cen.userData.ready) || (sa && !sa.userData.ready)

    for (let i = 0; i < maxTables; i++) {
      const target = i < n ? 1 : 0
      if (s[i] !== target) {
        s[i] += (target - s[i]) * Math.min(1, delta * (5 + (i % 4)))
        if (Math.abs(target - s[i]) < 0.004) s[i] = target
        dirty = true
      }
    }
    if (!dirty) return
    first.current = false

    const cy = center === 'candles' ? 1.01 : center === 'flowers' ? 0.98 : 0.92

    for (let i = 0; i < maxTables; i++) {
      const [x, z] = slots[i]
      const sc = Math.max(s[i], 0.0001)

      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(sc)
      dummy.position.set(x, 0.38 * sc, z)
      dummy.updateMatrix()
      tableRef.current.setMatrixAt(i, dummy.matrix)

      if (cen) {
        dummy.position.set(x, cy * sc, z)
        dummy.updateMatrix()
        cen.setMatrixAt(i, dummy.matrix)
      }

      for (let c = 0; c < 8; c++) {
        const a = (c / 8) * Math.PI * 2 + 0.2
        const dx = Math.cos(a)
        const dz = Math.sin(a)
        dummy.rotation.set(0, Math.PI / 2 - a, 0)
        dummy.position.set(x + dx * 1.0 * sc, 0.45 * sc, z + dz * 1.0 * sc)
        dummy.updateMatrix()
        seatRef.current.setMatrixAt(i * 8 + c, dummy.matrix)
        dummy.position.set(x + dx * 1.18 * sc, 0.72 * sc, z + dz * 1.18 * sc)
        dummy.updateMatrix()
        backRef.current.setMatrixAt(i * 8 + c, dummy.matrix)
        if (sa) {
          dummy.position.set(x + dx * 1.13 * sc, 0.8 * sc, z + dz * 1.13 * sc)
          dummy.updateMatrix()
          sa.setMatrixAt(i * 8 + c, dummy.matrix)
        }
      }
    }
    tableRef.current.instanceMatrix.needsUpdate = true
    seatRef.current.instanceMatrix.needsUpdate = true
    backRef.current.instanceMatrix.needsUpdate = true
    if (cen) {
      cen.instanceMatrix.needsUpdate = true
      cen.userData.ready = true
    }
    if (sa) {
      sa.instanceMatrix.needsUpdate = true
      sa.userData.ready = true
    }
  })

  return (
    <group>
      <instancedMesh ref={tableRef} args={[null, null, maxTables]} frustumCulled={false}>
        <cylinderGeometry args={[0.6, 0.68, 0.76, 28]} />
        <ThemedMat hex={pal.cloth} roughness={0.8} />
      </instancedMesh>

      {center === 'candles' && (
        <instancedMesh key="candles" ref={centerRef} args={[null, null, maxTables]} frustumCulled={false}>
          <cylinderGeometry args={[0.05, 0.06, 0.5, 12]} />
          <meshStandardMaterial color="#fff3d1" emissive="#ffd27a" emissiveIntensity={1.4} />
        </instancedMesh>
      )}
      {(center === 'basic' || center === 'flowers') && (
        <instancedMesh key={center} ref={centerRef} args={[null, null, maxTables]} frustumCulled={false}>
          <icosahedronGeometry args={[center === 'flowers' ? 0.24 : 0.14, 1]} />
          <ThemedMat hex={pal.flower} roughness={0.6} />
        </instancedMesh>
      )}

      <instancedMesh ref={seatRef} args={[null, null, maxTables * 8]} frustumCulled={false}>
        <boxGeometry args={[0.42, 0.07, 0.42]} />
        <ThemedMat hex={pal.chair} roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={backRef} args={[null, null, maxTables * 8]} frustumCulled={false}>
        <boxGeometry args={[0.42, 0.42, 0.06]} />
        <ThemedMat hex={pal.chair} roughness={0.7} />
      </instancedMesh>

      {sash && (
        <instancedMesh key="sash" ref={sashRef} args={[null, null, maxTables * 8]} frustumCulled={false}>
          <boxGeometry args={[0.46, 0.1, 0.09]} />
          <ThemedMat hex={pal.flower} roughness={0.5} />
        </instancedMesh>
      )}
    </group>
  )
}

/* ================= camera + day/night ================= */
function Driver({ k, night }) {
  const scene = useThree((s) => s.scene)
  useFrame((_, d) => {
    k.current = THREE.MathUtils.damp(k.current, night ? 1 : 0, 2.5, d)
    scene.environmentIntensity = lerpTo(k.current, 1, 0.15)
  })
  return null
}

function CameraRig({ w, d, focus, controls }) {
  const camera = useThree((s) => s.camera)
  const anim = useRef(1.6)

  const want = useMemo(() => {
    const dist = Math.max(w * 0.9, d * 1.45)
    if (focus === 'stage')
      return {
        pos: new THREE.Vector3(0, 3.6, -d / 2 + 11),
        target: new THREE.Vector3(0, 1.9, -d / 2 + 1.5),
      }
    if (focus === 'entrance')
      return {
        pos: new THREE.Vector3(0, 3.4, -d * 0.12),
        target: new THREE.Vector3(0, 1.6, d / 2),
      }
    return {
      pos: new THREE.Vector3(0, dist * 0.6, dist * 0.82),
      target: new THREE.Vector3(0, 0.8, -d * 0.06),
    }
  }, [w, d, focus])

  useEffect(() => {
    anim.current = 1.6
  }, [want])

  useFrame((_, delta) => {
    if (anim.current > 0 && controls.current) {
      const t = 1 - Math.exp(-delta * 3.5)
      camera.position.lerp(want.pos, t)
      controls.current.target.lerp(want.target, t)
      anim.current -= delta
    }
  })
  return null
}

export default function HallScene({ size, guests, theme, night, decor, focus = 'hall' }) {
  const lay = layoutFor(size)
  const pal = PAL[theme] ?? PAL.traditional
  const dc = { ...DEFAULT_DECOR, ...decor }
  const n = Math.min(Math.ceil(guests / LAYOUT.perTable), lay.maxTables)
  const k = useRef(night ? 1 : 0)
  const controls = useRef()
  const dist = Math.max(lay.w * 0.9, lay.d * 1.45)

  /* azimuth limits are lifted for stage/entrance views, restored after returning to the hall view */
  const [limited, setLimited] = useState(true)
  useEffect(() => {
    if (focus === 'hall') {
      const t = setTimeout(() => setLimited(true), 1500)
      return () => clearTimeout(t)
    }
    setLimited(false)
  }, [focus])

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 16, 20], fov: 40 }}
      gl={{ antialias: true }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.05
      }}
    >
      <Driver k={k} night={night} />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2.5} color="#ffe2b0" position={[0, 8, 6]} scale={[14, 5, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#ff9a5a" position={[-9, 3, 0]} rotation-y={Math.PI / 2} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#ffd9a0" position={[9, 3, 0]} rotation-y={-Math.PI / 2} scale={[10, 4, 1]} />
      </Environment>
      <Lights k={k} w={lay.w} d={lay.d} />

      <group key={size}>
        <Shell w={lay.w} d={lay.d} pal={pal} k={k} />
        <Stage w={lay.w} d={lay.d} pal={pal} style={dc.stage} wall={dc.wall} />
        <Chandeliers w={lay.w} d={lay.d} />
        {dc.lights && <FairyLights w={lay.w} d={lay.d} k={k} />}
        {dc.entrance && <EntranceArch d={lay.d} />}
        {dc.kolam && (
          <>
            <Kolam position={[-1.2, 0, lay.d / 2 - 0.65]} />
            <Kolam position={[1.2, 0, lay.d / 2 - 0.65]} />
          </>
        )}
      </group>

      <Seating key={size} size={size} n={n} pal={pal} center={dc.center} sash={dc.sash} />

      <CameraRig w={lay.w} d={lay.d} focus={focus} controls={controls} />
      <OrbitControls
        ref={controls}
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minPolarAngle={0.3}
        maxPolarAngle={1.5}
        minAzimuthAngle={limited ? -1.05 : -Infinity}
        maxAzimuthAngle={limited ? 1.05 : Infinity}
        minDistance={dist * 0.22}
        maxDistance={dist * 1.5}
      />
    </Canvas>
  )
}