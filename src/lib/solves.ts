import type { Solve } from '../types'

export function formatTime(milliseconds: number | null): string {
  if (milliseconds === null) return '--'
  if (!Number.isFinite(milliseconds)) return 'DNF'
  const centiseconds = Math.max(0, Math.floor(milliseconds / 10))
  const totalSeconds = Math.floor(centiseconds / 100)
  const hundredths = String(centiseconds % 100).padStart(2, '0')
  const seconds = totalSeconds % 60
  const minutes = Math.floor(totalSeconds / 60)
  return minutes > 0
    ? `${minutes}:${String(seconds).padStart(2, '0')}.${hundredths}`
    : `${seconds}.${hundredths}`
}

export function getEffectiveTime(solve: Solve): number | null {
  if (solve.penalty === 'dnf') return null
  return solve.timeMs + (solve.penalty === 'plus2' ? 2000 : 0)
}

export function getPersonalBest(solves: Solve[]): number | null {
  const times = solves
    .map(getEffectiveTime)
    .filter((time): time is number => time !== null)
  return times.length ? times.reduce((best, time) => Math.min(best, time)) : null
}

export function getAverage(solves: Solve[], count: 5 | 12): number | null {
  if (solves.length < count) return null
  const orderedTimes = solves.slice(0, count).map(getEffectiveTime).sort((a, b) => {
    if (a === null) return 1
    if (b === null) return -1
    return a - b
  })
  const countedTimes = orderedTimes.slice(1, -1)
  if (countedTimes.some((time) => time === null)) return null
  const validTimes = countedTimes.filter((time): time is number => time !== null)
  return validTimes.reduce((total, time) => total + time, 0) / (count - 2)
}
