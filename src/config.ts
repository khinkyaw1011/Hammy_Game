/** The numbers that change how the game feels. Goals for each level are in game/levels.ts.
 *  Units are metres, kilograms and seconds. */

export const MOVEMENT = {
  /** Push applied while a key is held, in newtons. Higher = faster acceleration. */
  force: 14,
  /** Top rolling speed from the keys, in metres per second. */
  maxSpeed: 8,
  /** Upward speed of a jump. */
  jumpSpeed: 6.6,
  /** Downward pull. Real life is 9.81; more makes jumps feel snappier. */
  gravity: 15,
}

export const BALL = {
  radius: 0.5,
  mass: 1,
  /** Grip on the floor. Too low and the ball slides instead of rolling. */
  friction: 1,
  /** Bounciness, from 0 (none) to 1 (full). */
  restitution: 0.3,
  /** How quickly it loses speed. Higher = stops sooner. */
  linearDamping: 0.5,
  /** How quickly it loses spin. Higher = stops sooner. */
  angularDamping: 0.5,
}

export const GAME = {
  /** Tummy at the start of a level, in percent. */
  startTummy: 80,
  /** Hunger multiplier at the start of a level and at the last meal, so pressure builds up. */
  hungerRamp: [0.6, 1.25] as const,

  /** Seeds you start with, can carry, and that lie in the meadow at once. */
  startSeeds: 3,
  maxSeeds: 9,
  wildSeeds: 5,
  /** Seconds before a new golden seed appears above a mushroom. */
  goldenDelay: 14,

  /** How many plants one trip through the pond can water. */
  maxWater: 5,

  harvestPoints: 10,
  stompPoints: 30,
  /** Harvest again within this many seconds to raise the multiplier. */
  comboWindow: 4,
  maxCombo: 5,

  /** Tummy lost when a hedgehog bumps you, in percent. You also drop a seed. */
  hitHunger: 5,
  /** Seconds before another bump can hurt you. */
  safeTime: 2.5,
}

/** Food you can grow. `fills` is tummy percent, `growTime` is seconds after watering. */
export const CROPS = {
  sunflower: { name: 'Sunflower', icon: '🌻', growTime: 6, fills: 12, points: 20 },
  carrot: { name: 'Carrot', icon: '🥕', growTime: 8, fills: 16, points: 30 },
  strawberry: { name: 'Strawberry', icon: '🍓', growTime: 10, fills: 20, points: 40 },
  golden: { name: 'Golden sunflower', icon: '🌟', growTime: 9, fills: 45, points: 120 },
}

export type CropKind = keyof typeof CROPS

/** The hamster's charge, started with E. */
export const FIGHT = {
  /** Charge speed. It can go faster than MOVEMENT.maxSpeed for a moment. */
  speed: 11,
  /** Seconds a charge lasts. Hedgehogs can't hurt you during it. */
  time: 0.45,
  /** Seconds before you can charge again. */
  wait: 0.9,
  /** How far away a hedgehog can be for the charge to aim at it. */
  reach: 5,
  /** How fast a hedgehog is knocked back, and how long it stays dazed. */
  knockBack: 8,
  dazedTime: 1.5,
  hitPoints: 20,
  winPoints: 50,
}

export const HEDGEHOG = {
  radius: 0.42,
  /** Hits it takes before it runs away. From `toughLevel` on, it takes one more. */
  hearts: 2,
  toughLevel: 6,
  /** Seconds it stays away after losing a fight. */
  returnTime: 12,
  /** Chase speed at level 1, how much each level adds, and the limit. */
  speed: 2.4,
  speedPerLevel: 0.25,
  maxSpeed: 4.4,
  /** They arrive one by one: seconds before the first, and between the others. */
  firstArrival: 5,
  nextArrival: 7,
  /** How close you can get before it notices you. */
  sight: 7,
  /** Seconds it needs to eat one of your ripe plants. */
  stealTime: 1.8,
  /** How long it stays dazed after you bounce on it. */
  dazedTime: 4,
}

export const MUSHROOM = {
  /** Upward speed it launches you at. */
  launchSpeed: 9,
  /** How much sideways speed you keep, so you can steer to what's above. */
  keepSpeed: 0.45,
}

export const HAMSTER = {
  /** Size at level 1, how much it grows per level, and the limit that still fits the ball. */
  scale: 0.95,
  growPerLevel: 0.05,
  maxScale: 1.25,
  /** Leg cycles for each metre rolled. */
  stridesPerMetre: 0.9,
  /** How quickly it turns to face the way you're rolling. */
  turnSpeed: 12,
}

export const ARENA = {
  /** Inside width and depth of the floor. */
  size: 28,
  wallHeight: 1,
  wallThickness: 0.5,
  floorFriction: 1,
  /** Zero, so a spinning ball doesn't climb the walls when it hits them. */
  wallFriction: 0,
}

export const CAMERA = {
  /** Where the camera sits relative to the ball: right, up, back. */
  offset: [0, 5.4, 8.2] as const,
  /** How far above the ball it looks. Higher = more scenery, less grass. */
  lookAbove: 0.5,
  /** Screens narrower than this (width / height) move the camera back, up to this many times. */
  fullViewAspect: 0.85,
  maxStepBack: 1.55,
  /** The closer view behind the start screen. */
  menuOffset: [0, 2.9, 5.8] as const,
  menuLookAbove: 1.25,
  /** Zoom, in degrees. Lower = closer. */
  fieldOfView: 45,
  /** How tightly it follows. Higher = snappier, lower = floatier. */
  followSpeed: 5,
}
