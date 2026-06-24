import type { ItemDef, ItemId } from '@/types/game.types'

// ============================================================
// ITEM DEFINITIONS — All items in the game
// ============================================================

export const ITEM_DEFINITIONS: Record<ItemId, ItemDef> = {
  medkit: {
    id: 'medkit',
    name: 'Medkit',
    category: 'consumable',
    description: 'Restores 30 HP',
    icon: '🩺',
    stackable: true,
    maxStack: 5,
  },
  armor_shard: {
    id: 'armor_shard',
    name: 'Armor Shard',
    category: 'armor',
    description: 'Restores 25 Armor',
    icon: '🛡️',
    stackable: true,
    maxStack: 5,
  },
  ammo_pack: {
    id: 'ammo_pack',
    name: 'Ammo Pack',
    category: 'ammo',
    description: 'Restores 15 rounds',
    icon: '🔫',
    stackable: true,
    maxStack: 10,
  },
  exit_key: {
    id: 'exit_key',
    name: 'Exit Key',
    category: 'quest',
    description: 'Unlocks the exit gate',
    icon: '🗝️',
    stackable: false,
    maxStack: 1,
  },
  rifle: {
    id: 'rifle',
    name: 'Assault Rifle',
    category: 'weapon',
    description: 'Full-auto rifle, 15 damage',
    icon: '🔫',
    stackable: false,
    maxStack: 1,
  },
  shotgun: {
    id: 'shotgun',
    name: 'Shotgun',
    category: 'weapon',
    description: '8 pellets, devastating at close range',
    icon: '🔫',
    stackable: false,
    maxStack: 1,
  },
}
