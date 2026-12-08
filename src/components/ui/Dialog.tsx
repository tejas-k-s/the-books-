import { useState, useEffect, useCallback } from 'react'
import { X } from 'lucide-react'
import { createPortal } from 'react-dom'

interface DialogProps {
  open: boolean
  onClose: () => void
  title?: string
  description?: string
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'full'
}

export function Dialog({ open, onClose, title, description, children, size = 'md' }: DialogProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    if (open) {
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  if (!open || !mounted) return null

  const sizeClasses: Record<string, string> = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    full: 'max-w-2xl w-full',
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 overlay-scrim backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div
        className={`relative ${sizeClasses[size]} bg-cream dark:bg-navy sepia:bg-sepia-paper rounded-2xl border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 shadow-2xl w-full max-h-[90vh] flex flex-col overflow-hidden`}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between p-6 border-b border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30">
          {title && (
            <div>
              <h3 className="serif font-bold text-lg text-charcoal dark:text-cream sepia:text-sepia-text">{title}</h3>
              {description && (
                <p className="text-sm text-warm-gray dark:text-cream sepia:text-sepia-text/70 mt-1">{description}</p>
              )}
            </div>
          )}
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-warm-gray hover:text-navy dark:text-ink-400 dark:hover:text-cream sepia:text-sepia-text/80 sepia:hover:text-sepia-text transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>,
    document.body,
  )
}

export interface ConfirmDialogProps {
  open: boolean
  onConfirm: () => void
  onCancel: () => void
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
}

export function ConfirmDialog({
  open,
  onConfirm,
  onCancel,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
}: ConfirmDialogProps) {
  if (!open) return null

  return (
    <Dialog open={open} onClose={onCancel} title={title} description={description} size="sm">
      <div className="flex justify-end gap-3">
        <button
          onClick={onCancel}
          className="px-5 py-2.5 rounded-xl text-sm font-medium text-warm-gray hover:bg-ink-100 dark:text-ink-400 dark:hover:bg-navy/30 sepia:text-sepia-text/80 sepia:hover:bg-sepia-text/20 transition-colors"
        >
          {cancelLabel}
        </button>
        <button
          onClick={onConfirm}
          className={`px-5 py-2.5 rounded-xl text-sm font-medium text-cream transition-colors ${
            destructive
              ? 'bg-red-500 hover:bg-red-600'
              : 'bg-brand-500 hover:bg-brand-600'
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </Dialog>
  )
}
