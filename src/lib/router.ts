import { useSyncExternalStore } from 'react'

const read = () => window.location.hash.replace(/^#\/?/, '') || 'explore'

const subscribe = (l: () => void) => {
  window.addEventListener('hashchange', l)
  return () => window.removeEventListener('hashchange', l)
}

export const useRoute = (): string[] => useSyncExternalStore(subscribe, read).split('/')

let moved = false

export function go(path: string, options: { replace?: boolean } = {}) {
  if (options.replace) window.location.replace(`#/${path}`)
  else {
    moved = true
    window.location.hash = `#/${path}`
  }
}

/** Back inside the app, or to a sensible screen when this one was opened directly. */
export function goBack(fallback: string) {
  if (moved && window.history.length > 1) window.history.back()
  else go(fallback, { replace: true })
}
