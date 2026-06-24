import { Howl, Howler } from 'howler'
import { useSettingsStore } from '@/stores/useSettingsStore'

// ============================================================
// AUDIO MANAGER — Howler.js wrapper with category volumes
// ============================================================

type SoundCategory = 'sfx' | 'music' | 'ambient'

interface SoundDef {
  src: string[]
  category: SoundCategory
  loop?: boolean
  volume?: number
}

// Sound registry — add real .ogg/.mp3 paths here as assets are added
const SOUND_REGISTRY: Record<string, SoundDef> = {
  // Player
  footstep: { src: ['/audio/footstep.ogg'], category: 'sfx', volume: 0.4 },
  jump: { src: ['/audio/jump.ogg'], category: 'sfx', volume: 0.5 },
  land: { src: ['/audio/land.ogg'], category: 'sfx', volume: 0.5 },
  playerHurt: { src: ['/audio/player_hurt.ogg'], category: 'sfx', volume: 0.7 },
  playerDeath: { src: ['/audio/player_death.ogg'], category: 'sfx', volume: 0.8 },

  // Weapons
  pistolShoot: { src: ['/audio/pistol_shoot.ogg'], category: 'sfx', volume: 0.8 },
  pistolReload: { src: ['/audio/pistol_reload.ogg'], category: 'sfx', volume: 0.6 },
  emptyMag: { src: ['/audio/empty_mag.ogg'], category: 'sfx', volume: 0.5 },

  // Enemies
  enemyRoar: { src: ['/audio/enemy_roar.ogg'], category: 'sfx', volume: 0.6 },
  enemyAttack: { src: ['/audio/enemy_attack.ogg'], category: 'sfx', volume: 0.5 },
  enemyDeath: { src: ['/audio/enemy_death.ogg'], category: 'sfx', volume: 0.5 },

  // Items
  keyPickup: { src: ['/audio/key_pickup.ogg'], category: 'sfx', volume: 0.8 },
  medkitUse: { src: ['/audio/medkit.ogg'], category: 'sfx', volume: 0.7 },
  checkpoint: { src: ['/audio/checkpoint.ogg'], category: 'sfx', volume: 0.7 },

  // Ambient
  ambientWind: { src: ['/audio/ambient_wind.ogg'], category: 'ambient', loop: true, volume: 0.3 },
  ambientHum: { src: ['/audio/ambient_hum.ogg'], category: 'ambient', loop: true, volume: 0.2 },
}

class AudioManagerClass {
  private sounds = new Map<string, Howl>()
  private activeSounds = new Map<string, number>()

  private getMasterVolume() {
    return useSettingsStore.getState().audio.masterVolume
  }

  private getCategoryVolume(category: SoundCategory): number {
    const audio = useSettingsStore.getState().audio
    switch (category) {
      case 'sfx': return audio.sfxVolume
      case 'music': return audio.musicVolume
      case 'ambient': return audio.sfxVolume * 0.5
    }
  }

  private getOrCreate(id: string): Howl | null {
    if (this.sounds.has(id)) return this.sounds.get(id)!

    const def = SOUND_REGISTRY[id]
    if (!def) {
      console.warn(`[AudioManager] Unknown sound: ${id}`)
      return null
    }

    const master = this.getMasterVolume()
    const catVol = this.getCategoryVolume(def.category)

    const howl = new Howl({
      src: def.src,
      loop: def.loop ?? false,
      volume: (def.volume ?? 1) * catVol * master,
      preload: false,
      onloaderror: () => {
        // Silently ignore missing audio files in dev
      },
    })

    this.sounds.set(id, howl)
    return howl
  }

  play(id: string): number | null {
    const howl = this.getOrCreate(id)
    if (!howl) return null
    try {
      const soundId = howl.play()
      return soundId
    } catch {
      return null
    }
  }

  stop(id: string): void {
    this.sounds.get(id)?.stop()
  }

  startAmbient(): void {
    this.play('ambientWind')
    this.play('ambientHum')
  }

  stopAll(): void {
    Howler.stop()
  }

  updateVolumes(): void {
    const master = this.getMasterVolume()
    this.sounds.forEach((howl, id) => {
      const def = SOUND_REGISTRY[id]
      if (!def) return
      const catVol = this.getCategoryVolume(def.category)
      howl.volume((def.volume ?? 1) * catVol * master)
    })
  }
}

export const AudioManager = new AudioManagerClass()
