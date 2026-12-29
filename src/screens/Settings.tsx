import { useRef, useState } from 'react'
import { Dialog } from '../components/Dialog'
import { safetyNote } from '../data/exercises'
import { backupName, exportBackup, parseBackup, type Backup } from '../lib/backup'
import { format, type DateKey } from '../lib/dates'
import { defaultSettings, replaceEverything, setSettings, useApp, type Settings as Values } from '../lib/store'

const themes: { value: Values['theme']; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

const count = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`
const longDate = (key: DateKey) => format(key, { month: 'long', day: 'numeric', year: 'numeric' })

async function sendFile(name: string, text: string) {
  const file = new File([text], name, { type: 'application/json' })
  // A phone's share sheet can save to Files; an installed app has no downloads list to look in.
  if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return 'Backup shared.'
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'Export cancelled.'
    }
  }
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
  return `Saved as ${name}.`
}

export function Settings() {
  const { days, settings, votes } = useApp()
  const judged = Object.keys(votes).length
  const [incoming, setIncoming] = useState<Backup | null>(null)
  const [resetting, setResetting] = useState(false)
  const [message, setMessage] = useState('')
  const picker = useRef<HTMLInputElement>(null)

  const read = async (file: File) => {
    try {
      setIncoming(parseBackup(await file.text()))
      setMessage('')
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'That file could not be read.')
    }
  }
  const replace = async (next: Backup, done: string) => {
    setIncoming(null)
    setResetting(false)
    try {
      await replaceEverything(next.days, next.settings, next.votes)
      setMessage(done)
    } catch {
      setMessage('That did not work, so nothing was changed.')
    }
  }
  const dates = incoming?.days.map((d) => d.date).sort()

  return (
    <>
      <h1 className="page-title">Settings</h1>

      <label className="switch">
        <span>
          <strong>Sound and vibration</strong>
          <span>Beeps in guided timers. Vibrates on phones that allow it.</span>
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={settings.sound}
          onChange={(e) => setSettings({ sound: e.target.checked })}
        />
      </label>

      <fieldset className="setting">
        <legend>Theme</legend>
        <div className="segmented">
          {themes.map((t) => (
            <label key={t.value}>
              <input
                type="radio"
                name="theme"
                checked={settings.theme === t.value}
                onChange={() => setSettings({ theme: t.value })}
              />
              <span>{t.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <section className="setting">
        <h2>Your history</h2>
        <p>
          {count(days.size)} and {judged} {judged === 1 ? 'like or dislike' : 'likes and dislikes'} are saved, only on
          this device. Clearing browser data erases them, so export a copy now and then.
        </p>
        <div className="setting-buttons">
          <button
            type="button"
            className="button"
            onClick={() => void sendFile(backupName(), exportBackup(days.values(), settings, votes)).then(setMessage)}
          >
            Export
          </button>
          <button type="button" className="button quiet" onClick={() => picker.current?.click()}>
            Import
          </button>
          <input
            ref={picker}
            type="file"
            accept="application/json,.json"
            hidden
            aria-label="Backup file"
            onChange={(e) => {
              const file = e.target.files?.[0]
              // Cleared so that picking the same file again still counts as a change.
              e.target.value = ''
              if (file) void read(file)
            }}
          />
        </div>
        <p className="setting-message" role="status">
          {message}
        </p>
      </section>

      <section className="setting">
        <h2>Safety</h2>
        <p>{safetyNote}</p>
      </section>

      <section className="setting">
        <h2>Start over</h2>
        <p>Erases every day, run, weight, like, dislike and setting on this device.</p>
        <button type="button" className="button danger" onClick={() => setResetting(true)}>
          Reset the app
        </button>
      </section>

      {incoming && dates && (
        <Dialog
          title="Replace your history?"
          confirm="Replace"
          onConfirm={() => void replace(incoming, `Imported ${count(incoming.days.length)}.`)}
          onCancel={() => setIncoming(null)}
        >
          <p>
            The file holds {count(dates.length)}
            {dates.length > 0 && `, from ${longDate(dates[0])} to ${longDate(dates[dates.length - 1])}`}, and{' '}
            {Object.keys(incoming.votes).length} likes and dislikes. It replaces the {count(days.size)} and {judged} on
            this device.
          </p>
        </Dialog>
      )}
      {resetting && (
        <Dialog
          title="Erase everything?"
          confirm="Erase"
          onConfirm={() => void replace({ days: [], settings: defaultSettings, votes: {} }, 'Everything was erased.')}
          onCancel={() => setResetting(false)}
        >
          <p>{count(days.size)} of history and {judged} likes and dislikes will be gone. Only an exported file can bring it back.</p>
        </Dialog>
      )}
    </>
  )
}
