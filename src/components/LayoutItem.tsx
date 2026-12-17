import { useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import type { LayoutBox, LayoutWidgetId } from '../lib/layout'

interface LayoutItemProps {
  id: LayoutWidgetId
  label: string
  box: LayoutBox
  editing: boolean
  positioned: boolean
  onChange: (box: LayoutBox) => void
  children: ReactNode
}

interface PointerOrigin {
  x: number
  y: number
  box: LayoutBox
  mode: 'move' | 'resize'
}

export function LayoutItem({ id, label, box, editing, positioned, onChange, children }: LayoutItemProps) {
  const itemRef = useRef<HTMLDivElement>(null)
  const pointerOriginRef = useRef<PointerOrigin | null>(null)

  const beginPointer = (event: ReactPointerEvent<HTMLDivElement>, mode: PointerOrigin['mode']) => {
    if (!editing) return
    event.preventDefault()
    event.stopPropagation()
    pointerOriginRef.current = { x: event.clientX, y: event.clientY, box, mode }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const movePointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const origin = pointerOriginRef.current
    const workspace = itemRef.current?.closest('.workspace')
    if (!origin || !workspace) return
    const bounds = workspace.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return

    const deltaX = (event.clientX - origin.x) / bounds.width * 100
    const deltaY = (event.clientY - origin.y) / bounds.height * 100
    if (origin.mode === 'move') {
      onChange({
        ...origin.box,
        x: clamp(origin.box.x + deltaX, 0, 100 - origin.box.width),
        y: clamp(origin.box.y + deltaY, 0, 100 - origin.box.height),
      })
    } else {
      onChange({
        ...origin.box,
        width: clamp(origin.box.width + deltaX, 12, 100 - origin.box.x),
        height: clamp(origin.box.height + deltaY, 10, 100 - origin.box.y),
      })
    }
  }

  const endPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointerOriginRef.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  return (
    <div
      ref={itemRef}
      className={`layout-item layout-item--${id}${editing ? ' is-editing' : ''}`}
      style={positioned ? {
        left: `${box.x}%`,
        top: `${box.y}%`,
        width: `${box.width}%`,
        height: `${box.height}%`,
      } : undefined}
    >
      {editing && (
        <div
          className="layout-drag-handle"
          onPointerDown={(event) => beginPointer(event, 'move')}
          onPointerMove={movePointer}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          title={`Drag to move ${label}`}
        >
          <span>{label}</span>
          <span className="layout-drag-help">DRAG TO MOVE</span>
        </div>
      )}
      <div className="layout-item-content">{children}</div>
      {editing && (
        <div
          className="layout-resize-handle"
          role="slider"
          tabIndex={0}
          aria-label={`Resize ${label}`}
          aria-valuemin={12}
          aria-valuemax={100}
          aria-valuenow={Math.round(box.width)}
          aria-valuetext={`${Math.round(box.width)}% wide, ${Math.round(box.height)}% tall`}
          onPointerDown={(event) => beginPointer(event, 'resize')}
          onPointerMove={movePointer}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          onKeyDown={(event) => {
            const step = event.shiftKey ? 5 : 1
            if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
              event.preventDefault()
              onChange({
                ...box,
                width: clamp(box.width + (event.key === 'ArrowRight' ? step : -step), 12, 100 - box.x),
              })
            } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault()
              onChange({
                ...box,
                height: clamp(box.height + (event.key === 'ArrowDown' ? step : -step), 10, 100 - box.y),
              })
            }
          }}
          title={`Drag to resize ${label}`}
        />
      )}
    </div>
  )
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}
