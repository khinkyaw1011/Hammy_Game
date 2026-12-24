import { LEVELS, starTime } from '../game/levels'
import { useGame } from '../game/store'
import { Stars } from './Stars'

export function PauseScreen() {
  const { togglePause } = useGame()
  return (
    <div className="screen dialog-screen" role="dialog" aria-label="Paused">
      <h2>Paused</h2>
      <button type="button" className="play" autoFocus onClick={togglePause}>
        Keep playing
      </button>
      <div className="choices">
        <TryAgainButton />
        <StopButton />
      </div>
    </div>
  )
}

export function CompleteScreen() {
  const { level, score, earned, seconds, start } = useGame()
  const next = LEVELS.at(level)
  return (
    <div className="screen dialog-screen" role="dialog" aria-label="Level complete">
      <h2>{next ? `Level ${level} complete!` : 'You finished every level!'}</h2>
      <div className="big-stars">
        <Stars count={earned} />
      </div>
      <p className="tagline">
        {earned === 3
          ? 'Perfect! One very happy hamster'
          : `Finish in ${starTime(level, earned === 2 ? 3 : 2)} seconds for ${earned + 1} stars`}
      </p>
      <p>
        {seconds} seconds, score {score}
      </p>
      {next && (
        <>
          <p className="next-level">
            <strong>Next: {next.title}</strong>
            {next.intro}
          </p>
          <button type="button" className="play" autoFocus onClick={() => start(level + 1)}>
            Next level
          </button>
        </>
      )}
      <div className="choices">
        <TryAgainButton />
        <StopButton />
      </div>
    </div>
  )
}

export function GameOverScreen() {
  const { level, meals } = useGame()
  return (
    <div className="screen dialog-screen" role="dialog" aria-label="Game over">
      <h2>Too hungry to roll!</h2>
      <p className="tagline">
        You fed {meals} of {LEVELS[level - 1].meals} meals. Want to try again?
      </p>
      <div className="choices">
        <TryAgainButton isMain />
        <StopButton />
      </div>
    </div>
  )
}

/** Starts the same level again from the beginning. */
function TryAgainButton({ isMain = false }: { isMain?: boolean }) {
  const { level, start } = useGame()
  return (
    <button type="button" className={isMain ? 'play' : 'play second'} autoFocus={isMain} onClick={() => start(level)}>
      Try again
    </button>
  )
}

/** Ends the level and goes back to the start screen. */
function StopButton() {
  const stop = useGame((state) => state.stop)
  return (
    <button type="button" className="play second" onClick={stop}>
      Stop
    </button>
  )
}
