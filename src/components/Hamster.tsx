import { useFrame } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import { MathUtils, Vector3, type Group } from 'three'
import { BALL, FIGHT, HAMSTER } from '../config'
import { player } from '../game/player'
import { useGame } from '../game/store'
import { FEET, HamsterModel } from './HamsterModel'

const MIN_RUN_SPEED = 0.15

const ballPosition = new Vector3()

/**
 * The hamster rides inside the ball but isn't attached to its spin: it copies the
 * ball's position, stays upright, and turns to face the way the ball is rolling.
 */
export function Hamster({ ball }: { ball: RefObject<Group | null> }) {
  const root = useRef<Group>(null)
  const upper = useRef<Group>(null)
  const cheeks = useRef<Group>(null)
  const feet = useRef<Group>(null)
  const motion = useRef({ last: new Vector3(0, BALL.radius, 0), speed: 0, stride: 0 })

  useFrame(({ clock }, delta) => {
    if (!ball.current || !root.current || !upper.current || !feet.current || delta === 0) return
    const state = motion.current

    ball.current.getWorldPosition(ballPosition)
    const moveX = ballPosition.x - state.last.x
    const moveZ = ballPosition.z - state.last.z
    const distance = Math.hypot(moveX, moveZ)
    state.last.copy(ballPosition)
    state.speed = MathUtils.damp(state.speed, distance / delta, 10, delta)
    state.stride += distance * HAMSTER.stridesPerMetre * Math.PI * 2

    root.current.position.copy(ballPosition)
    root.current.position.y -= BALL.radius * 0.87

    if (state.speed > MIN_RUN_SPEED) {
      // Take the shorter way round, so it never spins the long way to face you.
      const turn = Math.atan2(moveX, moveZ) - root.current.rotation.y
      const shortest = Math.atan2(Math.sin(turn), Math.cos(turn))
      root.current.rotation.y += shortest * (1 - Math.exp(-HAMSTER.turnSpeed * delta))
    }

    player.facing = root.current.rotation.y

    // 0 when standing still, 1 at a full run.
    const effort = MathUtils.smoothstep(state.speed, 0, 3)
    const breath = Math.sin(clock.elapsedTime * 5) * 0.004 * (1 - effort)

    upper.current.position.y = breath + Math.abs(Math.sin(state.stride)) * 0.022 * effort
    upper.current.rotation.x = Math.sin(state.stride * 2) * 0.05 * effort

    // Cheeks puff up and the head nods while it munches.
    const isEating = player.eatingFor > 0
    const full = isEating ? 1.45 + Math.sin(clock.elapsedTime * 30) * 0.12 : 1
    cheeks.current?.scale.setScalar(MathUtils.damp(cheeks.current.scale.x, full, 14, delta))
    if (isEating) upper.current.rotation.x += Math.sin(clock.elapsedTime * 22) * 0.06

    // 0 to 1 and back as it lunges forward and throws its front paws out.
    const punch = Math.sin((player.fightFor / FIGHT.time) * Math.PI)
    upper.current.position.z = punch * 0.07

    // It gets bigger with every level.
    const { level } = useGame.getState()
    const size = Math.min(HAMSTER.maxScale, HAMSTER.scale + (level - 1) * HAMSTER.growPerLevel)
    root.current.scale.setScalar(MathUtils.damp(root.current.scale.x, size, 3, delta))

    feet.current.children.forEach((foot, index) => {
      const [, y, z] = FEET[index]
      // Diagonal pairs move together, like a real trot.
      const swing = state.stride + (index === 0 || index === 3 ? 0 : Math.PI)
      foot.position.z = z + Math.sin(swing) * 0.065 * effort
      foot.position.y = y + Math.max(0, Math.cos(swing)) * 0.045 * effort
      if (index < 2) {
        foot.position.z += punch * 0.2
        foot.position.y += punch * 0.16
      }
    })
  })

  return (
    <group ref={root} scale={HAMSTER.scale}>
      <HamsterModel upper={upper} cheeks={cheeks} feet={feet} />
    </group>
  )
}
