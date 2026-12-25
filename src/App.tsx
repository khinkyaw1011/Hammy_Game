import { KeyboardControls } from '@react-three/drei/web/KeyboardControls'
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { Suspense, useRef } from 'react'
import { NeutralToneMapping, type Group } from 'three'
import { Ball } from './components/Ball'
import { FightGlow } from './components/FightGlow'
import { Floor } from './components/Floor'
import { FollowCamera } from './components/FollowCamera'
import { GameClock } from './components/GameClock'
import { Garden } from './components/Garden'
import { Hamster } from './components/Hamster'
import { Hedgehogs } from './components/Hedgehogs'
import { Lights } from './components/Lights'
import { Obstacles } from './components/Obstacles'
import { Particles } from './components/Particles'
import { Pond } from './components/Pond'
import { Scenery } from './components/Scenery'
import { Seeds } from './components/Seeds'
import { Walls } from './components/Walls'
import { CAMERA, MOVEMENT } from './config'
import { KEY_MAP, useGameKeys } from './controls'
import { isTouch } from './device'
import { useGame } from './game/store'
import { CompleteScreen, GameOverScreen, PauseScreen } from './ui/EndScreens'
import { Hud } from './ui/Hud'
import { StartScreen } from './ui/StartScreen'

export function App() {
  const ball = useRef<Group>(null)
  const phase = useGame((state) => state.phase)
  useGameKeys()

  return (
    <KeyboardControls map={KEY_MAP}>
      <Canvas
        shadows="percentage"
        // Phone screens are so sharp that drawing every pixel would only cost speed.
        dpr={[1, isTouch ? 1.6 : 2]}
        gl={{ toneMapping: NeutralToneMapping }}
        camera={{ position: [...CAMERA.menuOffset], fov: CAMERA.fieldOfView, far: 400 }}
      >
        <Lights />
        <Scenery />
        <Suspense fallback={null}>
          <Physics paused={phase !== 'playing'} gravity={[0, -MOVEMENT.gravity, 0]}>
            <Floor />
            <Walls />
            <Obstacles />
            <Ball ref={ball} />
          </Physics>
          {/* After Physics, so these read where the ball is this frame, not last frame. */}
          <GameClock />
          <Garden />
          <Pond />
          <Seeds />
          <Hedgehogs />
          <Particles />
          <FightGlow />
          <Hamster ball={ball} />
          <FollowCamera target={ball} />
        </Suspense>
      </Canvas>

      {phase === 'ready' && <StartScreen />}
      {(phase === 'playing' || phase === 'paused') && <Hud />}
      {phase === 'paused' && <PauseScreen />}
      {phase === 'complete' && <CompleteScreen />}
      {phase === 'over' && <GameOverScreen />}
    </KeyboardControls>
  )
}
