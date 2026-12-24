import { ARENA } from '../config'

export type Spot = { x: number; z: number; radius: number }

/** Two rows of soil, close enough together to roll along in one go. */
export const BEDS = [-2.4, -4.6].flatMap((z) => [-8.6, -6.4, -4.2, -2].map((x) => ({ x, z })))
/** Half the width of a square bed. */
export const BED_REACH = 0.9

export const POND: Spot = { x: 6, z: -4, radius: 2.3 }

export const STUMPS: Spot[] = [
  { x: -9.5, z: 7.5, radius: 0.6 },
  { x: 6, z: 5.5, radius: 0.7 },
  { x: 3, z: -11, radius: 0.7 },
  { x: -11.5, z: -9.5, radius: 0.65 },
]

export const ROCKS: Spot[] = [
  { x: 11.8, z: 0.5, radius: 1 },
  { x: -12, z: 2, radius: 0.95 },
  { x: -3.5, z: 5.5, radius: 0.8 },
  { x: 1.5, z: 11, radius: 0.9 },
  { x: -5, z: -10.5, radius: 0.85 },
  { x: 10.5, z: -10, radius: 0.9 },
]

export const MUSHROOMS: Spot[] = [
  { x: 0.5, z: -7.5, radius: 0.75 },
  { x: 9.5, z: 3.5, radius: 0.75 },
  { x: -7.5, z: 3, radius: 0.75 },
  { x: -8.5, z: -8.5, radius: 0.75 },
  { x: 10, z: 10, radius: 0.75 },
  { x: -3.5, z: 10.5, radius: 0.75 },
]

/** Things hedgehogs walk around. */
export const SOLID = [...STUMPS, ...ROCKS, POND]
const EVERYTHING = [...SOLID, ...MUSHROOMS, ...BEDS.map((bed) => ({ ...bed, radius: BED_REACH * 1.2 }))]

/** Whether grass and flowers can grow here, meaning not in the beds or the pond. */
export const isLawn = (x: number, z: number) =>
  Math.hypot(x - POND.x, z - POND.z) > POND.radius + 0.1 &&
  !BEDS.some((bed) => Math.abs(bed.x - x) < BED_REACH + 0.1 && Math.abs(bed.z - z) < BED_REACH + 0.1)

/** A random open spot at least `gap` from each thing in `avoid`. */
export function findOpenSpot(avoid: { x: number; z: number; gap: number }[]) {
  const reach = ARENA.size / 2 - 1.2
  let spot = { x: 0, z: 0 }
  for (let attempt = 0; attempt < 80; attempt++) {
    spot = { x: (Math.random() * 2 - 1) * reach, z: (Math.random() * 2 - 1) * reach }
    const { x, z } = spot
    const isClear =
      EVERYTHING.every((thing) => Math.hypot(thing.x - x, thing.z - z) > thing.radius + 0.8) &&
      avoid.every((thing) => Math.hypot(thing.x - x, thing.z - z) > thing.gap)
    if (isClear) break
  }
  return spot
}
