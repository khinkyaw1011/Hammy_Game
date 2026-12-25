import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { AdditiveBlending, type Mesh, type MeshBasicMaterial } from 'three'
import { BALL, FIGHT } from '../config'
import { player } from '../game/player'

/** A ring of light that spreads from the ball while the hamster charges. */
export function FightGlow() {
  const ring = useRef<Mesh>(null)
  const material = useRef<MeshBasicMaterial>(null)

  useFrame(() => {
    if (!ring.current || !material.current) return
    const left = player.fightFor / FIGHT.time
    ring.current.visible = left > 0
    ring.current.position.copy(player.position)
    ring.current.scale.setScalar(1 + (1 - left) * 1.2)
    material.current.opacity = left * 0.9
  })

  return (
    <mesh ref={ring} rotation-x={Math.PI / 2} visible={false}>
      <torusGeometry args={[BALL.radius * 1.15, 0.05, 10, 48]} />
      <meshBasicMaterial
        ref={material}
        color="#ffb43d"
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </mesh>
  )
}
