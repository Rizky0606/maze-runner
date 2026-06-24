import { create } from 'zustand'
import type { SaveData } from '@/types/game.types'
import { GAME_VERSION } from '@constants/game.constants'
import { SaveService } from '@/services/SaveService'

interface SaveStore {
  hasSave: boolean
  lastSaveTime: number | null
  isSaving: boolean

  // Actions
  saveGame: (data: Omit<SaveData, 'version' | 'timestamp'>) => boolean
  loadGame: () => SaveData | null
  deleteSave: () => void
  checkHasSave: () => void
}

export const useSaveStore = create<SaveStore>()((set) => ({
  hasSave: SaveService.hasSave(),
  lastSaveTime: null,
  isSaving: false,

  saveGame: (data) => {
    set({ isSaving: true })
    const fullData: SaveData = {
      ...data,
      version: GAME_VERSION,
      timestamp: Date.now(),
    }
    const success = SaveService.save(fullData)
    set({ isSaving: false, hasSave: success, lastSaveTime: success ? Date.now() : null })
    return success
  },

  loadGame: () => {
    return SaveService.load()
  },

  deleteSave: () => {
    SaveService.delete()
    set({ hasSave: false, lastSaveTime: null })
  },

  checkHasSave: () => {
    set({ hasSave: SaveService.hasSave() })
  },
}))
