import { Billboard } from '@react-three/drei/core/Billboard'
import { useMemo, type Ref } from 'react'
import { Shape, ShapeGeometry, type Group } from 'three'

const GAP = 0.27

function createHeartGeometry() {
  const heart = new Shape()
  heart.moveTo(0, -0.11)
  heart.bezierCurveTo(-0.16, 0.01, -0.12, 0.12, -0.055, 0.12)
  heart.bezierCurveTo(-0.02, 0.12, 0, 0.09, 0, 0.065)
  heart.bezierCurveTo(0, 0.09, 0.02, 0.12, 0.055, 0.12)
  heart.bezierCurveTo(0.12, 0.12, 0.16, 0.01, 0, -0.11)
  return new ShapeGeometry(heart)
}

/** One heart per hit left. The owner shows and hides the children of `row`. */
export function Hearts({ row, count }: { row: Ref<Group>; count: number }) {
  const geometry = useMemo(createHeartGeometry, [])
  return (
    <Billboard>
      <group ref={row}>
        {Array.from({ length: count }, (_, index) => (
          <mesh key={index} geometry={geometry} position-x={(index - (count - 1) / 2) * GAP}>
            <meshBasicMaterial color="#ff4d5e" />
          </mesh>
        ))}
      </group>
    </Billboard>
  )
}
