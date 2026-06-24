import { create } from 'zustand'
import { MINIMAP } from '@constants/game.constants'

interface MinimapStore {
  exploredCells: Set<string>
  fogOfWar: boolean
  playerCellCol: number
  playerCellRow: number

  // Actions
  exploreCell: (col: number, row: number) => void
  setPlayerCell: (col: number, row: number) => void
  toggleFogOfWar: () => void
  reset: () => void
}

export const useMinimapStore = create<MinimapStore>()((set) => ({
  exploredCells: new Set<string>(),
  fogOfWar: true,
  playerCellCol: Math.floor(MINIMAP.SIZE / 2),
  playerCellRow: Math.floor(MINIMAP.SIZE / 2),

  exploreCell: (col, row) => {
    const key = `${col},${row}`
    set((s) => {
      if (s.exploredCells.has(key)) return s
      const next = new Set(s.exploredCells)
      next.add(key)
      // Also reveal adjacent cells
      ;[-1, 0, 1].forEach((dc) => {
        ;[-1, 0, 1].forEach((dr) => {
          next.add(`${col + dc},${row + dr}`)
        })
      })
      return { exploredCells: next }
    })
  },

  setPlayerCell: (col, row) => set({ playerCellCol: col, playerCellRow: row }),

  toggleFogOfWar: () => set((s) => ({ fogOfWar: !s.fogOfWar })),

  reset: () => set({ exploredCells: new Set(), playerCellCol: 0, playerCellRow: 0 }),
}))
