import { useGameStore } from '@/stores/useGameStore'
import { motion, AnimatePresence } from 'framer-motion'

// ============================================================
// OBJECTIVE TRACKER — Shows main and sub objectives
// ============================================================

export default function ObjectiveTracker() {
  const { objectives, hasExitKey, isExitUnlocked } = useGameStore()
  const mainObjectives = objectives.filter((o) => o.isMain)
  const subObjectives = objectives.filter((o) => !o.isMain)

  return (
    <div className="flex flex-col gap-1 max-w-xs">
      <div className="text-white/40 text-xs font-mono uppercase tracking-widest mb-1">
        Objectives
      </div>
      {mainObjectives.map((obj) => (
        <motion.div
          key={obj.id}
          className={`flex items-center gap-2 text-sm ${
            obj.isCompleted ? 'opacity-50 line-through' : 'opacity-90'
          }`}
          initial={{ x: -10, opacity: 0 }}
          animate={{ x: 0, opacity: obj.isCompleted ? 0.5 : 1 }}
        >
          <span className={obj.isCompleted ? 'text-green-400' : 'text-yellow-400'}>
            {obj.isCompleted ? '✓' : '▶'}
          </span>
          <span className="text-white/90 font-mono text-xs">{obj.title}</span>
        </motion.div>
      ))}

      {/* Key status indicator */}
      <div className="flex items-center gap-2 mt-1">
        <span className={hasExitKey ? 'text-yellow-400' : 'text-white/30'}>🗝</span>
        <span className="text-white/50 text-xs font-mono">
          {hasExitKey ? 'EXIT KEY OBTAINED' : 'Exit key not found'}
        </span>
      </div>
    </div>
  )
}
