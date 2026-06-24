import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface MuzzleFlashProps {
  visible: boolean
}

// ============================================================
// MUZZLE FLASH — Brief light flash on weapon fire
// ============================================================

export default function MuzzleFlash({ visible }: MuzzleFlashProps) {
  const lightRef = useRef<THREE.PointLight>(null)
  const timeRef = useRef(0)
  const FLASH_DURATION = 0.06

  useFrame((_, delta) => {
    if (visible) {
      timeRef.current = FLASH_DURATION
    } else {
      timeRef.current = Math.max(0, timeRef.current - delta)
    }

    if (lightRef.current) {
      lightRef.current.intensity = (timeRef.current / FLASH_DURATION) * 8
    }
  })

  return (
    <pointLight
      ref={lightRef}
      position={[0, 0, -0.5]}
      color="#ffdd88"
      intensity={0}
      distance={5}
      decay={2}
    />
  )
}
