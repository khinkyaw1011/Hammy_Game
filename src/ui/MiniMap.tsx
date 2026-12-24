import { useEffect, useRef } from 'react'
import { ARENA } from '../config'
import { BEDS, POND } from '../game/layout'
import { LEVELS } from '../game/levels'
import { hedgehogs } from '../game/hedgehogs'
import { player } from '../game/player'
import { useGame } from '../game/store'
import { THEME } from '../theme'

const SIZE = 132
const MARGIN = 9

const toMap = (value: number) => MARGIN + ((value + ARENA.size / 2) / ARENA.size) * (SIZE - MARGIN * 2)

const BED_COLORS = { empty: '#8a5a34', dry: '#4db2ea', growing: '#79c04a', ripe: '#ffd257' }

/** Shows the garden, seeds and hedgehogs you can't see, such as those behind the camera. */
export function MiniMap() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const context = canvas.current?.getContext('2d')
    if (!context) return
    const ratio = Math.min(2, window.devicePixelRatio)
    context.canvas.width = context.canvas.height = SIZE * ratio
    context.scale(ratio, ratio)

    const dot = (x: number, z: number, radius: number, color: string) => {
      context.fillStyle = color
      context.beginPath()
      context.arc(toMap(x), toMap(z), radius, 0, Math.PI * 2)
      context.fill()
    }
    const draw = () => {
      context.clearRect(0, 0, SIZE, SIZE)
      const { wild, beds, level } = useGame.getState()
      dot(POND.x, POND.z, 10, '#56b4dc')
      BEDS.slice(0, LEVELS[level - 1].beds).forEach(({ x, z }, index) => {
        context.fillStyle = BED_COLORS[beds[index].stage]
        context.fillRect(toMap(x) - 4, toMap(z) - 4, 8, 8)
      })
      for (const { x, z, isGolden } of wild) {
        dot(x, z, isGolden ? 4 : 2.8, isGolden ? THEME.gold : '#fff8e8')
      }
      for (const { x, z, dazedFor, arrivesIn } of hedgehogs) {
        if (arrivesIn <= 0) dot(x, z, 4, dazedFor > 0 ? '#9a8b7a' : '#ff5a47')
      }
      dot(player.position.x, player.position.z, 6, '#fff8e8')
      dot(player.position.x, player.position.z, 4.2, '#e8862e')
    }
    draw()
    const timer = setInterval(draw, 50)
    return () => clearInterval(timer)
  }, [])

  return (
    <canvas
      ref={canvas}
      className="mini-map"
      role="img"
      aria-label="Mini-map: garden beds, pond, seeds in white, hedgehogs in red"
    />
  )
}
