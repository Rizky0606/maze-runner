import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { WEAPONS } from '@constants/game.constants'
import type { WeaponId, WeaponState } from '@/types/game.types'

interface WeaponStore {
  activeWeaponId: WeaponId
  weapons: Record<string, WeaponState>
  isReloading: boolean
  reloadProgress: number

  // Actions
  setActiveWeapon: (id: WeaponId) => void
  addWeapon: (id: WeaponId) => void
  shoot: () => boolean
  startReload: () => void
  finishReload: () => void
  addAmmo: (weaponId: WeaponId, amount: number) => void
  setReloadProgress: (progress: number) => void
  reset: () => void
}

const createInitialPistolState = (): WeaponState => ({
  id: 'pistol',
  currentMag: WEAPONS.PISTOL.magazineSize,
  reserveAmmo: WEAPONS.PISTOL.maxAmmo - WEAPONS.PISTOL.magazineSize,
  isReloading: false,
  lastFireTime: 0,
})

const initialWeapons: Record<string, WeaponState> = {
  pistol: createInitialPistolState(),
}

export const useWeaponStore = create<WeaponStore>()(
  subscribeWithSelector((set, get) => ({
    activeWeaponId: 'pistol',
    weapons: { ...initialWeapons },
    isReloading: false,
    reloadProgress: 0,

    setActiveWeapon: (id) => {
      if (get().weapons[id]) {
        set({ activeWeaponId: id, isReloading: false, reloadProgress: 0 })
      }
    },

    addWeapon: (id) => {
      set((s) => {
        if (s.weapons[id]) {
          // Already have it — add reserve ammo instead
          const def = WEAPONS[id.toUpperCase() as keyof typeof WEAPONS] as (typeof WEAPONS)[keyof typeof WEAPONS]
          if (!def) return s
          return {
            weapons: {
              ...s.weapons,
              [id]: { ...s.weapons[id], reserveAmmo: s.weapons[id].reserveAmmo + def.magazineSize },
            },
          }
        }
        const def = WEAPONS[id.toUpperCase() as keyof typeof WEAPONS] as (typeof WEAPONS)[keyof typeof WEAPONS]
        if (!def) return s
        const newWeapon: WeaponState = {
          id,
          currentMag: def.magazineSize,
          reserveAmmo: def.maxAmmo - def.magazineSize,
          isReloading: false,
          lastFireTime: 0,
        }
        return { weapons: { ...s.weapons, [id]: newWeapon } }
      })
    },

    shoot: () => {
      const { activeWeaponId, weapons, isReloading } = get()
      const weapon = weapons[activeWeaponId]
      if (!weapon || isReloading || weapon.currentMag <= 0) return false

      const now = performance.now() / 1000
      const def = WEAPONS[activeWeaponId.toUpperCase() as keyof typeof WEAPONS] as (typeof WEAPONS)[keyof typeof WEAPONS]
      if (!def) return false

      if (now - weapon.lastFireTime < def.fireRate) return false

      set((s) => ({
        weapons: {
          ...s.weapons,
          [activeWeaponId]: {
            ...weapon,
            currentMag: weapon.currentMag - 1,
            lastFireTime: now,
          },
        },
      }))
      return true
    },

    startReload: () => {
      const { activeWeaponId, weapons, isReloading } = get()
      const weapon = weapons[activeWeaponId]
      if (!weapon || isReloading || weapon.reserveAmmo <= 0) return
      if (weapon.currentMag === (WEAPONS[activeWeaponId.toUpperCase() as keyof typeof WEAPONS] as (typeof WEAPONS)[keyof typeof WEAPONS])?.magazineSize) return

      set({ isReloading: true, reloadProgress: 0 })
    },

    finishReload: () => {
      const { activeWeaponId, weapons } = get()
      const weapon = weapons[activeWeaponId]
      if (!weapon) return

      const def = WEAPONS[activeWeaponId.toUpperCase() as keyof typeof WEAPONS] as (typeof WEAPONS)[keyof typeof WEAPONS]
      if (!def) return

      const needed = def.magazineSize - weapon.currentMag
      const taken = Math.min(needed, weapon.reserveAmmo)

      set((s) => ({
        isReloading: false,
        reloadProgress: 0,
        weapons: {
          ...s.weapons,
          [activeWeaponId]: {
            ...weapon,
            currentMag: weapon.currentMag + taken,
            reserveAmmo: weapon.reserveAmmo - taken,
            isReloading: false,
          },
        },
      }))
    },

    setReloadProgress: (progress) => set({ reloadProgress: progress }),

    addAmmo: (weaponId, amount) => {
      set((s) => {
        const weapon = s.weapons[weaponId]
        if (!weapon) return s
        const def = WEAPONS[weaponId.toUpperCase() as keyof typeof WEAPONS] as (typeof WEAPONS)[keyof typeof WEAPONS]
        if (!def) return s
        return {
          weapons: {
            ...s.weapons,
            [weaponId]: {
              ...weapon,
              reserveAmmo: Math.min(weapon.reserveAmmo + amount, def.maxAmmo),
            },
          },
        }
      })
    },

    reset: () =>
      set({
        activeWeaponId: 'pistol',
        weapons: { pistol: createInitialPistolState() },
        isReloading: false,
        reloadProgress: 0,
      }),
  }))
)
