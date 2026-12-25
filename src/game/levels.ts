import type { CropKind } from '../config'
import type { MoodName } from '../theme'

export type Level = {
  title: string
  /** What is new, shown before the level starts. */
  intro: string
  /** Meals to feed the hamster to win. */
  meals: number
  /** How fast the tummy empties, in percent per second. It starts slower and ends faster: see GAME.hungerRamp. */
  hunger: number
  hedgehogs: number
  /** How many garden beds are open, up to 8. */
  beds: number
  crops: CropKind[]
  mood: MoodName
}

export const LEVELS: Level[] = [
  { title: 'First seeds', intro: 'Grow sunflowers and feed your hamster.', meals: 4, hunger: 0.6, hedgehogs: 0, beds: 4, crops: ['sunflower'], mood: 'day' },
  { title: 'Carrot patch', intro: 'Carrots, and your first hedgehog. Fight it!', meals: 6, hunger: 1, hedgehogs: 1, beds: 6, crops: ['sunflower', 'carrot'], mood: 'day' },
  { title: 'Strawberry sunset', intro: 'Strawberries fill the tummy most.', meals: 7, hunger: 1.2, hedgehogs: 1, beds: 8, crops: ['sunflower', 'carrot', 'strawberry'], mood: 'sunset' },
  { title: 'Thief trouble', intro: 'Two hedgehogs want your plants.', meals: 9, hunger: 1.3, hedgehogs: 2, beds: 8, crops: ['carrot', 'strawberry'], mood: 'sunset' },
  { title: 'Night garden', intro: 'Follow the fireflies and the mini-map.', meals: 10, hunger: 1.4, hedgehogs: 2, beds: 8, crops: ['sunflower', 'carrot', 'strawberry'], mood: 'night' },
  { title: 'Moonlight feast', intro: 'Tough hedgehogs! They take three hits.', meals: 11, hunger: 1.45, hedgehogs: 3, beds: 8, crops: ['carrot', 'strawberry'], mood: 'night' },
  { title: 'Misty morning', intro: 'Hard to see far. Stay close to your garden.', meals: 12, hunger: 1.5, hedgehogs: 3, beds: 8, crops: ['sunflower', 'carrot', 'strawberry'], mood: 'mist' },
  { title: 'Harvest festival', intro: 'The last and biggest feast!', meals: 13, hunger: 1.45, hedgehogs: 4, beds: 8, crops: ['carrot', 'strawberry'], mood: 'day' },
]

/** Seconds allowed per meal to earn two and three stars. */
const STAR_PACE = { 2: 12, 3: 8 }

/** The time to beat, in seconds, for two or three stars. */
export const starTime = (level: number, stars: 2 | 3) => LEVELS[level - 1].meals * STAR_PACE[stars]

export const starsFor = (level: number, seconds: number) =>
  seconds <= starTime(level, 3) ? 3 : seconds <= starTime(level, 2) ? 2 : 1

const SAVE_KEY = 'hammy-roll-stars'

/** Best stars for each level. Zero means not finished yet. */
export function loadStars(): number[] {
  let saved: unknown
  try {
    saved = JSON.parse(localStorage.getItem(SAVE_KEY) ?? '[]')
  } catch {
    saved = []
  }
  return cleanStars(saved)
}

/** Turns whatever was saved into one number from 0 to 3 for each level. */
export const cleanStars = (saved: unknown): number[] =>
  LEVELS.map((_, i) => {
    const stars = Array.isArray(saved) ? Number(saved[i]) : 0
    return stars >= 1 && stars <= 3 ? Math.floor(stars) : 0
  })

export function saveStars(stars: number[]) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(stars))
  } catch {
    // Storage can be blocked. Progress then lasts until the page closes.
  }
}

/** A level opens once the one before it is finished. */
export const isUnlocked = (level: number, stars: number[]) => level === 1 || stars[level - 2] > 0
