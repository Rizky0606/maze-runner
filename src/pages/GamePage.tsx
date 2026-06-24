import { Suspense, useEffect, useRef, useCallback } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import * as THREE from 'three'
import { useGameStore } from '@/stores/useGameStore'
import { usePlayerStore } from '@/stores/usePlayerStore'
import { useInventoryStore } from '@/stores/useInventoryStore'
import MazeGLB from '@/game/maze/MazeGLB'
import Player from '@/game/player/Player'
import SpawnManager from '@/game/enemies/SpawnManager'
import LootSystem from '@/game/systems/LootSystem'
import Pickup from '@/game/inventory/Pickup'
import HUD from '@/components/hud/HUD'
import PauseMenu from '@/components/menus/PauseMenu'
import { CAMERA, LIGHTING } from '@constants/game.constants'
import { MAZE_GLB } from '@/game/maze/MazeGLBConfig'
import { AudioManager } from '@/game/audio/AudioManager'
import type { MazeData } from '@/types/game.types'

// ============================================================
// GAME PAGE — Uses real maze.glb from public/
// ============================================================

// Minimal stub MazeData for HUD/minimap (no grid cells needed)
const STUB_MAZE_DATA: MazeData = {
  cols: 40,
  rows: 40,
  cells: [] as MazeData['cells'],
  startCell: { col: 20, row: 20 },
  exitCell: { col: 38, row: 20 },
  keyCell: { col: 8, row: 8 },
  checkpointCells: [],
}

const WALL_H = MAZE_GLB.WALL_HEIGHT

// ============================================================
// EXIT GATE — World-space glowing gate
// ============================================================
function ExitGateWorld() {
  const isUnlocked = useGameStore((s) => s.isExitUnlocked)
  const hasExitKey = useInventoryStore((s) => s.hasExitKey)
  const { unlockExit, setPhase } = useGameStore()
  const playerPos = usePlayerStore((s) => s.position)
  const meshRef = useRef<THREE.Mesh>(null)
  const lightRef = useRef<THREE.PointLight>(null)
  const timeRef = useRef(0)

  useFrame((_, delta) => {
    timeRef.current += delta
    const pulse = Math.sin(timeRef.current * 2) * 0.5 + 0.5
    if (meshRef.current) {
      const mat = meshRef.current.material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = isUnlocked ? 2 + pulse * 3 : 0.5 + pulse * 0.5
      mat.emissive.set(isUnlocked ? '#22ff66' : '#ff8800')
    }
    if (lightRef.current) {
      lightRef.current.intensity = isUnlocked ? 2 + pulse * 2 : 0.8 + pulse * 0.4
      lightRef.current.color.set(isUnlocked ? '#22ff66' : '#ff8800')
    }

    // Auto-unlock when player arrives with key
    const dx = playerPos.x - 65
    const dz = playerPos.z - 0
    const dist = Math.sqrt(dx * dx + dz * dz)
    if (dist < 4 && hasExitKey && !isUnlocked) unlockExit()
    if (dist < 3 && isUnlocked) setPhase('victory')
  })

  const handleClick = () => {
    if (hasExitKey && !isUnlocked) unlockExit()
    else if (isUnlocked) setPhase('victory')
  }

  return (
    <group position={[65, 0, 0]} onClick={handleClick}>
      {/* Gate frame */}
      <mesh position={[0, WALL_H / 2, 0]} castShadow>
        <boxGeometry args={[8, WALL_H, 0.6]} />
        <meshStandardMaterial color="#1a0a30" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Glowing portal */}
      <mesh ref={meshRef} position={[0, WALL_H / 2, 0]}>
        <planeGeometry args={[6.5, WALL_H * 0.85]} />
        <meshStandardMaterial
          emissive="#ff8800"
          emissiveIntensity={0.5}
          transparent
          opacity={0.85}
          color="#000000"
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Lock icon */}
      {!isUnlocked && (
        <mesh position={[0, 1.6, 0.4]}>
          <boxGeometry args={[0.8, 1, 0.2]} />
          <meshStandardMaterial color="#ffaa00" emissive="#ff6600" emissiveIntensity={2} />
        </mesh>
      )}

      <pointLight
        ref={lightRef}
        intensity={1}
        distance={20}
        decay={2}
        color="#ff8800"
        position={[0, WALL_H / 2, 0]}
      />
    </group>
  )
}

