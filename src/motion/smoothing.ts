// Ease toward the target. smooth 0 = none, near 1 = very slow.
// Scaled by dt so the look does not depend on the frame rate (60 fps = 1/60).
export const easeK = (smooth: number, dt: number) => 1 - Math.pow(smooth, dt * 60)

export const ease = (cur: number, target: number, k: number) => cur + (target - cur) * k

// Keep the old ramp position unless v moved past the rounding boundary by margin.
export const hysteresis = (prev: number, v: number, margin: number) =>
  Math.abs(v - prev) > 0.5 + margin ? Math.round(v) : prev
