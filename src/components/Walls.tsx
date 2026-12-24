import { useFrame } from '@react-three/fiber'
import { CoefficientCombineRule, CuboidCollider, RigidBody } from '@react-three/rapier'
import { useMemo } from 'react'
import { CylinderGeometry, MathUtils, MeshStandardMaterial, type Texture } from 'three'
import { ARENA } from '../config'
import { createRandom } from '../random'
import { createBarkTexture, createLogEndTexture } from '../textures'

const { size, wallHeight, wallThickness, wallFriction } = ARENA

const CENTER = (size + wallThickness) / 2
const LOG_RADIUS = wallThickness / 2
const LOG_ROWS = Math.max(1, Math.round(wallHeight / wallThickness))
const POST_RADIUS = 0.34
const POST_HEIGHT = wallHeight + 0.35
/** The fence looks low, but its collider is tall so you can't jump out. */
const COLLIDER_HEIGHT = 12
const SEE_THROUGH_OPACITY = 0.18

const WALL_ANGLES = [0, Math.PI / 2, Math.PI, -Math.PI / 2]

const CORNERS = [
  [-CENTER, -CENTER],
  [CENTER, -CENTER],
  [-CENTER, CENTER],
  [CENTER, CENTER],
]

/** A cylinder with gentle bumps, so it reads as a real log instead of a pipe. */
function createLogGeometry(radius: number, length: number, start: number) {
  const geometry = new CylinderGeometry(radius, radius, length, 20, Math.ceil(length * 2))
  const random = createRandom(start)
  const [a, b, c] = [random.between(0, 6), random.between(0, 6), random.between(0, 6)]
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const y = position.getY(i)
    const z = position.getZ(i)
    const angle = Math.atan2(z, x)
    // Bumps only go inwards, so the log never pokes out past its collider.
    const bump = (Math.sin(y * 1.3 + a) + Math.sin(angle * 2 + y * 0.8 + b) + Math.sin(angle * 5 + c)) / 3
    const scale = 0.95 + bump * 0.05
    position.setXYZ(i, x * scale, y, z * scale)
  }
  geometry.computeVertexNormals()
  return geometry
}

export function Walls() {
  const { bark, logEnd } = useMemo(() => {
    const bark = createBarkTexture()
    bark.repeat.set(2, size / 5)
    return { bark, logEnd: createLogEndTexture() }
  }, [])

  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        {WALL_ANGLES.map((angle) => (
          <CuboidCollider
            key={angle}
            args={[size / 2 + wallThickness, COLLIDER_HEIGHT / 2, wallThickness / 2]}
            position={[Math.sin(angle) * CENTER, COLLIDER_HEIGHT / 2, Math.cos(angle) * CENTER]}
            rotation={[0, angle, 0]}
            friction={wallFriction}
            frictionCombineRule={CoefficientCombineRule.Min}
          />
        ))}
      </RigidBody>

      {WALL_ANGLES.map((angle) => (
        <LogWall key={angle} angle={angle} bark={bark} />
      ))}
      <Posts bark={bark} logEnd={logEnd} />
    </>
  )
}

function LogWall({ angle, bark }: { angle: number; bark: Texture }) {
  const outX = Math.sin(angle)
  const outZ = Math.cos(angle)

  const material = useMemo(
    () => new MeshStandardMaterial({ map: bark, roughness: 0.95, transparent: true }),
    [bark],
  )
  const logs = useMemo(
    () => Array.from({ length: LOG_ROWS }, (_, row) => createLogGeometry(LOG_RADIUS, size, row * 7 + angle * 10 + 50)),
    [angle],
  )

  // When the camera is outside this wall, the wall is between it and the ball, so fade it.
  useFrame(({ camera }, delta) => {
    const isInTheWay = camera.position.x * outX + camera.position.z * outZ > size / 2
    material.opacity = MathUtils.damp(material.opacity, isInTheWay ? SEE_THROUGH_OPACITY : 1, 8, delta)
    material.depthWrite = material.opacity > 0.95
  })

  return (
    <group position={[outX * CENTER, 0, outZ * CENTER]} rotation-y={angle}>
      {logs.map((geometry, row) => (
        <mesh
          key={row}
          castShadow
          receiveShadow
          geometry={geometry}
          material={material}
          position-y={LOG_RADIUS * (row * 2 + 1)}
          rotation={[row * 1.9, 0, Math.PI / 2]}
        />
      ))}
    </group>
  )
}

function Posts({ bark, logEnd }: { bark: Texture; logEnd: Texture }) {
  const sideTexture = useMemo(() => {
    const texture = bark.clone()
    texture.repeat.set(2, 0.4)
    return texture
  }, [bark])

  return CORNERS.map(([x, z], index) => (
    <mesh
      key={index}
      castShadow
      receiveShadow
      position={[x, POST_HEIGHT / 2, z]}
      rotation-y={index * 1.3}
    >
      <cylinderGeometry args={[POST_RADIUS, POST_RADIUS, POST_HEIGHT, 28]} />
      <meshStandardMaterial attach="material-0" map={sideTexture} roughness={0.95} />
      <meshStandardMaterial attach="material-1" map={logEnd} roughness={0.9} />
      <meshStandardMaterial attach="material-2" map={logEnd} roughness={0.9} />
    </mesh>
  ))
}
