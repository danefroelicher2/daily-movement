import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  title: string
  children: ReactNode
  confirm: string
  onConfirm: () => void
  /** Left out when there is nothing to go back to: the only way on is the confirm button. */
  onCancel?: () => void
}

export function Dialog({ title, children, confirm, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => dialog?.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault()
        onCancel?.()
      }}
    >
      <h2 id="dialog-title">{title}</h2>
      {children}
      <div className="dialog-buttons">
        {onCancel && (
          <button type="button" className="button quiet" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="button" className="button" onClick={onConfirm}>
          {confirm}
        </button>
      </div>
    </dialog>
  )
}
