import type { ImgHTMLAttributes } from 'react'

export function Avatar({ className = '', ...props }: ImgHTMLAttributes<HTMLImageElement> & { className?: string }) {
  return (
    <img
      className={`rounded-full object-cover border border-white/10 ${className}`}
      {...props}
    />
  )
}

export function PlaceholderAvatar({ className = '', ...props }: { className?: string; [key: string]: any }) {
  return (
    <div
      className={`rounded-full bg-white/10 flex items-center justify-center text-warm-gray dark:text-cream sepia:text-sepia-text/80 font-medium ${className}`}
      {...props}
    >
      ?
    </div>
  )
}
