import CameraRig from './CameraRig'
import WeaponManager from '@/game/weapons/WeaponManager'

interface PlayerProps {
  mazeRows: number
  mazeCols: number
}

// ============================================================
// PLAYER — Composes all player subsystems
// ============================================================

export default function Player({ mazeRows, mazeCols }: PlayerProps) {
  return (
    <>
      <CameraRig mazeRows={mazeRows} mazeCols={mazeCols} />
      <WeaponManager />
    </>
  )
}
