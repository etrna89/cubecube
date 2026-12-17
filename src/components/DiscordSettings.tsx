import { useState, type CSSProperties } from 'react'
import {
  Check,
  ExternalLink,
  LayoutDashboard,
  MessageCircle,
  Moon,
  Palette,
  Sun,
  X,
} from 'lucide-react'

export interface DiscordPreferences {
  webhookUrl: string
  autoSend: boolean
}

export type ThemeMode = 'dark' | 'light'
export type AccentColor = 'lime' | 'violet' | 'blue' | 'rose'
type SettingsTab = 'discord' | 'theme' | 'layout'

interface DiscordSettingsProps {
  preferences: DiscordPreferences
  theme: ThemeMode
  accent: AccentColor
  onThemeChange: (theme: ThemeMode) => void
  onAccentChange: (accent: AccentColor) => void
  onSave: (preferences: DiscordPreferences) => void
  onStartLayoutEditor: () => void
  onClose: () => void
}

const accents: { id: AccentColor; label: string; color: string }[] = [
  { id: 'lime', label: 'Lime', color: '#b7eb72' },
  { id: 'violet', label: 'Violet', color: '#b79aff' },
  { id: 'blue', label: 'Blue', color: '#79b9ff' },
  { id: 'rose', label: 'Rose', color: '#ff91a5' },
]

export function DiscordSettings({
  preferences,
  theme,
  accent,
  onThemeChange,
  onAccentChange,
  onSave,
  onStartLayoutEditor,
  onClose,
}: DiscordSettingsProps) {
  const [webhookUrl, setWebhookUrl] = useState(preferences.webhookUrl)
  const [autoSend, setAutoSend] = useState(preferences.autoSend)
  const [tab, setTab] = useState<SettingsTab>('discord')

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="settings-modal settings-modal--tabs"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
      >
        <header className="modal-header">
          <span className="modal-icon"><Palette size={18} /></span>
          <div>
            <span className="section-eyebrow">PREFERENCES</span>
            <h2 id="settings-title">Settings</h2>
          </div>
          <button type="button" className="icon-button modal-close" aria-label="Close settings" onClick={onClose}>
            <X size={18} />
          </button>
        </header>

        <nav className="settings-tabs" role="tablist" aria-label="Settings sections">
          <button
            type="button"
            className={`settings-tab${tab === 'discord' ? ' is-active' : ''}`}
            role="tab"
            aria-selected={tab === 'discord'}
            onClick={() => setTab('discord')}
          >
            <MessageCircle size={14} /> Discord
          </button>
          <button
            type="button"
            className={`settings-tab${tab === 'theme' ? ' is-active' : ''}`}
            role="tab"
            aria-selected={tab === 'theme'}
            onClick={() => setTab('theme')}
          >
            <Palette size={14} /> Theme
          </button>
          <button
            type="button"
            className={`settings-tab${tab === 'layout' ? ' is-active' : ''}`}
            role="tab"
            aria-selected={tab === 'layout'}
            onClick={() => setTab('layout')}
          >
            <LayoutDashboard size={14} /> UI editor
          </button>
        </nav>

        {tab === 'discord' && (
          <>
            <div className="modal-content" role="tabpanel">
              <label className="field-label" htmlFor="webhook-url">Webhook URL</label>
              <input
                id="webhook-url"
                className="webhook-input"
                type="url"
                inputMode="url"
                autoComplete="off"
                placeholder="https://discord.com/api/webhooks/…"
                value={webhookUrl}
                onChange={(event) => setWebhookUrl(event.target.value)}
              />
              <p className="field-help">
                Create a webhook in your Discord channel’s integrations.
                <a href="https://support.discord.com/hc/en-us/articles/228383668-Intro-to-Webhooks" target="_blank" rel="noreferrer">
                  Learn how <ExternalLink size={11} />
                </a>
              </p>

              <label className="toggle-row" htmlFor="auto-send">
                <span className="toggle-copy">
                  <strong>Auto-send solves</strong>
                  <span>Post each completed solve to Discord</span>
                </span>
                <input
                  id="auto-send"
                  className="toggle-input"
                  type="checkbox"
                  checked={autoSend}
                  onChange={(event) => setAutoSend(event.target.checked)}
                />
                <span className="toggle-track"><span /></span>
              </label>

              <p className="privacy-note">
                Your webhook URL is saved only in this browser’s local storage.
              </p>
            </div>

            <footer className="modal-footer">
              <button type="button" className="text-button cancel-button" onClick={onClose}>Cancel</button>
              <button
                type="button"
                className="save-button"
                onClick={() => onSave({ webhookUrl: webhookUrl.trim(), autoSend })}
              >
                <Check size={15} /> Save settings
              </button>
            </footer>
          </>
        )}

        {tab === 'theme' && (
          <div className="modal-content theme-settings-content" role="tabpanel">
            <div className="settings-group">
              <span className="field-label">Appearance</span>
              <div className="theme-mode-options">
                <button
                  type="button"
                  className={`theme-mode-option${theme === 'dark' ? ' is-selected' : ''}`}
                  aria-pressed={theme === 'dark'}
                  onClick={() => onThemeChange('dark')}
                >
                  <Moon size={16} /> Dark
                </button>
                <button
                  type="button"
                  className={`theme-mode-option${theme === 'light' ? ' is-selected' : ''}`}
                  aria-pressed={theme === 'light'}
                  onClick={() => onThemeChange('light')}
                >
                  <Sun size={16} /> Light
                </button>
              </div>
            </div>

            <div className="settings-group accent-group">
              <span className="field-label">Accent color</span>
              <div className="accent-options" role="group" aria-label="Accent color">
                {accents.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={`accent-option${accent === option.id ? ' is-selected' : ''}`}
                    style={{ '--swatch-color': option.color } as CSSProperties}
                    aria-label={`${option.label} accent`}
                    aria-pressed={accent === option.id}
                    onClick={() => onAccentChange(option.id)}
                  >
                    <span />
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
            <p className="privacy-note">Your appearance choices are saved in this browser.</p>
          </div>
        )}

        {tab === 'layout' && (
          <div className="modal-content layout-settings-content" role="tabpanel">
            <span className="layout-preview-icon"><LayoutDashboard size={22} /></span>
            <h3>Make the timer yours</h3>
            <p>Move the scramble, stats, timer, and solve list anywhere on the page. Resize each one to fit your setup.</p>
            <div className="layout-instructions">
              <span><b>1</b> Drag a panel’s top handle to move it</span>
              <span><b>2</b> Drag its bottom-right corner to resize</span>
              <span><b>3</b> Your layout is saved automatically</span>
            </div>
            <button type="button" className="save-button open-layout-editor" onClick={onStartLayoutEditor}>
              <LayoutDashboard size={15} /> Open layout editor
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
