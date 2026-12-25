import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react'
import { CROPS, FIGHT, type CropKind } from '../config'
import { fight } from '../game/fight'
import { LEVELS } from '../game/levels'
import { useGame } from '../game/store'
import { touch } from '../game/touch'

/** How far the thumb moves for full speed, in pixels. */
const REACH = 52

export function TouchControls() {
  return (
    <>
      <Joystick />
      <Actions />
    </>
  )
}

/** Appears wherever the left thumb lands, so you never have to look for it. */
function Joystick() {
  const base = useRef<HTMLDivElement>(null)
  const knob = useRef<HTMLDivElement>(null)
  const finger = useRef<{ id: number; x: number; y: number } | null>(null)

  const release = () => {
    finger.current = null
    touch.x = touch.z = 0
    base.current?.removeAttribute('style')
    knob.current?.removeAttribute('style')
  }

  useEffect(() => release, [])

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (finger.current || !base.current) return
    event.currentTarget.setPointerCapture(event.pointerId)
    finger.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    const zone = event.currentTarget.getBoundingClientRect()
    base.current.style.left = `${event.clientX - zone.left}px`
    base.current.style.top = `${event.clientY - zone.top}px`
    base.current.style.opacity = '1'
  }

  const onPointerMove = (event: PointerEvent) => {
    if (finger.current?.id !== event.pointerId || !knob.current) return
    const x = event.clientX - finger.current.x
    const y = event.clientY - finger.current.y
    const pull = Math.max(REACH, Math.hypot(x, y))
    touch.x = x / pull
    touch.z = y / pull
    knob.current.style.transform = `translate(${touch.x * REACH}px, ${touch.z * REACH}px)`
  }

  const onPointerEnd = (event: PointerEvent) => {
    if (finger.current?.id === event.pointerId) release()
  }

  return (
    <div
      className="stick-zone"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onLostPointerCapture={onPointerEnd}
    >
      <div ref={base} className="stick">
        <div ref={knob} className="stick-knob" />
      </div>
    </div>
  )
}

function Actions() {
  const food = useGame((state) => state.food)
  const feed = useGame((state) => state.feed)
  const fights = useGame((state) => state.fights)
  const hasHedgehogs = useGame((state) => LEVELS[state.level - 1].hedgehogs > 0)
  const meals = (Object.keys(CROPS) as CropKind[]).filter((kind) => food[kind] > 0)
  const total = meals.reduce((sum, kind) => sum + food[kind], 0)

  return (
    <div className="actions">
      <Action label="Feed" icon={meals.length > 0 ? CROPS[meals[0]].icon : '🍽️'} isReady={total > 0} onPress={feed}>
        {total > 0 && <span className="count">{total}</span>}
      </Action>
      {hasHedgehogs && (
        <Action label="Fight" icon="🥊" onPress={fight}>
          {fights > 0 && (
            // The key restarts the bar, which empties until the next charge is ready.
            <span key={fights} className="fight-wait" style={{ animationDuration: `${FIGHT.wait}s` }} />
          )}
        </Action>
      )}
      <Action
        label="Jump"
        icon="⬆️"
        onPress={() => {
          touch.jump = true
        }}
      />
    </div>
  )
}

type ActionProps = { label: string; icon: string; isReady?: boolean; onPress: () => void; children?: ReactNode }

/** Acts the moment it is touched. Waiting for a click feels slow and fails while the other thumb steers. */
function Action({ label, icon, isReady = false, onPress, children }: ActionProps) {
  return (
    <button type="button" className={`action ${label.toLowerCase()}-action`} data-ready={isReady} onPointerDown={onPress}>
      <span aria-hidden>{icon}</span>
      {label}
      {children}
    </button>
  )
}
