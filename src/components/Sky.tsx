import { useMemo } from 'react'
import { BackSide, BufferAttribute, Color, SphereGeometry } from 'three'

/** The top colour overhead, fading to the same haze as the fog at the horizon. */
export function Sky({ top, haze }: { top: string; haze: string }) {
  const geometry = useMemo(() => {
    const dome = new SphereGeometry(200, 32, 24)
    const position = dome.attributes.position
    const colors = new Float32Array(position.count * 3)
    const topColor = new Color(top)
    const hazeColor = new Color(haze)
    const color = new Color()
    for (let i = 0; i < position.count; i++) {
      const height = Math.max(0, position.getY(i) / 200)
      color.lerpColors(hazeColor, topColor, Math.pow(height, 0.5)).toArray(colors, i * 3)
    }
    dome.setAttribute('color', new BufferAttribute(colors, 3))
    return dome
  }, [top, haze])

  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial vertexColors side={BackSide} fog={false} depthWrite={false} />
    </mesh>
  )
}
