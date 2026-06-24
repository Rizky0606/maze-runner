import { useCallback } from 'react'
import { AudioManager } from './AudioManager'

// ============================================================
// USE AUDIO — React hook for playing sounds
// ============================================================

export function useAudio() {
  const play = useCallback((soundId: string) => {
    return AudioManager.play(soundId)
  }, [])

  const stop = useCallback((soundId: string) => {
    AudioManager.stop(soundId)
  }, [])

  return { play, stop }
}
