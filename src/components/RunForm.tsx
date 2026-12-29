import { useState } from 'react'
import type { RunLog } from '../lib/plan'
import { clock, secondsPerMile } from '../lib/progress'

interface Props {
  log?: RunLog
  onSave: (log: RunLog | null) => void
}

export function RunForm({ log, onSave }: Props) {
  const [editing, setEditing] = useState(false)
  const [miles, setMiles] = useState('')
  const [minutes, setMinutes] = useState('')
  const [seconds, setSeconds] = useState('')

  if (log && !editing) {
    return (
      <div className="run-saved">
        <p>
          <strong>{log.miles} mi</strong> in {clock(log.seconds)}, {clock(secondsPerMile(log))} per mile
        </p>
        <button
          type="button"
          className="text-button"
          onClick={() => {
            setMiles(String(log.miles))
            setMinutes(String(Math.floor(log.seconds / 60)))
            setSeconds(String(log.seconds % 60))
            setEditing(true)
          }}
        >
          Edit run
        </button>
      </div>
    )
  }

  // iPhones in some regions type a comma for the decimal point.
  const distance = Number(miles.replace(',', '.'))
  const total = Number(minutes || 0) * 60 + Number(seconds || 0)
  const valid = distance > 0 && distance < 200 && Number.isInteger(total) && total > 0 && Number(seconds || 0) < 60

  return (
    <form
      className="run-form"
      onSubmit={(e) => {
        e.preventDefault()
        if (!valid) return
        onSave({ miles: distance, seconds: total })
        setEditing(false)
      }}
    >
      <label>
        Miles
        <input inputMode="decimal" value={miles} onChange={(e) => setMiles(e.target.value)} />
      </label>
      <label>
        Minutes
        <input inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value)} />
      </label>
      <label>
        Seconds
        <input inputMode="numeric" value={seconds} onChange={(e) => setSeconds(e.target.value)} />
      </label>
      <p className="run-pace" aria-live="polite">
        {valid ? `${clock(total / distance)} per mile` : 'Pace is worked out for you.'}
      </p>
      <button type="submit" className="button" disabled={!valid}>
        Save run
      </button>
      {editing && (
        <button
          type="button"
          className="text-button"
          onClick={() => {
            onSave(null)
            setEditing(false)
            setMiles('')
            setMinutes('')
            setSeconds('')
          }}
        >
          Remove log
        </button>
      )}
    </form>
  )
}
