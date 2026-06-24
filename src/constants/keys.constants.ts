// ============================================================
// KEY BINDING CONSTANTS
// ============================================================

export const KEYS = {
  FORWARD: 'KeyW',
  BACKWARD: 'KeyS',
  LEFT: 'KeyA',
  RIGHT: 'KeyD',
  JUMP: 'Space',
  SPRINT: 'ShiftLeft',
  INTERACT: 'KeyE',
  RELOAD: 'KeyR',
  PAUSE: 'Escape',
  WEAPON_1: 'Digit1',
  WEAPON_2: 'Digit2',
  WEAPON_3: 'Digit3',
} as const

export type KeyCode = (typeof KEYS)[keyof typeof KEYS]
