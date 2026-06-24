import { usePlayerStore } from '@/stores/usePlayerStore'
import { motion } from 'framer-motion'

// ============================================================
// HEALTH BAR — HP and Armor display
// ============================================================

export default function HealthBar() {
  const { hp, maxHp, armor, maxArmor } = usePlayerStore()
  const hpPercent = (hp / maxHp) * 100
  const armorPercent = (armor / maxArmor) * 100

  const hpColor =
    hpPercent > 60
      ? '#22c55e'
      : hpPercent > 30
      ? '#facc15'
      : '#ef4444'

  return (
    <div className="flex flex-col gap-1">
      {/* HP */}
      <div className="flex items-center gap-2">
        <span className="text-red-400 text-xs font-bold font-mono w-4">❤</span>
        <div className="w-40 h-2.5 bg-black/60 rounded-full overflow-hidden border border-white/10">
          <motion.div
            className="h-full rounded-full transition-all"
            style={{
              width: `${hpPercent}%`,
              backgroundColor: hpColor,
              boxShadow: `0 0 6px ${hpColor}`,
            }}
            animate={{ width: `${hpPercent}%` }}
            transition={{ duration: 0.2 }}
          />
        </div>
        <span className="text-white/80 text-xs font-mono">{Math.ceil(hp)}</span>
      </div>

      {/* Armor */}
      {armor > 0 && (
        <div className="flex items-center gap-2">
          <span className="text-blue-400 text-xs font-bold w-4">🛡</span>
          <div className="w-40 h-1.5 bg-black/60 rounded-full overflow-hidden border border-white/10">
            <motion.div
              className="h-full rounded-full bg-blue-400"
              style={{
                width: `${armorPercent}%`,
                boxShadow: '0 0 6px #60a5fa',
              }}
              animate={{ width: `${armorPercent}%` }}
              transition={{ duration: 0.2 }}
            />
          </div>
          <span className="text-white/60 text-xs font-mono">{Math.ceil(armor)}</span>
        </div>
      )}
    </div>
  )
}
