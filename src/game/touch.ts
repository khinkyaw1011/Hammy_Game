/** What the on-screen controls ask for. Read by the ball, so it stays out of React state. */
export const touch = {
  /** Joystick direction, from -1 to 1: right and towards the camera. */
  x: 0,
  z: 0,
  /** Set by the Jump button and cleared once the ball has seen it. */
  jump: false,
}
