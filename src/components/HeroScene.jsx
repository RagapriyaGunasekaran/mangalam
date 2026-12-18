import { useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Float, Html, Lightformer, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

const DOUBLE = THREE.DoubleSide
const GOLD = '#d9a62e'
const MAROON = '#6e0b27'
const CREAM = '#fff4e0'

const rnd = (i, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return x - Math.floor(x)
}

/* ================= shared materials & helpers ================= */
function Gold(props) {
  return (
    <meshPhysicalMaterial
      color={GOLD}
      metalness={1}
      roughness={0.22}
      clearcoat={0.4}
      clearcoatRoughness={0.25}
      envMapIntensity={1.5}
      {...props}
    />
  )
}

function Matte({ color, ...p }) {
  return <meshStandardMaterial color={color} roughness={0.85} {...p} />
}

function Turned({ pts, segments = 40, children, ...props }) {
  const geo = useMemo(
    () => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), segments),
    [pts, segments]
  )
  return (
    <mesh geometry={geo} castShadow {...props}>
      {children}
    </mesh>
  )
}

function Rod({ a, b, r = 0.012, color = '#d9a62e' }) {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a)
    const vb = new THREE.Vector3(...b)
    const dir = vb.clone().sub(va)
    const len = dir.length()
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
    return { pos: va.clone().add(vb).multiplyScalar(0.5), quat, len }
  }, [a, b])
  return (
    <mesh position={pos} quaternion={quat}>
      <cylinderGeometry args={[r, r, len, 6]} />
      <meshStandardMaterial color={color} metalness={0.8} roughness={0.35} />
    </mesh>
  )
}

/* ================= malai (flower garlands) ================= */
const MALAI = ['#f08a0c', '#e0245e', '#fff6e0', '#f7b500', '#e0245e', '#fff6e0']

function Garland({ curve, count = 40, size = 0.1, palette = MALAI }) {
  const ref = useRef()

  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    const c = new THREE.Color()
    for (let i = 0; i < count; i++) {
      const p = curve.getPoint(i / (count - 1))
      o.position.copy(p)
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
    <group>
      <mesh>
        <tubeGeometry args={[curve, 48, 0.012, 6, false]} />
        <meshStandardMaterial color="#3b2a14" roughness={0.9} />
      </mesh>
      <instancedMesh ref={ref} args={[null, null, count]} castShadow frustumCulled={false}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
    </group>
  )
}

function Tassel({ position }) {
  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[0.07, 16, 16]} />
        <Gold />
      </mesh>
      <mesh position={[0, -0.17, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.09, 0.28, 16]} />
        <Gold />
      </mesh>
      <mesh position={[0, -0.36, 0]}>
        <sphereGeometry args={[0.035, 12, 12]} />
        <Matte color="#b30f36" />
      </mesh>
    </group>
  )
}

function HangingMalai({ position, length = 2.5, phase = 0 }) {
  const group = useRef()
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.07, -length * 0.3, 0.04),
        new THREE.Vector3(-0.06, -length * 0.65, -0.03),
        new THREE.Vector3(0, -length, 0),
      ]),
    [length]
  )

  useFrame(({ clock }) => {
    if (group.current) group.current.rotation.z = Math.sin(clock.elapsedTime * 0.9 + phase) * 0.035
  })

  return (
    <group position={position}>
      <group ref={group}>
        <Garland curve={curve} count={Math.round(length * 15)} size={0.1} />
        <Tassel position={[0, -length - 0.05, 0]} />
      </group>
    </group>
  )
}

function SwagMalai({ position }) {
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.95, 0, 0),
        new THREE.Vector3(-1.0, -0.32, 0),
        new THREE.Vector3(0, -0.42, 0),
        new THREE.Vector3(1.0, -0.32, 0),
        new THREE.Vector3(1.95, 0, 0),
      ]),
    []
  )
  return (
    <group position={position}>
      <Garland curve={curve} count={52} size={0.1} />
    </group>
  )
}

