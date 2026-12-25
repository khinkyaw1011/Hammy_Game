import { create } from 'zustand'
import { CROPS, FIGHT, GAME, type CropKind } from '../config'
import { isTouch } from '../device'
import { BEDS, findOpenSpot, MUSHROOMS } from './layout'
import { isUnlocked, LEVELS, loadStars, saveStars, starsFor } from './levels'
import { player } from './player'
import { sounds } from './sounds'

export type Phase = 'ready' | 'playing' | 'paused' | 'complete' | 'over'
/** A seed lying in the meadow, waiting to be collected. */
export type Seed = { id: number; x: number; y: number; z: number; isGolden: boolean }
export type Bed = { stage: 'empty' | 'dry' | 'growing' | 'ripe'; crop: CropKind }
export type Message = { id: number; text: string; tone: 'good' | 'gold' | 'bad' | 'big' }

type GameState = {
  phase: Phase
  /** Goes up on every new game, so things know when to reset. */
  run: number
  score: number
  /** Counts from 1. */
  level: number
  /** Stars and whole seconds for the level just finished. */
  earned: number
  seconds: number
  /** Best stars for every level. */
  stars: number[]
  /** Meals eaten at this level. */
  meals: number
  /** Whole percent, for display. */
  tummy: number
  combo: number
  /** Seeds lying in the meadow. */
  wild: Seed[]
  /** What you are carrying. */
  seeds: number
  goldenSeeds: number
  water: number
  food: Record<CropKind, number>
  beds: Bed[]
  message: Message | null
  /** Charges made in this game. */
  fights: number
  isMuted: boolean
  start: (level: number) => void
  /** Ends the level and goes back to the start screen. */
  stop: () => void
  togglePause: () => void
  pause: () => void
  toggleMute: () => void
  tick: (delta: number) => void
  collectSeed: (seed: Seed) => void
  fillWater: () => void
  /** Does the next useful job on a bed. Returns what happened, or null if there was nothing to do. */
  tendBed: (index: number) => 'planted' | 'watered' | 'harvested' | null
  feed: () => void
  stealCrop: (index: number) => void
  getHit: () => void
  startFight: () => void
  /** A charge reached a hedgehog. `isBeaten` means it lost its last heart. */
  punch: (isBeaten: boolean) => void
  stomp: (isBeaten: boolean) => void
  announceHedgehog: () => void
}

/** How grown each bed's plant is, from 0 to 1. Changes every frame, so it stays out of state. */
export const growth = BEDS.map(() => 0)

const CROP_KINDS = Object.keys(CROPS) as CropKind[]
const NO_FOOD: Record<CropKind, number> = { sunflower: 0, carrot: 0, strawberry: 0, golden: 0 }
const emptyBeds = (): Bed[] => BEDS.map(() => ({ stage: 'empty', crop: 'sunflower' }))

let nextId = 1

function createWildSeed(others: Seed[]): Seed {
  const spot = findOpenSpot([
    { x: player.position.x, z: player.position.z, gap: 2.5 },
    ...others.map(({ x, z }) => ({ x, z, gap: 2.5 })),
  ])
  return { id: nextId++, ...spot, y: 0.5, isGolden: false }
}

/** Golden seeds float above mushrooms, so you have to bounce up to them. */
function createGoldenSeed(): Seed {
  const { x, z } = MUSHROOMS[Math.floor(Math.random() * MUSHROOMS.length)]
  return { id: nextId++, x, y: 3.1, z, isGolden: true }
}

