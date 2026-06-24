import * as THREE from 'three'

// ============================================================
// MATH UTILITIES
// ============================================================

export function generateUUID(): string {
  return crypto.randomUUID()
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function lerpAngle(a: number, b: number, t: number): number {
  const diff = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI
  return a + diff * t
}

export function randomInRange(min: number, max: number): number {
  const arr = new Uint32Array(1)
  crypto.getRandomValues(arr)
  return min + (arr[0] / 0xffffffff) * (max - min)
}

export function randomInt(min: number, max: number): number {
  return Math.floor(randomInRange(min, max + 1))
}

export function secureRandom(): number {
  const arr = new Uint32Array(1)
  crypto.getRandomValues(arr)
  return arr[0] / 0xffffffff
}

export function distance2D(ax: number, az: number, bx: number, bz: number): number {
  return Math.sqrt((ax - bx) ** 2 + (az - bz) ** 2)
}

export function distance3D(a: THREE.Vector3, b: THREE.Vector3): number {
  return a.distanceTo(b)
}

export function vec3ToThree(v: { x: number; y: number; z: number }): THREE.Vector3 {
  return new THREE.Vector3(v.x, v.y, v.z)
}

export function threeToVec3(v: THREE.Vector3): { x: number; y: number; z: number } {
  return { x: v.x, y: v.y, z: v.z }
}

export function degToRad(degrees: number): number {
  return (degrees * Math.PI) / 180
}

export function radToDeg(radians: number): number {
  return (radians * 180) / Math.PI
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

export function roll(chance: number): boolean {
  return secureRandom() < chance
}
