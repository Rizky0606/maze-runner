import { useWeaponStore } from '@/stores/useWeaponStore'
import { WEAPONS } from '@constants/game.constants'
import { motion, AnimatePresence } from 'framer-motion'

// ============================================================
// AMMO DISPLAY — Magazine + reserve ammo counter
// ============================================================

export default function AmmoDisplay() {
  const { activeWeaponId, weapons, isReloading, reloadProgress } = useWeaponStore()
  const weapon = weapons[activeWeaponId]

  if (!weapon) return null

  const def = WEAPONS[activeWeaponId.toUpperCase() as keyof typeof WEAPONS] as
    (typeof WEAPONS)[keyof typeof WEAPONS]

  const isEmpty = weapon.currentMag === 0
  const isLow = weapon.currentMag <= Math.floor((def?.magazineSize ?? 10) * 0.25)

  return (
    <div className="flex flex-col items-end gap-1">
      {/* Weapon name */}
      <div className="text-white/50 text-xs font-mono uppercase tracking-widest">
        {def?.name ?? activeWeaponId}
      </div>

      {/* Ammo count */}
      <div className="flex items-baseline gap-1.5">
        <motion.span
          key={weapon.currentMag}
          initial={{ scale: 1.3, color: '#ffffff' }}
          animate={{ scale: 1, color: isEmpty ? '#ef4444' : isLow ? '#facc15' : '#ffffff' }}
          className="text-3xl font-mono font-bold tabular-nums"
          style={{ textShadow: isEmpty ? '0 0 10px #ef4444' : undefined }}
        >
          {weapon.currentMag.toString().padStart(2, '0')}
        </motion.span>
        <span className="text-white/40 text-sm font-mono">
          / {weapon.reserveAmmo.toString().padStart(3, '0')}
        </span>
      </div>

      {/* Reload bar */}
      <AnimatePresence>
        {isReloading && (
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            exit={{ opacity: 0 }}
            className="w-24 h-1 bg-white/20 rounded-full overflow-hidden"
          >
            <motion.div
              className="h-full bg-yellow-400 rounded-full"
              animate={{ width: `${reloadProgress * 100}%` }}
              transition={{ duration: 0.05 }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reloading text */}
      <AnimatePresence>
        {isReloading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.4, 1, 0.4] }}
            exit={{ opacity: 0 }}
            transition={{ repeat: Infinity, duration: 0.8 }}
            className="text-yellow-400 text-xs font-mono"
          >
            RELOADING
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
