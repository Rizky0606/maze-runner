import { useRef } from 'react'
import * as THREE from 'three'
import { CAMERA } from '@constants/game.constants'

// ============================================================
// CAMERA SHAKE HOOK — Adds trauma-based camera shake
// ============================================================

export function useCameraShake() {
  const traumaRef = useRef(0)
  const shakeOffset = useRef(new THREE.Vector3())

  const addTrauma = (amount: number) => {
    traumaRef.current = Math.min(1, traumaRef.current + amount)
  }

  const update = (delta: number): THREE.Vector3 => {
    traumaRef.current = Math.max(0, traumaRef.current - CAMERA.SHAKE_DECAY * delta)

    const shake = traumaRef.current ** 2
    shakeOffset.current.set(
      (Math.random() - 0.5) * shake * 0.1,
      (Math.random() - 0.5) * shake * 0.1,
      0
    )

    return shakeOffset.current
  }

  return { addTrauma, update }
}
