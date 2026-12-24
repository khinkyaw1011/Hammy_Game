import type { Ref } from 'react'
import type { Group } from 'three'
import { THEME } from '../theme'

type Point = [number, number, number]

const { fur, furDark, cream, skin, eye } = THEME.hamster

/** Feet order: front left, front right, back left, back right. */
export const FEET: Point[] = [
  [-0.075, 0.03, 0.12],
  [0.075, 0.03, 0.12],
  [-0.095, 0.03, -0.1],
  [0.095, 0.03, -0.1],
]

type PartProps = { at: Point; size: number | Point; color: string; tilt?: Point; shiny?: boolean }

/** A rounded body part. Fur gets a soft, light edge; eyes and nose are glossy. */
function Part({ at, size, color, tilt, shiny = false }: PartProps) {
  return (
    <mesh castShadow={!shiny} position={at} scale={size} rotation={tilt}>
      <sphereGeometry args={[1, 28, 20]} />
      <meshPhysicalMaterial
        color={color}
        roughness={shiny ? 0.12 : 0.95}
        sheen={shiny ? 0 : 0.6}
        sheenRoughness={0.6}
        sheenColor={cream}
      />
    </mesh>
  )
}

type HamsterModelProps = { upper: Ref<Group>; cheeks: Ref<Group>; feet: Ref<Group> }

/** Faces +Z with its feet at y = 0, and is about 0.6 long. */
export function HamsterModel({ upper, cheeks, feet }: HamsterModelProps) {
  return (
    <>
      <group ref={upper}>
        {/* Body, belly, haunches and the darker stripe down the back */}
        <Part at={[0, 0.195, -0.05]} size={[0.165, 0.16, 0.215]} color={fur} />
        <Part at={[0, 0.165, -0.02]} size={[0.158, 0.142, 0.2]} color={cream} />
        <Part at={[-0.095, 0.135, -0.12]} size={[0.08, 0.1, 0.11]} color={fur} />
        <Part at={[0.095, 0.135, -0.12]} size={[0.08, 0.1, 0.11]} color={fur} />
        <Part at={[0, 0.25, -0.06]} size={[0.045, 0.112, 0.19]} color={furDark} />
        <Part at={[0, 0.15, -0.265]} size={[0.02, 0.02, 0.035]} color={skin} />

        {/* Head, cheeks and muzzle */}
        <Part at={[0, 0.265, 0.15]} size={[0.135, 0.125, 0.135]} color={fur} />
        <group ref={cheeks} position={[0, 0.225, 0.185]}>
          <Part at={[-0.07, 0, 0]} size={[0.075, 0.07, 0.08]} color={cream} />
          <Part at={[0.07, 0, 0]} size={[0.075, 0.07, 0.08]} color={cream} />
        </group>
        <Part at={[0, 0.235, 0.255]} size={[0.055, 0.045, 0.05]} color={cream} />
        <Part at={[0, 0.256, 0.302]} size={[0.015, 0.011, 0.01]} color={skin} shiny />

        {[-1, 1].map((side) => (
          <group key={side}>
            <Part at={[side * 0.092, 0.378, 0.115]} size={[0.05, 0.055, 0.02]} color={furDark} tilt={[-0.2, side * 0.5, side * -0.4]} />
            <Part at={[side * 0.094, 0.376, 0.127]} size={[0.034, 0.039, 0.016]} color={skin} tilt={[-0.2, side * 0.5, side * -0.4]} />
            <Part at={[side * 0.073, 0.297, 0.248]} size={0.024} color={eye} shiny />
            <Part at={[side * 0.071, 0.307, 0.27]} size={0.006} color="#ffffff" shiny />
          </group>
        ))}
      </group>

      <group ref={feet}>
        {FEET.map((at, index) => (
          <Part key={index} at={at} size={[0.032, 0.028, 0.052]} color={skin} />
        ))}
      </group>
    </>
  )
}
