import { useCallback, useEffect, useMemo, useState, type Dispatch, type SetStateAction } from 'react'
import { Check, LayoutDashboard, Moon, Settings2, Sun, Timer as TimerIcon, Zap } from 'lucide-react'
import { DiscordSettings, type DiscordPreferences } from './components/DiscordSettings'
import { ScrambleDisplay } from './components/ScrambleDisplay'
import { SolveList } from './components/SolveList'
import { StatsPanel } from './components/StatsPanel'
import { Timer } from './components/Timer'
import { formatTime, getAverage, getPersonalBest } from './lib/solves'
import {
  defaultLayout,
  readLayout,
  readLayoutCustomized,
  saveLayout,
  type Layout,
  type LayoutBox,
  type LayoutWidgetId,
} from './lib/layout'
import { LayoutItem } from './components/LayoutItem'
import type { AccentColor, ThemeMode } from './components/DiscordSettings'
import { getScramble } from './lib/scrambles'
import type { EventId, Penalty, Solve } from './types'
import './App.css'

const SOLVES_KEY = 'cubecube.solves'
const SETTINGS_KEY = 'cubecube.discord'
const THEME_KEY = 'cubecube.theme'
const ACCENT_KEY = 'cubecube.accent'

const defaultPreferences: DiscordPreferences = { webhookUrl: '', autoSend: false }

function readTheme(): ThemeMode {
  try {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'
  } catch (error) {
    console.error('Unable to read saved color theme.', error)
    return 'dark'
  }
}

function readAccent(): AccentColor {
  try {
    const accent = localStorage.getItem(ACCENT_KEY)
    return accent === 'violet' || accent === 'blue' || accent === 'rose' ? accent : 'lime'
  } catch (error) {
    console.error('Unable to read saved accent color.', error)
    return 'lime'
  }
}

function isSolve(value: unknown): value is Solve {
  if (!value || typeof value !== 'object') return false
  const solve = value as Partial<Solve>
  return (
    typeof solve.id === 'string' &&
    typeof solve.timeMs === 'number' &&
    Number.isFinite(solve.timeMs) &&
    typeof solve.scramble === 'string' &&
    typeof solve.event === 'string' &&
    (solve.penalty === 'none' || solve.penalty === 'plus2' || solve.penalty === 'dnf') &&
    typeof solve.createdAt === 'number'
  )
}

function readSolves(): Solve[] {
  try {
    const stored = localStorage.getItem(SOLVES_KEY)
    if (!stored) return []
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) throw new Error('Solve history is not an array.')
    return parsed.filter(isSolve)
  } catch (error) {
    console.error('Unable to read saved solve history.', error)
    return []
  }
}

function readPreferences(): DiscordPreferences {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY)
    if (!stored) return defaultPreferences
    const parsed: unknown = JSON.parse(stored)
    if (
      parsed &&
      typeof parsed === 'object' &&
      'webhookUrl' in parsed &&
      typeof parsed.webhookUrl === 'string' &&
      'autoSend' in parsed &&
      typeof parsed.autoSend === 'boolean'
    ) {
      return { webhookUrl: parsed.webhookUrl, autoSend: parsed.autoSend }
    }
    throw new Error('Discord preferences have an invalid format.')
  } catch (error) {
    console.error('Unable to read saved Discord preferences.', error)
    return defaultPreferences
  }
}

