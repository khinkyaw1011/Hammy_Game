import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { createRandom } from './random'
import { THEME } from './theme'

function toTexture(canvas: HTMLCanvasElement) {
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.anisotropy = 8
  return texture
}

function createCanvas(width: number, height: number, fill: string) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')!
  context.fillStyle = fill
  context.fillRect(0, 0, width, height)
  return { canvas, context }
}

/** Short strokes of mixed greens, seen between the 3D grass blades. */
export function createLawnTexture() {
  const size = 1024
  const { canvas, context } = createCanvas(size, size, THEME.soil)
  const random = createRandom(11)
  context.lineWidth = 1.5
  for (let i = 0; i < 42000; i++) {
    const x = random.next() * size
    const y = random.next() * size
    context.globalAlpha = random.between(0.25, 0.7)
    context.strokeStyle = random.pick(THEME.grass)
    context.beginPath()
    context.moveTo(x, y)
    context.lineTo(x + random.between(-5, 5), y + random.between(-9, 9))
    context.stroke()
  }
  return toTexture(canvas)
}

/** Bark with long, uneven grooves running along the log. */
export function createBarkTexture() {
  const width = 256
  const height = 1024
  const { canvas, context } = createCanvas(width, height, THEME.bark)
  const random = createRandom(23)
  for (let i = 0; i < 900; i++) {
    const length = random.between(40, 260)
    let x = random.next() * width
    let y = random.between(-length, height)
    context.globalAlpha = random.between(0.12, 0.5)
    context.strokeStyle = random.next() < 0.6 ? THEME.barkDark : THEME.barkLight
    context.lineWidth = random.between(1, 4)
    context.beginPath()
    context.moveTo(x, y)
    for (const end = y + length; y < end; ) {
      x += random.between(-3, 3)
      y += 14
      context.lineTo(x, y)
    }
    context.stroke()
  }
  return toTexture(canvas)
}

/** The sawn end of a log, with growth rings. */
export function createLogEndTexture() {
  const size = 256
  const { canvas, context } = createCanvas(size, size, THEME.cutWood)
  const random = createRandom(31)
  context.strokeStyle = THEME.bark
  for (let radius = 6; radius < size / 2; radius += random.between(5, 11)) {
    context.globalAlpha = random.between(0.25, 0.6)
    context.lineWidth = random.between(1, 2.5)
    context.beginPath()
    context.ellipse(size / 2 + 5, size / 2 - 3, radius, radius * 0.95, 0.4, 0, Math.PI * 2)
    context.stroke()
  }
  return toTexture(canvas)
}

/** Crumbly garden soil with planting rows. */
export function createSoilTexture() {
  const size = 256
  const { canvas, context } = createCanvas(size, size, '#6b4429')
  const random = createRandom(47)
  for (let i = 0; i < 2600; i++) {
    context.globalAlpha = random.between(0.2, 0.6)
    context.fillStyle = random.pick(['#4b2d19', '#815636', '#966a45', '#5a3820'])
    context.beginPath()
    context.arc(random.next() * size, random.next() * size, random.between(1, 4), 0, Math.PI * 2)
    context.fill()
  }
  context.globalAlpha = 0.4
  context.fillStyle = '#3b2212'
  for (let row = 0; row < 4; row++) context.fillRect(0, row * 64 + 24, size, 14)
  return toTexture(canvas)
}

/** Soft overlapping rings, used as a height map for gentle ripples on water. */
export function createRippleTexture() {
  const size = 256
  const { canvas, context } = createCanvas(size, size, '#808080')
  const random = createRandom(53)
  for (let i = 0; i < 60; i++) {
    context.globalAlpha = random.between(0.06, 0.2)
    context.strokeStyle = random.next() < 0.5 ? '#ffffff' : '#000000'
    context.lineWidth = random.between(3, 9)
    context.beginPath()
    context.ellipse(random.next() * size, random.next() * size, random.between(14, 60), random.between(8, 30), 0, 0, Math.PI * 2)
    context.stroke()
  }
  const texture = toTexture(canvas)
  texture.repeat.setScalar(2)
  return texture
}
