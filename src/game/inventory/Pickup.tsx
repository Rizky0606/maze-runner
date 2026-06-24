import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { LootDrop } from '@/types/game.types'
import { useGameStore } from '@/stores/useGameStore'
import { usePlayerStore } from '@/stores/usePlayerStore'
import { useInventoryStore } from '@/stores/useInventoryStore'
import { useWeaponStore } from '@/stores/useWeaponStore'
import { LOOT } from '@constants/game.constants'

interface PickupProps {
  drop: LootDrop
}

const PICKUP_RANGE = 1.5

// ============================================================
// PICKUP — World loot pickup component
// ============================================================

export default function Pickup({ drop }: PickupProps) {
  const groupRef = useRef<THREE.Group>(null)
  const time = useRef(0)

  const { collectLoot } = useGameStore()
  const { position: playerPos } = usePlayerStore()
  const { heal, addArmor } = usePlayerStore()
  const { addItem } = useInventoryStore()
  const { addAmmo, activeWeaponId } = useWeaponStore()

  useFrame((_, delta) => {
    if (drop.collected) return
    time.current += delta

    if (groupRef.current) {
      groupRef.current.position.y = drop.position.y + 0.3 + Math.sin(time.current * 2) * 0.1
      groupRef.current.rotation.y = time.current * 1.2
    }

    // Auto-collect when player is close
    const dx = drop.position.x - playerPos.x
    const dz = drop.position.z - playerPos.z
    const dist = Math.sqrt(dx * dx + dz * dz)

    if (dist < PICKUP_RANGE) {
      const collected = collectLoot(drop.id)
      if (!collected) return

      switch (collected.type) {
        case 'medkit':
          heal(LOOT.MEDKIT_HEAL_AMOUNT)
          addItem('medkit', 1)
          break
        case 'armor':
          addArmor(LOOT.ARMOR_RESTORE_AMOUNT)
          addItem('armor_shard', 1)
          break
        case 'ammo':
          addAmmo(activeWeaponId, LOOT.AMMO_AMOUNT)
          addItem('ammo_pack', 1)
          break
        case 'weapon':
          if (collected.weaponId) {
            // Add weapon to inventory
          }
          break
      }
    }
  })

  if (drop.collected) return null

  const color = {
    medkit: '#ff4466',
    armor: '#4488ff',
    ammo: '#ffaa22',
    weapon: '#aa44ff',
  }[drop.type]

  return (
    <group
      ref={groupRef}
      position={[drop.position.x, drop.position.y + 0.3, drop.position.z]}
    >
      <mesh castShadow>
        <boxGeometry args={[0.3, 0.3, 0.3]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.5}
          metalness={0.3}
          roughness={0.3}
        />
      </mesh>
      <pointLight color={color} intensity={1.5} distance={4} decay={2} />
    </group>
  )
}
