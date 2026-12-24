export type HedgehogState = {
  x: number
  z: number
  yaw: number
  /** Seconds left lying on its back after being bounced on. */
  dazedFor: number
  /** Seconds until it shows up. */
  arrivesIn: number
  /** Grows from 0 to 1 as it arrives. It can only hurt you at full size. */
  size: number
  goal: { x: number; z: number }
  goalFor: number
  /** Seconds spent eating the plant it is standing at. */
  eatingFor: number
}

/** Every hedgehog in the meadow right now, shared with the mini-map. */
export const hedgehogs = new Set<HedgehogState>()
