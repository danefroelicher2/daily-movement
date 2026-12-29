import { useEffect, useState } from 'react'
import { todayKey } from './dates'

/** Today's date, kept right when the app stays open past midnight or comes back from the background. */
export function useToday(): string {
  const [today, setToday] = useState(() => todayKey())
  useEffect(() => {
    const check = () => setToday(todayKey())
    const timer = setInterval(check, 20_000)
    document.addEventListener('visibilitychange', check)
    window.addEventListener('focus', check)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('focus', check)
    }
  }, [])
  return today
}
