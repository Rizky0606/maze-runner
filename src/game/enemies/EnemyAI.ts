import type { EnemyInstance, EnemyState, Vec3 } from '@/types/game.types'
import { ENEMIES } from '@constants/game.constants'
import { distance2D, secureRandom } from '@/utils/math.utils'

// ============================================================
// ENEMY AI — Finite State Machine
// States: idle → patrol → investigate → chase → attack → dead
// ============================================================

const PATROL_WANDER_RADIUS = 6
const INVESTIGATE_TIME = 3
const SEARCH_TIME = 5

export interface AIContext {
  enemy: EnemyInstance
  playerPosition: Vec3
  playerIsAlive: boolean
  delta: number
  wallHitTest: (from: Vec3, to: Vec3) => boolean
  investigateTimer?: number
  searchTimer?: number
}

export class EnemyAI {
  private investigateTimer = 0
  private searchTimer = 0

  update(ctx: AIContext): {
    newState: EnemyState
    newPosition: Vec3
    newRotation: number
    newPatrolTarget: Vec3 | null
    shouldAttack: boolean
  } {
    const { enemy, playerPosition, playerIsAlive, delta } = ctx
    const def = ENEMIES[enemy.type.toUpperCase() as keyof typeof ENEMIES]

    let { state, position, rotation, patrolTarget } = enemy
    let shouldAttack = false

    if (state === 'dead') {
      return { newState: 'dead', newPosition: position, newRotation: rotation, newPatrolTarget: patrolTarget, shouldAttack: false }
    }

    const distToPlayer = distance2D(position.x, position.z, playerPosition.x, playerPosition.z)
    const canSeePlayer = playerIsAlive && this.hasLineOfSight(enemy, playerPosition, def.visionAngle, def.detectionRange)
    const canHearPlayer = playerIsAlive && distToPlayer < def.hearingRadius

    switch (state) {
      case 'idle':
        // Transition to patrol after 2 seconds
        if (secureRandom() < 0.01) {
          state = 'patrol'
          patrolTarget = this.randomPatrolTarget(position)
        }
        if (canSeePlayer || canHearPlayer) {
          state = 'chase'
        }
        break

      case 'patrol':
        if (canSeePlayer || canHearPlayer) {
          state = 'chase'
          patrolTarget = null
          break
        }
        if (!patrolTarget || distance2D(position.x, position.z, patrolTarget.x, patrolTarget.z) < 0.5) {
          patrolTarget = this.randomPatrolTarget(position)
        }
        ;({ position, rotation } = this.moveTo(position, patrolTarget, def.speed * 0.5, rotation, delta))
        break

      case 'investigate':
        this.investigateTimer -= delta
        if (canSeePlayer) {
          state = 'chase'
          this.investigateTimer = 0
          break
        }
        if (this.investigateTimer <= 0) {
          state = 'patrol'
          this.investigateTimer = INVESTIGATE_TIME
          patrolTarget = this.randomPatrolTarget(position)
        }
        break

      case 'chase':
        if (!playerIsAlive) {
          state = 'idle'
          break
        }
        if (distToPlayer > def.detectionRange * 1.5 && !canSeePlayer) {
          state = 'investigate'
          this.investigateTimer = INVESTIGATE_TIME
          break
        }
        if (distToPlayer <= def.attackRange) {
          state = 'attack'
          break
        }
        ;({ position, rotation } = this.moveTo(position, playerPosition, def.speed, rotation, delta))
        break

      case 'attack':
        if (!playerIsAlive) { state = 'idle'; break }
        if (distToPlayer > def.attackRange * 1.5) {
          state = 'chase'
          break
        }
        shouldAttack = true
        // Face player
        rotation = Math.atan2(
          playerPosition.x - position.x,
          playerPosition.z - position.z
        )
        break
    }

    return {
      newState: state,
      newPosition: position,
      newRotation: rotation,
      newPatrolTarget: patrolTarget,
      shouldAttack,
    }
  }

  private hasLineOfSight(
    enemy: EnemyInstance,
    playerPos: Vec3,
    visionAngle: number,
    detectionRange: number
  ): boolean {
    const dist = distance2D(enemy.position.x, enemy.position.z, playerPos.x, playerPos.z)
    if (dist > detectionRange) return false

    const angleToPlayer = Math.atan2(
      playerPos.x - enemy.position.x,
      playerPos.z - enemy.position.z
    )
    const angleDiff = Math.abs(this.normalizeAngle(angleToPlayer - enemy.rotation))
    const halfFov = ((visionAngle * Math.PI) / 180) / 2

    return angleDiff < halfFov
  }

  private normalizeAngle(angle: number): number {
    while (angle > Math.PI) angle -= Math.PI * 2
    while (angle < -Math.PI) angle += Math.PI * 2
    return angle
  }

  private moveTo(
    from: Vec3,
    to: Vec3,
    speed: number,
    currentRotation: number,
    delta: number
  ): { position: Vec3; rotation: number } {
    const dx = to.x - from.x
    const dz = to.z - from.z
    const dist = Math.sqrt(dx * dx + dz * dz)

    if (dist < 0.1) return { position: from, rotation: currentRotation }

    const nx = dx / dist
    const nz = dz / dist

    const newRotation = Math.atan2(nx, nz)

    return {
      position: {
        x: from.x + nx * speed * delta,
        y: from.y,
        z: from.z + nz * speed * delta,
      },
      rotation: newRotation,
    }
  }

  private randomPatrolTarget(from: Vec3): Vec3 {
    const angle = secureRandom() * Math.PI * 2
    const dist = secureRandom() * PATROL_WANDER_RADIUS + 2
    return {
      x: from.x + Math.cos(angle) * dist,
      y: from.y,
      z: from.z + Math.sin(angle) * dist,
    }
  }
}