function App() {
  const [solves, setSolves] = useState<Solve[]>(readSolves)
  const [event, setEvent] = useState<EventId>('333')
  const [scramble, setScramble] = useState('')
  const [scrambleError, setScrambleError] = useState('')
  const [refreshScramble, setRefreshScramble] = useState(0)
  const [preferences, setPreferences] = useState(readPreferences)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [timerRunning, setTimerRunning] = useState(false)
  const [theme, setTheme] = useState<ThemeMode>(readTheme)
  const [accent, setAccent] = useState<AccentColor>(readAccent)
  const [initialLayout] = useState(readLayout)
  const [layout, setLayout] = useState(initialLayout)
  const [layoutCustomized, setLayoutCustomized] = useState(() => readLayoutCustomized(initialLayout))
  const [layoutEditing, setLayoutEditing] = useState(false)
  const [toast, setToast] = useState('')

  const eventSolves = useMemo(() => solves.filter((solve) => solve.event === event), [event, solves])
  const personalBest = useMemo(() => getPersonalBest(eventSolves), [eventSolves])
  const currentAo5 = useMemo(() => getAverage(eventSolves, 5), [eventSolves])
  const currentAo12 = useMemo(() => getAverage(eventSolves, 12), [eventSolves])

  useEffect(() => {
    let active = true
    getScramble(event).then(
      (nextScramble) => {
        if (active) {
          setScramble(nextScramble)
          setScrambleError('')
        }
      },
      (error: unknown) => {
        if (active) {
          console.error('Unable to generate a scramble.', error)
          setScrambleError('Could not generate a scramble. Try again.')
        }
      },
    )
    return () => {
      active = false
    }
  }, [event, refreshScramble])

  useEffect(() => {
    try {
      localStorage.setItem(SOLVES_KEY, JSON.stringify(solves))
    } catch (error) {
      console.error('Unable to save solve history.', error)
    }
  }, [solves])

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(preferences))
    } catch (error) {
      console.error('Unable to save Discord preferences.', error)
    }
  }, [preferences])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch (error) {
      console.error('Unable to save color theme preference.', error)
    }
  }, [theme])

  useEffect(() => {
    document.documentElement.dataset.accent = accent
    try {
      localStorage.setItem(ACCENT_KEY, accent)
    } catch (error) {
      console.error('Unable to save accent color preference.', error)
    }
  }, [accent])

  useEffect(() => {
    saveLayout(layout, layoutCustomized)
  }, [layout, layoutCustomized])

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(''), 4000)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const handleSolve = useCallback(
    (timeMs: number) => {
      const newSolve: Solve = {
        id: crypto.randomUUID(),
        timeMs,
        scramble,
        event,
        penalty: 'none',
        createdAt: Date.now(),
      }
      const eventPb = getPersonalBest(eventSolves)
      const isNewPb = eventPb === null || timeMs < eventPb
      const nextSolves = [newSolve, ...solves]
      setSolves(nextSolves)
      setScramble('')
      setScrambleError('')
      setRefreshScramble((value) => value + 1)

      if (preferences.autoSend && preferences.webhookUrl.trim()) {
        void sendSolveToDiscord(
          preferences.webhookUrl,
          newSolve,
          isNewPb,
          nextSolves.filter((solve) => solve.event === event),
        ).catch(
          (error: unknown) => {
            console.error('Unable to send solve to Discord.', error)
            setToast(error instanceof Error ? error.message : 'Could not send this solve to Discord.')
          },
        )
      }
    },
    [event, eventSolves, preferences, scramble, solves],
  )

  const updatePenalty = (id: string, penalty: Penalty) => {
    setSolves((current) =>
      current.map((solve) => (solve.id === id ? { ...solve, penalty } : solve)),
    )
  }

  const deleteSolve = (id: string) => {
    setSolves((current) => current.filter((solve) => solve.id !== id))
  }

  const clearSession = () => {
    if (!solves.length) return
    if (window.confirm('Clear all saved solves from this device?')) setSolves([])
  }

  return (
    <div className={`app-shell${timerRunning ? ' is-running' : ''}${layoutEditing ? ' is-layout-editing' : ''}`}>
      <header className="topbar">
        <a className="brand" href="/" aria-label="Cube Time home">
          <span className="brand-mark"><TimerIcon size={18} strokeWidth={2.2} /></span>
          <span className="brand-name">cube<span>time</span></span>
        </a>
        <div className="topbar-center">
          <span className="live-dot" />
          <span>SESSION IN PROGRESS</span>
        </div>
        <div className="topbar-actions">
          <div className="event-select-wrap">
            <label className="sr-only" htmlFor="event-select">Puzzle event</label>
            <select
              id="event-select"
              className="event-select"
              value={event}
              onChange={(selection) => {
                setScramble('')
                setScrambleError('')
                setEvent(selection.target.value as EventId)
              }}
            >
              <option value="222">2 × 2 × 2</option>
              <option value="333">3 × 3 × 3</option>
              <option value="444">4 × 4 × 4</option>
            </select>
          </div>
          <button
            type="button"
            className="icon-button theme-toggle"
            onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button
            type="button"
            className="icon-button settings-trigger"
            onClick={() => setSettingsOpen(true)}
            aria-label="Open settings"
          >
            <Settings2 size={18} />
          </button>
        </div>
      </header>

      <main className={`workspace${layoutEditing || layoutCustomized ? ' workspace--custom-layout' : ''}`}>
        <section className="practice-area">
          <LayoutItem id="scramble" label="Scramble" box={layout.scramble} editing={layoutEditing} positioned={layoutEditing || layoutCustomized} onChange={(box) => updateLayout(setLayout, setLayoutCustomized, 'scramble', box)}>
            <ScrambleDisplay
              event={event}
              scramble={scramble}
              error={scrambleError}
              onNewScramble={() => {
                setScramble('')
                setScrambleError('')
                setRefreshScramble((value) => value + 1)
              }}
            />
          </LayoutItem>

          <LayoutItem id="stats" label="Stats" box={layout.stats} editing={layoutEditing} positioned={layoutEditing || layoutCustomized} onChange={(box) => updateLayout(setLayout, setLayoutCustomized, 'stats', box)}>
            <StatsPanel ao5={currentAo5} ao12={currentAo12} personalBest={personalBest} />
          </LayoutItem>

          <LayoutItem id="timer" label="Timer" box={layout.timer} editing={layoutEditing} positioned={layoutEditing || layoutCustomized} onChange={(box) => updateLayout(setLayout, setLayoutCustomized, 'timer', box)}>
            <div className="timer-module">
              <Timer onSolve={handleSolve} onRunningChange={setTimerRunning} disabled={settingsOpen || layoutEditing} />
              <div className="keyboard-hint">
                <span className="keycap">SPACE</span>
                <span>hold to get ready <span className="hint-divider">·</span> release to start</span>
                <Zap size={13} className="hint-zap" />
              </div>
            </div>
          </LayoutItem>
        </section>

        <LayoutItem id="solves" label="Solves" box={layout.solves} editing={layoutEditing} positioned={layoutEditing || layoutCustomized} onChange={(box) => updateLayout(setLayout, setLayoutCustomized, 'solves', box)}>
          <aside className="session-panel">
            <SolveList
              solves={solves}
              personalBest={personalBest}
              onPenaltyChange={updatePenalty}
              onDelete={deleteSolve}
              onClear={clearSession}
            />
          </aside>
        </LayoutItem>

        {layoutEditing && (
          <div className="layout-editor-toolbar" role="toolbar" aria-label="Layout editor">
            <div className="layout-toolbar-copy">
              <LayoutDashboard size={16} />
              <span><strong>Layout editor</strong><small>Drag panels to move · resize from the corner</small></span>
            </div>
            <button
              type="button"
              className="layout-toolbar-reset"
              onClick={() => {
                setLayout(defaultLayout)
                setLayoutCustomized(false)
              }}
            >
              Reset layout
            </button>
            <button
              type="button"
              className="save-button"
              onClick={() => {
                saveLayout(layout, layoutCustomized)
                setLayoutEditing(false)
              }}
            >
              <Check size={14} /> Done
            </button>
          </div>
        )}
      </main>

      <footer className="app-footer">
        <span>MADE FOR THE NEXT PB</span>
        <span className="footer-divider" />
        <span>ALL TIMES ARE LOCAL</span>
        <span className="footer-spacer" />
        <span className="footer-brand">CUBETIME <span>·</span> v1.0</span>
      </footer>

      {settingsOpen && (
        <DiscordSettings
          preferences={preferences}
          theme={theme}
          accent={accent}
          onThemeChange={setTheme}
          onAccentChange={setAccent}
          onSave={(nextPreferences) => {
            setPreferences(nextPreferences)
            setSettingsOpen(false)
          }}
          onStartLayoutEditor={() => {
            setSettingsOpen(false)
            setLayoutEditing(true)
          }}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {toast && <div className="toast-message" role="status">{toast}</div>}
    </div>
  )
}

function updateLayout(
  setLayout: Dispatch<SetStateAction<Layout>>,
  setLayoutCustomized: Dispatch<SetStateAction<boolean>>,
  id: LayoutWidgetId,
  box: LayoutBox,
) {
  setLayout((current) => ({ ...current, [id]: box }))
  setLayoutCustomized(true)
}

async function sendSolveToDiscord(
  webhookUrl: string,
  solve: Solve,
  isNewPb: boolean,
  solves: Solve[],
) {
  let url: URL
  try {
    url = new URL(webhookUrl)
  } catch {
    throw new Error('Check the Discord webhook URL in settings.')
  }

  if (
    url.protocol !== 'https:' ||
    !['discord.com', 'discordapp.com'].includes(url.hostname) ||
    !url.pathname.startsWith('/api/webhooks/')
  ) {
    throw new Error('That does not look like a Discord webhook URL.')
  }

  const ao5 = getAverage(solves, 5)
  const ao12 = getAverage(solves, 12)
  const eventName = solve.event === '222' ? '2x2' : solve.event === '333' ? '3x3' : '4x4'
  const response = await fetch(url.toString(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      embeds: [
        {
          title: isNewPb ? 'New personal best!' : 'Solve complete',
          color: isNewPb ? 0xb9f66a : 0x7d8bff,
          fields: [
            { name: 'Time', value: `${formatTime(solve.timeMs)}${isNewPb ? ' · PB' : ''}`, inline: true },
            { name: 'Event', value: eventName, inline: true },
            { name: 'Current ao5', value: ao5 === null ? '—' : formatTime(ao5), inline: true },
            { name: 'Current ao12', value: ao12 === null ? '—' : formatTime(ao12), inline: true },
            { name: 'Scramble', value: solve.scramble || 'Unavailable', inline: false },
          ],
          footer: { text: 'CubeTime' },
          timestamp: new Date(solve.createdAt).toISOString(),
        },
      ],
    }),
  })

  if (!response.ok) {
    throw new Error(`Discord rejected the solve (HTTP ${response.status}).`)
  }
}

export default App
