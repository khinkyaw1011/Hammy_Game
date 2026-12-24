import { IcosahedronGeometry } from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { createRandom } from '../random'

/** A lumpy ball, used for rocks and the shaded inside of tree crowns. */
export function createLumpGeometry(start: number, roughness: number) {
  const source = new IcosahedronGeometry(1, 4)
  source.deleteAttribute('uv')
  source.deleteAttribute('normal')
  const geometry = mergeVertices(source)
  const random = createRandom(start)
  const [a, b, c] = [random.between(0, 6), random.between(0, 6), random.between(0, 6)]
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const y = position.getY(i)
    const z = position.getZ(i)
    const lump =
      Math.sin(x * 4 + a) * Math.sin(y * 4 + b) * Math.sin(z * 4 + c) +
      0.45 * Math.sin(x * 10 + b) * Math.sin(y * 10 + c) * Math.sin(z * 10 + a)
    const scale = 1 + lump * roughness
    position.setXYZ(i, x * scale, y * scale, z * scale)
  }
  geometry.computeVertexNormals()
  return geometry
}
