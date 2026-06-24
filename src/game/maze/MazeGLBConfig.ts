// ============================================================
// MAZE GLB CONFIG — Spatial parameters derived from maze.glb
// ============================================================
//
// maze.glb structure:
//   Node 0: "20 cells diameter theta maze.svg"
//     scale: 161x, rotation baked
//     native bounds: ~0.886 x 0.886 → world: ~143 units diameter
//
//   Node 1: "Plane" (floor)
//     scale: -89x (negative = flipped)
//     world floor diameter: ~178 units
//
// This is a CIRCULAR (theta) maze, not a grid maze.
// The maze is centered at world origin (0, 0, 0).
// ============================================================

export const MAZE_GLB = {
  // World-space radius of the outer wall ring
  OUTER_RADIUS: 70,

  // Height of the maze walls (from the asset)
  WALL_HEIGHT: 16.5,  // 161 * 0.104 ≈ 16.5

  // Player spawn — absolute center of the circular maze
  PLAYER_SPAWN: { x: 0, y: 1.8, z: 0 },

  // Eye height offset for first-person camera
  EYE_HEIGHT: 0.8,

  // Exit gate — placed at the edge of the maze
  // These are approximate positions at the border openings
  EXIT_GATE_POSITIONS: [
    { x: 65, y: 0, z: 0 },
    { x: -65, y: 0, z: 0 },
    { x: 0, y: 0, z: 65 },
    { x: 0, y: 0, z: -65 },
  ],

  // How far from center enemies should not spawn
  MIN_ENEMY_SPAWN_RADIUS: 15,
  MAX_ENEMY_SPAWN_RADIUS: 60,

  // Minimap display — circular map
  MINIMAP_SCALE: 1.4,  // pixels per world unit
} as const
