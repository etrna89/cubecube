export const layoutWidgetIds = ['scramble', 'stats', 'timer', 'solves'] as const
export type LayoutWidgetId = (typeof layoutWidgetIds)[number]

export interface LayoutBox {
  x: number
  y: number
  width: number
  height: number
}

export type Layout = Record<LayoutWidgetId, LayoutBox>

export const defaultLayout: Layout = {
  scramble: { x: 0, y: 0, width: 70, height: 24 },
  stats: { x: 0, y: 25, width: 70, height: 13 },
  timer: { x: 0, y: 40, width: 70, height: 55 },
  solves: { x: 74, y: 0, width: 26, height: 96 },
}

const LAYOUT_KEY = 'cubecube.layout'

function isLayoutBox(value: unknown): value is LayoutBox {
  if (!value || typeof value !== 'object') return false
  const box = value as Partial<LayoutBox>
  return (
    typeof box.x === 'number' &&
    Number.isFinite(box.x) &&
    typeof box.y === 'number' &&
    Number.isFinite(box.y) &&
    typeof box.width === 'number' &&
    Number.isFinite(box.width) &&
    typeof box.height === 'number' &&
    Number.isFinite(box.height)
  )
}

export function readLayout(): Layout {
  try {
    const stored = localStorage.getItem(LAYOUT_KEY)
    if (!stored) return defaultLayout
    const parsed: unknown = JSON.parse(stored)
    if (!parsed || typeof parsed !== 'object') throw new Error('Saved layout has an invalid format.')
    const saved = parsed as Record<string, unknown>
    const layout = { ...defaultLayout }
    for (const id of layoutWidgetIds) {
      if (id in saved && isLayoutBox(saved[id])) {
        const box = saved[id]
        const x = clamp(box.x, 0, 88)
        const y = clamp(box.y, 0, 90)
        layout[id] = {
          x,
          y,
          width: clamp(box.width, 12, 100 - x),
          height: clamp(box.height, 10, 100 - y),
        }
      }
    }
    return layout
  } catch (error) {
    console.error('Unable to read saved layout.', error)
    return defaultLayout
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function saveLayout(layout: Layout) {
  try {
    localStorage.setItem(LAYOUT_KEY, JSON.stringify(layout))
  } catch (error) {
    console.error('Unable to save layout.', error)
  }
}
