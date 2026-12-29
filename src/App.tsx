import { useEffect } from 'react'
import { Dialog } from './components/Dialog'
import { Nav } from './components/Nav'
import { UpdateNotice } from './components/UpdateNotice'
import { safetyNote } from './data/exercises'
import { isDateKey } from './lib/dates'
import { useRoute } from './lib/router'
import { setSettings, useApp } from './lib/store'
import { useToday } from './lib/useToday'
import { Explore } from './screens/Explore'
import { Guide } from './screens/Guide'
import { Guided } from './screens/Guided'
import { Library } from './screens/Library'
import { Likes } from './screens/Likes'
import { Progress } from './screens/Progress'
import { Settings } from './screens/Settings'
import { Today } from './screens/Today'

export function App() {
  const { ready, error, settings } = useApp()
  const [screen, a, b] = useRoute()
  const today = useToday()

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme
    // The browser's own bars follow the phone, not the app, unless told otherwise.
    for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
      const own = meta.media.includes('dark') ? 'dark' : 'light'
      meta.content = { light: '#f3f5f2', dark: '#111716' }[settings.theme === 'system' ? own : settings.theme]
    }
  }, [settings.theme])

  useEffect(() => {
    // Braces matter: newer browsers return a promise here, which React would treat as a clean-up.
    window.scrollTo(0, 0)
  }, [screen, a, b])

  if (!ready) return null
  const safety = !settings.safetySeen && (
    <Dialog title="Before you start" confirm="I understand" onConfirm={() => setSettings({ safetySeen: true })}>
      <p>{safetyNote}</p>
    </Dialog>
  )
  if (screen === 'session' && isDateKey(a) && a <= today && (b === 'morning' || b === 'main' || b === 'mobility')) {
    return (
      <>
        <Guided key={`${a}/${b}`} date={a} section={b} />
        {safety}
      </>
    )
  }
  return (
    <div className="app">
      <Nav screen={screen} />
      <main>
        <UpdateNotice />
        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}
        {screen === 'explore' ? (
          <Explore category={a} id={b} />
        ) : screen === 'likes' ? (
          <Likes />
        ) : screen === 'exercise' ? (
          <Guide key={a} id={a} date={isDateKey(b) && b <= today ? b : undefined} />
        ) : screen === 'library' ? (
          <Library />
        ) : screen === 'progress' ? (
          <Progress today={today} />
        ) : screen === 'settings' ? (
          <Settings />
        ) : (
          <Today date={screen === 'day' && isDateKey(a) ? a : today} today={today} />
        )}
      </main>
      {safety}
    </div>
  )
}
