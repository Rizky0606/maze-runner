import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface MuzzleFlashProps {
  visible: boolean
}

// ============================================================
// MUZZLE FLASH — Brief light and mesh flash on weapon fire
// ============================================================

export default function MuzzleFlash({ visible }: MuzzleFlashProps) {
  const lightRef = useRef<THREE.PointLight>(null)
  const meshRef = useRef<THREE.Mesh>(null)
  const timeRef = useRef(0)
  const FLASH_DURATION = 0.06

  useFrame((_, delta) => {
    if (visible) {
      timeRef.current = FLASH_DURATION
      if (meshRef.current) {
        meshRef.current.rotation.z = Math.random() * Math.PI
        meshRef.current.rotation.x = Math.random() * Math.PI
      }
    } else {
      timeRef.current = Math.max(0, timeRef.current - delta)
    }

    const progress = timeRef.current / FLASH_DURATION

    if (lightRef.current) {
      lightRef.current.intensity = progress * 8
    }
    
    if (meshRef.current) {
      meshRef.current.scale.setScalar(progress * 1.5)
      const mat = meshRef.current.material as THREE.MeshBasicMaterial
      mat.opacity = progress
    }
  })

  return (
    // Positioned slightly right and down to match where a typical gun barrel would be relative to camera
    <group position={[0.2, -0.2, -0.6]}>
      <pointLight
        ref={lightRef}
        color="#ffdd88"
        intensity={0}
        distance={5}
        decay={2}
      />
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[0.2, 0]} />
        <meshBasicMaterial 
          color="#ffaa00" 
          transparent 
          opacity={0} 
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}