/* mango-leaf thoranam */
function Thoranam({ position, width = 3.9, count = 28 }) {
  const ref = useRef()

  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    const c = new THREE.Color()
    const greens = ['#2f7d32', '#1f6b3a', '#3d8b40']
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1)
      o.position.set(-width / 2 + t * width, -0.2, 0)
      o.rotation.set(0, 0, (rnd(i, 1) - 0.5) * 0.35)
      o.scale.set(0.09, 0.28 + rnd(i, 2) * 0.08, 0.02)
      o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
      ref.current.setColorAt(i, c.set(greens[i % 3]))
    }
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.instanceColor.needsUpdate = true
  }, [width, count])

  return (
    <group position={position}>
      <instancedMesh ref={ref} args={[null, null, count]} frustumCulled={false}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial roughness={0.55} />
      </instancedMesh>
    </group>
  )
}

/* ================= kalasam ================= */
const POT = [
  [0.01, 0], [0.2, 0], [0.3, 0.04], [0.43, 0.2], [0.47, 0.38], [0.4, 0.56],
  [0.26, 0.68], [0.2, 0.76], [0.24, 0.8], [0.3, 0.86], [0.27, 0.88], [0.19, 0.82], [0.16, 0.76],
]

function Kalasam(props) {
  return (
    <group {...props}>
      <Turned pts={POT}>
        <Gold side={DOUBLE} />
      </Turned>
      <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.34, 0.025, 10, 40]} />
        <Matte color="#b30f36" />
      </mesh>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <group key={i} position={[0, 0.84, 0]} rotation={[0, (i / 7) * Math.PI * 2, 0]}>
          <mesh position={[0.18, 0.12, 0]} rotation={[0, 0, -0.7]} scale={[0.08, 0.36, 0.02]}>
            <sphereGeometry args={[1, 12, 8]} />
            <Matte color={i % 2 ? '#2d7a36' : '#1f6b3a'} roughness={0.5} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.98, 0]} scale={[1, 1.08, 1]} castShadow>
        <sphereGeometry args={[0.24, 24, 24]} />
        <Matte color="#7a4a22" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.24, 0]}>
        <coneGeometry args={[0.05, 0.12, 8]} />
        <Matte color="#4d2d12" />
      </mesh>
    </group>
  )
}

/* ================= kuthuvilakku ================= */
const LAMP_STEM = [
  [0.01, 0], [0.42, 0], [0.42, 0.05], [0.32, 0.1], [0.16, 0.18], [0.1, 0.3], [0.15, 0.4],
  [0.09, 0.55], [0.13, 0.65], [0.08, 0.78], [0.06, 0.9], [0.06, 1.45], [0.1, 1.52], [0.01, 1.54],
]
const LAMP_BOWL = [
  [0.01, 0], [0.12, 0.01], [0.3, 0.1], [0.4, 0.24], [0.37, 0.25], [0.27, 0.16], [0.1, 0.07], [0.01, 0.06],
]

function Lamp({ position, phase = 0 }) {
  const light = useRef()
  const flames = useRef()

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase
    const f = 1 + Math.sin(t * 11) * 0.07 + Math.sin(t * 23.7) * 0.05
    if (light.current) light.current.intensity = 9 * f
    if (flames.current) flames.current.scale.set(1, f, 1)
  })

  return (
    <group position={position}>
      <Turned pts={LAMP_STEM}>
        <Gold side={DOUBLE} />
      </Turned>
      <Turned pts={LAMP_BOWL} position={[0, 1.5, 0]}>
        <Gold side={DOUBLE} />
      </Turned>
      <group ref={flames} position={[0, 1.66, 0]}>
        {[-0.22, 0, 0.22].map((x) => (
          <mesh key={x} position={[x, 0.08, 0]} scale={[0.75, 1.8, 0.75]}>
            <sphereGeometry args={[0.065, 16, 16]} />
            <meshBasicMaterial color="#ffd070" toneMapped={false} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 1.8, 0]}>
        <sphereGeometry args={[0.55, 24, 24]} />
        <meshBasicMaterial color="#ffb347" transparent opacity={0.09} depthWrite={false} toneMapped={false} />
      </mesh>
      <pointLight ref={light} position={[0, 1.9, 0.2]} color="#ffae52" distance={9} decay={2} intensity={9} />
    </group>
  )
}

