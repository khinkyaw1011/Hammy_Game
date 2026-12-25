import type { PointerEvent, ReactNode } from 'react'
import { CROPS, FIGHT, GAME, type CropKind } from '../config'
import { isTouch } from '../device'
import { fight } from '../game/fight'
import { LEVELS } from '../game/levels'
import { useGame } from '../game/store'
import { MiniMap } from './MiniMap'
import { SeedIcon } from './SeedIcon'
import { TouchControls } from './TouchControls'

/** Stops a click from taking keyboard focus, so Space keeps jumping instead of pressing the button. */
const keepFocus = (event: PointerEvent) => event.preventDefault()

export function Hud() {
  const state = useGame()
  const { phase, score, level, meals, tummy, combo, seeds, goldenSeeds, water, food, message } = state
  const foods = (Object.keys(CROPS) as CropKind[]).filter((kind) => food[kind] > 0)

  return (
    <div className="hud" data-touch={isTouch} data-paused={phase === 'paused'}>
      <div className="hud-left">
        <div
          className="tummy"
          data-low={tummy <= 25}
          role="meter"
          aria-label="Hamster's tummy"
          aria-valuenow={tummy}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span aria-hidden>🐹</span>
          <div className="bar">
            <div className="bar-fill" style={{ width: `${tummy}%` }} />
          </div>
        </div>
        <p className="score">{score}</p>
        <p className="level">
          Level {level}: {meals} of {LEVELS[level - 1].meals} meals
        </p>
        {combo > 1 && (
          // The key restarts the shrinking bar for every plant harvested.
          <div className="combo" key={score}>
            <strong>×{combo}</strong>
            <span className="combo-bar" style={{ animationDuration: `${GAME.comboWindow}s` }} />
          </div>
        )}
      </div>

      <div className="hud-right">
        <MiniMap />
        <div className="hud-buttons">
          <button type="button" onPointerDown={keepFocus} onClick={state.toggleMute}>
            {state.isMuted ? 'Sound off' : 'Sound on'}
          </button>
          <button type="button" onPointerDown={keepFocus} onClick={state.togglePause}>
            Stop
          </button>
        </div>
      </div>

      {message && (
        <p key={message.id} className="message" data-tone={message.tone} role="status">
          {message.text}
        </p>
      )}
      {message?.text === 'Ouch!' && <div key={`hurt-${message.id}`} className="hurt" />}

      {isTouch && <TouchControls />}

      <div className="hud-bottom">
        {level <= 3 && <p className="tip">{nextStep(state)}</p>}
        <div className="bag">
          <Slot icon={<SeedIcon />} label="Seeds" amount={`${seeds}/${GAME.maxSeeds}`} />
          {goldenSeeds > 0 && <Slot icon={<SeedIcon isGolden />} label="Golden" amount={goldenSeeds} />}
          <Slot icon="💧" label="Water" amount={`${water}/${GAME.maxWater}`} />
          {!isTouch && LEVELS[level - 1].hedgehogs > 0 && (
            <button type="button" className="fight" onPointerDown={keepFocus} onClick={fight}>
              <span aria-hidden>🥊</span>
              <span>
                Fight <kbd>E</kbd>
              </span>
              {state.fights > 0 && (
                // The key restarts the bar, which empties until the next charge is ready.
                <span key={state.fights} className="fight-wait" style={{ animationDuration: `${FIGHT.wait}s` }} />
              )}
            </button>
          )}
          {!isTouch && (
            <button
              type="button"
              className="feed"
              data-ready={foods.length > 0}
              onPointerDown={keepFocus}
              onClick={state.feed}
            >
              <span className="foods">
                {foods.length > 0 ? foods.map((kind) => `${CROPS[kind].icon}${food[kind]}`).join(' ') : 'No food yet'}
              </span>
              <span>
                Feed <kbd>F</kbd>
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function Slot({ icon, label, amount }: { icon: ReactNode; label: string; amount: string | number }) {
  return (
    <div className="slot">
      <span aria-hidden>{icon}</span>
      <strong>{amount}</strong>
      <small>{label}</small>
    </div>
  )
}

/** The most useful thing to do right now, in plain words. */
function nextStep({ level, food, beds, seeds, goldenSeeds, water }: ReturnType<typeof useGame.getState>) {
  const open = beds.slice(0, LEVELS[level - 1].beds)
  const has = (stage: string) => open.some((bed) => bed.stage === stage)
  if (Object.values(food).some((amount) => amount > 0)) return `${isTouch ? 'Tap Feed' : 'Press F'} to feed your hamster`
  if (has('ripe')) return 'Food is ready! Roll over the plants to harvest'
  if (has('dry') && water > 0) return 'Roll over your plants to water them'
  if (seeds + goldenSeeds > 0 && has('empty') && !(has('dry') && seeds < 2)) {
    return 'Roll over the brown soil to plant your seeds'
  }
  if (has('dry')) return 'Plants are thirsty! Roll through the pond'
  if (has('growing')) return 'Growing! Collect more seeds while you wait'
  return 'Roll over striped seeds to collect them'
}
