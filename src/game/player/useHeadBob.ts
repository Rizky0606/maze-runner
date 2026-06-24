import { useRef } from 'react'
import { CAMERA, PLAYER } from '@constants/game.constants'

// ============================================================
// HEAD BOB HOOK — Simulates walking camera oscillation
// ============================================================

export function useHeadBob() {
  const bobTimeRef = useRef(0)
  const bobOffset = useRef({ x: 0, y: 0 })

  const update = (delta: number, isMoving: boolean, isSprinting: boolean) => {
    if (!isMoving) {
      // Smoothly return to center
      bobTimeRef.current = 0
      bobOffset.current.x *= 0.85
      bobOffset.current.y *= 0.85
      return bobOffset.current
    }

    const speed = isSprinting
      ? CAMERA.HEAD_BOB_SPEED * 1.5
      : CAMERA.HEAD_BOB_SPEED
    const amount = isSprinting
      ? CAMERA.HEAD_BOB_AMOUNT * 1.5
      : CAMERA.HEAD_BOB_AMOUNT

    bobTimeRef.current += delta * speed
    bobOffset.current.x = Math.sin(bobTimeRef.current) * amount * 0.5
    bobOffset.current.y = Math.abs(Math.sin(bobTimeRef.current)) * amount

    return bobOffset.current
  }

  return { update, bobOffset }
}
