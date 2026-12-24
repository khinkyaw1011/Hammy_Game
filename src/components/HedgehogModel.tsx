import { useMemo } from 'react'
import { BufferAttribute, Color, ConeGeometry, Matrix4, Quaternion, Vector3, type BufferGeometry } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { createRandom } from '../random'
import { THEME } from '../theme'

const { spikes, tips, face } = THEME.hedgehog

/** A coat of spikes over the back and sides, leaving the face and tummy bare. */
function createSpikesGeometry() {
  const random = createRandom(63)
  const up = new Vector3(0, 1, 0)
  const root = new Color(spikes)
  const tip = new Color(tips)
  const parts: BufferGeometry[] = []
  const total = 330

  for (let i = 0; i < total; i++) {
    const y = 1 - ((i + 0.5) / total) * 2
    const ring = Math.sqrt(1 - y * y)
    const angle = i * Math.PI * (3 - Math.sqrt(5))
    const out = new Vector3(Math.cos(angle) * ring, y, Math.sin(angle) * ring)
    if (out.y < -0.25 || out.z > 0.62) continue

    const spike = new ConeGeometry(0.03, random.between(0.17, 0.24), 5)
    const position = spike.attributes.position
    const colors = new Float32Array(position.count * 3)
    for (let v = 0; v < position.count; v++) (position.getY(v) > 0 ? tip : root).toArray(colors, v * 3)
    spike.setAttribute('color', new BufferAttribute(colors, 3))

    // Spikes lean towards the tail.
    const lean = out.clone().add(new Vector3(0, 0.1, -0.45)).normalize()
    const place = new Vector3(out.x * 0.36, out.y * 0.32 + 0.34, out.z * 0.42 - 0.04)
    spike.applyMatrix4(
      new Matrix4().compose(place, new Quaternion().setFromUnitVectors(up, lean), new Vector3(1, 1, 1)),
    )
    parts.push(spike)
  }
  return mergeGeometries(parts)
}

/** Faces +Z with its feet at y = 0. */
export function HedgehogModel() {
  const spikesGeometry = useMemo(createSpikesGeometry, [])
  return (
    <>
      <mesh castShadow geometry={spikesGeometry}>
        <meshStandardMaterial vertexColors roughness={0.8} />
      </mesh>
      <mesh castShadow position={[0, 0.33, -0.03]} scale={[0.35, 0.31, 0.42]}>
        <sphereGeometry args={[1, 24, 18]} />
        <meshStandardMaterial color={spikes} roughness={1} />
      </mesh>
      <Ball at={[0, 0.26, 0.24]} size={[0.24, 0.22, 0.24]} color={face} />
      <Ball at={[0, 0.23, 0.45]} size={[0.1, 0.09, 0.13]} color={face} />
      <Ball at={[0, 0.26, 0.58]} size={0.045} color="#1c1412" />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Ball at={[side * 0.11, 0.34, 0.42]} size={0.038} color="#1c1412" />
          <Ball at={[side * 0.2, 0.44, 0.22]} size={[0.07, 0.08, 0.04]} color={face} />
          <Ball at={[side * 0.17, 0.04, 0.2]} size={[0.06, 0.05, 0.09]} color={face} />
          <Ball at={[side * 0.19, 0.04, -0.2]} size={[0.06, 0.05, 0.09]} color={face} />
        </group>
      ))}
    </>
  )
}

function Ball({ at, size, color }: { at: [number, number, number]; size: number | [number, number, number]; color: string }) {
  return (
    <mesh position={at} scale={size}>
      <sphereGeometry args={[1, 20, 14]} />
      <meshStandardMaterial color={color} roughness={color === face ? 0.9 : 0.2} />
    </mesh>
  )
}
