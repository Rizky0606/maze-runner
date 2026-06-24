import { usePlayerStore } from '@/stores/usePlayerStore'
import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// ============================================================
// DAMAGE OVERLAY — Red vignette flash on taking damage
// ============================================================

export default function DamageOverlay() {
  const { hp } = usePlayerStore()
  const prevHpRef = useRef(hp)
  const [flash, setFlash] = useState(false)

  useEffect(() => {
    if (hp < prevHpRef.current) {
      setFlash(true)
      const t = setTimeout(() => setFlash(false), 300)
      prevHpRef.current = hp
      return () => clearTimeout(t)
    }
    prevHpRef.current = hp
  }, [hp])

  const isLowHp = hp < 30

  return (
    <>
      {/* Damage flash */}
      <AnimatePresence>
        {flash && (
          <motion.div
            className="pointer-events-none fixed inset-0 z-40"
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              background: 'radial-gradient(ellipse at center, transparent 30%, rgba(220,0,0,0.7) 100%)',
            }}
          />
        )}
      </AnimatePresence>

      {/* Low HP persistent vignette */}
      {isLowHp && (
        <motion.div
          className="pointer-events-none fixed inset-0 z-30"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          style={{
            background: 'radial-gradient(ellipse at center, transparent 40%, rgba(200,0,0,0.5) 100%)',
          }}
        />
      )}
    </>
  )
}
