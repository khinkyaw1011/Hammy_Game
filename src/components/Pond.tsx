import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { MeshPhysicalMaterial } from 'three'
import { GAME } from '../config'
import { burst } from '../game/effects'
import { POND } from '../game/layout'
import { player } from '../game/player'
import { useGame } from '../game/store'
import { createRandom } from '../random'
import { createRippleTexture } from '../textures'
import { THEME } from '../theme'
import { createLumpGeometry } from './lumps'

const { x: pondX, z: pondZ, radius } = POND

/** Shallow water you can roll through. It fills your water, which then drips as you roll. */
export function Pond() {
  const water = useRef<MeshPhysicalMaterial>(null)
  const dripIn = useRef(0)
  const ripples = useMemo(createRippleTexture, [])
  const pebble = useMemo(() => createLumpGeometry(4, 0.1), [])
  const pebbles = useMemo(() => {
    const random = createRandom(88)
    return Array.from({ length: 26 }, (_, i) => ({
      angle: (i / 26) * Math.PI * 2 + random.between(-0.05, 0.05),
      size: random.between(0.16, 0.3),
      turn: random.between(0, 6),
    }))
  }, [])

  useFrame(({ clock }, delta) => {
    if (water.current) {
      ripples.offset.set(Math.sin(clock.elapsedTime * 0.25) * 0.15, clock.elapsedTime * 0.03)
    }
    const { phase, water: carried, fillWater } = useGame.getState()
    if (phase !== 'playing') return

    dripIn.current -= delta
    const speed = Math.hypot(player.velocity.x, player.velocity.z)
    const isInPond =
      Math.hypot(player.position.x - pondX, player.position.z - pondZ) < radius && player.position.y < 0.8

    if (isInPond) {
      if (carried < GAME.maxWater) burst({ ...player.position, y: 0.2 }, '#a5dcf5', 24)
      fillWater()
    }
    if ((isInPond || carried > 0) && speed > 1 && dripIn.current <= 0) {
      dripIn.current = isInPond ? 0.06 : 0.22
      burst({ x: player.position.x, y: 0.15, z: player.position.z }, '#8fd0f0', isInPond ? 3 : 1)
    }
  })

  return (
    <group position={[pondX, 0, pondZ]}>
      <mesh receiveShadow rotation-x={-Math.PI / 2} position-y={0.05}>
        <circleGeometry args={[radius, 56]} />
        <meshPhysicalMaterial
          ref={water}
          color="#4aa3c7"
          bumpMap={ripples}
          bumpScale={1.2}
          roughness={0.12}
          envMapIntensity={1.6}
        />
      </mesh>
      {pebbles.map(({ angle, size, turn }, index) => (
        <mesh
          key={index}
          castShadow
          receiveShadow
          geometry={pebble}
          position={[Math.cos(angle) * radius, size * 0.1, Math.sin(angle) * radius]}
          rotation-y={turn}
          scale={[size * 1.2, size * 0.5, size]}
        >
          <meshStandardMaterial color={THEME.rock} roughness={1} />
        </mesh>
      ))}
      {[[-1.2, -0.9, 0.34], [-0.7, -1.4, 0.24], [1.3, 0.9, 0.3]].map(([x, z, size], index) => (
        <mesh key={index} rotation={[-Math.PI / 2, 0, index * 2]} position={[x, 0.07, z]}>
          <circleGeometry args={[size, 26, 0.3, Math.PI * 2 - 0.6]} />
          <meshStandardMaterial color="#5f9a3f" roughness={0.7} />
        </mesh>
      ))}
    </group>
  )
}
