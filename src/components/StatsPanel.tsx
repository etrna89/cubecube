import { Activity, Trophy } from 'lucide-react'
import { formatTime } from '../lib/solves'

interface StatsPanelProps {
  ao5: number | null
  ao12: number | null
  personalBest: number | null
}

export function StatsPanel({ ao5, ao12, personalBest }: StatsPanelProps) {
  return (
    <section className="stats-strip" aria-label="Session statistics">
      <div className="stat-item">
        <span className="stat-label"><Activity size={13} /> CURRENT AO5</span>
        <strong className={ao5 === null ? 'stat-empty' : ''}>{formatTime(ao5)}</strong>
      </div>
      <span className="stats-separator" />
      <div className="stat-item">
        <span className="stat-label"><Activity size={13} /> CURRENT AO12</span>
        <strong className={ao12 === null ? 'stat-empty' : ''}>{formatTime(ao12)}</strong>
      </div>
      <span className="stats-separator" />
      <div className="stat-item">
        <span className="stat-label"><Trophy size={13} /> SESSION PB</span>
        <strong className={personalBest === null ? 'stat-empty' : 'stat-pb'}>
          {formatTime(personalBest)}
        </strong>
      </div>
    </section>
  )
}
