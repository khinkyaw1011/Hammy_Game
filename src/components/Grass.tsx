import { useLayoutEffect, useMemo, useRef } from 'react'
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Object3D, type InstancedMesh } from 'three'
import { isLawn } from '../game/layout'
import { createRandom } from '../random'
import { THEME } from '../theme'

type GrassProps = {
  count: number
  /** Blades grow between these two distances from the middle, measured to the sides of a square. */
  from: number
  to: number
  height: [min: number, max: number]
  width: number
}

/** One bent blade: dark at the root, bright at the tip, and lit from above like the ground. */
function createBladeGeometry() {
  const geometry = new BufferGeometry()
  const positions = [-0.5, 0, 0, 0.5, 0, 0, -0.32, 0.55, 0.08, 0.32, 0.55, 0.08, 0, 1, 0.34]
  const shades = [0.75, 0.75, 1, 1, 1.3]
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(shades.flatMap(() => [0, 1, 0])), 3))
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(shades.flatMap((s) => [s, s, s])), 3))
  geometry.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4])
  return geometry
}

/** Many grass blades drawn as a single instanced mesh. */
export function Grass({ count, from, to, height, width }: GrassProps) {
  const mesh = useRef<InstancedMesh>(null)
  const geometry = useMemo(createBladeGeometry, [])
  const [minHeight, maxHeight] = height

  useLayoutEffect(() => {
    if (!mesh.current) return
    const random = createRandom(count)
    const blade = new Object3D()
    const color = new Color()

    for (let i = 0; i < count; i++) {
      let x = 0
      let z = 0
      do {
        x = random.between(-to, to)
        z = random.between(-to, to)
      } while (Math.max(Math.abs(x), Math.abs(z)) < from || !isLawn(x, z))

      // Slow waves across the field make taller, yellower patches instead of an even carpet.
      const patch = (Math.sin(x * 0.55 + z * 0.3) + Math.sin(z * 0.7 - x * 0.25)) / 4 + 0.5
      const tall = minHeight + (maxHeight - minHeight) * (random.next() * 0.6 + patch * 0.4)

      blade.position.set(x, 0, z)
      blade.rotation.set(random.between(-0.35, 0.35), random.between(0, Math.PI * 2), 0)
      blade.scale.set(width * random.between(0.7, 1.3), tall, tall)
      blade.updateMatrix()
      mesh.current.setMatrixAt(i, blade.matrix)

      const shade = Math.min(0.999, random.next() * 0.6 + patch * 0.4) * THEME.grass.length
      mesh.current.setColorAt(i, color.set(THEME.grass[Math.floor(shade)]))
    }
    mesh.current.instanceMatrix.needsUpdate = true
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true
    mesh.current.computeBoundingSphere()
  }, [count, from, to, minHeight, maxHeight, width])

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, count]} receiveShadow>
      <meshLambertMaterial vertexColors side={DoubleSide} />
    </instancedMesh>
  )
}
