import { useRef, useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mazeColliders } from './MazeCollider'

// ============================================================
// MAZE GLB — Loads the real maze.glb asset from public/
// ============================================================

interface MazeGLBProps {
  onMeshReady?: (meshes: THREE.Mesh[]) => void
}

// Preload the asset
useGLTF.preload('/maze.glb')

export default function MazeGLB({ onMeshReady }: MazeGLBProps) {
  const { scene } = useGLTF('/maze.glb')
  const groupRef = useRef<THREE.Group>(null)
  const meshesReported = useRef(false)

  useEffect(() => {
    if (!scene || meshesReported.current) return

    // Collect all meshes for collision/BVH
    mazeColliders.length = 0
    const meshes: THREE.Mesh[] = []
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh
        mesh.castShadow = true
        mesh.receiveShadow = true

        // Override very dark materials to make them visible
        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
          mats.forEach((mat) => {
            if (mat instanceof THREE.MeshStandardMaterial) {
              const name = mesh.name.toLowerCase()
              if (name.includes('maze') || name.includes('wall') || name.includes('curve')) {
                // The original asset's wall is pitch black. We override it to a visible stone/slate color
                mat.color.setHex(0x8b9bb4)
                mat.roughness = 0.8
                mat.metalness = 0.1
              } else {
                // For the floor or other pieces
                mat.roughness = Math.max(mat.roughness, 0.6) 
              }
              mat.needsUpdate = true
            }
          })
        }

        // Generate BVH if missing
        if (!mesh.geometry.boundsTree) {
          mesh.geometry.computeBoundsTree()
        }
        mazeColliders.push(mesh)
        meshes.push(mesh)
      }
    })

    meshesReported.current = true
    onMeshReady?.(meshes)
  }, [scene, onMeshReady])

  return (
    <group ref={groupRef}>
      {/* The GLB scene already has scale/rotation baked into node transforms */}
      <primitive object={scene} />
    </group>
  )
}
