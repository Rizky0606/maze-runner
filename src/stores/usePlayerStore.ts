import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { PLAYER } from '@constants/game.constants'
import type { PlayerState, Vec3 } from '@/types/game.types'

interface PlayerStore extends PlayerState {
  // Actions
  takeDamage: (amount: number) => void
  heal: (amount: number) => void
  addArmor: (amount: number) => void
  setPosition: (pos: Vec3) => void
  setGrounded: (grounded: boolean) => void
  setSprinting: (sprinting: boolean) => void
  incrementKills: () => void
  recordShot: (hit: boolean) => void
  tickSurvivalTime: (delta: number) => void
  reset: () => void
}

const initialState: PlayerState = {
  hp: PLAYER.MAX_HP,
  maxHp: PLAYER.MAX_HP,
  armor: 0,
  maxArmor: PLAYER.MAX_ARMOR,
  isAlive: true,
  isSprinting: false,
  isGrounded: true,
  position: { x: PLAYER.SPAWN_X, y: PLAYER.SPAWN_Y, z: PLAYER.SPAWN_Z },
  kills: 0,
  accuracy: 0,
  shotsFired: 0,
  shotsHit: 0,
  survivalTime: 0,
}

export const usePlayerStore = create<PlayerStore>()(
  subscribeWithSelector((set, get) => ({
    ...initialState,

    takeDamage: (amount) => {
      set((s) => {
        let dmg = amount
        let armor = s.armor

        // Armor absorbs 50% of damage until depleted
        if (armor > 0) {
          const absorbed = Math.min(armor, dmg * PLAYER.ARMOR_DAMAGE_REDUCTION)
          armor -= absorbed
          dmg -= absorbed
        }

        const hp = Math.max(0, s.hp - dmg)
        return { hp, armor, isAlive: hp > 0 }
      })
    },

    heal: (amount) => {
      set((s) => ({ hp: Math.min(s.maxHp, s.hp + amount) }))
    },

    addArmor: (amount) => {
      set((s) => ({ armor: Math.min(s.maxArmor, s.armor + amount) }))
    },

    setPosition: (position) => set({ position }),

    setGrounded: (isGrounded) => set({ isGrounded }),

    setSprinting: (isSprinting) => set({ isSprinting }),

    incrementKills: () => {
      set((s) => ({ kills: s.kills + 1 }))
    },

    recordShot: (hit) => {
      set((s) => {
        const shotsFired = s.shotsFired + 1
        const shotsHit = s.shotsHit + (hit ? 1 : 0)
        const accuracy = shotsFired > 0 ? (shotsHit / shotsFired) * 100 : 0
        return { shotsFired, shotsHit, accuracy }
      })
    },

    tickSurvivalTime: (delta) => {
      if (get().isAlive) {
        set((s) => ({ survivalTime: s.survivalTime + delta }))
      }
    },

    reset: () => set({ ...initialState }),
  }))
)
