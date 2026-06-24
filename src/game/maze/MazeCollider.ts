import * as THREE from 'three'
import { computeBoundsTree, disposeBoundsTree, acceleratedRaycast } from 'three-mesh-bvh'

// Extend THREE objects with BVH capabilities
;(THREE.BufferGeometry.prototype as any).computeBoundsTree = computeBoundsTree
;(THREE.BufferGeometry.prototype as any).disposeBoundsTree = disposeBoundsTree
;(THREE.Mesh.prototype as any).raycast = acceleratedRaycast

export const mazeColliders: THREE.Mesh[] = []

export function resolveCollision(worldPos: THREE.Vector3, radius: number) {
  if (mazeColliders.length === 0) return

  for (const mesh of mazeColliders) {
    if (!mesh.geometry.boundsTree) continue

    // Convert player world sphere to mesh local space
    const invMat = new THREE.Matrix4().copy(mesh.matrixWorld).invert()
    const localPos = worldPos.clone().applyMatrix4(invMat)

    // Extract scale to adjust radius
    const scale = new THREE.Vector3().setFromMatrixColumn(mesh.matrixWorld, 0).length()
    const localRadius = radius / scale

    const localSphere = new THREE.Sphere(localPos, localRadius)

    mesh.geometry.boundsTree.shapecast({
      intersectsBounds: (box) => box.intersectsSphere(localSphere),
      intersectsTriangle: (tri) => {
        const closestPoint = new THREE.Vector3()
        tri.closestPointToPoint(localPos, closestPoint)

        const distSq = closestPoint.distanceToSquared(localPos)
        if (distSq < localRadius * localRadius) {
          const dist = Math.sqrt(distSq)
          if (dist === 0) return

          const depth = localRadius - dist
          const direction = new THREE.Vector3().subVectors(localPos, closestPoint).divideScalar(dist)

          // Push local sphere out of the triangle
          localPos.addScaledVector(direction, depth)
          localSphere.center.copy(localPos)
        }
      }
    })

    // Convert corrected local position back to world space
    worldPos.copy(localPos.applyMatrix4(mesh.matrixWorld))
  }
}

export function isSpaceClear(worldPos: THREE.Vector3, radius: number): boolean {
  if (mazeColliders.length === 0) return true

  for (const mesh of mazeColliders) {
    if (!mesh.geometry.boundsTree) continue

    const invMat = new THREE.Matrix4().copy(mesh.matrixWorld).invert()
    const localPos = worldPos.clone().applyMatrix4(invMat)
    const scale = new THREE.Vector3().setFromMatrixColumn(mesh.matrixWorld, 0).length()
    const localRadius = radius / scale

    const localSphere = new THREE.Sphere(localPos, localRadius)

    const hit = mesh.geometry.boundsTree.shapecast({
      intersectsBounds: (box) => box.intersectsSphere(localSphere),
      intersectsTriangle: (tri) => {
        const closestPoint = new THREE.Vector3()
        tri.closestPointToPoint(localPos, closestPoint)
        return closestPoint.distanceToSquared(localPos) < localRadius * localRadius
      }
    })

    if (hit) return false // space is occupied by wall/mesh
  }

  return true // clear space
}
