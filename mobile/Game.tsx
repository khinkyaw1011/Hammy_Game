'use dom'

import type { DOMProps } from 'expo/dom'
import { useEffect, useLayoutEffect, useState } from 'react'
import { App as HammyRoll } from '../src/App'
import { cleanStars } from '../src/game/levels'
import { useGame } from '../src/game/store'
import '../src/index.css'

type GameProps = {
  savedStars: number[]
  /** False while the player is in another app. */
  isActive: boolean
  /** Space taken by the notch and the system bars, in pixels. */
  insets: { top: number; right: number; bottom: number; left: number }
  onStars: (stars: number[]) => Promise<void>
  onReady: () => Promise<void>
  dom?: DOMProps
}

/** The web game, running inside the phone app. */
export default function Game({ savedStars, isActive, insets, onStars, onReady }: GameProps) {
  // The phone's own storage is the one that counts, so load it before the first draw.
  useState(() => useGame.setState({ stars: cleanStars(savedStars) }))

  useEffect(() => {
    void onReady()
    return useGame.subscribe(({ stars }, before) => {
      if (stars !== before.stars) void onStars(stars)
    })
    // The phone app sends new copies of these functions, but they always do the same.
  }, [])

  useEffect(() => {
    if (!isActive) useGame.getState().pause()
  }, [isActive])

  useLayoutEffect(() => {
    for (const [side, size] of Object.entries(insets)) {
      document.documentElement.style.setProperty(`--safe-${side}`, `${size}px`)
    }
  }, [insets])

  return <HammyRoll />
}
