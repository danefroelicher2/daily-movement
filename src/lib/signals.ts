import { useEffect } from 'react'
import { getState } from './store'

let audio: AudioContext | undefined

/** Phones only allow sound after a touch, so this runs on every tap inside a session. */
export function primeSound() {
  try {
    audio ??= new AudioContext()
    if (audio.state !== 'running') void audio.resume()
  } catch {
    // No audio on this device. The countdown on screen still works.
  }
}

function tone(frequency: number, at: number, length: number) {
  if (!audio || audio.state !== 'running') return
  const start = audio.currentTime + at
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.frequency.value = frequency
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(0.35, start + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  osc.connect(gain).connect(audio.destination)
  osc.start(start)
  osc.stop(start + length)
}

export function signal(kind: 'tick' | 'go' | 'end') {
  if (!getState().settings.sound) return
  if (kind === 'tick') tone(520, 0, 0.09)
  if (kind === 'go') tone(780, 0, 0.35)
  if (kind === 'end') {
    tone(780, 0, 0.18)
    tone(1040, 0.22, 0.4)
  }
  if (kind !== 'tick') navigator.vibrate?.(kind === 'end' ? [180, 90, 180] : 160)
}

/** Keeps the screen on while a session is open, where the phone supports it. */
export function useAwake() {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined
    let closed = false
    const request = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        const next = await navigator.wakeLock?.request('screen')
        if (closed) void next?.release()
        else lock = next
      } catch {
        // Low battery can refuse this. The timers do not depend on it.
      }
    }
    void request()
    // The phone drops the lock whenever the app is hidden.
    document.addEventListener('visibilitychange', request)
    return () => {
      closed = true
      document.removeEventListener('visibilitychange', request)
      void lock?.release()
    }
  }, [])
}
