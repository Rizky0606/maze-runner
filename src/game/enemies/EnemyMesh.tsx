import { useMemo } from 'react'
import * as THREE from 'three'
import type { EnemyType } from '@/types/game.types'
import { ENEMIES } from '@constants/game.constants'

interface EnemyMeshProps {
  type: EnemyType
  isDead: boolean
}

// ============================================================
// ENEMY MESH — Procedural enemy geometry (capsule body + head)
// ============================================================

export default function EnemyMesh({ type, isDead }: EnemyMeshProps) {
  const def = ENEMIES[type.toUpperCase() as keyof typeof ENEMIES]
  const color = def.color

  const scale = useMemo(() => {
    switch (type) {
      case 'tank': return 1.6
      case 'runner': return 0.85
      default: return 1
    }
  }, [type])

  if (isDead) {
    // Lay flat when dead
    return (
      <group rotation={[Math.PI / 2, 0, 0]} position={[0, 0.3, 0]}>
        <mesh scale={[scale, scale * 0.4, scale]}>
          <capsuleGeometry args={[0.3, 0.8, 4, 8]} />
          <meshStandardMaterial color={color} roughness={0.8} />
        </mesh>
      </group>
    )
  }

  return (
    <group scale={[scale, scale, scale]}>
      {/* Body */}
      <mesh position={[0, 0.8, 0]} castShadow>
        <capsuleGeometry args={[0.3, 0.8, 4, 8]} />
        <meshStandardMaterial color={color} roughness={0.8} metalness={0.1} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.7, 0]} castShadow>
        <sphereGeometry args={[0.28, 8, 8]} />
        <meshStandardMaterial color={color} roughness={0.7} metalness={0.1} />
      </mesh>

      {/* Eyes */}
      <mesh position={[0.1, 1.75, 0.22]}>
        <sphereGeometry args={[0.06, 6, 6]} />
        <meshStandardMaterial color="#ff2200" emissive="#ff0000" emissiveIntensity={2} />
      </mesh>
      <mesh position={[-0.1, 1.75, 0.22]}>
        <sphereGeometry args={[0.06, 6, 6]} />
        <meshStandardMaterial color="#ff2200" emissive="#ff0000" emissiveIntensity={2} />
      </mesh>

      {/* Arms */}
      <mesh position={[0.45, 0.9, 0]} rotation={[0, 0, -0.3]} castShadow>
        <capsuleGeometry args={[0.1, 0.5, 4, 6]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      <mesh position={[-0.45, 0.9, 0]} rotation={[0, 0, 0.3]} castShadow>
        <capsuleGeometry args={[0.1, 0.5, 4, 6]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
    </group>
  )
}
