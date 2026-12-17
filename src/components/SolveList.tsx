import { useState } from 'react'
import { ChevronDown, ChevronUp, Clock3, MoreHorizontal, Trash2, Trophy } from 'lucide-react'
import { formatTime, getEffectiveTime } from '../lib/solves'
import type { Penalty, Solve } from '../types'

interface SolveListProps {
  solves: Solve[]
  personalBest: number | null
  onPenaltyChange: (id: string, penalty: Penalty) => void
  onDelete: (id: string) => void
  onClear: () => void
}

export function SolveList({ solves, personalBest, onPenaltyChange, onDelete, onClear }: SolveListProps) {
  const [openMenu, setOpenMenu] = useState<string | null>(null)

  return (
    <div className="solve-list-panel">
      <div className="solve-list-heading">
        <div>
          <div className="section-eyebrow"><Clock3 size={13} /> SESSION</div>
          <h2>Solves <span>{solves.length}</span></h2>
        </div>
        {solves.length > 0 && (
          <button type="button" className="text-button clear-button" onClick={onClear}>
            Clear
          </button>
        )}
      </div>

      <div className="solve-list" role="list" aria-label="Session solves">
        {solves.length === 0 ? (
          <div className="empty-solves">
            <span className="empty-cube"><Clock3 size={21} /></span>
            <strong>No solves yet</strong>
            <span>Your times will show up here.</span>
          </div>
        ) : (
          solves.map((solve, index) => {
            const effectiveTime = getEffectiveTime(solve)
            const menuOpen = openMenu === solve.id
            return (
              <article className={`solve-row${menuOpen ? ' menu-is-open' : ''}`} key={solve.id} role="listitem">
                <span className="solve-index">{String(solves.length - index).padStart(2, '0')}</span>
                <div className="solve-time-block">
                  <strong className={solve.penalty === 'dnf' ? 'solve-dnf' : ''}>
                    {solve.penalty === 'dnf' ? 'DNF' : formatTime(effectiveTime)}
                  </strong>
                  {solve.penalty === 'plus2' && <span className="penalty-tag">+2</span>}
                  {index === 0 && <span className="latest-tag">LATEST</span>}
                </div>
                <div className="solve-menu-wrap">
                  <button
                    type="button"
                    className="solve-menu-trigger"
                    aria-label={`Options for solve ${solves.length - index}`}
                    aria-expanded={menuOpen}
                    onClick={() => setOpenMenu(menuOpen ? null : solve.id)}
                  >
                    <MoreHorizontal size={17} />
                  </button>
                  {menuOpen && (
                    <div className="solve-menu">
                      <button
                        type="button"
                        onClick={() => {
                          onPenaltyChange(solve.id, solve.penalty === 'plus2' ? 'none' : 'plus2')
                          setOpenMenu(null)
                        }}
                      >
                        <span className="menu-penalty">{solve.penalty === 'plus2' ? '−2' : '+2'}</span>
                        {solve.penalty === 'plus2' ? 'Remove +2' : 'Add +2 penalty'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onPenaltyChange(solve.id, solve.penalty === 'dnf' ? 'none' : 'dnf')
                          setOpenMenu(null)
                        }}
                      >
                        <span className="menu-penalty dnf-mark">!</span>
                        {solve.penalty === 'dnf' ? 'Remove DNF' : 'Mark as DNF'}
                      </button>
                      <button
                        type="button"
                        className="delete-option"
                        onClick={() => {
                          onDelete(solve.id)
                          setOpenMenu(null)
                        }}
                      >
                        <Trash2 size={14} /> Delete solve
                      </button>
                    </div>
                  )}
                </div>
              </article>
            )
          })
        )}
      </div>

      {solves.length > 0 && (
        <div className="session-summary">
          <span><Trophy size={13} /> SESSION PB</span>
          <strong>{formatTime(personalBest)}</strong>
          <span className="summary-spacer" />
          <span className="solve-count">{solves.length} {solves.length === 1 ? 'solve' : 'solves'}</span>
        </div>
      )}

      <div className="list-scroll-hint" aria-hidden="true">
        <ChevronDown size={13} /> SCROLL FOR HISTORY <ChevronUp size={13} />
      </div>
    </div>
  )
}
