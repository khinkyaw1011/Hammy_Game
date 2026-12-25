import { RoundedBox } from '@react-three/drei/core/RoundedBox'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { DoubleSide, type BufferGeometry, type Group, type Mesh } from 'three'
import type { CropKind } from '../config'
import { burst } from '../game/effects'
import { BED_REACH, BEDS } from '../game/layout'
import { LEVELS } from '../game/levels'
import { player } from '../game/player'
import { growth, useGame } from '../game/store'
import { createSoilTexture } from '../textures'
import { THEME } from '../theme'
import { createCropShapes } from './cropShapes'

/** Seconds between jobs on one bed, so a fast pass does one job and a slow one does several. */
const JOB_GAP = 0.3
const SOIL_TOP = 0.13

const BURST_COLORS = { planted: '#8a5a34', watered: '#6cc4ee', harvested: '#ffd257' }

export function Garden() {
  const shapes = useMemo(createCropShapes, [])
  const soil = useMemo(createSoilTexture, [])
  const bedCount = useGame((state) => LEVELS[state.level - 1].beds)
  const waits = useRef(BEDS.map(() => 0))

  useFrame((_, delta) => {
    const { phase, level, tendBed } = useGame.getState()
    if (phase !== 'playing') return
    waits.current.forEach((wait, index) => {
      waits.current[index] = wait - delta
    })
    if (player.position.y > 1) return

    const index = BEDS.findIndex(
      ({ x, z }, i) =>
        i < LEVELS[level - 1].beds &&
        Math.abs(player.position.x - x) < BED_REACH + 0.1 && Math.abs(player.position.z - z) < BED_REACH + 0.1,
    )
    if (index < 0 || waits.current[index] > 0) return
    const job = tendBed(index)
    if (!job) return
    waits.current[index] = JOB_GAP
    burst({ ...BEDS[index], y: 0.3 }, BURST_COLORS[job], job === 'harvested' ? 20 : 10)
  })

  return BEDS.slice(0, bedCount).map(({ x, z }, index) => (
    <group key={index} position={[x, 0, z]}>
      <Soil index={index} map={soil} />
      <Plant index={index} shapes={shapes} />
    </group>
  ))
}

function Soil({ index, map }: { index: number; map: ReturnType<typeof createSoilTexture> }) {
  const stage = useGame((state) => state.beds[index].stage)
  const isWet = stage === 'growing' || stage === 'ripe'
  const width = BED_REACH * 2
  return (
    <>
      <RoundedBox receiveShadow args={[width, 0.2, width]} radius={0.07} position-y={SOIL_TOP - 0.1}>
        <meshStandardMaterial map={map} color={isWet ? '#8d7a6c' : '#ffffff'} roughness={isWet ? 0.6 : 1} />
      </RoundedBox>
      {[0, 1, 2, 3].map((side) => (
        <group key={side} rotation-y={(side * Math.PI) / 2}>
          <mesh castShadow receiveShadow position={[0, 0.08, BED_REACH + 0.03]}>
            <boxGeometry args={[width + 0.14, 0.18, 0.08]} />
            <meshStandardMaterial color={THEME.barkLight} roughness={0.9} />
          </mesh>
        </group>
      ))}
    </>
  )
}

function Plant({ index, shapes }: { index: number; shapes: Record<CropKind | 'sprout', BufferGeometry> }) {
  const { stage, crop } = useGame((state) => state.beds[index])
  const plant = useRef<Mesh>(null)
  const sprout = useRef<Mesh>(null)
  const marker = useRef<Group>(null)

  useFrame(({ clock }) => {
    const time = clock.elapsedTime + index
    if (plant.current && sprout.current) {
      const grown = growth[index]
      sprout.current.visible = grown < 0.3
      plant.current.visible = grown >= 0.3
      // Ripe plants bounce a little to catch your eye.
      const bounce = stage === 'ripe' ? Math.sin(time * 6) * 0.05 : 0
      const size = 0.25 + grown * 0.85
      plant.current.scale.set(size * (1 - bounce), size * (1 + bounce), size * (1 - bounce))
      plant.current.rotation.z = Math.sin(time * 1.6) * 0.03
    }
    if (marker.current) {
      marker.current.position.y = 0.85 + Math.sin(time * 3) * 0.08
    }
  })

  if (stage === 'empty') return null
  return (
    <>
      <mesh ref={sprout} geometry={shapes.sprout} position-y={SOIL_TOP}>
        <meshStandardMaterial vertexColors side={DoubleSide} roughness={0.8} />
      </mesh>
      <mesh ref={plant} castShadow receiveShadow visible={false} geometry={shapes[crop]} position-y={SOIL_TOP}>
        <meshStandardMaterial
          vertexColors
          side={DoubleSide}
          roughness={0.75}
          emissive={THEME.gold}
          emissiveIntensity={crop === 'golden' ? 0.3 : 0}
        />
      </mesh>

      {/* A floating drop means "water me". */}
      {stage === 'dry' && (
        <group ref={marker}>
          <mesh>
            <sphereGeometry args={[0.13, 18, 14]} />
            <meshStandardMaterial color="#3aa7e8" emissive="#1f7fc0" emissiveIntensity={0.5} roughness={0.15} />
          </mesh>
          <mesh position-y={0.14}>
            <coneGeometry args={[0.112, 0.22, 18]} />
            <meshStandardMaterial color="#3aa7e8" emissive="#1f7fc0" emissiveIntensity={0.5} roughness={0.15} />
          </mesh>
        </group>
      )}
      {stage === 'ripe' && (
        <mesh rotation-x={-Math.PI / 2} position-y={SOIL_TOP + 0.03}>
          <ringGeometry args={[0.72, 0.82, 40]} />
          <meshBasicMaterial color={THEME.gold} transparent opacity={0.9} depthWrite={false} />
        </mesh>
      )}
    </>
  )
}
