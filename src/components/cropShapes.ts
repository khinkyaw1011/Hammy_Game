import {
  BufferAttribute,
  Color,
  ConeGeometry,
  CylinderGeometry,
  SphereGeometry,
  type BufferGeometry,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { CropKind } from '../config'
import { createRandom } from '../random'
import { createPetalGeometry } from './Daisies'

/** Gives a shape one flat colour, in a form that can be merged with others. */
function paint(source: BufferGeometry, name: string) {
  const geometry = source.index ? source.toNonIndexed() : source
  geometry.deleteAttribute('uv')
  const { count } = geometry.attributes.position
  const color = new Color(name)
  const colors = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) color.toArray(colors, i * 3)
  geometry.setAttribute('color', new BufferAttribute(colors, 3))
  return geometry
}

const leaf = (length: number, width: number) =>
  new SphereGeometry(1, 10, 8).scale(width, 0.015, length / 2).translate(0, 0, length / 2)

function sunflower(petals: string, x: number, z: number, height: number, turn: number) {
  const head = [
    paint(createPetalGeometry().scale(0.3, 1, 0.3), petals),
    paint(createPetalGeometry().rotateY(0.35).scale(0.25, 1, 0.25).translate(0, 0.02, 0), petals),
    paint(new SphereGeometry(0.13, 18, 10).scale(1, 0.4, 1).translate(0, 0.03, 0), '#59371d'),
  ].map((part) => part.rotateX(1.05).translate(0, height, 0.05))
  return [
    paint(new CylinderGeometry(0.022, 0.032, height, 8).translate(0, height / 2, 0), '#5d8c35'),
    paint(leaf(0.3, 0.09).rotateX(-0.5).translate(0, height * 0.4, 0).rotateY(1.4), '#6da03e'),
    paint(leaf(0.3, 0.09).rotateX(-0.5).translate(0, height * 0.55, 0).rotateY(-1.5), '#6da03e'),
    ...head,
  ].map((part) => part.rotateY(turn).translate(x, 0, z))
}

function carrot(x: number, z: number, turn: number) {
  const tops = [0, 1, 2, 3, 4, 5].map((i) =>
    paint(leaf(0.42, 0.045).rotateX(-1.1).rotateY(i * 1.05).translate(0, 0.24, 0), i % 2 ? '#5f9a35' : '#77b045'),
  )
  return [
    paint(new CylinderGeometry(0.13, 0.11, 0.24, 16).translate(0, 0.12, 0), '#f07c1f'),
    paint(new SphereGeometry(0.13, 16, 8).scale(1, 0.4, 1).translate(0, 0.24, 0), '#e06c14'),
    ...tops,
  ].map((part) => part.rotateY(turn).translate(x, 0, z))
}

function strawberry(x: number, z: number, turn: number) {
  const random = createRandom(Math.round((x + z * 3 + 9) * 100))
  const leaves = Array.from({ length: 11 }, (_, i) =>
    paint(leaf(random.between(0.26, 0.36), 0.1).rotateX(random.between(-1, -0.35)).rotateY(i * 0.62).translate(0, 0.08, 0), i % 2 ? '#4f8a33' : '#639f3d'),
  )
  const berries = [0, 1, 2, 3].flatMap((i) => {
    const angle = i * 1.57 + 0.5
    const [berryX, berryZ] = [Math.cos(angle) * 0.24, Math.sin(angle) * 0.24]
    return [
      paint(new ConeGeometry(0.095, 0.16, 14).rotateX(Math.PI).translate(berryX, 0.12, berryZ), '#d9262b'),
      paint(new SphereGeometry(0.095, 14, 10).scale(1, 0.6, 1).translate(berryX, 0.2, berryZ), '#e23338'),
      paint(new ConeGeometry(0.07, 0.04, 6).translate(berryX, 0.27, berryZ), '#4f8a33'),
    ]
  })
  return [...leaves, ...berries].map((part) => part.rotateY(turn).translate(x, 0, z))
}

/** One merged shape per crop, so every bed is a single mesh. */
export function createCropShapes(): Record<CropKind | 'sprout', BufferGeometry> {
  return {
    sunflower: mergeGeometries([
      ...sunflower('#ffc21a', -0.42, -0.3, 1.05, 0.2),
      ...sunflower('#ffb400', 0.4, -0.25, 1.2, -0.25),
      ...sunflower('#ffcb30', 0, 0.35, 0.85, 0),
    ]),
    golden: mergeGeometries([
      ...sunflower('#ffe45c', 0, 0, 1.5, 0),
      ...sunflower('#ffd52e', -0.5, 0.2, 1, 0.3),
      ...sunflower('#ffd52e', 0.5, 0.2, 1, -0.3),
    ]),
    carrot: mergeGeometries([[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4], [0, 0]].flatMap(([x, z], i) => carrot(x, z, i))),
    strawberry: mergeGeometries([[-0.4, -0.35], [0.4, -0.3], [0, 0.4]].flatMap(([x, z], i) => strawberry(x, z, i))),
    sprout: mergeGeometries(
      [[-0.4, -0.35], [0.4, -0.3], [0, 0.35]].flatMap(([x, z], i) =>
        [
          paint(new CylinderGeometry(0.014, 0.018, 0.16, 6).translate(0, 0.08, 0), '#86b84e'),
          paint(leaf(0.16, 0.05).rotateX(-0.5).translate(0, 0.15, 0), '#8fc653'),
          paint(leaf(0.16, 0.05).rotateX(-0.5).rotateY(Math.PI).translate(0, 0.15, 0), '#8fc653'),
        ].map((part) => part.rotateY(i * 1.3).translate(x, 0, z)),
      ),
    ),
  }
}
