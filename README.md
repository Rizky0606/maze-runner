# 🎮 Maze Runner: Escape Protocol

A production-ready, first-person 3D survival maze game built in the browser.

---

## 🎯 Game Overview

You wake up in the center of a mysterious maze. To escape, you must:

1. **Explore** the maze
2. **Find the Exit Key** (glowing gold floating item)
3. **Defeat monsters** blocking your path
4. **Collect loot** to survive longer
5. **Unlock the Exit Gate** and escape alive

---

## 🚀 Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 🎮 Controls

| Action | Control |
|--------|---------|
| Move | `W A S D` |
| Look | Mouse |
| Jump | `Space` |
| Sprint | `Left Shift` |
| Interact | `E` |
| Shoot | `Left Mouse Button` |
| Reload | `R` |
| Pause | `Escape` |

---

## 🏗️ Tech Stack

| Technology | Purpose |
|-----------|---------|
| React 19 + TypeScript | UI & Game Logic |
| Vite | Build Tool |
| Three.js + R3F | 3D Rendering |
| Zustand | State Management |
| Framer Motion | Animations |
| Howler.js | Audio |
| Tailwind CSS v3 | Styling |

---

## 🎯 Enemy Types

| Enemy | HP | Damage | Speed |
|-------|----|--------|-------|
| Walker | 50 | 10 | Slow |
| Runner | 30 | 15 | Fast |
| Tank | 150 | 25 | Very Slow |

Enemy AI uses a **Finite State Machine**: Idle → Patrol → Chase → Attack → Dead

---

## 🔧 Adding Audio

Drop `.ogg` files into `public/audio/`. See `AudioManager.ts` for the full sound registry.

---

## 🌐 Build

```bash
npm run build
# Output: dist/
```
