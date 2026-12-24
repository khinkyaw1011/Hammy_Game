import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { Color, Object3D, Vector3, type InstancedMesh } from 'three'
import { pendingBursts } from '../game/effects'

const POOL_SIZE = 160
const LIFETIME = 0.7

type Particle = { position: Vector3; velocity: Vector3; life: number; size: number }

const dummy = new Object3D()
const color = new Color()

/** Little bits that fly out when something happens. Reuses one fixed pool. */
export function Particles() {
  const mesh = useRef<InstancedMesh>(null)
  const next = useRef(0)
  const pool = useRef<Particle[]>(
    Array.from({ length: POOL_SIZE }, () => ({
      position: new Vector3(),
      velocity: new Vector3(),
      life: 0,
      size: 0,
    })),
  )

  useFrame((_, delta) => {
    if (!mesh.current) return

    for (const { x, y, z, color: name, count } of pendingBursts.splice(0)) {
      color.set(name)
      for (let i = 0; i < count; i++) {
        const index = next.current
        next.current = (index + 1) % POOL_SIZE
        const particle = pool.current[index]
        const angle = Math.random() * Math.PI * 2
        const speed = 1.5 + Math.random() * 3
        particle.position.set(x, y, z)
        particle.velocity.set(Math.cos(angle) * speed, 2 + Math.random() * 4, Math.sin(angle) * speed)
        particle.life = LIFETIME * (0.6 + Math.random() * 0.4)
        particle.size = 0.05 + Math.random() * 0.06
        mesh.current.setColorAt(index, color)
      }
      if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true
    }

    pool.current.forEach((particle, index) => {
      particle.life = Math.max(0, particle.life - delta)
      particle.velocity.y -= 12 * delta
      particle.position.addScaledVector(particle.velocity, delta)
      dummy.position.copy(particle.position)
      dummy.scale.setScalar(particle.size * Math.min(1, (particle.life / LIFETIME) * 2))
      dummy.updateMatrix()
      mesh.current!.setMatrixAt(index, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, POOL_SIZE]} frustumCulled={false}>
      <sphereGeometry args={[1, 8, 6]} />
      <meshBasicMaterial />
    </instancedMesh>
  )
}
