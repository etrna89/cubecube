import { Eye, EyeOff, RefreshCw, Shuffle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getScrambleImage } from '../lib/scrambles'
import type { EventId } from '../types'

interface ScrambleDisplayProps {
  event: EventId
  scramble: string
  error: string
  onNewScramble: () => void
}

const eventLabels: Record<EventId, string> = {
  '222': '2×2×2',
  '333': '3×3×3',
  '444': '4×4×4',
}

export function ScrambleDisplay({ event, scramble, error, onNewScramble }: ScrambleDisplayProps) {
  const [previewKey, setPreviewKey] = useState('')
  const [renderedImage, setRenderedImage] = useState<{ key: string; url: string } | null>(null)
  const [renderError, setRenderError] = useState<{ key: string; message: string } | null>(null)
  const imageKey = `${event}:${scramble}`
  const showImage = previewKey === imageKey
  const imageUrl = renderedImage?.key === imageKey ? renderedImage.url : ''
  const imageError = renderError?.key === imageKey ? renderError.message : ''

  useEffect(() => {
    if (!scramble) return

    let active = true
    let objectUrl = ''
    getScrambleImage(scramble, event).then(
      (svg) => {
        if (!active) return
        objectUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
        setRenderedImage({ key: imageKey, url: objectUrl })
      },
      (reason: unknown) => {
        if (!active) return
        console.error('Unable to render the scramble diagram.', reason)
        setRenderError({ key: imageKey, message: 'Could not render the scramble diagram.' })
      },
    )

    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [event, imageKey, scramble])

  return (
    <section className={`scramble-card${showImage ? ' has-preview' : ''}`} aria-label="Current scramble">
      <div className="scramble-heading">
        <div className="section-eyebrow"><Shuffle size={13} /> CURRENT SCRAMBLE</div>
        <span className="scramble-event">{eventLabels[event]}</span>
      </div>
      <p className={`scramble-text${!scramble ? ' is-loading' : ''}`} aria-live="polite">
        {error || scramble || 'Generating scramble…'}
      </p>
      <div className="scramble-actions">
        <button className="new-scramble-button" type="button" onClick={onNewScramble}>
          <RefreshCw size={13} /> New scramble
        </button>
        {scramble && (
          <button
            className="new-scramble-button scramble-preview-toggle"
            type="button"
            onClick={() => setPreviewKey((current) => current === imageKey ? '' : imageKey)}
            aria-expanded={showImage}
          >
            {showImage ? <EyeOff size={13} /> : <Eye size={13} />}
            {showImage ? 'Hide cube' : 'Show cube'}
          </button>
        )}
      </div>
      {showImage && (
        <figure className="scramble-preview" aria-label={`${eventLabels[event]} scramble diagram`}>
          {imageUrl ? (
            <img src={imageUrl} alt={`Cube diagram for scramble: ${scramble}`} />
          ) : (
            <span>{imageError || 'Rendering cube…'}</span>
          )}
        </figure>
      )}
    </section>
  )
}