// ============================================================
// EXIT KEY — World-space floating gold key
// ============================================================
function ExitKeyWorld() {
  const hasExitKey = useInventoryStore((s) => s.hasExitKey)
  const pickupFromInventory = useInventoryStore((s) => s.pickupExitKey)
  const pickupFromGame = useGameStore((s) => s.pickupExitKey)
  const playerPos = usePlayerStore((s) => s.position)
  const meshRef = useRef<THREE.Group>(null)
  const timeRef = useRef(0)

  useFrame((_, delta) => {
    if (hasExitKey) return
    timeRef.current += delta
    if (meshRef.current) {
      meshRef.current.position.y = 2 + Math.sin(timeRef.current * 2) * 0.2
      meshRef.current.rotation.y = timeRef.current * 1.5
    }

    // Auto-collect when player walks near the key
    const dx = playerPos.x - (-30)
    const dz = playerPos.z - 50
    if (Math.sqrt(dx * dx + dz * dz) < 2.5) {
      pickupFromInventory()
      pickupFromGame()
    }
  })

  if (hasExitKey) return null

  const handleCollect = () => {
    pickupFromInventory()
    pickupFromGame()
  }

  return (
    <group ref={meshRef} position={[-30, 2, 50]} onClick={handleCollect}>
      <mesh>
        <cylinderGeometry args={[0.3, 0.3, 1, 8]} />
        <meshStandardMaterial
          color="#ffd700"
          emissive="#ffaa00"
          emissiveIntensity={2}
          metalness={1}
          roughness={0.1}
        />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <torusGeometry args={[0.35, 0.1, 8, 16]} />
        <meshStandardMaterial
          color="#ffd700"
          emissive="#ffaa00"
          emissiveIntensity={2}
          metalness={1}
          roughness={0.1}
        />
      </mesh>
      <pointLight color="#ffaa00" intensity={3} distance={10} decay={2} />
    </group>
  )
}

// ============================================================
// SCENE — All 3D content
// ============================================================
function Scene() {
  const { phase, lootDrops } = useGameStore()
  const { isAlive } = usePlayerStore()

  // Watch for death
  useEffect(() => {
    if (!isAlive) {
      useGameStore.getState().setPhase('game_over')
      document.exitPointerLock()
    }
  }, [isAlive])

  const handleMeshReady = useCallback((meshes: THREE.Mesh[]) => {
    console.log(`[MazeGLB] ${meshes.length} meshes loaded`)
  }, [])

  return (
    <>
      {/* Lighting - Softer twilight colors to prevent eye strain */}
      <ambientLight intensity={0.7} color="#64748b" />
      <directionalLight
        position={[20, 60, 20]}
        intensity={0.6}
        color="#94a3b8"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={0.5}
        shadow-camera-far={200}
        shadow-camera-left={-90}
        shadow-camera-right={90}
        shadow-camera-top={90}
        shadow-camera-bottom={-90}
      />

      {/* Fill lights */}
      <pointLight position={[0, 10, 0]}    intensity={1.0} color="#88aacc" distance={60} decay={2} />
      <pointLight position={[35, 8, 35]}   intensity={0.8} color="#6688aa" distance={50} decay={2} />
      <pointLight position={[-35, 8, -35]} intensity={0.8} color="#6688aa" distance={50} decay={2} />
      <pointLight position={[35, 8, -35]}  intensity={0.8} color="#6688aa" distance={50} decay={2} />
      <pointLight position={[-35, 8, 35]}  intensity={0.8} color="#6688aa" distance={50} decay={2} />

      {/* Atmosphere - Moody but visible */}
      <fog attach="fog" args={['#0f172a', 15, 120]} />
      <Stars radius={100} depth={50} count={3000} factor={4} fade speed={1} />

      {/* ── Real Maze Asset ── */}
      <MazeGLB onMeshReady={handleMeshReady} />

      {/* Exit Gate & Key in world space */}
      <ExitGateWorld />
      <ExitKeyWorld />

      {/* Player (camera driven) */}
      <Player mazeRows={140} mazeCols={140} />

      {/* Enemies */}
      {phase === 'playing' && <SpawnManager />}

      {/* Loot drops */}
      {lootDrops.map((drop) =>
        !drop.collected ? <Pickup key={drop.id} drop={drop} /> : null
      )}

      {/* Game systems */}
      <LootSystem />
    </>
  )
}

// ============================================================
// GAME PAGE ROOT
// ============================================================
export default function GamePage() {
  const canvasRef = useRef<HTMLDivElement>(null)
  const { phase } = useGameStore()

  useEffect(() => {
    AudioManager.startAmbient()
  }, [])

  const handleCanvasClick = () => {
    if (phase === 'playing') {
      canvasRef.current?.querySelector('canvas')?.requestPointerLock()
    }
  }

  return (
    <div ref={canvasRef} className="fixed inset-0 bg-black" onClick={handleCanvasClick}>
      <Canvas
        id="game-canvas"
        camera={{
          fov: CAMERA.FOV,
          near: CAMERA.NEAR,
          far: CAMERA.FAR,
          position: [
            MAZE_GLB.PLAYER_SPAWN.x,
            MAZE_GLB.PLAYER_SPAWN.y + MAZE_GLB.EYE_HEIGHT,
            MAZE_GLB.PLAYER_SPAWN.z,
          ],
        }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        shadows
        dpr={[1, 1.5]}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>

      {/* 2D UI layer */}
      {phase === 'playing' && <HUD mazeData={STUB_MAZE_DATA} />}
      <PauseMenu />
    </div>
  )
}
