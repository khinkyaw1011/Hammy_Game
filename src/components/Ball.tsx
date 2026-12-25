import { useKeyboardControls } from '@react-three/drei/web/KeyboardControls'
import {
  BallCollider,
  RigidBody,
  useAfterPhysicsStep,
  useBeforePhysicsStep,
  useRapier,
  type RapierRigidBody,
} from '@react-three/rapier'
import { useEffect, useRef, type Ref } from 'react'
import { Vector3, type Group } from 'three'
import { BALL, MOVEMENT } from '../config'
import type { Control } from '../controls'
import { player } from '../game/player'
import { sounds } from '../game/sounds'
import { useGame } from '../game/store'
import { touch } from '../game/touch'
import { BallModel } from './BallModel'

/** A jump pressed just before landing still counts, for this many seconds. */
const JUMP_MEMORY = 0.12

const push = new Vector3()
const heading = new Vector3()

export function Ball({ ref }: { ref: Ref<Group> }) {
  const body = useRef<RapierRigidBody>(null)
  const { rapier } = useRapier()
  const [subscribeKeys, getKeys] = useKeyboardControls<Control>()
  const jumpAsked = useRef(0)
  const run = useGame((state) => state.run)

  useEffect(
    () =>
      subscribeKeys(
        ({ jump }) => jump,
        (isPressed) => {
          if (isPressed) jumpAsked.current = JUMP_MEMORY
        },
      ),
    [subscribeKeys],
  )

  // Back to the middle for every new game.
  useEffect(() => {
    const ball = body.current
    if (!ball) return
    player.body = ball
    jumpAsked.current = 0
    ball.setTranslation({ x: 0, y: BALL.radius, z: 0 }, true)
    ball.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true)
    ball.setLinvel({ x: 0, y: 0, z: 0 }, true)
    ball.setAngvel({ x: 0, y: 0, z: 0 }, true)
    return () => {
      player.body = null
    }
  }, [run])

  // Runs once per fixed physics step, so the ball handles the same at any frame rate.
  useBeforePhysicsStep((world) => {
    const ball = body.current
    if (!ball) return

    // Rapier keeps applying a force until it is cleared.
    ball.resetForces(false)
    const velocity = ball.linvel()

    if (touch.jump) {
      touch.jump = false
      jumpAsked.current = JUMP_MEMORY
    }
    if (jumpAsked.current > 0) {
      jumpAsked.current -= world.timestep
      const down = new rapier.Ray(ball.translation(), { x: 0, y: -1, z: 0 })
      const ground = world.castRay(down, BALL.radius + 0.12, true, undefined, undefined, undefined, ball)
      if (ground && velocity.y < 2) {
        jumpAsked.current = 0
        ball.setLinvel({ x: velocity.x, y: MOVEMENT.jumpSpeed, z: velocity.z }, true)
        sounds.jump()
      }
    }

    const { forward, back, left, right } = getKeys()
    push.set(Number(right) - Number(left) + touch.x, 0, Number(back) - Number(forward) + touch.z)
    if (push.lengthSq() === 0) return
    // Keys always push fully. The joystick can also push gently.
    push.clampLength(0, 1).multiplyScalar(MOVEMENT.force)

    // Near top speed, trim only the part of the push that would add speed.
    // Steering and braking keep their full force.
    heading.set(velocity.x, 0, velocity.z)
    const speed = heading.length()
    if (speed > 0) {
      heading.divideScalar(speed)
      const speedUp = push.dot(heading)
      const allowed = (Math.max(0, MOVEMENT.maxSpeed - speed) * BALL.mass) / world.timestep
      if (speedUp > allowed) push.addScaledVector(heading, allowed - speedUp)
    }

    ball.addForce(push, true)
  })

  useAfterPhysicsStep(() => {
    if (!body.current) return
    player.position.copy(body.current.translation())
    player.velocity.copy(body.current.linvel())
  })

  return (
    <RigidBody
      ref={body}
      name="ball"
      colliders={false}
      position={[0, BALL.radius, 0]}
      linearDamping={BALL.linearDamping}
      angularDamping={BALL.angularDamping}
      ccd
    >
      <BallCollider
        args={[BALL.radius]}
        mass={BALL.mass}
        friction={BALL.friction}
        restitution={BALL.restitution}
      />
      <group ref={ref}>
        <BallModel />
      </group>
    </RigidBody>
  )
}
