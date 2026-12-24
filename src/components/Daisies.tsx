import { useLayoutEffect, useMemo, useRef } from 'react'
import { CircleGeometry, DoubleSide, Object3D, Shape, ShapeGeometry, type InstancedMesh } from 'three'
import { isLawn } from '../game/layout'
import { createRandom } from '../random'

const PETALS = 9

export function createPetalGeometry() {
  const shape = new Shape()
  const steps = PETALS * 10
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2
    const radius = 0.45 + 0.55 * Math.sqrt(Math.abs(Math.cos((angle * PETALS) / 2)))
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  return new ShapeGeometry(shape).rotateX(-Math.PI / 2)
}

/** Little flowers scattered in loose clumps over a square lawn. */
export function Daisies({ count, reach }: { count: number; reach: number }) {
  const petals = useRef<InstancedMesh>(null)
  const centres = useRef<InstancedMesh>(null)
  const petalShape = useMemo(createPetalGeometry, [])
  const centreShape = useMemo(() => new CircleGeometry(0.34, 12).rotateX(-Math.PI / 2).translate(0, 0.08, 0), [])

  useLayoutEffect(() => {
    if (!petals.current || !centres.current) return
    const random = createRandom(5)
    const flower = new Object3D()
    let clumpX = 0
    let clumpZ = 0

    for (let i = 0; i < count; i++) {
      if (i % 7 === 0) {
        clumpX = random.between(-reach, reach)
        clumpZ = random.between(-reach, reach)
      }
      const x = Math.max(-reach, Math.min(reach, clumpX + random.between(-1, 1)))
      const z = Math.max(-reach, Math.min(reach, clumpZ + random.between(-1, 1)))
      flower.position.set(x, random.between(0.09, 0.14), z)
      flower.rotation.set(random.between(-0.3, 0.5), random.between(0, 6), random.between(-0.3, 0.3))
      flower.scale.setScalar(isLawn(x, z) ? random.between(0.045, 0.07) : 0)
      flower.updateMatrix()
      petals.current.setMatrixAt(i, flower.matrix)
      centres.current.setMatrixAt(i, flower.matrix)
    }
    for (const mesh of [petals.current, centres.current]) {
      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingSphere()
    }
  }, [count, reach])

  return (
    <>
      <instancedMesh ref={petals} args={[petalShape, undefined, count]} receiveShadow>
        <meshLambertMaterial color="#fffaf0" side={DoubleSide} />
      </instancedMesh>
      <instancedMesh ref={centres} args={[centreShape, undefined, count]} receiveShadow>
        <meshLambertMaterial color="#f2b632" side={DoubleSide} />
      </instancedMesh>
    </>
  )
}
