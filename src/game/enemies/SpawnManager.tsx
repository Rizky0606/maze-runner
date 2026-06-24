import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useEnemyStore } from '@/stores/useEnemyStore'
import { usePlayerStore } from '@/stores/usePlayerStore'
import { useGameStore } from '@/stores/useGameStore'
import EnemyBase from './EnemyBase'
import { SPAWN, DIFFICULTY } from '@constants/game.constants'
import { distance2D, secureRandom } from '@/utils/math.utils'
import * as THREE from 'three'
import { MAZE } from '@constants/game.constants'
import type { MazeData, EnemyType } from '@/types/game.types'
import { isSpaceClear } from '@/game/maze/MazeCollider'

const ENEMY_TYPES: EnemyType[] = ['walker', 'runner', 'tank']
const ENEMY_WEIGHTS = [0.55, 0.35, 0.1] // Weighted random selection

function weightedPick(types: EnemyType[], weights: number[]): EnemyType {
  const r = secureRandom()
  let sum = 0
  for (let i = 0; i < types.length; i++) {
    sum += weights[i]
    if (r < sum) return types[i]
  }
  return types[0]
}

// ============================================================
// SPAWN MANAGER — Dynamically spawns enemies within rules
// ============================================================

interface SpawnManagerProps {
  mazeData: MazeData
}

export default function SpawnManager({ mazeData }: SpawnManagerProps) {
  const { spawnEnemy, scaleDifficulty, getAliveCount, enemies } = useEnemyStore()
  const { position: playerPos } = usePlayerStore()
  const { phase } = useGameStore()

  const spawnTimerRef = useRef(0)
  const difficultyTimerRef = useRef(0)
  const spawnIntervalRef = useRef<number>(SPAWN.BASE_SPAWN_INTERVAL)
  const initialSpawnDone = useRef(false)

  // Initial spawn burst
  useEffect(() => {
    if (phase !== 'playing' || initialSpawnDone.current) return
    initialSpawnDone.current = true

    for (let i = 0; i < SPAWN.INITIAL_SPAWN_COUNT; i++) {
      const pos = findSpawnPosition(playerPos.x, playerPos.z, 25, mazeData)
      if (pos) {
        const type = weightedPick(ENEMY_TYPES, ENEMY_WEIGHTS)
        spawnEnemy(type, { x: pos.x, y: 0, z: pos.z })
      }
    }
  }, [phase, playerPos, spawnEnemy, mazeData])

  useFrame((_, delta) => {
    if (phase !== 'playing') return

    spawnTimerRef.current += delta
    difficultyTimerRef.current += delta

    // Difficulty scaling every N seconds
    if (difficultyTimerRef.current >= DIFFICULTY.SCALE_INTERVAL) {
      difficultyTimerRef.current = 0
      scaleDifficulty()
      spawnIntervalRef.current = Math.max(
        3,
        spawnIntervalRef.current * (1 - DIFFICULTY.SPAWN_RATE_SCALE_FACTOR)
      )
    }

    // Spawn new enemies
    if (spawnTimerRef.current >= spawnIntervalRef.current) {
      spawnTimerRef.current = 0
      const alive = getAliveCount()

      if (alive < SPAWN.MAX_ACTIVE_ENEMIES) {
        const pos = findSpawnPosition(playerPos.x, playerPos.z, SPAWN.MIN_DISTANCE_FROM_PLAYER, mazeData)
        if (pos) {
          const type = weightedPick(ENEMY_TYPES, ENEMY_WEIGHTS)
          spawnEnemy(type, { x: pos.x, y: 0, z: pos.z })
        }
      }
    }
  })

  return (
    <>
      {Array.from(enemies.values()).map((enemy) => (
        <EnemyBase key={enemy.uuid} enemy={enemy} />
      ))}
    </>
  )
}

function findSpawnPosition(
  px: number,
  pz: number,
  minDist: number,
  mazeData: MazeData
): { x: number; z: number } | null {
  const C = MAZE.CELL_SIZE
  const offsetX = -(mazeData.cols * C) / 2
  const offsetZ = -(mazeData.rows * C) / 2

  for (let attempt = 0; attempt < 20; attempt++) {
    const c = Math.floor(secureRandom() * mazeData.cols)
    const r = Math.floor(secureRandom() * mazeData.rows)
    
    // Convert to world pos
    const x = offsetX + c * C + C / 2
    const z = offsetZ + r * C + C / 2

    if (distance2D(px, pz, x, z) >= minDist) {
      // Ensure we don't spawn the enemy inside a wall!
      // Check a sphere at height 1.0 with radius 0.6 to see if it hits any BVH mesh.
      if (isSpaceClear(new THREE.Vector3(x, 1.0, z), 0.6)) {
        return { x, z }
      }
    }
  }
  return null
}
