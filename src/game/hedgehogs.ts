export type HedgehogState = {
  x: number
  z: number
  yaw: number
  /** Seconds left lying on its back after being hit. */
  dazedFor: number
  /** Seconds until it shows up. */
  arrivesIn: number
  /** Grows from 0 to 1 as it arrives. It can only hurt you at full size. */
  size: number
  goal: { x: number; z: number }
  goalFor: number
  /** Seconds spent eating the plant it is standing at. */
  eatingFor: number
  /** Hits left before it runs away. */
  hearts: number
  /** Which charge hit it last, so one charge counts only once. */
  lastFight: number
  /** Speed from being knocked back. */
  slideX: number
  slideZ: number
  /** Seconds left of flying off after losing a fight. */
  leavingFor: number
}

/** Every hedgehog in the meadow right now, shared with the mini-map. */
export const hedgehogs = new Set<HedgehogState>()