/* ================= banana tree ================= */
function makeLeafGeometry() {
  const g = new THREE.PlaneGeometry(1, 1, 2, 14)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i)
    const t = p.getY(i) + 0.5
    const taper = Math.pow(Math.sin(Math.PI * (0.06 + t * 0.9)), 0.6)
    p.setXYZ(i, t * 2.0, -0.85 * t * t + Math.abs(u) * 0.16, u * 0.7 * taper)
  }
  g.computeVertexNormals()
  return g
}
const leafGeo = makeLeafGeometry()

function BananaTree({ position, scale = 1, phase = 0 }) {
  const crown = useRef()
  useFrame(({ clock }) => {
    if (crown.current) crown.current.rotation.z = Math.sin(clock.elapsedTime * 0.7 + phase) * 0.025
  })

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.2, 2.2, 16]} />
        <meshStandardMaterial color="#86a553" roughness={0.75} />
      </mesh>
      {[0.3, 0.7, 1.1, 1.5, 1.9].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.205 - y * 0.0318, 0.012, 6, 20]} />
          <meshStandardMaterial color="#6d8a3d" roughness={0.8} />
        </mesh>
      ))}
      <group ref={crown} position={[0, 2.2, 0]}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <group key={i} rotation={[0, (i / 7) * Math.PI * 2 + rnd(i) * 0.3, 0]}>
            <mesh
              geometry={leafGeo}
              rotation={[0, 0, 0.55 + rnd(i, 3) * 0.25]}
              scale={0.8 + rnd(i, 5) * 0.3}
              castShadow
            >
              <meshStandardMaterial color={i % 2 ? '#2d7a36' : '#237a3a'} roughness={0.55} side={DOUBLE} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

/* ================= function stage ================= */
const PILLAR = [
  [0.3, 0], [0.3, 0.1], [0.22, 0.18], [0.22, 0.3], [0.17, 0.4], [0.13, 0.55], [0.13, 2.3],
  [0.17, 2.42], [0.22, 2.52], [0.27, 2.6], [0.31, 2.7], [0.31, 2.82], [0.01, 2.82],
]

