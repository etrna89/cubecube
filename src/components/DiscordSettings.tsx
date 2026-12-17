import { useState } from 'react'
import { Check, ExternalLink, MessageCircle, X } from 'lucide-react'

export interface DiscordPreferences {
  webhookUrl: string
  autoSend: boolean
}

interface DiscordSettingsProps {
  preferences: DiscordPreferences
  onSave: (preferences: DiscordPreferences) => void
  onClose: () => void
}

export function DiscordSettings({ preferences, onSave, onClose }: DiscordSettingsProps) {
  const [webhookUrl, setWebhookUrl] = useState(preferences.webhookUrl)
  const [autoSend, setAutoSend] = useState(preferences.autoSend)

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="settings-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
      >
        <header className="modal-header">
          <span className="modal-icon"><MessageCircle size={18} /></span>
          <div>
            <span className="section-eyebrow">INTEGRATIONS</span>
            <h2 id="settings-title">Discord settings</h2>
          </div>
          <button type="button" className="icon-button modal-close" aria-label="Close settings" onClick={onClose}>
            <X size={18} />
          </button>
        </header>

        <div className="modal-content">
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
      </section>
    </div>
  )
}
