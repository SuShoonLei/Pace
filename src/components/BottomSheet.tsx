import { useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Button } from './Button.tsx'

type BottomSheetProps = {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

export function BottomSheet({ open, title, onClose, children }: BottomSheetProps) {
  const titleId = useId()

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-20">
      <button type="button" aria-label="Dismiss" className="absolute inset-0 bg-canvas" onClick={onClose} />
      {/* TODO(animation): slide the sheet up from the bottom */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="absolute inset-x-0 bottom-0 mx-auto max-h-[90dvh] w-full max-w-md overflow-auto rounded-t-xl border border-line bg-canvas px-page py-section"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id={titleId} className="text-lg font-medium">
            {title}
          </h2>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}
