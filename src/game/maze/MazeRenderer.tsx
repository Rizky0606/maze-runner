import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { MAZE } from '@constants/game.constants'
import type { MazeData } from '@/types/game.types'
import { mazeColliders } from './MazeCollider'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

interface MazeRendererProps {
  mazeData: MazeData
  onMeshReady?: (meshes: THREE.Mesh[]) => void
}

// ============================================================
// MAZE RENDERER — Renders walls using InstancedMesh for performance
// ============================================================

export default function MazeRenderer({ mazeData, onMeshReady }: MazeRendererProps) {
  const wallMeshRef = useRef<THREE.InstancedMesh>(null)
  const floorRef = useRef<THREE.Mesh>(null)

  const { wallMatrices, totalWidth, totalDepth } = useMemo(() => {
    const matrices: THREE.Matrix4[] = []
    const dummy = new THREE.Object3D()
    const C = MAZE.CELL_SIZE
    const H = MAZE.WALL_HEIGHT
    const T = MAZE.WALL_THICKNESS

    const offsetX = -(mazeData.cols * C) / 2
    const offsetZ = -(mazeData.rows * C) / 2

    for (let r = 0; r < mazeData.rows; r++) {
      for (let c = 0; c < mazeData.cols; c++) {
        const cell = mazeData.cells[r][c]
        const cx = offsetX + c * C + C / 2
        const cz = offsetZ + r * C + C / 2

        // North wall (top edge)
        if (cell.walls.north) {
          dummy.position.set(cx, H / 2, offsetZ + r * C)
          dummy.scale.set(C, H, T)
          dummy.updateMatrix()
          matrices.push(dummy.matrix.clone())
        }

        // West wall (left edge)
        if (cell.walls.west) {
          dummy.position.set(offsetX + c * C, H / 2, cz)
          dummy.scale.set(T, H, C)
          dummy.updateMatrix()
          matrices.push(dummy.matrix.clone())
        }
      }
    }

    // South border
    {
      const r = mazeData.rows
      for (let c = 0; c < mazeData.cols; c++) {
        dummy.position.set(offsetX + c * C + C / 2, H / 2, offsetZ + r * C)
        dummy.scale.set(C, H, T)
        dummy.updateMatrix()
        matrices.push(dummy.matrix.clone())
      }
    }

    // East border
    {
      const colX = offsetX + mazeData.cols * C
      for (let r = 0; r < mazeData.rows; r++) {
        dummy.position.set(colX, H / 2, offsetZ + r * C + C / 2)
        dummy.scale.set(T, H, C)
        dummy.updateMatrix()
        matrices.push(dummy.matrix.clone())
      }
    }

    return {
      wallMatrices: matrices,
      totalWidth: mazeData.cols * C,
      totalDepth: mazeData.rows * C,
    }
  }, [mazeData])

  // Build physical colliders for raycasting and player collision
  useEffect(() => {
    mazeColliders.length = 0
    
    // Instead of 900 individual meshes, we merge them into ONE giant geometry
    // This makes BVH shapecast O(log N) instead of O(N) and stops the framerate drops!
    const geometries: THREE.BufferGeometry[] = []
    const boxGeom = new THREE.BoxGeometry(1, 1, 1)

    wallMatrices.forEach(matrix => {
      const g = boxGeom.clone()
      g.applyMatrix4(matrix)
      geometries.push(g)
    })

    const mergedGeom = mergeGeometries(geometries)
    mergedGeom.computeBoundsTree()

    const mat = new THREE.MeshBasicMaterial()
    const mergedMesh = new THREE.Mesh(mergedGeom, mat)
    mergedMesh.updateMatrixWorld()

    mazeColliders.push(mergedMesh)
    onMeshReady?.(mazeColliders)

    return () => {
      mazeColliders.length = 0
      mergedGeom.dispose()
      mat.dispose()
      boxGeom.dispose()
    }
  }, [wallMatrices, onMeshReady])


  // Apply instanced matrices once
  useEffect(() => {
    const mesh = wallMeshRef.current
    if (!mesh) return
    wallMatrices.forEach((m, i) => {
      mesh.setMatrixAt(i, m)
    })
    mesh.instanceMatrix.needsUpdate = true
  }, [wallMatrices])

  const wallGeom = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])
  const wallMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#3a3a5a', // Brighter base color
    emissive: '#0a0a14', // Subtle glow so it's never completely black
    roughness: 0.8,
    metalness: 0.2,
  }), [])

  return (
    <group name="maze">
      {/* Walls */}
      <instancedMesh
        ref={wallMeshRef}
        args={[wallGeom, wallMat, wallMatrices.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      />

      {/* Floor */}
      <mesh
        ref={floorRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[totalWidth + 4, totalDepth + 4]} />
        <meshStandardMaterial color="#0d0d1a" roughness={1} metalness={0} />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, MAZE.WALL_HEIGHT, 0]}>
        <planeGeometry args={[totalWidth + 4, totalDepth + 4]} />
        <meshStandardMaterial
          color="#0a0a14"
          roughness={1}
          metalness={0}
          side={THREE.FrontSide} // Fixed side so it's visible from below
        />
      </mesh>
    </group>
  )
}
