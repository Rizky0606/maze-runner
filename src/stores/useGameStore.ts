import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import type { GamePhase, Objective, LootDrop, Checkpoint } from '@/types/game.types'

interface GameStore {
  phase: GamePhase
  score: number
  secretsFound: number
  isExitUnlocked: boolean
  hasExitKey: boolean
  objectives: Objective[]
  lootDrops: LootDrop[]
  checkpoints: Checkpoint[]
  lastCheckpointId: string | null
  startTime: number

  // Actions
  setPhase: (phase: GamePhase) => void
  unlockExit: () => void
  pickupExitKey: () => void
  addScore: (amount: number) => void
  completeObjective: (id: string) => void
  updateObjectiveProgress: (id: string, progress: number) => void
  addLootDrop: (drop: LootDrop) => void
  collectLoot: (id: string) => LootDrop | null
  addCheckpoint: (cp: Checkpoint) => void
  activateCheckpoint: (id: string) => void
  findSecret: () => void
  reset: () => void
}

const defaultObjectives: Objective[] = [
  {
    id: 'find_key',
    title: 'Find the Exit Key',
    description: 'Search the maze for the exit key',
    isMain: true,
    isCompleted: false,
  },
  {
    id: 'unlock_gate',
    title: 'Unlock the Exit Gate',
    description: 'Use the exit key to unlock the gate',
    isMain: true,
    isCompleted: false,
  },
  {
    id: 'escape',
    title: 'Escape the Maze',
    description: 'Reach the exit gate and escape alive',
    isMain: true,
    isCompleted: false,
  },
  {
    id: 'kill_enemies',
    title: 'Eliminate Threats',
    description: 'Kill enemies to clear the path',
    isMain: false,
    isCompleted: false,
    progress: 0,
    target: 10,
  },
]

export const useGameStore = create<GameStore>()(
  subscribeWithSelector((set, get) => ({
    phase: 'main_menu',
    score: 0,
    secretsFound: 0,
    isExitUnlocked: false,
    hasExitKey: false,
    objectives: [...defaultObjectives],
    lootDrops: [],
    checkpoints: [],
    lastCheckpointId: null,
    startTime: 0,

    setPhase: (phase) => {
      set({ phase })
      if (phase === 'playing' && get().startTime === 0) {
        set({ startTime: Date.now() })
      }
    },

    unlockExit: () => {
      set({ isExitUnlocked: true })
      get().completeObjective('unlock_gate')
    },

    pickupExitKey: () => {
      set({ hasExitKey: true })
      get().completeObjective('find_key')
    },

    addScore: (amount) => set((s) => ({ score: s.score + amount })),

    completeObjective: (id) => {
      set((s) => ({
        objectives: s.objectives.map((o) =>
          o.id === id ? { ...o, isCompleted: true } : o
        ),
      }))
    },

    updateObjectiveProgress: (id, progress) => {
      set((s) => ({
        objectives: s.objectives.map((o) =>
          o.id === id
            ? { ...o, progress, isCompleted: o.target ? progress >= o.target : o.isCompleted }
            : o
        ),
      }))
    },

    addLootDrop: (drop) => {
      set((s) => ({ lootDrops: [...s.lootDrops, drop] }))
    },

    collectLoot: (id) => {
      const drop = get().lootDrops.find((d) => d.id === id && !d.collected)
      if (!drop) return null
      set((s) => ({
        lootDrops: s.lootDrops.map((d) =>
          d.id === id ? { ...d, collected: true } : d
        ),
      }))
      return drop
    },

    addCheckpoint: (cp) => {
      set((s) => ({ checkpoints: [...s.checkpoints, cp] }))
    },

    activateCheckpoint: (id) => {
      set((s) => ({
        checkpoints: s.checkpoints.map((cp) =>
          cp.id === id ? { ...cp, isActivated: true } : cp
        ),
        lastCheckpointId: id,
      }))
    },

    findSecret: () => {
      set((s) => ({ secretsFound: s.secretsFound + 1 }))
    },

    reset: () =>
      set({
        phase: 'main_menu',
        score: 0,
        secretsFound: 0,
        isExitUnlocked: false,
        hasExitKey: false,
        objectives: [...defaultObjectives],
        lootDrops: [],
        checkpoints: [],
        lastCheckpointId: null,
        startTime: 0,
      }),
  }))
)
