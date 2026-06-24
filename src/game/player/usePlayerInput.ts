import { useEffect, useRef } from 'react'
import { KEYS } from '@constants/keys.constants'

export interface InputState {
  forward: boolean
  backward: boolean
  left: boolean
  right: boolean
  jump: boolean
  sprint: boolean
  interact: boolean
  reload: boolean
  shoot: boolean
  pause: boolean
  mouseX: number
  mouseY: number
}

const createInitialInput = (): InputState => ({
  forward: false,
  backward: false,
  left: false,
  right: false,
  jump: false,
  sprint: false,
  interact: false,
  reload: false,
  shoot: false,
  pause: false,
  mouseX: 0,
  mouseY: 0,
})

// ============================================================
// PLAYER INPUT HOOK — Captures keyboard + mouse input
// ============================================================

export function usePlayerInput() {
  const inputRef = useRef<InputState>(createInitialInput())

  useEffect(() => {
    const input = inputRef.current

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return
      switch (e.code) {
        case KEYS.FORWARD:    input.forward = true; break
        case KEYS.BACKWARD:   input.backward = true; break
        case KEYS.LEFT:       input.left = true; break
        case KEYS.RIGHT:      input.right = true; break
        case KEYS.JUMP:       input.jump = true; break
        case KEYS.SPRINT:     input.sprint = true; break
        case KEYS.INTERACT:   input.interact = true; break
        case KEYS.RELOAD:     input.reload = true; break
        case KEYS.PAUSE:      input.pause = true; break
      }
    }

    const onKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case KEYS.FORWARD:    input.forward = false; break
        case KEYS.BACKWARD:   input.backward = false; break
        case KEYS.LEFT:       input.left = false; break
        case KEYS.RIGHT:      input.right = false; break
        case KEYS.JUMP:       input.jump = false; break
        case KEYS.SPRINT:     input.sprint = false; break
        case KEYS.INTERACT:   input.interact = false; break
        case KEYS.RELOAD:     input.reload = false; break
        case KEYS.PAUSE:      input.pause = false; break
      }
    }

    const onMouseMove = (e: MouseEvent) => {
      // Must accumulate delta, otherwise rapid mouse events in a single frame overwrite each other
      input.mouseX += e.movementX
      input.mouseY += e.movementY
    }

    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 0) input.shoot = true
    }

    const onMouseUp = (e: MouseEvent) => {
      if (e.button === 0) input.shoot = false
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mouseup', onMouseUp)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mouseup', onMouseUp)
    }
  }, [])

  // Reset mouse delta each frame (called from game loop)
  const consumeMouseDelta = (): { x: number; y: number } => {
    const dx = inputRef.current.mouseX
    const dy = inputRef.current.mouseY
    inputRef.current.mouseX = 0
    inputRef.current.mouseY = 0
    return { x: dx, y: dy }
  }

  return { inputRef, consumeMouseDelta }
}