function Stage() {
  return (
    <group>
      {/* steps */}
      <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.8, 0.18, 3.6]} />
        <Matte color="#4a0a1e" />
      </mesh>
      <mesh position={[0, 0.29, -0.1]} castShadow receiveShadow>
        <boxGeometry args={[5.8, 0.22, 2.7]} />
        <Matte color="#2e1209" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.3, 1.26]}>
        <boxGeometry args={[5.8, 0.05, 0.05]} />
        <Gold />
      </mesh>
      <mesh position={[0, 0.17, 1.8]}>
        <boxGeometry args={[6.8, 0.04, 0.04]} />
        <Gold />
      </mesh>

      {/* velvet backdrop with gold frame and prabhavali */}
      <mesh position={[0, 1.7, -1.2]} receiveShadow>
        <boxGeometry args={[3.7, 2.6, 0.08]} />
        <Matte color="#5b0a21" roughness={1} />
      </mesh>
      <mesh position={[0, 1.7, -1.26]}>
        <boxGeometry args={[3.85, 2.75, 0.05]} />
        <Gold />
      </mesh>
      <mesh position={[0, 1.95, -1.12]}>
        <torusGeometry args={[1.05, 0.035, 16, 64]} />
        <Gold />
      </mesh>
      <mesh position={[0, 1.95, -1.12]}>
        <torusGeometry args={[0.9, 0.02, 12, 64]} />
        <Gold />
      </mesh>
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 1.18, 1.95 + Math.sin(a) * 1.18, -1.12]}>
            <sphereGeometry args={[0.045, 10, 10]} />
            <Gold />
          </mesh>
        )
      })}

      {/* pillars */}
      {[-1.95, 1.95].map((x) => (
        <Turned key={x} pts={PILLAR} position={[x, 0.4, 0]}>
          <Gold side={DOUBLE} />
        </Turned>
      ))}

      {/* beam and arch */}
      <mesh position={[0, 3.32, 0]} castShadow>
        <boxGeometry args={[4.7, 0.2, 0.45]} />
        <Matte color={MAROON} roughness={0.6} />
      </mesh>
      <mesh position={[0, 3.2, 0]}>
        <boxGeometry args={[4.7, 0.04, 0.47]} />
        <Gold />
      </mesh>
      <mesh position={[0, 3.44, 0]}>
        <boxGeometry args={[4.7, 0.04, 0.47]} />
        <Gold />
      </mesh>
      <mesh position={[0, 3.42, 0]}>
        <torusGeometry args={[1.95, 0.07, 16, 64, Math.PI]} />
        <Gold />
      </mesh>
      <mesh position={[0, 3.42, 0]}>
        <torusGeometry args={[1.7, 0.03, 12, 64, Math.PI]} />
        <Gold />
      </mesh>
      <mesh position={[0, 5.45, 0]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <Gold />
      </mesh>
      <mesh position={[0, 5.65, 0]}>
        <coneGeometry args={[0.06, 0.3, 12]} />
        <Gold />
      </mesh>

      {/* kalasam on pedestal */}
      <group position={[0, 0.4, 0.2]}>
        <mesh position={[0, 0.12, 0]} castShadow>
          <cylinderGeometry args={[0.75, 0.8, 0.24, 40]} />
          <Matte color={MAROON} />
        </mesh>
        <mesh position={[0, 0.26, 0]}>
          <cylinderGeometry args={[0.6, 0.6, 0.06, 40]} />
          <Gold />
        </mesh>
        <Kalasam position={[0, 0.29, 0]} scale={1.35} />
      </group>

      {/* decorations */}
      <Thoranam position={[0, 3.2, 0.2]} />
      <SwagMalai position={[0, 3.2, 0.32]} />
      {[
        [1.95, 2.5, 0],
        [1.65, 2.1, 1.2],
        [1.35, 1.7, 2.4],
      ].flatMap(([x, len, ph]) => [
        <HangingMalai key={`l${x}`} position={[-x, 3.2, 0.3]} length={len} phase={ph} />,
        <HangingMalai key={`r${x}`} position={[x, 3.2, 0.3]} length={len} phase={ph + 1.5} />,
      ])}
    </group>
  )
}

/* ================= floor, carpet, kolam ================= */
function Floor() {
  const alpha = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')
    const grad = g.createRadialGradient(128, 128, 20, 128, 128, 128)
    grad.addColorStop(0, '#fff')
    grad.addColorStop(0.55, '#fff')
    grad.addColorStop(1, '#000')
    g.fillStyle = grad
    g.fillRect(0, 0, 256, 256)
    return new THREE.CanvasTexture(c)
  }, [])

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[9, 64]} />
      <meshStandardMaterial color="#1c0610" roughness={0.35} metalness={0.25} transparent alphaMap={alpha} envMapIntensity={0.8} />
    </mesh>
  )
}

function Carpet() {
  return (
    <group position={[0, 0.015, 4.0]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <planeGeometry args={[1.5, 4.6]} />
        <Matte color="#8f1233" roughness={0.95} />
      </mesh>
      {[-0.7, 0.7].map((x) => (
        <mesh key={x} position={[x, 0, 0.002]}>
          <planeGeometry args={[0.06, 4.6]} />
          <Gold />
        </mesh>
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
            position={[Math.cos(a) * 0.45, 0.025, Math.sin(a) * 0.45]}
            rotation={[0, -a, 0]}
            scale={[0.42, 0.012, 0.15]}
          >
            <sphereGeometry args={[1, 16, 8]} />
            <meshStandardMaterial color={CREAM} roughness={0.9} />
          </mesh>
        )
      })}
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 1.05, 0.025, Math.sin(a) * 1.05]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial color={CREAM} />
          </mesh>
        )
      })}
      <mesh position={[0, 0.03, 0]}>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshStandardMaterial color="#e0245e" />
      </mesh>
    </group>
  )
}

