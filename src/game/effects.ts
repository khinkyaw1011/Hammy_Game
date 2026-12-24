type Burst = { x: number; y: number; z: number; color: string; count: number }

/** Bursts waiting to be shown. The Particles component empties this every frame. */
export const pendingBursts: Burst[] = []

export function burst(position: { x: number; y: number; z: number }, color: string, count = 14) {
  pendingBursts.push({ x: position.x, y: position.y, z: position.z, color, count })
}
