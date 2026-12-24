import { useFrame } from '@react-three/fiber'
import { useGame } from '../game/store'

/** Counts the game's timers down while playing. */
export function GameClock() {
  useFrame((_, delta) => {
    const { phase, tick } = useGame.getState()
    if (phase === 'playing') tick(Math.min(delta, 0.1))
  })
  return null
}
