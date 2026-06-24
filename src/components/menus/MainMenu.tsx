import { motion } from 'framer-motion'
import { useGameStore } from '@/stores/useGameStore'
import { usePlayerStore } from '@/stores/usePlayerStore'
import { useWeaponStore } from '@/stores/useWeaponStore'
import { useInventoryStore } from '@/stores/useInventoryStore'
import { useEnemyStore } from '@/stores/useEnemyStore'
import { useMinimapStore } from '@/stores/useMinimapStore'
import { useSaveStore } from '@/stores/useSaveStore'

// ============================================================
// MAIN MENU — Start screen with cinematic feel
// ============================================================

export default function MainMenu() {
  const { setPhase } = useGameStore()
  const { hasSave, loadGame } = useSaveStore()

  const startNew = () => {
    // Reset all stores
    usePlayerStore.getState().reset()
    useWeaponStore.getState().reset()
    useInventoryStore.getState().reset()
    useEnemyStore.getState().reset()
    useMinimapStore.getState().reset()
    useGameStore.getState().reset()
    setPhase('playing')
  }

  const continueGame = () => {
    // Load save and start
    const save = loadGame()
    if (save) {
      setPhase('playing')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at center top, #0d1117 0%, #020408 100%)',
      }}
    >
      {/* Animated background grid */}
      <div className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: 'linear-gradient(#22c55e22 1px, transparent 1px), linear-gradient(90deg, #22c55e22 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          animation: 'grid-scroll 20s linear infinite',
        }}
      />

      {/* Logo */}
      <motion.div
        className="text-center mb-12 z-10"
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: 'easeOut' }}
      >
        <motion.div
          className="text-green-400 text-sm font-mono tracking-[0.4em] uppercase mb-3 opacity-70"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 3 }}
        >
          — Escape Protocol —
        </motion.div>
        <h1
          className="text-7xl font-black uppercase tracking-tight"
          style={{
            background: 'linear-gradient(135deg, #22c55e, #4ade80, #16a34a)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: 'none',
            filter: 'drop-shadow(0 0 30px #22c55e88)',
          }}
        >
          MAZE
        </h1>
        <h1
          className="text-7xl font-black uppercase tracking-tight -mt-2"
          style={{
            background: 'linear-gradient(135deg, #ffffff, #cccccc)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          RUNNER
        </h1>
      </motion.div>

      {/* Buttons */}
      <motion.div
        className="flex flex-col gap-3 z-10 w-64"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.6 }}
      >
        <MenuButton id="btn-new-game" onClick={startNew} variant="primary">
          ▶ New Game
        </MenuButton>

        {hasSave && (
          <MenuButton id="btn-continue" onClick={continueGame} variant="secondary">
            ↺ Continue
          </MenuButton>
        )}

        <MenuButton id="btn-settings" onClick={() => setPhase('paused')} variant="ghost">
          ⚙ Settings
        </MenuButton>
      </motion.div>

      {/* Controls hint */}
      <motion.div
        className="absolute bottom-8 text-white/25 text-xs font-mono text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
      >
        WASD — Move &nbsp;|&nbsp; Mouse — Look &nbsp;|&nbsp; LMB — Shoot &nbsp;|&nbsp; E — Interact &nbsp;|&nbsp; ESC — Pause
      </motion.div>
    </div>
  )
}

interface MenuButtonProps {
  id: string
  onClick: () => void
  variant: 'primary' | 'secondary' | 'ghost' | 'danger'
  children: React.ReactNode
}

export function MenuButton({ id, onClick, variant, children }: MenuButtonProps) {
  const styles = {
    primary: 'bg-green-500 hover:bg-green-400 text-black font-bold border-green-400',
    secondary: 'bg-white/10 hover:bg-white/20 text-white border-white/20',
    ghost: 'bg-transparent hover:bg-white/5 text-white/70 hover:text-white border-white/10',
    danger: 'bg-red-600/80 hover:bg-red-500 text-white border-red-500',
  }[variant]

  return (
    <motion.button
      id={id}
      onClick={onClick}
      className={`w-full py-3 px-6 rounded-lg border font-mono text-sm uppercase tracking-widest transition-all duration-150 ${styles}`}
      whileHover={{ scale: 1.02, x: 2 }}
      whileTap={{ scale: 0.98 }}
    >
      {children}
    </motion.button>
  )
}
