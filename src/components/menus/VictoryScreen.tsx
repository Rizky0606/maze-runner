import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '@/stores/useGameStore'
import { usePlayerStore } from '@/stores/usePlayerStore'
import { MenuButton } from './MainMenu'
import { formatTime } from '@/utils/math.utils'

// ============================================================
// VICTORY SCREEN — Win screen with stats and celebration
// ============================================================

export default function VictoryScreen() {
  const { phase, setPhase, secretsFound, reset } = useGameStore()
  const { kills, accuracy, survivalTime, reset: resetPlayer } = usePlayerStore()

  const isVisible = phase === 'victory'

  const handleMenu = () => {
    reset()
    resetPlayer()
    setPhase('main_menu')
  }

  const score = kills * 100 + secretsFound * 500 + Math.max(0, 10000 - Math.floor(survivalTime) * 5)

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ background: 'radial-gradient(ellipse at center, #001a08 0%, #000000 100%)' }}
        >
          {/* Particle confetti effect */}
          {Array.from({ length: 20 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full"
              style={{
                background: ['#22c55e', '#ffd700', '#60a5fa', '#f472b6'][i % 4],
                left: `${5 + (i * 4.5) % 90}%`,
              }}
              initial={{ y: -20, opacity: 1 }}
              animate={{ y: '110vh', opacity: [1, 1, 0] }}
              transition={{ duration: 2 + (i % 4) * 0.5, delay: i * 0.1, ease: 'easeIn' }}
            />
          ))}

          <motion.div
            className="text-center flex flex-col items-center gap-6 z-10"
            initial={{ scale: 0.8, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <motion.div
              className="text-green-400 text-lg font-mono tracking-widest uppercase"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              — ESCAPED —
            </motion.div>

            <h1
              className="text-7xl font-black font-mono"
              style={{
                background: 'linear-gradient(135deg, #22c55e, #ffd700)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 0 20px #22c55e88)',
              }}
            >
              VICTORY!
            </h1>

            <div className="grid grid-cols-2 gap-4 mt-4 bg-white/5 rounded-xl p-6 border border-green-500/20">
              <StatRow label="Completion Time" value={formatTime(survivalTime)} />
              <StatRow label="Enemies Killed" value={String(kills)} />
              <StatRow label="Accuracy" value={`${Math.round(accuracy)}%`} />
              <StatRow label="Secrets Found" value={String(secretsFound)} />
              <StatRow label="Final Score" value={score.toLocaleString()} highlight />
            </div>

            <MenuButton id="btn-menu-victory" onClick={handleMenu} variant="primary">
              ↩ Main Menu
            </MenuButton>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function StatRow({
  label,
  value,
  highlight,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <>
      <div className="text-white/50 text-sm font-mono text-right">{label}</div>
      <div
        className={`font-mono font-bold ${highlight ? 'text-yellow-400 text-lg' : 'text-white'}`}
      >
        {value}
      </div>
    </>
  )
}
