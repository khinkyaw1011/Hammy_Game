import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Object3D, type InstancedMesh } from 'three'
import { ARENA } from '../config'
import { createRandom } from '../random'

const COUNT = 70
const dummy = new Object3D()

/** Glowing dots that drift and blink over the night meadow. */
export function Fireflies() {
  const mesh = useRef<InstancedMesh>(null)
  const flies = useMemo(() => {
    const random = createRandom(19)
    const reach = ARENA.size * 0.6
    return Array.from({ length: COUNT }, () => ({
      x: random.between(-reach, reach),
      y: random.between(0.5, 2.4),
      z: random.between(-reach, reach),
      start: random.between(0, 40),
    }))
  }, [])

  useFrame(({ clock }) => {
    flies.forEach(({ x, y, z, start }, index) => {
      const time = clock.elapsedTime * 0.5 + start
      dummy.position.set(x + Math.sin(time) * 1.4, y + Math.sin(time * 1.7) * 0.4, z + Math.cos(time * 0.8) * 1.4)
      dummy.scale.setScalar(0.045 * Math.max(0.1, Math.sin(time * 4)))
      dummy.updateMatrix()
      mesh.current?.setMatrixAt(index, dummy.matrix)
    })
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, COUNT]} frustumCulled={false}>
      <sphereGeometry args={[1, 8, 6]} />
      <meshBasicMaterial color="#f6ff9a" fog={false} />
    </instancedMesh>
  )
}
