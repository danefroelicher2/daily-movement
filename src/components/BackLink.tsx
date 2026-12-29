import { goBack } from '../lib/router'

export function BackLink({ fallback }: { fallback: string }) {
  return (
    <button type="button" className="back" onClick={() => goBack(fallback)}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14.5 5.5L8 12l6.5 6.5" />
      </svg>
      Back
    </button>
  )
}
