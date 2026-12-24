import { useMemo } from 'react'
import { ARENA } from '../config'
import { createRandom } from '../random'
import { THEME } from '../theme'
import { Leaves, type Crown } from './Leaves'
import { createLumpGeometry } from './lumps'

const CLEARING = ARENA.size / 2 + ARENA.wallThickness

export function Scenery() {
  const crownShape = useMemo(() => createLumpGeometry(1, 0.08), [])
  const rockShape = useMemo(() => createLumpGeometry(9, 0.16), [])

  const { trees, crowns, rocks, hills } = useMemo(() => {
    const random = createRandom(77)
    /** A random spot in a ring around the fence. */
    const spot = (min: number, max: number): [number, number] => {
      const angle = random.between(0, Math.PI * 2)
      const direction = [Math.cos(angle), Math.sin(angle)]
      // Push square corners out as well, so nothing lands inside the arena.
      const edge = CLEARING / Math.max(Math.abs(direction[0]), Math.abs(direction[1]))
      const distance = edge + random.between(min, max)
      return [direction[0] * distance, direction[1] * distance]
    }

    const trees = Array.from({ length: 34 }, () => {
      const [x, z] = spot(4.5, 24)
      return { x, z, height: random.between(1.8, 3), turn: random.between(0, Math.PI * 2) }
      // Nothing tall on the camera's side, where it would block the view.
    }).filter(({ x, z }) => z < CLEARING || Math.abs(x) > CLEARING + 8)

    // One big clump of leaves on top, with two smaller ones either side.
    const crowns = trees.flatMap(({ x, z, height, turn }): Crown[] => {
      const sideX = Math.cos(turn)
      const sideZ = Math.sin(turn)
      return [
        { center: [x, height + 0.9, z], size: random.between(1.3, 1.7) },
        { center: [x + sideX, height + 0.4, z + sideZ], size: random.between(0.8, 1.15) },
        { center: [x - sideX, height + 0.55, z - sideZ], size: random.between(0.85, 1.2) },
      ]
    })

    const rocks = Array.from({ length: 22 }, () => {
      const [x, z] = spot(0.9, 9)
      return { x, z, size: random.between(0.18, 0.6), turn: random.between(0, Math.PI * 2) }
    })

    const hills = Array.from({ length: 11 }, (_, i) => {
      const angle = (i / 11) * Math.PI * 2 + random.between(-0.2, 0.2)
      const distance = random.between(62, 80)
      return {
        x: Math.cos(angle) * distance,
        z: Math.sin(angle) * distance,
        width: random.between(24, 36),
        height: random.between(4, 9),
      }
    })

    return { trees, crowns, rocks, hills }
  }, [])

  return (
    <>
      {hills.map(({ x, z, width, height }, index) => (
        <mesh key={index} position={[x, -1, z]} scale={[width, height, width]}>
          <sphereGeometry args={[1, 40, 20]} />
          <meshLambertMaterial color={THEME.hill} />
        </mesh>
      ))}

      {trees.map(({ x, z, height }, index) => (
        <mesh key={index} castShadow position={[x, height / 2, z]}>
          <cylinderGeometry args={[0.15, 0.27, height, 12]} />
          <meshStandardMaterial color={THEME.bark} roughness={1} />
        </mesh>
      ))}
      {crowns.map(({ center, size }, index) => (
        <mesh
          key={index}
          castShadow
          geometry={crownShape}
          position={center}
          rotation-y={index}
          scale={[size * 0.96, size * 0.82, size * 0.96]}
        >
          <meshLambertMaterial color={THEME.leafShade} />
        </mesh>
      ))}
      <Leaves crowns={crowns} />

      {rocks.map(({ x, z, size, turn }, index) => (
        <mesh
          key={index}
          castShadow
          receiveShadow
          geometry={rockShape}
          position={[x, size * 0.25, z]}
          rotation-y={turn}
          scale={[size * 1.3, size * 0.8, size]}
        >
          <meshStandardMaterial color={THEME.rock} roughness={1} />
        </mesh>
      ))}
    </>
  )
}
