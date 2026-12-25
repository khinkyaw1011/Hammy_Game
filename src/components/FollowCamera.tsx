import { useFrame } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import { MathUtils, Vector3, type Group } from 'three'
import { CAMERA } from '../config'
import { player } from '../game/player'
import { useGame } from '../game/store'

const ballPosition = new Vector3()

const dampVector = (current: Vector3, x: number, y: number, z: number, speed: number, delta: number) =>
  current.set(
    MathUtils.damp(current.x, x, speed, delta),
    MathUtils.damp(current.y, y, speed, delta),
    MathUtils.damp(current.z, z, speed, delta),
  )

/** Follows the ball's position only. It never reads the ball's rotation, so it can't spin with it. */
export function FollowCamera({ target }: { target: RefObject<Group | null> }) {
  const focus = useRef(new Vector3())
  const offset = useRef(new Vector3(...CAMERA.menuOffset))
  const lookAbove = useRef(CAMERA.menuLookAbove)

  useFrame(({ camera, clock, size }, delta) => {
    if (!target.current) return
    target.current.getWorldPosition(ballPosition)
    dampVector(focus.current, ballPosition.x, ballPosition.y, ballPosition.z, CAMERA.followSpeed, delta)

    // Pulls back from the close-up start view when the game begins.
    const isMenu = useGame.getState().phase === 'ready'
    const [x, y, z] = isMenu ? CAMERA.menuOffset : CAMERA.offset
    // An upright phone sees little to the sides, so step back there while playing.
    const stepBack = isMenu ? 1 : MathUtils.clamp((CAMERA.fullViewAspect * size.height) / size.width, 1, CAMERA.maxStepBack)
    dampVector(offset.current, x * stepBack, y * stepBack, z * stepBack, 2.5, delta)
    lookAbove.current = MathUtils.damp(
      lookAbove.current,
      isMenu ? CAMERA.menuLookAbove : CAMERA.lookAbove,
      2.5,
      delta,
    )

    camera.position.copy(focus.current).add(offset.current)
    camera.lookAt(focus.current.x, focus.current.y + lookAbove.current, focus.current.z)

    // A quick shake when a hedgehog hits you.
    player.shake = MathUtils.damp(player.shake, 0, 6, delta)
    camera.position.x += Math.sin(clock.elapsedTime * 61) * player.shake * 0.16
    camera.position.y += Math.sin(clock.elapsedTime * 47) * player.shake * 0.12
  })

  return null
}
