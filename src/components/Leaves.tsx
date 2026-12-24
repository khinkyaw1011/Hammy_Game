import { useLayoutEffect, useMemo, useRef } from 'react'
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Object3D, Vector3, type InstancedMesh } from 'three'
import { createRandom } from '../random'
import { THEME } from '../theme'

export type Crown = { center: [number, number, number]; size: number }

const LEAVES_PER_CROWN = 420

/** A pointed leaf, folded a little along its middle. */
function createLeafGeometry() {
  const geometry = new BufferGeometry()
  const positions = [0, 0, -0.5, 0.26, 0.05, 0, 0, 0, 0.5, -0.26, 0.05, 0]
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]), 3))
  geometry.setIndex([0, 2, 1, 0, 3, 2])
  return geometry
}

/** Covers every tree crown in leaves, all drawn as one instanced mesh. */
export function Leaves({ crowns }: { crowns: Crown[] }) {
  const mesh = useRef<InstancedMesh>(null)
  const geometry = useMemo(createLeafGeometry, [])
  const count = crowns.length * LEAVES_PER_CROWN

  useLayoutEffect(() => {
    if (!mesh.current) return
    const random = createRandom(41)
    const leaf = new Object3D()
    const up = new Vector3(0, 1, 0)
    const outward = new Vector3()
    const color = new Color()

    crowns.forEach(({ center, size }, crown) => {
      for (let i = 0; i < LEAVES_PER_CROWN; i++) {
        outward.set(random.between(-1, 1), random.between(-1, 1), random.between(-1, 1)).normalize()
        const distance = size * random.between(0.9, 1.12)
        leaf.position.set(
          center[0] + outward.x * distance,
          center[1] + outward.y * distance * 0.85,
          center[2] + outward.z * distance,
        )
        outward.x += random.between(-0.5, 0.5)
        outward.y += random.between(-0.1, 0.7)
        outward.z += random.between(-0.5, 0.5)
        leaf.quaternion.setFromUnitVectors(up, outward.normalize())
        leaf.rotateY(random.between(0, Math.PI * 2))
        leaf.scale.setScalar(random.between(0.24, 0.44))
        leaf.updateMatrix()
        const index = crown * LEAVES_PER_CROWN + i
        mesh.current!.setMatrixAt(index, leaf.matrix)
        color.set(random.pick(THEME.leaves)).multiplyScalar(random.between(0.85, 1.25))
        mesh.current!.setColorAt(index, color)
      }
    })
    mesh.current.instanceMatrix.needsUpdate = true
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true
    mesh.current.computeBoundingSphere()
  }, [crowns])

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, count]} receiveShadow>
      <meshLambertMaterial side={DoubleSide} />
    </instancedMesh>
  )
}
