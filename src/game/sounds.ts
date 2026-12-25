let context: AudioContext | null = null
let isMuted = false

type Note = { from: number; to?: number; length: number; delay?: number; type?: OscillatorType; volume?: number }

/** Plays short synthesised notes, so the game needs no audio files. */
function play(...notes: Note[]) {
  if (isMuted) return
  context ??= new AudioContext()
  if (context.state === 'suspended') void context.resume()

  for (const { from, to = from, length, delay = 0, type = 'sine', volume = 0.16 } of notes) {
    const start = context.currentTime + delay
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(from, start)
    oscillator.frequency.exponentialRampToValueAtTime(to, start + length)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(start)
    oscillator.stop(start + length + 0.02)
  }
}

const tune = (notes: number[], gap: number): Note[] =>
  notes.map((from, i) => ({ from, length: 0.22, delay: i * gap, type: 'triangle' }))

export const sounds = {
  seed: () => play({ from: 620, to: 900, length: 0.11, type: 'triangle' }),
  golden: () => play(...tune([784, 988, 1175, 1568], 0.06)),
  plant: () => play({ from: 190, to: 120, length: 0.12, type: 'triangle', volume: 0.22 }),
  water: () => play({ from: 900, to: 420, length: 0.16, volume: 0.1 }, { from: 1200, to: 600, length: 0.14, delay: 0.07, volume: 0.08 }),
  ripe: () => play({ from: 1320, to: 1760, length: 0.18, volume: 0.06 }),
  /** Climbs in pitch as the multiplier grows. */
  harvest: (combo: number) => {
    const pitch = 440 * Math.pow(1.122, combo * 2)
    play({ from: pitch, to: pitch * 1.5, length: 0.16, type: 'triangle' })
  },
  eat: () => play(...[0, 0.11, 0.22].map((delay): Note => ({ from: 330, to: 190, length: 0.08, delay, type: 'square', volume: 0.06 }))),
  steal: () => play({ from: 500, to: 200, length: 0.4, type: 'triangle' }),
  jump: () => play({ from: 260, to: 520, length: 0.14, volume: 0.1 }),
  mushroom: () => play({ from: 160, to: 780, length: 0.3, volume: 0.2 }),
  stomp: () => play({ from: 420, to: 130, length: 0.16, type: 'square', volume: 0.07 }),
  charge: () => play({ from: 180, to: 620, length: 0.2, type: 'triangle', volume: 0.14 }),
  punch: () => play({ from: 300, to: 70, length: 0.18, type: 'square', volume: 0.09 }),
  win: () => play({ from: 300, to: 70, length: 0.18, type: 'square', volume: 0.09 }, ...tune([659, 880], 0.08)),
  hit: () => play({ from: 220, to: 60, length: 0.35, type: 'sawtooth', volume: 0.12 }),
  levelUp: () => play(...tune([523, 659, 784, 1047], 0.09)),
  tick: () => play({ from: 880, length: 0.07, volume: 0.08 }),
  gameOver: () => play(...tune([523, 440, 349, 262], 0.17)),
  setMuted: (muted: boolean) => {
    isMuted = muted
  },
}
