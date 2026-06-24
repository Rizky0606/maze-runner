// ============================================================
// GAME CONSTANTS — All tunable game values in one place
// ============================================================

export const GAME_VERSION = '1.0.0'

// ------------------------------------------------------------
// Maze
// ------------------------------------------------------------
export const MAZE = {
  COLS: 21,          // Must be odd
  ROWS: 21,          // Must be odd
  CELL_SIZE: 4,      // World units per cell
  WALL_HEIGHT: 4,
  WALL_THICKNESS: 0.3,
} as const

// ------------------------------------------------------------
// Player
// ------------------------------------------------------------
export const PLAYER = {
  SPAWN_X: 0,
  SPAWN_Y: 1.8,
  SPAWN_Z: 0,
  MAX_HP: 100,
  MAX_ARMOR: 100,
  MOVE_SPEED: 5,
  SPRINT_SPEED: 8,
  JUMP_FORCE: 5,
  HEIGHT: 1.8,
  RADIUS: 0.4,
  ARMOR_DAMAGE_REDUCTION: 0.5,
  INTERACT_RANGE: 2.5,
  EYE_HEIGHT: 0.8,
} as const

// ------------------------------------------------------------
// Camera
// ------------------------------------------------------------
export const CAMERA = {
  FOV: 75,
  NEAR: 0.05,
  FAR: 150,
  HEAD_BOB_SPEED: 10,
  HEAD_BOB_AMOUNT: 0.04,
  MOUSE_SENSITIVITY: 0.002,
  RECOIL_RECOVERY_SPEED: 8,
  SHAKE_DECAY: 5,
} as const

// ------------------------------------------------------------
// Weapons
// ------------------------------------------------------------
export const WEAPONS = {
  PISTOL: {
    id: 'pistol',
    name: 'Pistol',
    damage: 20,
    fireRate: 0.3,
    magazineSize: 10,
    maxAmmo: 30,
    reloadTime: 2,
    range: 100,
    recoil: 0.03,
    spread: 0.02,
  },
  RIFLE: {
    id: 'rifle',
    name: 'Assault Rifle',
    damage: 15,
    fireRate: 0.1,
    magazineSize: 30,
    maxAmmo: 90,
    reloadTime: 2.5,
    range: 150,
    recoil: 0.015,
    spread: 0.03,
  },
  SHOTGUN: {
    id: 'shotgun',
    name: 'Shotgun',
    damage: 15,
    fireRate: 0.8,
    magazineSize: 6,
    maxAmmo: 24,
    reloadTime: 3,
    range: 30,
    recoil: 0.12,
    spread: 0.15,
    pellets: 8,
  },
} as const

// ------------------------------------------------------------
// Enemies
// ------------------------------------------------------------
export const ENEMIES = {
  WALKER: {
    id: 'walker',
    name: 'Walker',
    hp: 50,
    damage: 10,
    speed: 1.5,
    attackRange: 1.5,
    attackCooldown: 1.5,
    detectionRange: 15,
    visionAngle: 120,
    hearingRadius: 20,
    xpValue: 10,
    color: '#4a7c59',
  },
  RUNNER: {
    id: 'runner',
    name: 'Runner',
    hp: 30,
    damage: 15,
    speed: 4,
    attackRange: 1.2,
    attackCooldown: 0.8,
    detectionRange: 20,
    visionAngle: 120,
    hearingRadius: 25,
    xpValue: 15,
    color: '#7c4a4a',
  },
  TANK: {
    id: 'tank',
    name: 'Tank',
    hp: 150,
    damage: 25,
    speed: 1,
    attackRange: 2,
    attackCooldown: 2,
    detectionRange: 12,
    visionAngle: 90,
    hearingRadius: 15,
    xpValue: 30,
    color: '#4a4a7c',
  },
} as const

// ------------------------------------------------------------
// Spawn Manager
// ------------------------------------------------------------
export const SPAWN = {
  MIN_DISTANCE_FROM_PLAYER: 15,
  MAX_ACTIVE_ENEMIES: 20,
  BASE_SPAWN_INTERVAL: 8,       // seconds
  INITIAL_SPAWN_COUNT: 5,
} as const

// ------------------------------------------------------------
// Difficulty Scaling
// ------------------------------------------------------------
export const DIFFICULTY = {
  SCALE_INTERVAL: 120,          // seconds between difficulty bumps
  HP_SCALE_FACTOR: 0.1,
  DAMAGE_SCALE_FACTOR: 0.1,
  SPAWN_RATE_SCALE_FACTOR: 0.1,
  MAX_DIFFICULTY_LEVEL: 10,
} as const

// ------------------------------------------------------------
// Loot Drop Chances (0–1)
// ------------------------------------------------------------
export const LOOT = {
  AMMO_CHANCE: 0.6,
  MEDKIT_CHANCE: 0.2,
  ARMOR_CHANCE: 0.1,
  RARE_WEAPON_CHANCE: 0.05,
  NO_DROP_CHANCE: 0.05,
  MEDKIT_HEAL_AMOUNT: 30,
  ARMOR_RESTORE_AMOUNT: 25,
  AMMO_AMOUNT: 15,
} as const

// ------------------------------------------------------------
// Lighting
// ------------------------------------------------------------
export const LIGHTING = {
  AMBIENT_INTENSITY: 0.5,
  DIRECTIONAL_INTENSITY: 0.8,
  EXIT_GATE_INTENSITY: 3,
  CHECKPOINT_INTENSITY: 1.5,
} as const

// ------------------------------------------------------------
// Post Processing
// ------------------------------------------------------------
export const POST_PROCESSING = {
  BLOOM_INTENSITY: 1.2,
  BLOOM_THRESHOLD: 0.8,
  VIGNETTE_OFFSET: 0.5,
  VIGNETTE_DARKNESS: 0.6,
  DOF_FOCUS_DISTANCE: 10,
  DOF_FOCAL_LENGTH: 0.05,
} as const

// ------------------------------------------------------------
// Audio
// ------------------------------------------------------------
export const AUDIO = {
  MASTER_VOLUME: 0.8,
  MUSIC_VOLUME: 0.4,
  SFX_VOLUME: 0.8,
  FOOTSTEP_INTERVAL: 0.4,      // seconds between steps
} as const

// ------------------------------------------------------------
// Minimap
// ------------------------------------------------------------
export const MINIMAP = {
  SIZE: 160,
  CELL_PX: 4,                   // px per maze cell on minimap
  PLAYER_DOT_SIZE: 6,
} as const

// ------------------------------------------------------------
// Checkpoint
// ------------------------------------------------------------
export const CHECKPOINT = {
  RADIUS: 3,
  COUNT: 4,
} as const
