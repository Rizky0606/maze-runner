import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '@/stores/useGameStore'
import { useSaveStore } from '@/stores/useSaveStore'
import { usePlayerStore } from '@/stores/usePlayerStore'
import { useWeaponStore } from '@/stores/useWeaponStore'
import { useInventoryStore } from '@/stores/useInventoryStore'
import { useEnemyStore } from '@/stores/useEnemyStore'
import { useMinimapStore } from '@/stores/useMinimapStore'
import { MenuButton } from './MainMenu'
import { KEYS } from '@constants/keys.constants'

// ============================================================
// PAUSE MENU — ESC overlay with glassmorphism
// ============================================================

export default function PauseMenu() {
  const { phase, setPhase, reset } = useGameStore()
  const { saveGame } = useSaveStore()
  const player = usePlayerStore()
  const weapon = useWeaponStore()
  const inventory = useInventoryStore()

  const isVisible = phase === 'paused'

  // Toggle pause on ESC
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === KEYS.PAUSE) {
        if (phase === 'playing') {
          setPhase('paused')
          document.exitPointerLock()
        } else if (phase === 'paused') {
          setPhase('playing')
          document.getElementById('game-canvas')?.requestPointerLock()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, setPhase])

  const handleResume = () => {
    setPhase('playing')
    document.getElementById('game-canvas')?.requestPointerLock()
  }

  const handleSave = () => {
    saveGame({
      playerHp: player.hp,
      playerArmor: player.armor,
      playerPosition: player.position,
      currentWeaponId: weapon.activeWeaponId,
      weaponStates: Object.values(weapon.weapons),
      inventory: inventory.items,
      objectives: useGameStore.getState().objectives,
      hasExitKey: inventory.hasExitKey,
      isExitUnlocked: useGameStore.getState().isExitUnlocked,
      kills: player.kills,
      survivalTime: player.survivalTime,
      difficultyLevel: useEnemyStore.getState().difficultyLevel,
      checkpointId: useGameStore.getState().lastCheckpointId,
      exploredCells: Array.from(useMinimapStore.getState().exploredCells),
    })
  }

  const handleQuit = () => {
    reset()
    usePlayerStore.getState().reset()
    useWeaponStore.getState().reset()
    useInventoryStore.getState().reset()
    useEnemyStore.getState().reset()
    useMinimapStore.getState().reset()
    document.exitPointerLock()
    setPhase('main_menu')
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

          {/* Panel */}
          <motion.div
            className="relative z-10 flex flex-col gap-3 p-8 rounded-2xl border border-white/10 w-72"
            style={{ background: 'rgba(10, 10, 20, 0.9)' }}
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
          >
            <h2 className="text-white/90 text-2xl font-black font-mono text-center mb-2">
              PAUSED
            </h2>

            <MenuButton id="btn-resume" onClick={handleResume} variant="primary">
              ▶ Resume
            </MenuButton>
            <MenuButton id="btn-save" onClick={handleSave} variant="secondary">
              💾 Save Game
            </MenuButton>
            <MenuButton id="btn-settings-pause" onClick={() => {}} variant="ghost">
              ⚙ Settings
            </MenuButton>
            <div className="border-t border-white/10 pt-2" />
            <MenuButton id="btn-quit" onClick={handleQuit} variant="danger">
              ✕ Quit to Menu
            </MenuButton>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
