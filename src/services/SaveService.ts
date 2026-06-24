import type { SaveData } from '@/types/game.types'

const SAVE_KEY = 'maze-runner-save'

export const SaveService = {
  save(data: SaveData): boolean {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data))
      return true
    } catch (e) {
      console.error('[SaveService] Failed to save:', e)
      return false
    }
  },

  load(): SaveData | null {
    try {
      const raw = localStorage.getItem(SAVE_KEY)
      if (!raw) return null
      return JSON.parse(raw) as SaveData
    } catch (e) {
      console.error('[SaveService] Failed to load:', e)
      return null
    }
  },

  hasSave(): boolean {
    return localStorage.getItem(SAVE_KEY) !== null
  },

  delete(): void {
    localStorage.removeItem(SAVE_KEY)
  },
}
