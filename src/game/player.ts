import type { RapierRigidBody } from '@react-three/rapier'
import { Vector3 } from 'three'

/** Live facts about the ball. These change every frame, so they stay out of React state. */
export const player = {
  body: null as RapierRigidBody | null,
  position: new Vector3(),
  velocity: new Vector3(),
  /** Seconds left in which hedgehogs can't hurt you again. */
  safeFor: 0,
  /** How hard the camera is shaking, from 0 to 1. */
  shake: 0,
  /** Seconds left of the hamster's munching animation. */
  eatingFor: 0,
  /** Which way the hamster faces, in radians around the up axis. */
  facing: 0,
  /** Seconds left of the current charge, and until the next one is allowed. */
  fightFor: 0,
  fightWait: 0,
}
