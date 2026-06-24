import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '@/stores/useGameStore'
import { useInventoryStore } from '@/stores/useInventoryStore'
import { MAZE } from '@constants/game.constants'

interface ExitKeyProps {
  col: number
  row: number
  mazeRows: number
  mazeCols: number
}

// ============================================================
// EXIT KEY — Floating, glowing key pickup
// ============================================================

export default function ExitKey({ col, row, mazeRows, mazeCols }: ExitKeyProps) {
  const { hasExitKey, pickupExitKey: storePickup } = useInventoryStore()
  const { pickupExitKey } = useGameStore()
  const meshRef = useRef<THREE.Group>(null)
  const time = useRef(0)

  const C = MAZE.CELL_SIZE
  const x = (col - mazeCols / 2) * C + C / 2
  const z = (row - mazeRows / 2) * C + C / 2

  useFrame((_, delta) => {
    if (hasExitKey) return
    time.current += delta
    if (meshRef.current) {
      meshRef.current.position.y = 1.2 + Math.sin(time.current * 2) * 0.15
      meshRef.current.rotation.y = time.current * 1.5
    }
  })

  if (hasExitKey) return null

  const handleCollect = () => {
    storePickup()
    pickupExitKey()
  }

  return (
    <group ref={meshRef} position={[x, 1.2, z]} onClick={handleCollect}>
      {/* Key body */}
      <mesh>
        <cylinderGeometry args={[0.12, 0.12, 0.5, 8]} />
        <meshStandardMaterial
          color="#ffd700"
          emissive="#ffaa00"
          emissiveIntensity={2}
          metalness={1}
          roughness={0.1}
        />
      </mesh>

      {/* Key bow (ring) */}
      <mesh position={[0, 0.35, 0]}>
        <torusGeometry args={[0.15, 0.04, 8, 16]} />
        <meshStandardMaterial
          color="#ffd700"
          emissive="#ffaa00"
          emissiveIntensity={2}
          metalness={1}
          roughness={0.1}
        />
      </mesh>

      {/* Glow light */}
      <pointLight color="#ffaa00" intensity={2} distance={6} decay={2} />
    </group>
  )
}
