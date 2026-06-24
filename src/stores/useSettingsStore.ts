import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { GameSettings } from '@/types/game.types'
import { AUDIO, CAMERA } from '@constants/game.constants'

interface SettingsStore extends GameSettings {
  updateGraphics: (partial: Partial<GameSettings['graphics']>) => void
  updateAudio: (partial: Partial<GameSettings['audio']>) => void
  updateControls: (partial: Partial<GameSettings['controls']>) => void
  resetToDefaults: () => void
}

const defaultSettings: GameSettings = {
  graphics: {
    shadowsEnabled: true,
    postProcessingEnabled: true,
    fogEnabled: true,
    quality: 'high',
  },
  audio: {
    masterVolume: AUDIO.MASTER_VOLUME,
    musicVolume: AUDIO.MUSIC_VOLUME,
    sfxVolume: AUDIO.SFX_VOLUME,
  },
  controls: {
    mouseSensitivity: CAMERA.MOUSE_SENSITIVITY,
    invertY: false,
    keyBindings: {},
  },
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...defaultSettings,

      updateGraphics: (partial) =>
        set((s) => ({ graphics: { ...s.graphics, ...partial } })),

      updateAudio: (partial) =>
        set((s) => ({ audio: { ...s.audio, ...partial } })),

      updateControls: (partial) =>
        set((s) => ({ controls: { ...s.controls, ...partial } })),

      resetToDefaults: () => set({ ...defaultSettings }),
    }),
    { name: 'maze-runner-settings' }
  )
)
