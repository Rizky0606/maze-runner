import { useRef, useImperativeHandle, forwardRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const MAX_PARTICLES = 300

interface Particle {
  active: boolean
  position: THREE.Vector3
  velocity: THREE.Vector3
  life: number
  maxLife: number
}

export interface ImpactParticlesRef {
  spawn: (point: THREE.Vector3, normal: THREE.Vector3) => void
}

const _dummy = new THREE.Object3D()
const _color = new THREE.Color()

// ============================================================
// IMPACT PARTICLES — Renders sparks when bullets hit objects
// ============================================================

export const ImpactParticles = forwardRef<ImpactParticlesRef>((_, ref) => {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  
  // Initialize instance color array on mount
  if (meshRef.current && !meshRef.current.instanceColor) {
    meshRef.current.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX_PARTICLES * 3), 3)
  }

  const particles = useRef<Particle[]>(
    Array.from({ length: MAX_PARTICLES }).map(() => ({
      active: false,
      position: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      life: 0,
      maxLife: 1,
    }))
  )
  const particleIdx = useRef(0)

  useImperativeHandle(ref, () => ({
    spawn: (point: THREE.Vector3, normal: THREE.Vector3) => {
      // Spawn 8-12 particles per impact
      const count = 8 + Math.floor(Math.random() * 5)
      for (let i = 0; i < count; i++) {
        const idx = particleIdx.current
        const p = particles.current[idx]
        p.active = true
        p.position.copy(point)
        p.position.addScaledVector(normal, 0.05) // bump slightly off wall

        // Random velocity spread around normal
        p.velocity.copy(normal).add(
          new THREE.Vector3(
            (Math.random() - 0.5) * 2,
            (Math.random() - 0.5) * 2,
            (Math.random() - 0.5) * 2
          )
        ).normalize().multiplyScalar(2 + Math.random() * 5)

        p.life = 0
        p.maxLife = 0.2 + Math.random() * 0.3

        particleIdx.current = (idx + 1) % MAX_PARTICLES
      }
    }
  }))

  useFrame((_, delta) => {
    if (!meshRef.current) return
    let needsUpdate = false

    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = particles.current[i]
      if (!p.active) {
        // Initialize hidden particles scale to 0
        if (meshRef.current.instanceMatrix.needsUpdate === undefined) {
          _dummy.position.set(0, 0, 0)
          _dummy.scale.set(0, 0, 0)
          _dummy.updateMatrix()
          meshRef.current.setMatrixAt(i, _dummy.matrix)
          needsUpdate = true
        }
        continue
      }

      p.life += delta
      if (p.life >= p.maxLife) {
        p.active = false
        _dummy.position.set(0, 0, 0)
        _dummy.scale.set(0, 0, 0)
        _dummy.updateMatrix()
        meshRef.current.setMatrixAt(i, _dummy.matrix)
        needsUpdate = true
        continue
      }

      // Update physics
      p.velocity.y -= 9.8 * delta // gravity
      p.position.addScaledVector(p.velocity, delta)

      // Scale down over life
      const scale = 1 - (p.life / p.maxLife)

      _dummy.position.copy(p.position)
      _dummy.scale.setScalar(scale * 0.08) // base size
      _dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, _dummy.matrix)
      
      // Color fade: yellow to orange/red
      const t = p.life / p.maxLife
      if (t < 0.5) {
        _color.setHex(0xffffff).lerp(new THREE.Color(0xffaa00), t * 2)
      } else {
        _color.setHex(0xffaa00).lerp(new THREE.Color(0xff2200), (t - 0.5) * 2)
      }
      meshRef.current.setColorAt(i, _color)
      needsUpdate = true
    }

    if (needsUpdate) {
      meshRef.current.instanceMatrix.needsUpdate = true
      if (meshRef.current.instanceColor) {
        meshRef.current.instanceColor.needsUpdate = true
      }
    }
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, MAX_PARTICLES]}>
      <boxGeometry args={[1, 1, 1]} />
      {/* toneMapped={false} makes the color vibrant and immune to dark environments */}
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  )
})
