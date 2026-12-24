import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { CanvasTexture, DoubleSide, LatheGeometry, SRGBColorSpace, Vector2, type Group } from 'three'
import { GAME } from '../config'
import { burst } from '../game/effects'
import { player } from '../game/player'
import { useGame, type Seed } from '../game/store'
import { THEME } from '../theme'

/** How close the ball's middle must be to collect a seed. */
const REACH = 0.95

/** A teardrop, pointed at the top. */
function createSeedGeometry() {
  const profile = Array.from({ length: 21 }, (_, i) => {
    const t = i / 20
    return new Vector2(Math.sin(Math.PI * Math.pow(t, 0.72)) * 0.17 * (1 - t * 0.35), t * 0.6 - 0.3)
  })
  return new LatheGeometry(profile, 28).scale(1, 1, 0.6)
}

function createStripeTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 8
  const context = canvas.getContext('2d')!
  context.fillStyle = '#2b2320'
  context.fillRect(0, 0, 256, 8)
  context.fillStyle = '#fff3dc'
  for (let i = 0; i < 9; i++) context.fillRect(i * 28.4 + 6, 0, 11, 8)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function Seeds() {
  const seeds = useGame((state) => state.wild)
  const models = useRef(new Map<number, Group>())
  const geometry = useMemo(createSeedGeometry, [])
  const stripes = useMemo(createStripeTexture, [])

  useFrame(({ clock }) => {
    const state = useGame.getState()
    for (const seed of state.wild) {
      const model = models.current.get(seed.id)
      if (model) {
        model.position.y = seed.y + Math.sin(clock.elapsedTime * 2.5 + seed.id) * 0.08
        model.rotation.y = clock.elapsedTime * 1.8 + seed.id
      }
    }

    if (state.phase !== 'playing') return
    const isBagFull = state.seeds >= GAME.maxSeeds
    const found = state.wild.find(
      ({ x, y, z, isGolden }) =>
        (isGolden || !isBagFull) &&
        Math.hypot(player.position.x - x, player.position.y - y, player.position.z - z) < REACH,
    )
    if (found) {
      burst(found, found.isGolden ? THEME.gold : '#fff3dc', found.isGolden ? 34 : 10)
      state.collectSeed(found)
    }
  })

  return seeds.map((seed) => (
    <group key={seed.id}>
      <group
        ref={(model) => {
          if (model) models.current.set(seed.id, model)
          else models.current.delete(seed.id)
        }}
        position={[seed.x, seed.y, seed.z]}
      >
        <mesh castShadow geometry={geometry} rotation-z={0.25} scale={seed.isGolden ? 1.5 : 1.1}>
          {seed.isGolden ? (
            <meshStandardMaterial
              color={THEME.gold}
              emissive={THEME.gold}
              emissiveIntensity={0.45}
              metalness={0.5}
              roughness={0.25}
              side={DoubleSide}
            />
          ) : (
            <meshStandardMaterial map={stripes} roughness={0.5} side={DoubleSide} />
          )}
        </mesh>
      </group>
      <SeedMarker seed={seed} />
    </group>
  ))
}

/** A glowing ring in the grass, so seeds are easy to spot from far away. */
function SeedMarker({ seed: { x, z, isGolden } }: { seed: Seed }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[x, isGolden ? 0.72 : 0.17, z]}>
      <ringGeometry args={[0.34, 0.44, 36]} />
      <meshBasicMaterial color={isGolden ? THEME.gold : '#fff6c8'} transparent opacity={0.75} depthWrite={false} />
    </mesh>
  )
}
