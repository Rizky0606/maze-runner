import type { WeaponDef, WeaponId } from '@/types/game.types'
import { WEAPONS } from '@constants/game.constants'

// ============================================================
// WEAPON BASE — Abstract definition for all weapons
// ============================================================

export abstract class WeaponBase {
  abstract readonly def: WeaponDef

  canFire(lastFireTime: number): boolean {
    return performance.now() / 1000 - lastFireTime >= this.def.fireRate
  }

  getRecoilAmount(): number {
    return this.def.recoil
  }

  getSpread(): number {
    return this.def.spread
  }
}

export class PistolWeapon extends WeaponBase {
  readonly def: WeaponDef = {
    id: 'pistol' as WeaponId,
    name: WEAPONS.PISTOL.name,
    damage: WEAPONS.PISTOL.damage,
    fireRate: WEAPONS.PISTOL.fireRate,
    magazineSize: WEAPONS.PISTOL.magazineSize,
    maxAmmo: WEAPONS.PISTOL.maxAmmo,
    reloadTime: WEAPONS.PISTOL.reloadTime,
    range: WEAPONS.PISTOL.range,
    recoil: WEAPONS.PISTOL.recoil,
    spread: WEAPONS.PISTOL.spread,
  }
}

export class RifleWeapon extends WeaponBase {
  readonly def: WeaponDef = {
    id: 'rifle' as WeaponId,
    name: WEAPONS.RIFLE.name,
    damage: WEAPONS.RIFLE.damage,
    fireRate: WEAPONS.RIFLE.fireRate,
    magazineSize: WEAPONS.RIFLE.magazineSize,
    maxAmmo: WEAPONS.RIFLE.maxAmmo,
    reloadTime: WEAPONS.RIFLE.reloadTime,
    range: WEAPONS.RIFLE.range,
    recoil: WEAPONS.RIFLE.recoil,
    spread: WEAPONS.RIFLE.spread,
  }
}

export class ShotgunWeapon extends WeaponBase {
  readonly def: WeaponDef = {
    id: 'shotgun' as WeaponId,
    name: WEAPONS.SHOTGUN.name,
    damage: WEAPONS.SHOTGUN.damage,
    fireRate: WEAPONS.SHOTGUN.fireRate,
    magazineSize: WEAPONS.SHOTGUN.magazineSize,
    maxAmmo: WEAPONS.SHOTGUN.maxAmmo,
    reloadTime: WEAPONS.SHOTGUN.reloadTime,
    range: WEAPONS.SHOTGUN.range,
    recoil: WEAPONS.SHOTGUN.recoil,
    spread: WEAPONS.SHOTGUN.spread,
    pellets: WEAPONS.SHOTGUN.pellets,
  }
}

export const WEAPON_INSTANCES: Record<string, WeaponBase> = {
  pistol: new PistolWeapon(),
  rifle: new RifleWeapon(),
  shotgun: new ShotgunWeapon(),
}
