/** Every colour in the scene. */
export const THEME = {
  soil: '#5a7a30',
  grass: ['#5c8f35', '#6fa03c', '#84b045', '#9abb50', '#b8c162'],
  hill: '#7f9f5c',
  bark: '#7a5c40',
  barkDark: '#4c3726',
  barkLight: '#a3835f',
  cutWood: '#d9b98a',
  leaves: ['#5b8a38', '#6d9c40', '#86ad4c'],
  leafShade: '#3f6429',
  rock: '#8d8c83',
  hamster: { fur: '#c98544', furDark: '#8f5628', cream: '#fff0d8', skin: '#e79c93', eye: '#120c0a' },
  mushroom: '#d8402f',
  mushroomStem: '#f6ead2',
  gold: '#ffc425',
  hedgehog: { spikes: '#5d4330', tips: '#c9ab86', face: '#e2c199' },
  dots: ['#d63a3a', '#f0932b', '#f7c948', '#fff4e0', '#3d7fc4', '#7b4fa3', '#e8739a'],
}

export type MoodName = 'day' | 'sunset' | 'night' | 'mist'

type Mood = {
  skyTop: string
  /** The horizon, and the colour that far things fade into. */
  haze: string
  fog: [near: number, far: number]
  sun: { color: string; intensity: number; position: [number, number, number] }
  /** Soft light from the sky above and the ground below. */
  ambient: { sky: string; ground: string; intensity: number }
  reflections: number
  fireflies: boolean
}

/** The light and sky for each time of day. */
export const MOODS: Record<MoodName, Mood> = {
  day: {
    skyTop: '#3f8ede',
    haze: '#d3e4e6',
    fog: [24, 110],
    sun: { color: '#ffedc9', intensity: 3, position: [14, 18, 4] },
    ambient: { sky: '#cfe6f7', ground: '#7d8f4a', intensity: 1.3 },
    reflections: 0.45,
    fireflies: false,
  },
  sunset: {
    skyTop: '#5d6fbd',
    haze: '#f7c096',
    fog: [22, 95],
    sun: { color: '#ff9d52', intensity: 3.4, position: [17, 10, -5] },
    ambient: { sky: '#ffe0d0', ground: '#97894f', intensity: 1.6 },
    reflections: 0.4,
    fireflies: false,
  },
  night: {
    skyTop: '#0c1a42',
    haze: '#395489',
    fog: [18, 80],
    sun: { color: '#b5ccff', intensity: 1.7, position: [-10, 18, 6] },
    ambient: { sky: '#7f9ff0', ground: '#30463c', intensity: 1.15 },
    reflections: 0.22,
    fireflies: true,
  },
  mist: {
    skyTop: '#a9c3d9',
    haze: '#e9e2e0',
    fog: [9, 34],
    sun: { color: '#ffdcc4', intensity: 2, position: [15, 12, 8] },
    ambient: { sky: '#eef0f7', ground: '#8f9c74', intensity: 1.5 },
    reflections: 0.45,
    fireflies: false,
  },
}
