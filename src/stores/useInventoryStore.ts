import { create } from 'zustand'
import type { InventoryItem, ItemId } from '@/types/game.types'

interface InventoryStore {
  items: InventoryItem[]
  hasExitKey: boolean
  maxSlots: number

  // Actions
  addItem: (id: ItemId, quantity?: number) => boolean
  removeItem: (id: ItemId, quantity?: number) => boolean
  hasItem: (id: ItemId) => boolean
  getQuantity: (id: ItemId) => number
  pickupExitKey: () => void
  reset: () => void
}

export const useInventoryStore = create<InventoryStore>()((set, get) => ({
  items: [],
  hasExitKey: false,
  maxSlots: 20,

  addItem: (id, quantity = 1) => {
    const { items, maxSlots } = get()
    const existing = items.find((i) => i.id === id)

    if (existing) {
      set((s) => ({
        items: s.items.map((i) =>
          i.id === id ? { ...i, quantity: i.quantity + quantity } : i
        ),
      }))
      return true
    }

    if (items.length >= maxSlots) return false

    set((s) => ({ items: [...s.items, { id, quantity }] }))
    return true
  },

  removeItem: (id, quantity = 1) => {
    const existing = get().items.find((i) => i.id === id)
    if (!existing || existing.quantity < quantity) return false

    set((s) => ({
      items:
        existing.quantity === quantity
          ? s.items.filter((i) => i.id !== id)
          : s.items.map((i) =>
              i.id === id ? { ...i, quantity: i.quantity - quantity } : i
            ),
    }))
    return true
  },

  hasItem: (id) => get().items.some((i) => i.id === id),

  getQuantity: (id) => get().items.find((i) => i.id === id)?.quantity ?? 0,

  pickupExitKey: () => {
    set({ hasExitKey: true })
  },

  reset: () => set({ items: [], hasExitKey: false }),
}))
