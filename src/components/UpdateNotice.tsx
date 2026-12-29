import { useRegisterSW } from 'virtual:pwa-register/react'

/** A new version waits for a tap. Guided sessions never show this, so a reload cannot interrupt one. */
export function UpdateNotice() {
  const {
    needRefresh: [ready],
    updateServiceWorker,
  } = useRegisterSW()
  if (!ready) return null
  return (
    <div className="alert update" role="status">
      <p>A new version is ready.</p>
      <button type="button" className="button" onClick={() => void updateServiceWorker(true)}>
        Update
      </button>
    </div>
  )
}
