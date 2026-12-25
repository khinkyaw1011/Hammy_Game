import { FIGHT } from '../config'
import { hedgehogs } from './hedgehogs'
import { player } from './player'
import { useGame } from './store'

/** Charges at the nearest hedgehog, or straight ahead when none is close. */
export function fight() {
  const { phase, startFight } = useGame.getState()
  if (phase !== 'playing' || player.fightWait > 0 || !player.body) return

  let aimX = Math.sin(player.facing)
  let aimZ = Math.cos(player.facing)
  let nearest: number = FIGHT.reach
  for (const { x, z, size, leavingFor } of hedgehogs) {
    if (size < 1 || leavingFor > 0) continue
    const distance = Math.hypot(x - player.position.x, z - player.position.z)
    if (distance >= nearest || distance === 0) continue
    nearest = distance
    aimX = (x - player.position.x) / distance
    aimZ = (z - player.position.z) / distance
  }

  player.body.setLinvel({ x: aimX * FIGHT.speed, y: player.velocity.y, z: aimZ * FIGHT.speed }, true)
  startFight()
}
