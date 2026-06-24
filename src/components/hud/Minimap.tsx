import { useRef, useEffect } from 'react'
import { useMinimapStore } from '@/stores/useMinimapStore'
import { useGameStore } from '@/stores/useGameStore'
import type { MazeData } from '@/types/game.types'

interface MinimapProps {
  mazeData: MazeData
}

// ============================================================
// MINIMAP — Canvas-based minimap for the circular theta maze
// Shows explored fog-of-war, player dot, and objective markers
// ============================================================

const SIZE = 160      // minimap canvas size px
const HALF = SIZE / 2

export default function Minimap({ mazeData }: MinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { exploredCells, playerCellCol, playerCellRow } = useMinimapStore()
  const { isExitUnlocked, hasExitKey } = useGameStore()

  // World radius = 70, minimap scale = SIZE/2 / 70
  const WORLD_RADIUS = 70
  const SCALE = HALF / WORLD_RADIUS  // px per world unit

  const worldToMap = (wx: number, wz: number) => ({
    mx: HALF + wx * SCALE,
    my: HALF + wz * SCALE,
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, SIZE, SIZE)

    // Background — dark circle
    ctx.fillStyle = 'rgba(0,0,0,0.88)'
    ctx.beginPath()
    ctx.arc(HALF, HALF, HALF - 2, 0, Math.PI * 2)
    ctx.fill()

    // Outer maze boundary ring
    ctx.strokeStyle = 'rgba(100,120,200,0.4)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(HALF, HALF, HALF - 3, 0, Math.PI * 2)
    ctx.stroke()

    // Draw "explored" trail as soft dots where player has been
    ctx.fillStyle = 'rgba(30,35,70,0.9)'
    exploredCells.forEach((key) => {
      const [cs, rs] = key.split(',')
      const c = parseInt(cs)
      const r = parseInt(rs)
      // Convert minimap cell coords back to world
      const wx = c * 3.5
      const wz = r * 3.5
      const { mx, my } = worldToMap(wx, wz)
      ctx.beginPath()
      ctx.arc(mx, my, 2.5, 0, Math.PI * 2)
      ctx.fill()
    })

    // Exit gate marker
    const { mx: egx, my: egy } = worldToMap(65, 0)
    ctx.fillStyle = isExitUnlocked ? '#22ff66' : '#ff8800'
    ctx.shadowColor = isExitUnlocked ? '#22ff66' : '#ff8800'
    ctx.shadowBlur = 6
    ctx.beginPath()
    ctx.arc(egx, egy, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0

    // Exit key marker
    if (!hasExitKey) {
      const { mx: ekx, my: eky } = worldToMap(-30, 50)
      ctx.fillStyle = '#ffd700'
      ctx.shadowColor = '#ffd700'
      ctx.shadowBlur = 5
      ctx.beginPath()
      ctx.arc(ekx, eky, 3, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
    }

    // Player dot — convert minimap cell coords back to world
    const playerWx = playerCellCol * 3.5
    const playerWz = playerCellRow * 3.5
    const { mx: px, my: py } = worldToMap(playerWx, playerWz)

    ctx.fillStyle = '#00ff88'
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 1.5
    ctx.shadowColor = '#00ff88'
    ctx.shadowBlur = 6
    ctx.beginPath()
    ctx.arc(px, py, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.shadowBlur = 0

    // Center dot (spawn)
    ctx.fillStyle = 'rgba(255,255,255,0.2)'
    ctx.beginPath()
    ctx.arc(HALF, HALF, 2, 0, Math.PI * 2)
    ctx.fill()
  }, [exploredCells, playerCellCol, playerCellRow, isExitUnlocked, hasExitKey, SCALE])

  return (
    <div
      className="rounded-full overflow-hidden border border-white/10"
      style={{ width: SIZE, height: SIZE }}
    >
      <canvas
        ref={canvasRef}
        width={SIZE}
        height={SIZE}
        style={{ width: SIZE, height: SIZE }}
      />
    </div>
  )
}
