import { isTouch } from '../device'
import { isUnlocked, LEVELS } from '../game/levels'
import { useGame } from '../game/store'
import { SeedIcon } from './SeedIcon'
import { Stars } from './Stars'

const STEPS = [
  { icon: <SeedIcon />, text: 'Collect seeds' },
  { icon: '🌱', text: 'Plant in soil' },
  { icon: '💧', text: 'Water from pond' },
  { icon: '🥕', text: 'Harvest food' },
  { icon: '🐹', text: isTouch ? 'Feed hamster' : 'Feed with F' },
]

export function StartScreen() {
  const start = useGame((state) => state.start)
  const stars = useGame((state) => state.stars)
  // Carry on from the first unfinished level.
  const firstUnfinished = stars.indexOf(0)
  const next = firstUnfinished < 0 ? 1 : firstUnfinished + 1

  return (
    <main className="screen start-screen">
      <h1>Hammy Roll</h1>
      <p className="tagline">Your hamster is hungry. Grow its food!</p>
      <ol className="steps">
        {STEPS.map(({ icon, text }) => (
          <li key={text}>
            <span aria-hidden>{icon}</span>
            {text}
          </li>
        ))}
      </ol>
      {/* Focused from the start, so Enter also begins the game. */}
      <button type="button" className="play" autoFocus onClick={() => start(next)}>
        Play level {next}
      </button>
      {isTouch ? (
        <p>Slide your left thumb to roll. Tap the buttons on the right.</p>
      ) : (
        <p>
          Roll <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> or arrows, jump <kbd>Space</kbd>, feed <kbd>F</kbd>,
          fight <kbd>E</kbd>
        </p>
      )}
      <div className="levels">
        {LEVELS.map(({ title }, index) => {
          const level = index + 1
          const isOpen = isUnlocked(level, stars)
          return (
            <button
              key={title}
              type="button"
              disabled={!isOpen}
              title={title}
              aria-label={isOpen ? `Level ${level}: ${title}` : `Level ${level}, locked`}
              onClick={() => start(level)}
            >
              <strong>{isOpen ? level : '🔒'}</strong>
              <Stars count={stars[index]} />
            </button>
          )
        })}
      </div>
    </main>
  )
}
