import { useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { EnemyInstance } from '@/types/game.types'
import { usePlayerStore } from '@/stores/usePlayerStore'
import { useEnemyStore } from '@/stores/useEnemyStore'
import { useGameStore } from '@/stores/useGameStore'
import { EnemyAI } from './EnemyAI'
import EnemyMesh from './EnemyMesh'
import { ENEMIES } from '@constants/game.constants'
import { resolveCollision } from '@/game/maze/MazeCollider'

interface EnemyBaseProps {
  enemy: EnemyInstance
}

// ============================================================
// ENEMY BASE — Drives one enemy instance using EnemyAI
// ============================================================

export default function EnemyBase({ enemy }: EnemyBaseProps) {
  const groupRef = useRef<THREE.Group>(null)
  const aiRef = useRef(new EnemyAI())
  const attackCooldownRef = useRef(0)
  const syncTimerRef = useRef(0)

  const { position: playerPos, isAlive: playerAlive, takeDamage } = usePlayerStore()
  const { setEnemyState, setEnemyPosition, setEnemyPatrolTarget, despawnEnemy } = useEnemyStore()
  const { phase } = useGameStore()
  const def = ENEMIES[enemy.type.toUpperCase() as keyof typeof ENEMIES]

  // Tag mesh with enemy ID for raycasting
  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.traverse((obj) => {
        obj.userData.enemyId = enemy.uuid
      })
    }
  }, [enemy.uuid])

  // Remove dead enemy from scene after delay
  useEffect(() => {
    if (enemy.state === 'dead') {
      const timer = setTimeout(() => despawnEnemy(enemy.uuid), 2500)
      return () => clearTimeout(timer)
    }
  }, [enemy.state, enemy.uuid, despawnEnemy])

  useFrame((_, delta) => {
    if (phase !== 'playing' || enemy.state === 'dead') return

    attackCooldownRef.current = Math.max(0, attackCooldownRef.current - delta)

    const result = aiRef.current.update({
      enemy,
      playerPosition: playerPos,
      playerIsAlive: playerAlive,
      delta,
      wallHitTest: () => false, // simplified — BVH would plug in here
    })

    // BVH Collision — prevent enemies from walking through walls
    const newPosThree = new THREE.Vector3(result.newPosition.x, result.newPosition.y, result.newPosition.z)
    resolveCollision(newPosThree, 0.4) // Assuming enemy radius is roughly 0.4
    
    result.newPosition.x = newPosThree.x
    result.newPosition.y = newPosThree.y
    result.newPosition.z = newPosThree.z

    // Sync Three.js object smoothly every frame
    if (groupRef.current) {
      groupRef.current.position.set(newPosThree.x, newPosThree.y, newPosThree.z)
      groupRef.current.rotation.y = result.newRotation
    }

    // Throttle React/Zustand store updates to 10Hz to prevent stuttering (patah-patah)
    syncTimerRef.current += delta
    if (syncTimerRef.current > 0.1) {
      setEnemyPosition(enemy.uuid, result.newPosition, result.newRotation)
      setEnemyPatrolTarget(enemy.uuid, result.newPatrolTarget)
      syncTimerRef.current = 0
    }

    // Apply state (also throttled implicitly by state comparison)
    if (result.newState !== enemy.state) {
      setEnemyState(enemy.uuid, result.newState)
    }

    // Attack player
    if (result.shouldAttack && attackCooldownRef.current <= 0 && playerAlive) {
      takeDamage(def.damage)
      attackCooldownRef.current = def.attackCooldown
    }
  })

  const isDead = enemy.state === 'dead'

  return (
    <group
      ref={groupRef}
      position={[enemy.position.x, enemy.position.y, enemy.position.z]}
    >
      {/* HP bar (only visible when damaged) */}
      {!isDead && enemy.hp < enemy.maxHp && (
        <mesh position={[0, 2.4, 0]}>
          <planeGeometry args={[0.8, 0.1]} />
          <meshBasicMaterial color="#ff2222" side={THREE.DoubleSide} />
        </mesh>
      )}
      {!isDead && enemy.hp < enemy.maxHp && (
        <mesh
          position={[(-0.4 + (0.4 * enemy.hp) / enemy.maxHp), 2.4, 0.01]}
          scale={[enemy.hp / enemy.maxHp, 1, 1]}
        >
          <planeGeometry args={[0.8, 0.1]} />
          <meshBasicMaterial color="#22ff44" side={THREE.DoubleSide} />
        </mesh>
      )}

      <EnemyMesh type={enemy.type} isDead={isDead} />
    </group>
  )
}
