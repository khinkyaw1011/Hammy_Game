import type { KeyboardControlsEntry } from '@react-three/drei/web/KeyboardControls'
import { useEffect } from 'react'
import { fight } from './game/fight'
import { useGame } from './game/store'

export type Control = 'forward' | 'back' | 'left' | 'right' | 'jump'

export const KEY_MAP: KeyboardControlsEntry<Control>[] = [
  { name: 'forward', keys: ['KeyW', 'ArrowUp'] },
  { name: 'back', keys: ['KeyS', 'ArrowDown'] },
  { name: 'left', keys: ['KeyA', 'ArrowLeft'] },
  { name: 'right', keys: ['KeyD', 'ArrowRight'] },
  { name: 'jump', keys: ['Space'] },
]

/** Fight, feed, pause and mute keys, plus a clean stop when the window loses focus. */
export function useGameKeys() {
  useEffect(() => {
    const onKeyDown = ({ code, repeat }: KeyboardEvent) => {
      if (repeat) return
      const { togglePause, toggleMute, feed } = useGame.getState()
      if (code === 'KeyP' || code === 'Escape') togglePause()
      if (code === 'KeyM') toggleMute()
      if (code === 'KeyF') feed()
      if (code === 'KeyE') fight()
    }

    // The browser never sends keyup after focus is lost, so without this
    // the ball would keep driving itself.
    const onBlur = () => {
      for (const code of KEY_MAP.flatMap(({ keys }) => keys)) {
        window.dispatchEvent(new KeyboardEvent('keyup', { code }))
      }
      useGame.getState().pause()
    }

    // Phones hide the page instead of taking focus away.
    const onHide = () => {
      if (document.hidden) useGame.getState().pause()
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('blur', onBlur)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('blur', onBlur)
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [])
}
