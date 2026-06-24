import HealthBar from './HealthBar'
import AmmoDisplay from './AmmoDisplay'
import Crosshair from './Crosshair'
import ObjectiveTracker from './ObjectiveTracker'
import DamageOverlay from './DamageOverlay'
import Minimap from './Minimap'
import type { MazeData } from '@/types/game.types'

interface HUDProps {
  mazeData: MazeData
}

// ============================================================
// HUD — Root HUD wrapper, composing all HUD elements
// ============================================================

export default function HUD({ mazeData }: HUDProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 select-none">
      <DamageOverlay />
      <Crosshair />

      {/* Bottom-left: Health + Ammo */}
      <div className="absolute bottom-6 left-6 flex flex-col gap-3">
        <HealthBar />
        <AmmoDisplay />
      </div>

      {/* Top-left: Objectives */}
      <div className="absolute top-6 left-6">
        <ObjectiveTracker />
      </div>

      {/* Top-right: Minimap */}
      <div className="absolute top-6 right-6">
        <Minimap mazeData={mazeData} />
      </div>

      {/* Version watermark */}
      <div className="absolute bottom-2 right-2 text-white/15 text-xs font-mono">
        MAZE RUNNER v1.0
      </div>
    </div>
  )
}
