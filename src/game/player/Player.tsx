import CameraRig from './CameraRig'
import WeaponManager from '@/game/weapons/WeaponManager'

import type { MazeData } from '@/types/game.types'

interface PlayerProps {
  mazeData: MazeData
}

// ============================================================
// PLAYER — Composes all player subsystems
// ============================================================

export default function Player({ mazeData }: PlayerProps) {
  return (
    <>
      <CameraRig mazeData={mazeData} />
      <WeaponManager />
    </>
  )
}
