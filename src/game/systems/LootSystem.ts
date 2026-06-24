import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useEnemyStore } from '@/stores/useEnemyStore'
import { useGameStore } from '@/stores/useGameStore'
import { LOOT } from '@constants/game.constants'
import { roll, generateUUID, secureRandom } from '@/utils/math.utils'
import type { LootDrop, LootType, Vec3 } from '@/types/game.types'

// ============================================================
// LOOT SYSTEM — Watches for enemy deaths and spawns drops
// ============================================================

export default function LootSystem() {
  const { enemies } = useEnemyStore()
  const { addLootDrop } = useGameStore()
  const processedDeaths = useRef(new Set<string>())

  useFrame(() => {
    enemies.forEach((enemy) => {
      if (enemy.state !== 'dead') return
      if (processedDeaths.current.has(enemy.uuid)) return

      processedDeaths.current.add(enemy.uuid)
      const drop = rollLootDrop(enemy.position)
      if (drop) {
        addLootDrop(drop)
      }
    })
  })

  return null
}

function rollLootDrop(position: Vec3): LootDrop | null {
  const r = secureRandom()
  let type: LootType | null = null

  if (r < LOOT.RARE_WEAPON_CHANCE) {
    type = 'weapon'
  } else if (r < LOOT.RARE_WEAPON_CHANCE + LOOT.ARMOR_CHANCE) {
    type = 'armor'
  } else if (r < LOOT.RARE_WEAPON_CHANCE + LOOT.ARMOR_CHANCE + LOOT.MEDKIT_CHANCE) {
    type = 'medkit'
  } else if (r < LOOT.RARE_WEAPON_CHANCE + LOOT.ARMOR_CHANCE + LOOT.MEDKIT_CHANCE + LOOT.AMMO_CHANCE) {
    type = 'ammo'
  }

  if (!type) return null

  return {
    id: generateUUID(),
    type,
    position: { ...position, y: 0.3 },
    collected: false,
  }
}
