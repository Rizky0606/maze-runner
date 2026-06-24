import { useRef, useEffect } from 'react'
import { useMinimapStore } from '@/stores/useMinimapStore'
import { useGameStore } from '@/stores/useGameStore'
import { MAZE } from '@constants/game.constants'
import type { MazeData } from '@/types/game.types'

interface MinimapProps {
  mazeData: MazeData
}

// ============================================================
// MINIMAP — Canvas-based minimap for grid maze
// Shows walls, explored fog-of-war, player dot, and markers
// ============================================================

const SIZE = 160      // minimap canvas size px
const HALF = SIZE / 2

export default function Minimap({ mazeData }: MinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { exploredCells, playerCellCol, playerCellRow } = useMinimapStore()
  const { isExitUnlocked, hasExitKey } = useGameStore()

  const C = MAZE.CELL_SIZE
  const offsetX = -(mazeData.cols * C) / 2
  const offsetZ = -(mazeData.rows * C) / 2

  const cellToWorld = (col: number, row: number) => ({
    wx: offsetX + col * C + C / 2,
    wz: offsetZ + row * C + C / 2,
  })

  // Fit the whole maze into the minimap
  const maxDim = Math.max(mazeData.cols, mazeData.rows) * C
  const SCALE = SIZE / (maxDim * 1.1)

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

    // Draw Walls
    ctx.strokeStyle = 'rgba(100,120,200,0.3)'
    ctx.lineWidth = 1
    for (let r = 0; r < mazeData.rows; r++) {
      for (let c = 0; c < mazeData.cols; c++) {
        const cell = mazeData.cells[r][c]
        const { wx, wz } = cellToWorld(c, r)
        const { mx, my } = worldToMap(wx, wz)
        const s = (C * SCALE) / 2

        ctx.beginPath()
        if (cell.walls.north) { ctx.moveTo(mx - s, my - s); ctx.lineTo(mx + s, my - s) }
        if (cell.walls.south) { ctx.moveTo(mx - s, my + s); ctx.lineTo(mx + s, my + s) }
        if (cell.walls.west)  { ctx.moveTo(mx - s, my - s); ctx.lineTo(mx - s, my + s) }
        if (cell.walls.east)  { ctx.moveTo(mx + s, my - s); ctx.lineTo(mx + s, my + s) }
        ctx.stroke()
      }
    }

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
    const exitW = cellToWorld(mazeData.exitCell.col, mazeData.exitCell.row)
    const { mx: egx, my: egy } = worldToMap(exitW.wx, exitW.wz)
    ctx.fillStyle = isExitUnlocked ? '#22ff66' : '#ff8800'
    ctx.shadowColor = isExitUnlocked ? '#22ff66' : '#ff8800'
    ctx.shadowBlur = 6
    ctx.beginPath()
    ctx.arc(egx, egy, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0

    // Exit key marker
    if (!hasExitKey) {
      const keyW = cellToWorld(mazeData.keyCell.col, mazeData.keyCell.row)
      const { mx: ekx, my: eky } = worldToMap(keyW.wx, keyW.wz)
      ctx.fillStyle = '#ffd700'
      ctx.shadowColor = '#ffd700'
      ctx.shadowBlur = 5
      ctx.beginPath()
      ctx.arc(ekx, eky, 3, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
    }

    // Player dot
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

    // Center dot (start)
    const startW = cellToWorld(mazeData.startCell.col, mazeData.startCell.row)
    const { mx: sx, my: sy } = worldToMap(startW.wx, startW.wz)
    ctx.fillStyle = 'rgba(255,255,255,0.2)'
    ctx.beginPath()
    ctx.arc(sx, sy, 2, 0, Math.PI * 2)
    ctx.fill()
  }, [exploredCells, playerCellCol, playerCellRow, isExitUnlocked, hasExitKey, SCALE, mazeData])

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
