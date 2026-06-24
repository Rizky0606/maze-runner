import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '@/stores/useGameStore'
import { usePlayerStore } from '@/stores/usePlayerStore'
import { useEnemyStore } from '@/stores/useEnemyStore'
import { MenuButton } from './MainMenu'
import { formatTime } from '@/utils/math.utils'

// ============================================================
// GAME OVER SCREEN — Death screen with stats
// ============================================================

export default function GameOverScreen() {
  const { phase, setPhase, reset } = useGameStore()
  const { kills, accuracy, survivalTime, reset: resetPlayer } = usePlayerStore()
  const { killedCount } = useEnemyStore()

  const isVisible = phase === 'game_over'

  const handleRestart = () => {
    reset()
    resetPlayer()
    setPhase('playing')
  }

  const handleMenu = () => {
    reset()
    resetPlayer()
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
          style={{ background: 'radial-gradient(ellipse at center, #1a0000 0%, #000000 100%)' }}
        >
          <motion.div
            className="text-center flex flex-col items-center gap-6"
            initial={{ scale: 0.8, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <motion.h1
              className="text-red-500 text-7xl font-black font-mono"
              animate={{ textShadow: ['0 0 20px #ef4444', '0 0 60px #ef4444', '0 0 20px #ef4444'] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              YOU DIED
            </motion.h1>

            <div className="grid grid-cols-2 gap-4 mt-4 bg-white/5 rounded-xl p-6 border border-red-500/20">
              <StatRow label="Survival Time" value={formatTime(survivalTime)} />
              <StatRow label="Enemies Killed" value={String(kills)} />
              <StatRow label="Accuracy" value={`${Math.round(accuracy)}%`} />
              <StatRow label="Score" value={String(kills * 100)} />
            </div>

            <div className="flex gap-3 mt-2">
              <MenuButton id="btn-restart" onClick={handleRestart} variant="primary">
                ↺ Try Again
              </MenuButton>
              <MenuButton id="btn-menu-gameover" onClick={handleMenu} variant="ghost">
                ↩ Main Menu
              </MenuButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <>
      <div className="text-white/50 text-sm font-mono text-right">{label}</div>
      <div className="text-white font-mono font-bold">{value}</div>
    </>
  )
}
