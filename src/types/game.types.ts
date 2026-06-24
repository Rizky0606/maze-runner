import * as THREE from 'three'

// ============================================================
// SHARED GAME TYPES
// ============================================================

// ------------------------------------------------------------
// Core
// ------------------------------------------------------------
export type Vec3 = { x: number; y: number; z: number }
export type GamePhase = 'main_menu' | 'playing' | 'paused' | 'game_over' | 'victory' | 'loading'

// ------------------------------------------------------------
// Player
// ------------------------------------------------------------
export interface PlayerState {
  hp: number
  maxHp: number
  armor: number
  maxArmor: number
  isAlive: boolean
  isSprinting: boolean
  isGrounded: boolean
  position: Vec3
  kills: number
  accuracy: number
  shotsFired: number
  shotsHit: number
  survivalTime: number
}

// ------------------------------------------------------------
// Weapons
// ------------------------------------------------------------
export type WeaponId = 'pistol' | 'rifle' | 'shotgun' | 'smg' | 'sniper' | 'rocket_launcher'

export interface WeaponDef {
  id: WeaponId
  name: string
  damage: number
  fireRate: number
  magazineSize: number
  maxAmmo: number
  reloadTime: number
  range: number
  recoil: number
  spread: number
  pellets?: number
}

export interface WeaponState {
  id: WeaponId
  currentMag: number
  reserveAmmo: number
  isReloading: boolean
  lastFireTime: number
}

// ------------------------------------------------------------
// Inventory
// ------------------------------------------------------------
export type ItemId = 'medkit' | 'armor_shard' | 'ammo_pack' | 'exit_key' | 'rifle' | 'shotgun'
export type ItemCategory = 'consumable' | 'ammo' | 'weapon' | 'quest' | 'armor'

export interface ItemDef {
  id: ItemId
  name: string
  category: ItemCategory
  description: string
  icon: string
  stackable: boolean
  maxStack: number
}

export interface InventoryItem {
  id: ItemId
  quantity: number
}

// ------------------------------------------------------------
// Enemies
// ------------------------------------------------------------
export type EnemyType = 'walker' | 'runner' | 'tank'
export type EnemyState = 'idle' | 'patrol' | 'investigate' | 'chase' | 'attack' | 'dead'

export interface EnemyDef {
  id: EnemyType
  name: string
  hp: number
  damage: number
  speed: number
  attackRange: number
  attackCooldown: number
  detectionRange: number
  visionAngle: number
  hearingRadius: number
  xpValue: number
  color: string
}

export interface EnemyInstance {
  uuid: string
  type: EnemyType
  hp: number
  maxHp: number
  state: EnemyState
  position: Vec3
  rotation: number
  lastAttackTime: number
  patrolTarget: Vec3 | null
  alertLevel: number
}

// ------------------------------------------------------------
// Maze
// ------------------------------------------------------------
export interface MazeCell {
  col: number
  row: number
  walls: { north: boolean; south: boolean; east: boolean; west: boolean }
  visited: boolean
  isStart: boolean
  isExit: boolean
  sector: number
}

export interface MazeData {
  cols: number
  rows: number
  cells: MazeCell[][]
  startCell: { col: number; row: number }
  exitCell: { col: number; row: number }
  keyCell: { col: number; row: number }
  checkpointCells: { col: number; row: number }[]
}

// ------------------------------------------------------------
// Objectives
// ------------------------------------------------------------
export type ObjectiveId = 'find_key' | 'unlock_gate' | 'escape' | 'kill_enemies' | 'find_loot' | 'reach_checkpoint'

export interface Objective {
  id: ObjectiveId
  title: string
  description: string
  isMain: boolean
  isCompleted: boolean
  progress?: number
  target?: number
}

// ------------------------------------------------------------
// Checkpoints
// ------------------------------------------------------------
export interface Checkpoint {
  id: string
  position: Vec3
  isActivated: boolean
  sectorIndex: number
}

// ------------------------------------------------------------
// Loot
// ------------------------------------------------------------
export type LootType = 'ammo' | 'medkit' | 'armor' | 'weapon'

export interface LootDrop {
  id: string
  type: LootType
  position: Vec3
  collected: boolean
  weaponId?: WeaponId
}

// ------------------------------------------------------------
// Save Data
// ------------------------------------------------------------
export interface SaveData {
  version: string
  timestamp: number
  playerHp: number
  playerArmor: number
  playerPosition: Vec3
  currentWeaponId: WeaponId
  weaponStates: WeaponState[]
  inventory: InventoryItem[]
  objectives: Objective[]
  hasExitKey: boolean
  isExitUnlocked: boolean
  kills: number
  survivalTime: number
  difficultyLevel: number
  checkpointId: string | null
  exploredCells: string[]
}

// ------------------------------------------------------------
// Settings
// ------------------------------------------------------------
export interface GraphicsSettings {
  shadowsEnabled: boolean
  postProcessingEnabled: boolean
  fogEnabled: boolean
  quality: 'low' | 'medium' | 'high'
}

export interface AudioSettings {
  masterVolume: number
  musicVolume: number
  sfxVolume: number
}

export interface ControlSettings {
  mouseSensitivity: number
  invertY: boolean
  keyBindings: Record<string, string>
}

export interface GameSettings {
  graphics: GraphicsSettings
  audio: AudioSettings
  controls: ControlSettings
}

// ------------------------------------------------------------
// Minimap
// ------------------------------------------------------------
export interface MinimapState {
  exploredCells: Set<string>
  fogOfWar: boolean
}

// ------------------------------------------------------------
// Raycasting
// ------------------------------------------------------------
export interface RaycastHit {
  point: THREE.Vector3
  normal: THREE.Vector3
  distance: number
  object: THREE.Object3D
  enemyId?: string
}
