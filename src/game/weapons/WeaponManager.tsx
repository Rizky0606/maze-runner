import { useEffect, useRef, useCallback } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useWeaponStore } from '@/stores/useWeaponStore'
import { usePlayerStore } from '@/stores/usePlayerStore'
import { useEnemyStore } from '@/stores/useEnemyStore'
import { useGameStore } from '@/stores/useGameStore'
import { performRaycast } from './Raycast'
import { KEYS } from '@constants/keys.constants'
import { WEAPONS } from '@constants/game.constants'
import MuzzleFlash from './MuzzleFlash'
import { ImpactParticles, type ImpactParticlesRef } from './ImpactParticles'

// ============================================================
// WEAPON MANAGER — Handles shooting, reloading, and weapon logic
// ============================================================

export default function WeaponManager() {
  const { camera, scene } = useThree()
  const { activeWeaponId, weapons, shoot, startReload, finishReload, setReloadProgress, isReloading } =
    useWeaponStore()
  const { recordShot } = usePlayerStore()
  const { damageEnemy, damageMultiplier } = useEnemyStore()
  const { addScore, phase } = useGameStore()

  const isFiring = useRef(false)
  const reloadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const flashRef = useRef(false)
  const reloadElapsed = useRef(0)
  const isReloadingRef = useRef(false)
  const impactsRef = useRef<ImpactParticlesRef>(null)

  const handleShoot = useCallback(() => {
    if (phase !== 'playing') return
    const weapon = weapons[activeWeaponId]
    if (!weapon) return

    const fired = shoot()
    if (!fired) {
      if (weapon.currentMag === 0) startReload()
      return
    }

    flashRef.current = true
    setTimeout(() => { flashRef.current = false }, 80)

    // Camera recoil via window bridge
    const addTrauma = (window as unknown as Record<string, unknown>).__addCameraTrauma as
      | ((v: number) => void)
      | undefined
    addTrauma?.(0.1)

    const def = WEAPONS[activeWeaponId.toUpperCase() as keyof typeof WEAPONS] as
      (typeof WEAPONS)[keyof typeof WEAPONS]
    const pellets = ('pellets' in def ? def.pellets : 1) as number

    let hitAny = false
    for (let i = 0; i < pellets; i++) {
      const hit = performRaycast(camera, scene, def.spread)
      if (hit) {
        if (hit.enemyId) {
          hitAny = true
          const damage = Math.round((def.damage / pellets) * damageMultiplier)
          damageEnemy(hit.enemyId, damage)
          addScore(damage)
        }
        // Spawn impact particles at hit location
        impactsRef.current?.spawn(hit.point, hit.normal)
      }
    }

    recordShot(hitAny)
  }, [activeWeaponId, weapons, shoot, camera, scene, phase, damageEnemy, recordShot, addScore, startReload, damageMultiplier])

  // Reload timer — triggered when isReloading changes to true
  useEffect(() => {
    if (!isReloading) {
      isReloadingRef.current = false
      reloadElapsed.current = 0
      return
    }
    if (isReloadingRef.current) return // already processing this reload
    isReloadingRef.current = true
    reloadElapsed.current = 0

    const def = WEAPONS[activeWeaponId.toUpperCase() as keyof typeof WEAPONS] as
      (typeof WEAPONS)[keyof typeof WEAPONS]
    if (!def) return

    reloadTimerRef.current = setTimeout(() => {
      finishReload()
      isReloadingRef.current = false
    }, def.reloadTime * 1000)

    return () => {
      if (reloadTimerRef.current) clearTimeout(reloadTimerRef.current)
    }
  }, [isReloading, activeWeaponId, finishReload])

  // Reload keyboard shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === KEYS.RELOAD) startReload()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [startReload])

  // Mouse shoot listener
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (e.button !== 0) return
      isFiring.current = true
      handleShoot()
    }
    const onUp = (e: MouseEvent) => {
      if (e.button !== 0) return
      isFiring.current = false
    }
    window.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
    }
  }, [handleShoot])

  useFrame((_, delta) => {
    if (phase !== 'playing') return

    // Reload progress
    if (isReloading) {
      const def = WEAPONS[activeWeaponId.toUpperCase() as keyof typeof WEAPONS] as
        (typeof WEAPONS)[keyof typeof WEAPONS]
      if (def) {
        reloadElapsed.current += delta
        setReloadProgress(Math.min(1, reloadElapsed.current / def.reloadTime))
      }
    }
  })

  return (
    <>
      <MuzzleFlash visible={flashRef.current} />
      <ImpactParticles ref={impactsRef} />
    </>
  )
}
