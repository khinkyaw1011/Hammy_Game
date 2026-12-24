import { AdditiveBlending, DoubleSide, Quaternion, Vector3 } from 'three'
import { BALL } from '../config'
import { THEME } from '../theme'

const DOT_COUNT = 12
/** Dot sizes, as the angle each one covers from its centre to its edge. */
const DOT_ANGLES = [0.17, 0.11, 0.14]

const UP = new Vector3(0, 1, 0)

/** Rotations that spread the dots evenly over the sphere (a Fibonacci spiral). */
const DOTS = Array.from({ length: DOT_COUNT }, (_, i) => {
  const y = 1 - ((i + 0.5) / DOT_COUNT) * 2
  const ring = Math.sqrt(1 - y * y)
  const angle = i * Math.PI * (3 - Math.sqrt(5))
  const direction = new Vector3(Math.cos(angle) * ring, y, Math.sin(angle) * ring)
  return {
    rotation: new Quaternion().setFromUnitVectors(UP, direction),
    color: THEME.dots[i % THEME.dots.length],
    size: DOT_ANGLES[i % DOT_ANGLES.length],
  }
})

export function BallModel() {
  return (
    <>
      {/* Clear shell: black plus additive blending leaves only the reflections, which
          are faint in the middle and strong at the rim, just like thin plastic. */}
      <mesh castShadow>
        <sphereGeometry args={[BALL.radius, 64, 48]} />
        <meshPhysicalMaterial
          color="#000000"
          blending={AdditiveBlending}
          transparent
          depthWrite={false}
          fog={false}
          roughness={0.04}
          ior={1.7}
          envMapIntensity={2}
        />
      </mesh>

      {DOTS.map(({ rotation, color, size }, index) => (
        <mesh key={index} quaternion={rotation}>
          {/* A small cap of a sphere, so each dot curves with the ball. */}
          <sphereGeometry args={[BALL.radius * 1.004, 28, 6, 0, Math.PI * 2, 0, size]} />
          <meshStandardMaterial color={color} side={DoubleSide} roughness={0.35} />
        </mesh>
      ))}
    </>
  )
}