/* ================= function objects (orbit) ================= */
function Rings() {
  return (
    <group rotation={[0.5, 0, 0.3]}>
      <mesh position={[-0.2, 0, 0]}>
        <torusGeometry args={[0.3, 0.055, 24, 64]} />
        <Gold />
      </mesh>
      <mesh position={[0.2, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.3, 0.055, 24, 64]} />
        <Gold color="#e8c36a" />
      </mesh>
      <mesh position={[-0.2, 0.34, 0]} scale={0.1}>
        <octahedronGeometry args={[1]} />
        <meshPhysicalMaterial color="#ffffff" roughness={0} metalness={0.1} clearcoat={1} envMapIntensity={3} />
      </mesh>
    </group>
  )
}

function Jhumka({ x = 0 }) {
  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, 0.34, 0]}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <Gold />
      </mesh>
      <mesh position={[0, 0.12, 0]} scale={[1, 0.8, 1]}>
        <sphereGeometry args={[0.26, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Gold side={DOUBLE} />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.26, 0.2, 0.12, 32, 1, true]} />
        <Gold side={DOUBLE} />
      </mesh>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 0.2, -0.02, Math.sin(a) * 0.2]}>
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshPhysicalMaterial color="#fff8ee" roughness={0.2} clearcoat={1} />
          </mesh>
        )
      })}
      <mesh position={[0, -0.09, 0]}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshPhysicalMaterial color="#fff8ee" roughness={0.2} clearcoat={1} />
      </mesh>
    </group>
  )
}

function Earrings() {
  return (
    <group>
      <Jhumka x={-0.4} />
      <Jhumka x={0.4} />
    </group>
  )
}

const BANGLE_COLORS = ['#c1123c', '#c1123c', '#1f8a4c', GOLD, '#1f8a4c', '#c1123c', GOLD]

function Bangles() {
  return (
    <group rotation={[0.25, 0, 0.15]}>
      {BANGLE_COLORS.map((c, i) => (
        <mesh key={i} position={[0, -0.28 + i * 0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.34, 0.04, 16, 48]} />
          <meshPhysicalMaterial
            color={c}
            roughness={0.12}
            metalness={c === GOLD ? 1 : 0.1}
            clearcoat={1}
            envMapIntensity={1.6}
          />
        </mesh>
      ))}
    </group>
  )
}

const BOWL = [
  [0.01, 0], [0.18, 0.01], [0.32, 0.08], [0.42, 0.22], [0.46, 0.34], [0.43, 0.35],
  [0.39, 0.24], [0.28, 0.12], [0.1, 0.06], [0.01, 0.05],
]

function TurmericBowl() {
  return (
    <group position={[0, -0.2, 0]}>
      <Turned pts={BOWL}>
        <Gold side={DOUBLE} />
      </Turned>
      <mesh position={[0, 0.22, 0]} scale={[1, 0.45, 1]}>
        <sphereGeometry args={[0.36, 24, 16]} />
        <Matte color="#f2b705" roughness={1} />
      </mesh>
      <mesh position={[0, 0.38, 0]} scale={[1, 0.5, 1]}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <Matte color="#c1123c" />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 0.5, 0.3, Math.sin(a) * 0.5]}>
            <sphereGeometry args={[0.07, 10, 10]} />
            <Matte color={i % 2 ? '#e0245e' : '#f08a0c'} />
          </mesh>
        )
      })}
    </group>
  )
}

function Cradle() {
  return (
    <group position={[0, -0.25, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.32, 0.32, 1.1, 32, 1, true, Math.PI, Math.PI]} />
        <meshStandardMaterial color="#8a4b1f" roughness={0.55} side={DOUBLE} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.29, 0.29, 1.04, 32, 1, true, Math.PI, Math.PI]} />
        <meshStandardMaterial color={CREAM} roughness={0.9} side={DOUBLE} />
      </mesh>
      {[-0.55, 0.55].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <circleGeometry args={[0.32, 32, Math.PI, Math.PI]} />
          <meshStandardMaterial color="#6e3813" roughness={0.6} side={DOUBLE} />
        </mesh>
      ))}
      {[-0.32, 0.32].map((z) => (
        <mesh key={z} position={[0, 0, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 1.1, 8]} />
          <Gold />
        </mesh>
      ))}
      {[-0.55, 0.55].flatMap((x) =>
        [-0.32, 0.32].map((z) => <Rod key={`${x}${z}`} a={[x, 0, z]} b={[0, 0.95, 0]} />)
      )}
      <mesh position={[0, 0.97, 0]}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <Gold />
      </mesh>
    </group>
  )
}

