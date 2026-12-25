import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { useMemo } from 'react'
import { ARENA } from '../config'
import { isTouch } from '../device'
import { createLawnTexture } from '../textures'
import { Daisies } from './Daisies'
import { Grass } from './Grass'

const { size, wallThickness, floorFriction } = ARENA

const HALF_THICKNESS = 0.25
const HALF_OUTER = size / 2 + wallThickness
const GROUND_SIZE = 240
/** How many metres of ground one copy of the lawn texture covers. */
const LAWN_TILE = 6

export function Floor() {
  const lawn = useMemo(() => {
    const texture = createLawnTexture()
    texture.repeat.setScalar(GROUND_SIZE / LAWN_TILE)
    return texture
  }, [])

  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider
          args={[HALF_OUTER, HALF_THICKNESS, HALF_OUTER]}
          position={[0, -HALF_THICKNESS, 0]}
          friction={floorFriction}
        />
      </RigidBody>

      <mesh receiveShadow rotation-x={-Math.PI / 2}>
        <planeGeometry args={[GROUND_SIZE, GROUND_SIZE]} />
        <meshStandardMaterial map={lawn} roughness={1} />
      </mesh>

      {/* Short lawn to roll on, and longer wild grass outside the fence. Looks only, no physics. */}
      <Grass count={isTouch ? 30000 : 95000} from={0} to={size / 2} height={[0.05, 0.14]} width={isTouch ? 0.045 : 0.024} />
      <Grass count={isTouch ? 9000 : 26000} from={HALF_OUTER} to={HALF_OUTER + 14} height={[0.2, 0.55]} width={isTouch ? 0.085 : 0.05} />
      <Daisies count={260} reach={size / 2 - 0.3} />
    </>
  )
}
