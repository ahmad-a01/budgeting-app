import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  title: string
  onClose: () => void
  children: ReactNode
}

/**
 * A panel that slides up from the bottom, over the current screen. It's the
 * browser's own <dialog>, opened with showModal(), so the page behind can't be
 * tapped, Escape closes it and keyboard focus stays inside.
 */
export function Sheet({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        // A tap on the dimmed area outside the panel closes it.
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="flex flex-col gap-[18px] px-5 pt-2.5 pb-[max(28px,env(safe-area-inset-bottom))]">
        <div aria-hidden="true" className="mx-auto h-[5px] w-10 rounded-full bg-line" />
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-[26px] font-medium">{title}</h2>
          <button type="button" onClick={onClose} className="min-h-11 text-[15px] font-semibold text-ink-soft">
            Cancel
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
