import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import type { EnemyInstance, EnemyType, Vec3 } from '@/types/game.types'
import { ENEMIES } from '@constants/game.constants'
import { generateUUID } from '@/utils/math.utils'

interface EnemyStore {
  enemies: Map<string, EnemyInstance>
  killedCount: number
  difficultyLevel: number
  hpMultiplier: number
  damageMultiplier: number

  // Actions
  spawnEnemy: (type: EnemyType, position: Vec3) => string
  despawnEnemy: (id: string) => void
  damageEnemy: (id: string, amount: number) => void
  setEnemyState: (id: string, state: EnemyInstance['state']) => void
  setEnemyPosition: (id: string, position: Vec3, rotation: number) => void
  setEnemyPatrolTarget: (id: string, target: Vec3 | null) => void
  scaleDifficulty: () => void
  getAliveCount: () => number
  reset: () => void
}

export const useEnemyStore = create<EnemyStore>()(
  subscribeWithSelector((set, get) => ({
    enemies: new Map(),
    killedCount: 0,
    difficultyLevel: 1,
    hpMultiplier: 1,
    damageMultiplier: 1,

    spawnEnemy: (type, position) => {
      const def = ENEMIES[type.toUpperCase() as keyof typeof ENEMIES]
      const uuid = generateUUID()
      const { hpMultiplier } = get()

      const instance: EnemyInstance = {
        uuid,
        type,
        hp: Math.round(def.hp * hpMultiplier),
        maxHp: Math.round(def.hp * hpMultiplier),
        state: 'idle',
        position,
        rotation: Math.random() * Math.PI * 2,
        lastAttackTime: 0,
        patrolTarget: null,
        alertLevel: 0,
      }

      set((s) => {
        const next = new Map(s.enemies)
        next.set(uuid, instance)
        return { enemies: next }
      })

      return uuid
    },

    despawnEnemy: (id) => {
      set((s) => {
        const next = new Map(s.enemies)
        next.delete(id)
        return { enemies: next }
      })
    },

    damageEnemy: (id, amount) => {
      const enemy = get().enemies.get(id)
      if (!enemy || enemy.state === 'dead') return

      const newHp = Math.max(0, enemy.hp - amount)
      const isDead = newHp === 0

      set((s) => {
        const next = new Map(s.enemies)
        next.set(id, {
          ...enemy,
          hp: newHp,
          state: isDead ? 'dead' : enemy.state,
        })
        return {
          enemies: next,
          killedCount: isDead ? s.killedCount + 1 : s.killedCount,
        }
      })
    },

    setEnemyState: (id, state) => {
      const enemy = get().enemies.get(id)
      if (!enemy) return
      set((s) => {
        const next = new Map(s.enemies)
        next.set(id, { ...enemy, state })
        return { enemies: next }
      })
    },

    setEnemyPosition: (id, position, rotation) => {
      const enemy = get().enemies.get(id)
      if (!enemy) return
      set((s) => {
        const next = new Map(s.enemies)
        next.set(id, { ...enemy, position, rotation })
        return { enemies: next }
      })
    },

    setEnemyPatrolTarget: (id, target) => {
      const enemy = get().enemies.get(id)
      if (!enemy) return
      set((s) => {
        const next = new Map(s.enemies)
        next.set(id, { ...enemy, patrolTarget: target })
        return { enemies: next }
      })
    },

    scaleDifficulty: () => {
      set((s) => ({
        difficultyLevel: s.difficultyLevel + 1,
        hpMultiplier: s.hpMultiplier + 0.1,
        damageMultiplier: s.damageMultiplier + 0.1,
      }))
    },

    getAliveCount: () => {
      let count = 0
      get().enemies.forEach((e) => {
        if (e.state !== 'dead') count++
      })
      return count
    },

    reset: () =>
      set({
        enemies: new Map(),
        killedCount: 0,
        difficultyLevel: 1,
        hpMultiplier: 1,
        damageMultiplier: 1,
      }),
  }))
)
