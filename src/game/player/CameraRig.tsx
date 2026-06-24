import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { usePlayerStore } from '@/stores/usePlayerStore'
import { useGameStore } from '@/stores/useGameStore'
import { useSettingsStore } from '@/stores/useSettingsStore'
import { useMinimapStore } from '@/stores/useMinimapStore'
import { usePlayerInput } from './usePlayerInput'
import { useHeadBob } from './useHeadBob'
import { useCameraShake } from './useCameraShake'
import { resolveCollision } from '@/game/maze/MazeCollider'
import { PLAYER, CAMERA, MAZE } from '@constants/game.constants'
import { threeToVec3 } from '@/utils/math.utils'

import type { MazeData } from '@/types/game.types'

// ============================================================
// CAMERA RIG — First-person camera controller
// ============================================================

interface CameraRigProps {
  mazeData: MazeData
}

const _forward = new THREE.Vector3()
const _right = new THREE.Vector3()
const _euler = new THREE.Euler(0, 0, 0, 'YXZ')

export default function CameraRig({ mazeData }: CameraRigProps) {
  const { camera } = useThree()
  const { setPosition, setSprinting, setGrounded, isAlive } = usePlayerStore()
  const { phase } = useGameStore()
  const { controls } = useSettingsStore()
  const { setPlayerCell } = useMinimapStore()

  const { inputRef, consumeMouseDelta } = usePlayerInput()
  const { update: updateBob } = useHeadBob()
  const { update: updateShake, addTrauma } = useCameraShake()

  // Calculate start cell world position
  const C = MAZE.CELL_SIZE
  const offsetX = -(mazeData.cols * C) / 2
  const offsetZ = -(mazeData.rows * C) / 2
  const startX = offsetX + mazeData.startCell.col * C + C / 2
  const startZ = offsetZ + mazeData.startCell.row * C + C / 2

  const positionRef = useRef(new THREE.Vector3(startX, PLAYER.SPAWN_Y, startZ))
  const velocityRef = useRef(new THREE.Vector3())
  const yawRef = useRef(0)
  const pitchRef = useRef(0)
  const recoilRef = useRef(0)
  const isGroundedRef = useRef(true)
  const isMountedRef = useRef(true)

  // Expose shake adder to weapon system
  useEffect(() => {
    ;(window as unknown as Record<string, unknown>).__addCameraTrauma = addTrauma
    return () => {
      isMountedRef.current = false
      delete (window as unknown as Record<string, unknown>).__addCameraTrauma
    }
  }, [addTrauma])

  useFrame((_, delta) => {
    if (!isAlive || phase !== 'playing') return

    const input = inputRef.current
    const dt = Math.min(delta, 0.05) // Cap delta to avoid spiral of death

    // --- Mouse Look ---
    const { x: mx, y: my } = consumeMouseDelta()
    const sens = controls.mouseSensitivity
    const invertY = controls.invertY ? 1 : -1

    yawRef.current -= mx * sens
    pitchRef.current += my * sens * invertY
    pitchRef.current = Math.max(-Math.PI / 2.1, Math.min(Math.PI / 2.1, pitchRef.current))

    // Recoil recovery
    recoilRef.current = Math.max(0, recoilRef.current - CAMERA.RECOIL_RECOVERY_SPEED * dt)
    pitchRef.current -= recoilRef.current * dt

    _euler.set(pitchRef.current, yawRef.current, 0)

    // --- Movement ---
    const speed = input.sprint ? PLAYER.SPRINT_SPEED : PLAYER.MOVE_SPEED
    _forward.set(0, 0, -1).applyEuler(new THREE.Euler(0, yawRef.current, 0))
    _right.set(1, 0, 0).applyEuler(new THREE.Euler(0, yawRef.current, 0))

    const moveDir = new THREE.Vector3()
    if (input.forward) moveDir.add(_forward)
    if (input.backward) moveDir.sub(_forward)
    if (input.right) moveDir.add(_right)
    if (input.left) moveDir.sub(_right)
    if (moveDir.length() > 0) moveDir.normalize()

    velocityRef.current.x = moveDir.x * speed
    velocityRef.current.z = moveDir.z * speed

    // Gravity
    if (!isGroundedRef.current) {
      velocityRef.current.y -= 20 * dt
    } else {
      velocityRef.current.y = 0
      if (input.jump) {
        velocityRef.current.y = PLAYER.JUMP_FORCE
        isGroundedRef.current = false
      }
    }

    // Move
    const newPos = positionRef.current.clone().addScaledVector(velocityRef.current, dt)

    // BVH Wall Collision
    resolveCollision(newPos, PLAYER.RADIUS)

    // Simple ground check
    if (newPos.y <= PLAYER.SPAWN_Y) {
      newPos.y = PLAYER.SPAWN_Y
      velocityRef.current.y = 0
      isGroundedRef.current = true
    }

    positionRef.current.copy(newPos)

    // --- Head Bob ---
    const isMoving = moveDir.length() > 0
    const bobOff = updateBob(dt, isMoving, input.sprint)

    // --- Camera Shake ---
    const shakeOff = updateShake(dt)

    // Apply to camera
    camera.position.set(
      newPos.x + bobOff.x + shakeOff.x,
      newPos.y + PLAYER.EYE_HEIGHT + bobOff.y + shakeOff.y,
      newPos.z
    )
    camera.rotation.copy(_euler)

    // Update stores (throttled to avoid too many React renders)
    setSprinting(input.sprint && isMoving)
    setGrounded(isGroundedRef.current)
    setPosition(threeToVec3(newPos))

    // Update minimap — convert world pos to grid centered at (0,0)
    setPlayerCell(
      Math.round(newPos.x / 3.5),
      Math.round(newPos.z / 3.5)
    )
  })

  return null
}
