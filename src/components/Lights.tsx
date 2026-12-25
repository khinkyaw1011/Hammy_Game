// Imported one by one: the phone app's bundler would otherwise pack the whole library.
import { Environment } from '@react-three/drei/core/Environment'
import { Lightformer } from '@react-three/drei/core/Lightformer'
import { ARENA } from '../config'
import { isTouch } from '../device'
import { LEVELS } from '../game/levels'
import { useGame } from '../game/store'
import { MOODS } from '../theme'
import { Fireflies } from './Fireflies'
import { Sky } from './Sky'

const SHADOW_REACH = ARENA.size * 0.8

/** The sky, sun and haze for the current level's time of day. */
export function Lights() {
  const moodName = useGame((state) => LEVELS[state.level - 1].mood)
  const { skyTop, haze, fog, sun, ambient, reflections, fireflies } = MOODS[moodName]

  return (
    <>
      <fog attach="fog" args={[haze, ...fog]} />
      <Sky top={skyTop} haze={haze} />
      <hemisphereLight args={[ambient.sky, ambient.ground, ambient.intensity]} />
      <directionalLight
        castShadow
        color={sun.color}
        position={sun.position}
        intensity={sun.intensity}
        shadow-intensity={0.65}
        shadow-radius={4}
        shadow-mapSize={isTouch ? [1024, 1024] : [2048, 2048]}
        shadow-camera-left={-SHADOW_REACH}
        shadow-camera-right={SHADOW_REACH}
        shadow-camera-top={SHADOW_REACH}
        shadow-camera-bottom={-SHADOW_REACH}
        shadow-camera-far={60}
        shadow-normalBias={0.03}
      />
      {fireflies && <Fireflies />}

      {/* Sky, sun and pale ground for the clear ball to reflect. Drawn once per time of day. */}
      <Environment key={moodName} resolution={256} frames={1} environmentIntensity={reflections}>
        <Sky top={skyTop} haze={haze} />
        <Lightformer form="circle" position={sun.position} scale={4} intensity={30} color={sun.color} />
        <mesh rotation-x={-Math.PI / 2} position-y={-1}>
          <circleGeometry args={[150, 32]} />
          <meshBasicMaterial color="#c9d6cb" />
        </mesh>
      </Environment>
    </>
  )
}
