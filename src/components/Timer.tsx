import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { formatTime } from '../lib/solves'

type TimerPhase = 'idle' | 'holding' | 'ready' | 'running'

interface TimerProps {
  onSolve: (timeMs: number) => void
  onRunningChange: (running: boolean) => void
  disabled: boolean
}

export function Timer({ onSolve, onRunningChange, disabled }: TimerProps) {
  const [phase, setPhase] = useState<TimerPhase>('idle')
  const [elapsed, setElapsed] = useState(0)
  const phaseRef = useRef<TimerPhase>('idle')
  const holdTimeoutRef = useRef<number | undefined>(undefined)
  const startTimeRef = useRef(0)
  const onSolveRef = useRef(onSolve)
  const onRunningChangeRef = useRef(onRunningChange)
  const disabledRef = useRef(disabled)

  useEffect(() => {
    onSolveRef.current = onSolve
    onRunningChangeRef.current = onRunningChange
    disabledRef.current = disabled
  }, [disabled, onRunningChange, onSolve])

  const transition = useCallback((nextPhase: TimerPhase) => {
    const wasRunning = phaseRef.current === 'running'
    phaseRef.current = nextPhase
    setPhase(nextPhase)
    if (wasRunning !== (nextPhase === 'running')) {
      onRunningChangeRef.current(nextPhase === 'running')
    }
  }, [])

  const clearHoldTimeout = useCallback(() => {
    if (holdTimeoutRef.current !== undefined) {
      window.clearTimeout(holdTimeoutRef.current)
      holdTimeoutRef.current = undefined
    }
  }, [])

  useEffect(() => {
    if (!disabled) return
    clearHoldTimeout()
    if (phaseRef.current === 'holding' || phaseRef.current === 'ready') transition('idle')
  }, [clearHoldTimeout, disabled, transition])

  const beginHold = useCallback(() => {
    if (disabledRef.current || phaseRef.current !== 'idle') return
    transition('holding')
    holdTimeoutRef.current = window.setTimeout(() => {
      if (phaseRef.current === 'holding') transition('ready')
    }, 300)
  }, [transition])

  const releaseHold = useCallback(() => {
    clearHoldTimeout()
    if (phaseRef.current === 'ready') {
      startTimeRef.current = performance.now()
      setElapsed(0)
      transition('running')
    } else if (phaseRef.current === 'holding') {
      transition('idle')
    }
  }, [clearHoldTimeout, transition])

  const cancelHold = useCallback(() => {
    clearHoldTimeout()
    if (phaseRef.current === 'holding' || phaseRef.current === 'ready') transition('idle')
  }, [clearHoldTimeout, transition])

  const stopTimer = useCallback(() => {
    if (phaseRef.current !== 'running') return
    const duration = Math.round(performance.now() - startTimeRef.current)
    setElapsed(duration)
    transition('idle')
    onSolveRef.current(duration)
  }, [transition])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (phaseRef.current === 'running') {
        event.preventDefault()
        stopTimer()
        return
      }
      if (disabledRef.current || event.code !== 'Space' || event.repeat) return
      const target = event.target
      if (target instanceof HTMLElement && target.matches('input, textarea, select, button, [contenteditable="true"]')) {
        return
      }
      event.preventDefault()
      beginHold()
    }

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code !== 'Space') return
      event.preventDefault()
      releaseHold()
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [beginHold, releaseHold, stopTimer])

  useEffect(() => {
    if (phase !== 'running') return
    let animationFrame = 0
    const update = () => {
      setElapsed(performance.now() - startTimeRef.current)
      animationFrame = window.requestAnimationFrame(update)
    }
    animationFrame = window.requestAnimationFrame(update)
    return () => window.cancelAnimationFrame(animationFrame)
  }, [phase])

  useEffect(() => () => clearHoldTimeout(), [clearHoldTimeout])

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (phaseRef.current === 'running') {
      stopTimer()
      return
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    beginHold()
  }

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    releaseHold()
  }

  return (
    <div
      className={`timer-face phase-${phase}`}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={cancelHold}
      aria-label={`Timer ${formatTime(elapsed)}`}
      aria-live={phase === 'running' ? 'off' : 'polite'}
    >
      <div className="timer-readout" aria-hidden="true">
        {formatTime(elapsed)}
      </div>
      {phase !== 'running' && (
        <div className="timer-status">
          {phase === 'idle' && 'READY WHEN YOU ARE'}
          {phase === 'holding' && 'HOLD…'}
          {phase === 'ready' && 'RELEASE TO START'}
        </div>
      )}
      {phase === 'running' && <span className="timer-running-dot" />}
    </div>
  )
}
