import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { MathUtils, Vector3, type Group } from 'three'
import { ARENA, BALL, HEDGEHOG } from '../config'
import { burst } from '../game/effects'
import { hedgehogs, type HedgehogState } from '../game/hedgehogs'
import { BEDS, findOpenSpot, SOLID } from '../game/layout'
import { LEVELS } from '../game/levels'
import { player } from '../game/player'
import { useGame } from '../game/store'
import { HedgehogModel } from './HedgehogModel'

const LIMIT = ARENA.size / 2 - HEDGEHOG.radius
const MIDDLE_HEIGHT = 0.35

const away = new Vector3()

export function Hedgehogs() {
  const run = useGame((state) => state.run)
  const count = useGame((state) => (state.run === 0 ? 0 : LEVELS[state.level - 1].hedgehogs))
  return Array.from({ length: count }, (_, index) => <Hedgehog key={`${run}-${index}`} order={index} />)
}

function Hedgehog({ order }: { order: number }) {
  const root = useRef<Group>(null)
  const alert = useRef<Group>(null)
  const state = useRef<HedgehogState>(null)

  useEffect(() => {
    const spot = findOpenSpot([])
    const hedgehog: HedgehogState = {
      ...spot,
      yaw: 0,
      dazedFor: 0,
      arrivesIn: HEDGEHOG.firstArrival + order * HEDGEHOG.nextArrival,
      size: 0,
      goal: spot,
      goalFor: 0,
      eatingFor: 0,
    }
    state.current = hedgehog
    hedgehogs.add(hedgehog)
    return () => {
      hedgehogs.delete(hedgehog)
    }
  }, [order])

  useFrame(({ clock }, rawDelta) => {
    const me = state.current
    if (!me || !root.current || !alert.current) return
    const { phase, level, beds, getHit, stomp, stealCrop, announceHedgehog } = useGame.getState()
    if (phase !== 'playing') return
    const delta = Math.min(rawDelta, 0.05)

    if (me.arrivesIn > 0) {
      me.arrivesIn -= delta
      // Appear well away from wherever the player is by then.
      if (me.arrivesIn <= 0) {
        Object.assign(me, findOpenSpot([{ x: player.position.x, z: player.position.z, gap: 9 }]))
        // Only the first one gets a warning, while players are still learning.
        if (level === 1) announceHedgehog()
      }
      return
    }

    me.size = Math.min(1, me.size + delta)
    me.dazedFor = Math.max(0, me.dazedFor - delta)
    const isDazed = me.dazedFor > 0

    const toPlayerX = player.position.x - me.x
    const toPlayerZ = player.position.z - me.z
    const distance = Math.hypot(toPlayerX, toPlayerZ)

    // Standing at a ripe plant, it stops and eats. Bounce on it to save the plant.
    const bed = isDazed
      ? -1
      : BEDS.findIndex(({ x, z }, i) => beds[i].stage === 'ripe' && Math.hypot(x - me.x, z - me.z) < 0.8)
    const isEating = bed >= 0
    me.eatingFor = isEating ? me.eatingFor + delta : 0
    if (me.eatingFor > HEDGEHOG.stealTime) {
      me.eatingFor = 0
      burst({ ...BEDS[bed], y: 0.5 }, '#8fae4e', 22)
      stealCrop(bed)
    }

    const isChasing =
      !isDazed && !isEating && me.size === 1 && player.safeFor === 0 && distance < HEDGEHOG.sight

    if (!isDazed && !isEating) {
      // Chase the player when close, otherwise look for ripe plants or just stroll.
      me.goalFor -= delta
      if (me.goalFor <= 0 || Math.hypot(me.goal.x - me.x, me.goal.z - me.z) < 0.6) {
        const ripe = BEDS.filter((_, i) => beds[i].stage === 'ripe')
        const isHungry = ripe.length > 0 && Math.random() < 0.6
        me.goal = isHungry ? ripe[Math.floor(Math.random() * ripe.length)] : findOpenSpot([])
        me.goalFor = 6
      }
      const goalX = isChasing ? toPlayerX : me.goal.x - me.x
      const goalZ = isChasing ? toPlayerZ : me.goal.z - me.z
      const turn = Math.atan2(goalX, goalZ) - me.yaw
      me.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-5 * delta))

      const chaseSpeed = Math.min(HEDGEHOG.maxSpeed, HEDGEHOG.speed + (level - 1) * HEDGEHOG.speedPerLevel)
      const speed = (isChasing ? chaseSpeed : 1.3) * me.size
      me.x += Math.sin(me.yaw) * speed * delta
      me.z += Math.cos(me.yaw) * speed * delta
    }

    // Slide around stumps, rocks and each other.
    for (const { x, z, radius } of SOLID) pushOut(me, x, z, radius + HEDGEHOG.radius)
    for (const other of hedgehogs) if (other !== me && other.arrivesIn <= 0) pushOut(me, other.x, other.z, HEDGEHOG.radius * 2)
    me.x = MathUtils.clamp(me.x, -LIMIT, LIMIT)
    me.z = MathUtils.clamp(me.z, -LIMIT, LIMIT)

    const waddle = isDazed ? 0 : Math.sin(clock.elapsedTime * (isChasing ? 20 : 10)) * 0.07
    root.current.position.set(me.x, 0, me.z)
    // Dazed hedgehogs flip onto their backs and wiggle.
    root.current.rotation.set(0, me.yaw, isDazed ? Math.PI + Math.sin(clock.elapsedTime * 14) * 0.15 : waddle)
    if (isDazed) root.current.position.y = 0.62
    root.current.scale.setScalar(me.size * 1.1)
    alert.current.visible = isChasing || isEating
    alert.current.position.y = 1.05 + Math.abs(Math.sin(clock.elapsedTime * 7)) * 0.12

    if (isDazed || me.size < 1 || !player.body) return
    const height = player.position.y - MIDDLE_HEIGHT
    if (Math.hypot(distance, height) > BALL.radius + HEDGEHOG.radius) return

    if (player.position.y > 0.8 && player.velocity.y <= 0.5) {
      me.dazedFor = HEDGEHOG.dazedTime
      player.body.setLinvel({ x: player.velocity.x, y: 6.5, z: player.velocity.z }, true)
      burst({ x: me.x, y: 0.7, z: me.z }, '#ffe08a', 18)
      stomp()
    } else if (player.safeFor === 0) {
      away.set(toPlayerX, 0, toPlayerZ)
      if (away.lengthSq() < 0.0001) away.set(0, 0, 1)
      away.setLength(7)
      player.body.setLinvel({ x: away.x, y: 4.5, z: away.z }, true)
      burst(player.position, '#ff6b57', 18)
      getHit()
    }
  })

  return (
    <group ref={root} scale={0}>
      <HedgehogModel />
      <group ref={alert} visible={false}>
        <mesh position-y={0.2} rotation-x={Math.PI}>
          <coneGeometry args={[0.08, 0.3, 12]} />
          <meshBasicMaterial color="#ff3b2f" />
        </mesh>
        <mesh position-y={-0.05}>
          <sphereGeometry args={[0.06, 12, 10]} />
          <meshBasicMaterial color="#ff3b2f" />
        </mesh>
      </group>
    </group>
  )
}

function pushOut(me: HedgehogState, x: number, z: number, gap: number) {
  const offX = me.x - x
  const offZ = me.z - z
  const distance = Math.hypot(offX, offZ)
  if (distance >= gap || distance === 0) return
  me.x = x + (offX / distance) * gap
  me.z = z + (offZ / distance) * gap
}
