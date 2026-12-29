import '@fontsource-variable/atkinson-hyperlegible-next/wght.css'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { load } from './lib/store'
import './styles.css'

const root = createRoot(document.getElementById('root')!)
if (import.meta.env.DEV && window.location.pathname === '/pose-review') {
  void import('./screens/PoseReview').then(({ default: PoseReview }) => root.render(<PoseReview />))
} else {
  void load()
  // Asks the browser not to clear the history when the device runs low on space.
  void navigator.storage?.persist?.().catch(() => false)
  root.render(<App />)
}
