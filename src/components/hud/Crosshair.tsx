// ============================================================
// CROSSHAIR — Dynamic crosshair that expands on movement/shoot
// ============================================================

interface CrosshairProps {
  spread?: number
}

export default function Crosshair({ spread = 0 }: CrosshairProps) {
  const size = 4 + spread * 20
  const gap = 6 + spread * 15

  return (
    <div
      className="pointer-events-none fixed inset-0 flex items-center justify-center"
      id="crosshair"
    >
      <div className="relative" style={{ width: size * 2 + gap * 2, height: size * 2 + gap * 2 }}>
        {/* Center dot */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/80"
          style={{ width: 2, height: 2 }}
        />
        {/* Top */}
        <div
          className="absolute left-1/2 -translate-x-1/2 bg-white/90 rounded-full transition-all duration-75"
          style={{ width: 2, height: size, top: `calc(50% - ${gap + size}px)` }}
        />
        {/* Bottom */}
        <div
          className="absolute left-1/2 -translate-x-1/2 bg-white/90 rounded-full transition-all duration-75"
          style={{ width: 2, height: size, top: `calc(50% + ${gap}px)` }}
        />
        {/* Left */}
        <div
          className="absolute top-1/2 -translate-y-1/2 bg-white/90 rounded-full transition-all duration-75"
          style={{ height: 2, width: size, left: `calc(50% - ${gap + size}px)` }}
        />
        {/* Right */}
        <div
          className="absolute top-1/2 -translate-y-1/2 bg-white/90 rounded-full transition-all duration-75"
          style={{ height: 2, width: size, left: `calc(50% + ${gap}px)` }}
        />
      </div>
    </div>
  )
}
