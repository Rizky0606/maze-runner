import { useGameStore } from '@/stores/useGameStore'
import MainMenu from '@/components/menus/MainMenu'
import GameOverScreen from '@/components/menus/GameOverScreen'
import VictoryScreen from '@/components/menus/VictoryScreen'
import GamePage from '@/pages/GamePage'
import { Suspense } from 'react'

// ============================================================
// APP — Root component, game phase router
// ============================================================

function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-black flex items-center justify-center">
      <div className="text-green-400 font-mono text-lg animate-pulse">
        LOADING MAZE...
      </div>
    </div>
  )
}

export default function App() {
  const { phase } = useGameStore()

  return (
    <div className="w-full h-screen overflow-hidden bg-black">
      {/* Always render game page when playing or paused */}
      {(phase === 'playing' || phase === 'paused') && (
        <Suspense fallback={<LoadingScreen />}>
          <GamePage />
        </Suspense>
      )}

      {/* Menu overlays */}
      {phase === 'main_menu' && <MainMenu />}
      {phase === 'game_over' && <GameOverScreen />}
      {phase === 'victory' && <VictoryScreen />}
    </div>
  )
}
