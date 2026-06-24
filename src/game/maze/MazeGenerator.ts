import type { MazeCell, MazeData } from '@/types/game.types'
import { MAZE, CHECKPOINT } from '@constants/game.constants'
import { secureRandom } from '@/utils/math.utils'

// ============================================================
// MAZE GENERATOR — Recursive Backtracker (DFS) Algorithm
// ============================================================

type Direction = 'north' | 'south' | 'east' | 'west'

const OPPOSITE: Record<Direction, Direction> = {
  north: 'south',
  south: 'north',
  east: 'west',
  west: 'east',
}

const DIR_OFFSETS: Record<Direction, { dc: number; dr: number }> = {
  north: { dc: 0, dr: -1 },
  south: { dc: 0, dr: 1 },
  east: { dc: 1, dr: 0 },
  west: { dc: -1, dr: 0 },
}

export class MazeGenerator {
  private cols: number
  private rows: number
  private cells: MazeCell[][]

  constructor(cols = MAZE.COLS, rows = MAZE.ROWS) {
    // Ensure odd dimensions for proper DFS maze
    this.cols = cols % 2 === 0 ? cols + 1 : cols
    this.rows = rows % 2 === 0 ? rows + 1 : rows
    this.cells = this.initCells()
  }

  private initCells(): MazeCell[][] {
    const cells: MazeCell[][] = []
    for (let r = 0; r < this.rows; r++) {
      cells[r] = []
      for (let c = 0; c < this.cols; c++) {
        cells[r][c] = {
          col: c,
          row: r,
          walls: { north: true, south: true, east: true, west: true },
          visited: false,
          isStart: false,
          isExit: false,
          sector: 0,
        }
      }
    }
    return cells
  }

  generate(): MazeData {
    const startCol = Math.floor(this.cols / 2)
    const startRow = Math.floor(this.rows / 2)

    this.cells[startRow][startCol].isStart = true
    this.dfs(startCol, startRow)

    // Assign sectors for checkpoints / minimap
    this.assignSectors()

    // Pick exit cell on the maze edge far from start
    const exitCell = this.pickExitCell(startCol, startRow)
    this.cells[exitCell.row][exitCell.col].isExit = true

    // Pick key cell — random cell that is not start or exit
    const keyCell = this.pickKeyCell(startCol, startRow, exitCell)

    // Pick checkpoint cells — evenly distributed across sectors
    const checkpointCells = this.pickCheckpointCells(startCol, startRow)

    return {
      cols: this.cols,
      rows: this.rows,
      cells: this.cells,
      startCell: { col: startCol, row: startRow },
      exitCell,
      keyCell,
      checkpointCells,
    }
  }

  private dfs(col: number, row: number): void {
    this.cells[row][col].visited = true
    const directions = this.shuffleDirections()

    for (const dir of directions) {
      const { dc, dr } = DIR_OFFSETS[dir]
      const nc = col + dc
      const nr = row + dr

      if (this.inBounds(nc, nr) && !this.cells[nr][nc].visited) {
        // Remove wall between current and neighbor
        this.cells[row][col].walls[dir] = false
        this.cells[nr][nc].walls[OPPOSITE[dir]] = false
        this.dfs(nc, nr)
      }
    }
  }

  private shuffleDirections(): Direction[] {
    const dirs: Direction[] = ['north', 'south', 'east', 'west']
    for (let i = dirs.length - 1; i > 0; i--) {
      const j = Math.floor(secureRandom() * (i + 1))
      ;[dirs[i], dirs[j]] = [dirs[j], dirs[i]]
    }
    return dirs
  }

  private inBounds(col: number, row: number): boolean {
    return col >= 0 && col < this.cols && row >= 0 && row < this.rows
  }

  private assignSectors(): void {
    const sectorCols = 2
    const sectorRows = 2
    const colsPerSector = Math.ceil(this.cols / sectorCols)
    const rowsPerSector = Math.ceil(this.rows / sectorRows)

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const sc = Math.floor(c / colsPerSector)
        const sr = Math.floor(r / rowsPerSector)
        this.cells[r][c].sector = sr * sectorCols + sc
      }
    }
  }

  private pickExitCell(
    startCol: number,
    startRow: number
  ): { col: number; row: number } {
    // Find edge cell furthest from start
    const candidates: { col: number; row: number; dist: number }[] = []

    const addIfEdge = (col: number, row: number) => {
      if (col === 0 || col === this.cols - 1 || row === 0 || row === this.rows - 1) {
        const dist = Math.abs(col - startCol) + Math.abs(row - startRow)
        candidates.push({ col, row, dist })
      }
    }

    for (let c = 0; c < this.cols; c++) {
      addIfEdge(c, 0)
      addIfEdge(c, this.rows - 1)
    }
    for (let r = 1; r < this.rows - 1; r++) {
      addIfEdge(0, r)
      addIfEdge(this.cols - 1, r)
    }

    candidates.sort((a, b) => b.dist - a.dist)

    // Pick from top 5 candidates randomly for variety
    const topN = Math.min(5, candidates.length)
    const idx = Math.floor(secureRandom() * topN)
    return candidates[idx]
  }

  private pickKeyCell(
    startCol: number,
    startRow: number,
    exitCell: { col: number; row: number }
  ): { col: number; row: number } {
    const openCells: { col: number; row: number }[] = []

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (
          (c !== startCol || r !== startRow) &&
          (c !== exitCell.col || r !== exitCell.row)
        ) {
          openCells.push({ col: c, row: r })
        }
      }
    }

    const idx = Math.floor(secureRandom() * openCells.length)
    return openCells[idx]
  }

  private pickCheckpointCells(
    startCol: number,
    startRow: number
  ): { col: number; row: number }[] {
    const result: { col: number; row: number }[] = []
    const usedSectors = new Set<number>()

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cell = this.cells[r][c]
        if (usedSectors.has(cell.sector)) continue
        if (c === startCol && r === startRow) continue

        // Only open corridor cells (not solid wall cells)
        const wallCount = Object.values(cell.walls).filter(Boolean).length
        if (wallCount <= 2) {
          usedSectors.add(cell.sector)
          result.push({ col: c, row: r })
        }

        if (result.length >= CHECKPOINT.COUNT) break
      }
      if (result.length >= CHECKPOINT.COUNT) break
    }

    return result
  }
}