export const useGame = create<GameState>((set, get) => {
  // Exact timers. Only whole numbers go into state, so the page doesn't redraw every frame.
  let fullness = 100
  let played = 0
  let comboLeft = 0
  let goldenIn = 0

  const say = (text: string, tone: Message['tone']) => ({ message: { id: nextId++, text, tone } })

  return {
    phase: 'ready',
    run: 0,
    score: 0,
    level: 1,
    earned: 0,
    seconds: 0,
    stars: loadStars(),
    meals: 0,
    tummy: 100,
    combo: 0,
    wild: [],
    seeds: 0,
    goldenSeeds: 0,
    water: 0,
    food: NO_FOOD,
    beds: emptyBeds(),
    message: null,
    fights: 0,
    isMuted: false,

    start: (level) => {
      if (!isUnlocked(level, get().stars)) return
      fullness = GAME.startTummy
      played = 0
      comboLeft = 0
      goldenIn = 0
      growth.fill(0)
      player.position.set(0, 0, 0)
      player.safeFor = 0
      player.eatingFor = 0
      player.fightFor = 0
      player.fightWait = 0
      const wild = [createGoldenSeed()]
      while (wild.length <= GAME.wildSeeds) wild.push(createWildSeed(wild))
      sounds.levelUp()
      set({
        phase: 'playing',
        run: get().run + 1,
        score: 0,
        level,
        earned: 0,
        meals: 0,
        tummy: fullness,
        combo: 0,
        wild,
        seeds: GAME.startSeeds,
        goldenSeeds: 0,
        water: 0,
        food: NO_FOOD,
        beds: emptyBeds(),
        fights: 0,
        ...say(LEVELS[level - 1].title, 'big'),
      })
    },

    stop: () => {
      growth.fill(0)
      player.position.set(0, 0, 0)
      // A new run number puts the ball back in the middle and clears the hedgehogs.
      set({ phase: 'ready', run: get().run + 1, wild: [], beds: emptyBeds(), message: null })
    },

    pause: () => {
      if (get().phase === 'playing') set({ phase: 'paused' })
    },
    togglePause: () => {
      const { phase } = get()
      if (phase === 'playing') set({ phase: 'paused' })
      if (phase === 'paused') set({ phase: 'playing' })
    },
    toggleMute: () => {
      const isMuted = !get().isMuted
      sounds.setMuted(isMuted)
      set({ isMuted })
    },

    tick: (delta) => {
      const { level, meals, beds, wild } = get()
      played += delta
      const [rampStart, rampEnd] = GAME.hungerRamp
      const progress = meals / LEVELS[level - 1].meals
      fullness -= LEVELS[level - 1].hunger * (rampStart + (rampEnd - rampStart) * progress) * delta
      player.safeFor = Math.max(0, player.safeFor - delta)
      player.eatingFor = Math.max(0, player.eatingFor - delta)
      player.fightFor = Math.max(0, player.fightFor - delta)
      player.fightWait = Math.max(0, player.fightWait - delta)

      if (comboLeft > 0) {
        comboLeft -= delta
        if (comboLeft <= 0) set({ combo: 0 })
      }

      beds.forEach(({ stage, crop }, index) => {
        if (stage !== 'growing') return
        growth[index] = Math.min(1, growth[index] + delta / CROPS[crop].growTime)
        if (growth[index] < 1) return
        sounds.ripe()
        set({ beds: get().beds.with(index, { stage: 'ripe', crop }) })
      })

      if (!wild.some(({ isGolden }) => isGolden)) {
        goldenIn -= delta
        if (goldenIn <= 0) set({ wild: [...get().wild, createGoldenSeed()] })
      }

      if (fullness <= 0) {
        sounds.gameOver()
        set({ phase: 'over', tummy: 0, combo: 0 })
        return
      }

      const tummy = Math.ceil(fullness)
      if (tummy !== get().tummy) {
        if (tummy <= 20 && tummy % 3 === 0) sounds.tick()
        set({ tummy })
      }
    },

    collectSeed: (seed) => {
      const { wild, seeds, goldenSeeds } = get()
      if (!wild.includes(seed)) return
      const others = wild.filter((other) => other !== seed)
      if (seed.isGolden) {
        goldenIn = GAME.goldenDelay
        sounds.golden()
        set({ wild: others, goldenSeeds: goldenSeeds + 1, ...say('Golden seed! Plant it!', 'gold') })
      } else if (seeds < GAME.maxSeeds) {
        sounds.seed()
        set({ wild: [...others, createWildSeed(others)], seeds: seeds + 1 })
      }
    },

    fillWater: () => {
      if (get().water === GAME.maxWater) return
      sounds.water()
      set({ water: GAME.maxWater, ...say('Splash! Water your plants', 'good') })
    },

    tendBed: (index) => {
      const state = get()
      const { stage, crop } = state.beds[index]

      if (stage === 'empty') {
        if (state.seeds + state.goldenSeeds === 0) return null
        const isGolden = state.goldenSeeds > 0
        const { crops } = LEVELS[state.level - 1]
        growth[index] = 0
        sounds.plant()
        set({
          seeds: isGolden ? state.seeds : state.seeds - 1,
          goldenSeeds: isGolden ? state.goldenSeeds - 1 : 0,
          beds: state.beds.with(index, {
            stage: 'dry',
            crop: isGolden ? 'golden' : crops[Math.floor(Math.random() * crops.length)],
          }),
        })
        return 'planted'
      }

      if (stage === 'dry') {
        if (state.water === 0) return null
        sounds.water()
        set({ water: state.water - 1, beds: state.beds.with(index, { stage: 'growing', crop }) })
        return 'watered'
      }

      if (stage === 'ripe') {
        const combo = Math.min(GAME.maxCombo, state.combo + 1)
        const points = GAME.harvestPoints * combo
        comboLeft = GAME.comboWindow
        growth[index] = 0
        sounds.harvest(combo)
        set({
          combo,
          score: state.score + points,
          food: { ...state.food, [crop]: state.food[crop] + 1 },
          beds: state.beds.with(index, { stage: 'empty', crop }),
          ...say(`${CROPS[crop].icon} +${points}`, crop === 'golden' ? 'gold' : 'good'),
        })
        return 'harvested'
      }

      return null
    },

    feed: () => {
      const state = get()
      if (state.phase !== 'playing' || player.eatingFor > 0.35) return
      const kind = CROP_KINDS.find((option) => state.food[option] > 0)
      if (!kind) {
        set(say('No food yet. Grow some!', 'bad'))
        return
      }

      const { fills, points, icon } = CROPS[kind]
      fullness = Math.min(100, fullness + fills)
      player.eatingFor = 0.8
      sounds.eat()
      const fed = {
        tummy: Math.ceil(fullness),
        food: { ...state.food, [kind]: state.food[kind] - 1 },
      }

      const meals = state.meals + 1
      const score = state.score + points
      if (meals < LEVELS[state.level - 1].meals) {
        set({ ...fed, meals, score, ...say(`${icon} Yum! +${points}`, 'good') })
        return
      }

      const seconds = Math.ceil(played)
      const earned = starsFor(state.level, seconds)
      const index = state.level - 1
      const stars = state.stars.with(index, Math.max(state.stars[index], earned))
      saveStars(stars)
      sounds.levelUp()
      set({ ...fed, meals, score, stars, earned, seconds, combo: 0, phase: 'complete' })
    },

    stealCrop: (index) => {
      const { beds } = get()
      if (beds[index].stage !== 'ripe') return
      growth[index] = 0
      sounds.steal()
      set({
        beds: beds.with(index, { ...beds[index], stage: 'empty' }),
        ...say('A hedgehog ate your plant!', 'bad'),
      })
    },

    getHit: () => {
      fullness -= GAME.hitHunger
      comboLeft = 0
      player.safeFor = GAME.safeTime
      player.shake = 1
      sounds.hit()
      set({ combo: 0, seeds: Math.max(0, get().seeds - 1), ...say('Ouch!', 'bad') })
    },

    announceHedgehog: () => set(say(`A hedgehog is coming! ${isTouch ? 'Tap Fight!' : 'Press E to fight!'}`, 'bad')),

    startFight: () => {
      player.fightFor = FIGHT.time
      player.fightWait = FIGHT.wait
      sounds.charge()
      set({ fights: get().fights + 1 })
    },

    punch: (isBeaten) => {
      const points = isBeaten ? FIGHT.winPoints : FIGHT.hitPoints
      player.shake = 0.5
      if (isBeaten) sounds.win()
      else sounds.punch()
      set({ score: get().score + points, ...say(isBeaten ? `It ran away! +${points}` : `Pow! +${points}`, 'good') })
    },

    stomp: (isBeaten) => {
      const points = isBeaten ? FIGHT.winPoints : GAME.stompPoints
      if (isBeaten) sounds.win()
      else sounds.stomp()
      set({ score: get().score + points, ...say(isBeaten ? `It ran away! +${points}` : `Bonk! +${points}`, 'good') })
    },
  }
})
