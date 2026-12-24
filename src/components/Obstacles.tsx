import { useFrame } from '@react-three/fiber'
import { BallCollider, CoefficientCombineRule, CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier'
import { useMemo, useRef } from 'react'
import { MathUtils, type Group } from 'three'
import { MUSHROOM } from '../config'
import { burst } from '../game/effects'
import { MUSHROOMS, ROCKS, STUMPS, type Spot } from '../game/layout'
import { player } from '../game/player'
import { sounds } from '../game/sounds'
import { createBarkTexture, createLogEndTexture } from '../textures'
import { THEME } from '../theme'
import { createLumpGeometry } from './lumps'

const STUMP_HEIGHT = 0.8

export function Obstacles() {
  const rockShape = useMemo(() => createLumpGeometry(9, 0.08), [])
  const { bark, logEnd } = useMemo(() => {
    const bark = createBarkTexture()
    bark.repeat.set(3, 0.3)
    return { bark, logEnd: createLogEndTexture() }
  }, [])

  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        {STUMPS.map(({ x, z, radius }, index) => (
          <group key={index} position={[x, STUMP_HEIGHT / 2, z]}>
            <CylinderCollider
              args={[STUMP_HEIGHT / 2, radius]}
              friction={0}
              frictionCombineRule={CoefficientCombineRule.Min}
            />
            <mesh castShadow receiveShadow rotation-y={index}>
              <cylinderGeometry args={[radius * 0.97, radius * 1.12, STUMP_HEIGHT, 32]} />
              <meshStandardMaterial attach="material-0" map={bark} roughness={0.95} />
              <meshStandardMaterial attach="material-1" map={logEnd} roughness={0.9} />
              <meshStandardMaterial attach="material-2" map={logEnd} roughness={0.9} />
            </mesh>
          </group>
        ))}

        {/* Half-buried, so you can roll up and over them. */}
        {ROCKS.map(({ x, z, radius }, index) => (
          <group key={index} position={[x, -radius * 0.35, z]} rotation-y={index * 2}>
            <BallCollider args={[radius]} />
            <mesh castShadow receiveShadow geometry={rockShape} scale={radius}>
              <meshStandardMaterial color={THEME.rock} roughness={1} />
            </mesh>
          </group>
        ))}
      </RigidBody>

      {MUSHROOMS.map((spot, index) => (
        <Mushroom key={index} spot={spot} />
      ))}
    </>
  )
}

const CAP_SPOTS = [
  [0, 1, 0.17],
  [0.9, 0.62, 0.13],
  [2.3, 0.68, 0.15],
  [3.6, 0.6, 0.12],
  [4.9, 0.66, 0.15],
]

/** Launches the ball upwards when it rolls on. The ball passes through, so it never blocks you. */
function Mushroom({ spot: { x, z, radius } }: { spot: Spot }) {
  const model = useRef<Group>(null)
  const squash = useRef(0)

  // A springy wobble that fades out after each launch.
  useFrame(({ clock }, delta) => {
    if (!model.current) return
    squash.current = MathUtils.damp(squash.current, 0, 4, delta)
    const wobble = Math.cos(clock.elapsedTime * 26) * squash.current * 0.35
    model.current.scale.set(1 + wobble * 0.6, 1 - wobble, 1 + wobble * 0.6)
  })

  const launch = () => {
    const { body } = player
    if (!body) return
    const { x: speedX, z: speedZ } = body.linvel()
    body.setLinvel(
      { x: speedX * MUSHROOM.keepSpeed, y: MUSHROOM.launchSpeed, z: speedZ * MUSHROOM.keepSpeed },
      true,
    )
    squash.current = 1
    sounds.mushroom()
    burst({ x, y: 0.6, z }, '#ffe9c9', 12)
  }

  return (
    <group position={[x, 0, z]}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider
          sensor
          args={[radius * 0.6, 0.3, radius * 0.6]}
          position={[0, 0.3, 0]}
          onIntersectionEnter={({ other }) => {
            if (other.rigidBodyObject?.name === 'ball') launch()
          }}
        />
      </RigidBody>

      <group ref={model}>
        <mesh castShadow position-y={0.13}>
          <cylinderGeometry args={[radius * 0.32, radius * 0.42, 0.26, 24]} />
          <meshStandardMaterial color={THEME.mushroomStem} roughness={0.9} />
        </mesh>
        <group position-y={0.2} scale={[radius, radius * 0.55, radius]}>
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={THEME.mushroom} roughness={0.45} />
          </mesh>
          <mesh rotation-x={Math.PI / 2}>
            <circleGeometry args={[1, 40]} />
            <meshStandardMaterial color={THEME.mushroomStem} roughness={1} />
          </mesh>
          {CAP_SPOTS.map(([angle, height, size], index) => {
            const out = Math.sqrt(1 - height * height)
            return (
              <mesh
                key={index}
                position={[Math.cos(angle) * out, height, Math.sin(angle) * out]}
                scale={[size, size * 0.6, size]}
              >
                <sphereGeometry args={[1, 16, 12]} />
                <meshStandardMaterial color={THEME.mushroomStem} roughness={0.7} />
              </mesh>
            )
          })}
        </group>
      </group>
    </group>
  )
}
