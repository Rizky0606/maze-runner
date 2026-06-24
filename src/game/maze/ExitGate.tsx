import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '@/stores/useGameStore'
import { useInventoryStore } from '@/stores/useInventoryStore'
import { MAZE } from '@constants/game.constants'

interface ExitGateProps {
  col: number
  row: number
  mazeRows: number
  mazeCols: number
}

// ============================================================
// EXIT GATE — Glowing, pulsing portal gate at maze edge
// ============================================================

export default function ExitGate({ col, row, mazeRows, mazeCols }: ExitGateProps) {
  const isUnlocked = useGameStore((s) => s.isExitUnlocked)
  const { unlockExit, setPhase } = useGameStore()
  const { hasExitKey } = useInventoryStore()
  const glowRef = useRef<THREE.Mesh>(null)
  const lightRef = useRef<THREE.PointLight>(null)
  const time = useRef(0)

  const C = MAZE.CELL_SIZE
  const x = (col - mazeCols / 2) * C + C / 2
  const z = (row - mazeRows / 2) * C + C / 2

  useFrame((_, delta) => {
    time.current += delta
    const pulse = Math.sin(time.current * 2) * 0.5 + 0.5

    if (glowRef.current) {
      const mat = glowRef.current.material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = isUnlocked ? 2 + pulse * 3 : 0.5 + pulse * 0.5
      mat.emissive = isUnlocked
        ? new THREE.Color(0.2, 1, 0.4)
        : new THREE.Color(0.5, 0.3, 0.0)
    }

    if (lightRef.current) {
      lightRef.current.intensity = isUnlocked ? 2 + pulse * 2 : 0.5 + pulse * 0.3
      lightRef.current.color = isUnlocked
        ? new THREE.Color(0.2, 1, 0.4)
        : new THREE.Color(1, 0.5, 0.1)
    }
  })

  const handleInteract = () => {
    if (hasExitKey && !isUnlocked) {
      unlockExit()
    } else if (isUnlocked) {
      setPhase('victory')
    }
  }

  return (
    <group position={[x, 0, z]} onClick={handleInteract}>
      {/* Gate frame */}
      <mesh position={[0, MAZE.WALL_HEIGHT / 2, 0]} castShadow>
        <boxGeometry args={[MAZE.CELL_SIZE * 0.9, MAZE.WALL_HEIGHT, 0.2]} />
        <meshStandardMaterial color="#1a0a30" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Glowing portal */}
      <mesh ref={glowRef} position={[0, MAZE.WALL_HEIGHT / 2, 0]}>
        <planeGeometry args={[MAZE.CELL_SIZE * 0.7, MAZE.WALL_HEIGHT * 0.85]} />
        <meshStandardMaterial
          emissive={new THREE.Color(0.5, 0.3, 0.0)}
          emissiveIntensity={1}
          transparent
          opacity={0.85}
          color="#000000"
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Lock icon when locked */}
      {!isUnlocked && (
        <mesh position={[0, MAZE.WALL_HEIGHT / 2, 0.2]}>
          <boxGeometry args={[0.3, 0.4, 0.1]} />
          <meshStandardMaterial color="#ffaa00" emissive="#ff6600" emissiveIntensity={1} />
        </mesh>
      )}

      {/* Point light */}
      <pointLight
        ref={lightRef}
        intensity={1}
        distance={12}
        decay={2}
        color="#22ff66"
        position={[0, MAZE.WALL_HEIGHT / 2, 0]}
      />
    </group>
  )
}