const POT2 = [
  [0.01, 0], [0.2, 0], [0.36, 0.1], [0.46, 0.28], [0.47, 0.46], [0.38, 0.64],
  [0.3, 0.72], [0.34, 0.8], [0.36, 0.84], [0.3, 0.84], [0.26, 0.76],
]

function PongalPot() {
  return (
    <group position={[0, -0.3, 0]}>
      <Turned pts={POT2}>
        <meshStandardMaterial color="#b4532a" roughness={0.85} side={DOUBLE} />
      </Turned>
      <mesh position={[0, 0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.485, 0.018, 8, 40]} />
        <Matte color="#f2b705" />
      </mesh>
      <mesh position={[0, 0.82, 0]} scale={[1, 0.7, 1]}>
        <sphereGeometry args={[0.26, 20, 16]} />
        <Matte color="#fffdf5" roughness={0.6} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 0.22, 0.86 + rnd(i) * 0.06, Math.sin(a) * 0.22]}>
            <sphereGeometry args={[0.12, 14, 14]} />
            <Matte color="#fffdf5" roughness={0.6} />
          </mesh>
        )
      })}
      {[[0.34, 0.7, 0.1], [-0.3, 0.72, 0.18]].map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <Matte color="#fffdf5" roughness={0.6} />
        </mesh>
      ))}
    </group>
  )
}

function Cake() {
  return (
    <group position={[0, -0.3, 0]}>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.55, 0.55, 0.04, 40]} />
        <Gold />
      </mesh>
      <mesh position={[0, 0.19, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.42, 0.3, 40]} />
        <Matte color="#f6d6c8" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.42, 0.03, 10, 48]} />
        <Matte color="#ffffff" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.46, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.3, 0.24, 40]} />
        <Matte color="#f19ab1" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.3, 0.03, 10, 48]} />
        <Matte color="#ffffff" roughness={0.5} />
      </mesh>
      {[-0.1, 0, 0.1].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.66, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.16, 8]} />
            <Matte color="#fff4e0" />
          </mesh>
          <mesh position={[0, 0.78, 0]} scale={[0.8, 1.7, 0.8]}>
            <sphereGeometry args={[0.03, 10, 10]} />
            <meshBasicMaterial color="#ffd070" toneMapped={false} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.6, 0.18]}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshPhysicalMaterial color="#c1123c" roughness={0.2} clearcoat={1} />
      </mesh>
    </group>
  )
}

function Nadaswaram() {
  return (
    <group rotation={[0, 0, Math.PI / 6]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.045, 0.08, 1.3, 20]} />
        <meshStandardMaterial color="#4a240c" roughness={0.45} />
      </mesh>
      <mesh position={[0, -0.78, 0]}>
        <cylinderGeometry args={[0.08, 0.32, 0.38, 32, 1, true]} />
        <Gold side={DOUBLE} />
      </mesh>
      {[0.3, 0.05, -0.2, -0.45].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.075, 0.014, 8, 24]} />
          <Gold />
        </mesh>
      ))}
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.018, 0.04, 0.16, 10]} />
        <Matte color={CREAM} />
      </mesh>
    </group>
  )
}

const ITEMS = [
  { label: 'Marriage', tamil: 'திருமணம்', el: <Rings />, y: 2.3 },
  { label: 'Ear Piercing', tamil: 'காது குத்து', el: <Earrings />, y: 3.5 },
  { label: 'Seemantham', tamil: 'வளைகாப்பு', el: <Bangles />, y: 2.3 },
  { label: 'Puberty Function', tamil: 'மஞ்சள் நீராட்டு', el: <TurmericBowl />, y: 3.5 },
  { label: 'Naming Ceremony', tamil: 'பெயர் சூட்டு', el: <Cradle />, y: 2.3 },
  { label: 'Housewarming', tamil: 'கிரகப்பிரவேசம்', el: <PongalPot />, y: 3.5 },
  { label: 'Birthday', tamil: 'பிறந்தநாள்', el: <Cake />, y: 2.3 },
  { label: 'Music', tamil: 'நாதஸ்வரம்', el: <Nadaswaram />, y: 3.5 },
]

