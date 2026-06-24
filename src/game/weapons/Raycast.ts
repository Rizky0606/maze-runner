import * as THREE from 'three'
import type { RaycastHit } from '@/types/game.types'

// ============================================================
// RAYCASTER — Weapon hit detection via Three.js raycasting
// ============================================================

const _raycaster = new THREE.Raycaster()
_raycaster.far = 150

export function performRaycast(
  camera: THREE.Camera,
  scene: THREE.Scene,
  spread: number = 0
): RaycastHit | null {
  const origin = camera.position.clone()
  const direction = new THREE.Vector3(0, 0, -1)
    .applyQuaternion(camera.quaternion)

  // Apply spread
  if (spread > 0) {
    direction.x += (Math.random() - 0.5) * spread
    direction.y += (Math.random() - 0.5) * spread
    direction.z += (Math.random() - 0.5) * spread
    direction.normalize()
  }

  _raycaster.set(origin, direction)

  const intersects = _raycaster.intersectObjects(scene.children, true)

  if (intersects.length === 0) return null

  const hit = intersects[0]
  if (!hit.face) return null

  // Try to extract enemy ID from object userData
  let obj: THREE.Object3D | null = hit.object
  let enemyId: string | undefined

  while (obj) {
    if (obj.userData.enemyId) {
      enemyId = obj.userData.enemyId as string
      break
    }
    obj = obj.parent
  }

  return {
    point: hit.point,
    normal: hit.face.normal.clone().transformDirection(hit.object.matrixWorld),
    distance: hit.distance,
    object: hit.object,
    enemyId,
  }
}