function Spin({ speed = 0.6, children }) {
  const ref = useRef()
  useFrame((_, d) => {
    if (ref.current) ref.current.rotation.y += d * speed
  })
  return <group ref={ref}>{children}</group>
}

function Orbit() {
  const ref = useRef()
  useFrame((_, d) => {
    if (ref.current) ref.current.rotation.y += d * 0.1
  })
  const R = 4.5

  return (
    <group ref={ref}>
      {ITEMS.map((it, i) => {
        const a = (i / ITEMS.length) * Math.PI * 2
        return (
          <group key={it.label} position={[Math.cos(a) * R, it.y, Math.sin(a) * R]}>
            <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.9}>
              <Spin speed={0.5 + (i % 3) * 0.15}>{it.el}</Spin>
            </Float>
            <Html
              center
              position={[0, -0.95, 0]}
              zIndexRange={[20, 0]}
              distanceFactor={10}
              style={{ pointerEvents: 'none' }}
            >
              <div className="whitespace-nowrap text-center select-none rounded-full border border-gold/50 bg-black/40 px-3 py-1 backdrop-blur-sm">
                <div className="font-tamil text-[11px] leading-tight text-gold">{it.tamil}</div>
                <div className="text-[9px] uppercase tracking-widest text-cream/80">{it.label}</div>
              </div>
            </Html>
          </group>
        )
      })}
    </group>
  )
}

/* ================= camera & motion ================= */
function Rig() {
  useFrame(({ camera, pointer, clock }, delta) => {
    const t = Math.min(clock.elapsedTime / 2.8, 1)
    const e = 1 - Math.pow(1 - t, 3)
    camera.position.z = THREE.MathUtils.lerp(20, 13.5, e)
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 2.2, 2.5, delta)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 3.4 + pointer.y * 0.8 + (1 - e) * 2.5, 2.5, delta)
    camera.lookAt(0, 2.1, 0)
  })
  return null
}

function Sway({ children }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.25) * 0.2
  })
  return <group ref={ref}>{children}</group>
}

export default function HeroScene() {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [0, 5.9, 20], fov: 42 }}
      gl={{ antialias: true }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.15
      }}
    >
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={4} color="#ffe2b0" position={[0, 6, 6]} scale={[12, 4, 1]} />
        <Lightformer form="rect" intensity={2} color="#ff9a5a" position={[-8, 3, 0]} rotation-y={Math.PI / 2} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={2} color="#ffd9a0" position={[8, 3, 0]} rotation-y={-Math.PI / 2} scale={[10, 4, 1]} />
        <Lightformer form="ring" intensity={3} color="#ffffff" position={[0, 8, -4]} scale={6} />
      </Environment>

      <ambientLight intensity={0.25} color="#ffd9b0" />
      <directionalLight
        castShadow
        position={[5, 10, 8]}
        intensity={2.4}
        color="#ffe6c2"
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-camera-near={1}
        shadow-camera-far={35}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
      />

      <Sway>
        <Floor />
        <Carpet />
        <Kolam position={[-2.6, 0, 4.3]} />
        <Kolam position={[2.6, 0, 4.3]} />
        <Stage />
        <Lamp position={[-3.0, 0.18, 1.0]} />
        <Lamp position={[3.0, 0.18, 1.0]} phase={1.7} />
        <BananaTree position={[-4.0, 0, 0.4]} />
        <BananaTree position={[4.0, 0, 0.4]} scale={0.92} phase={2} />
        <Orbit />
      </Sway>

      <ContactShadows position={[0, 0.01, 0]} opacity={0.55} scale={16} blur={2.5} far={4} resolution={512} />
      <Sparkles count={60} scale={[11, 6, 11]} position={[0, 3, 0]} size={3} speed={0.35} color={GOLD} />
      <Rig />
    </Canvas>
  )
}